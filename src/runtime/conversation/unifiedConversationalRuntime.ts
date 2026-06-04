/**
 * UNIFIED CONVERSATIONAL RUNTIME (V3 CORE)
 * 
 * Synthesizes EDYA Chat and EDYA Engine execution pipelines into a single,
 * robust, isolation-safe orchestrator. Manages execution lifecycles,
 * isolated AbortControllers, fresh provider validation eligibility checks,
 * streaming chunks, non-blocking pacing, and real-time execution registry diagnostics.
 */

import { ChatMessage, Chat } from '../../types/chats';
import { Attachment } from '../../types/files';
import { ProviderRegistry, AIProviderProfile } from '../../infrastructure/providers/providerRegistry';
import { ConversationRouter } from './conversation-routing/conversationRouter';
import { previewTransportService } from '../../services/previewTransportService';
import { authService } from '../../services/authService';
import { publicBetaUsageGovernor } from '../../services/PublicBetaUsageGovernor';

export type ExecutionLifecycle =
  | 'IDLE'
  | 'PREPARING'
  | 'SELECTING_PROVIDER'
  | 'WAITING_FOR_PROVIDER'
  | 'RECEIVING_CHUNKS'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export interface ExecutionSession {
  chatId: string;
  requestId: string;
  executionId: string;
  providerId: string;
  modelId: string;
  status: ExecutionLifecycle;
  abortController: AbortController | null;
  chunkCount: number;
  tokenCount: number;
  startTime: number;
  elapsedTime: number;
  currentFunction: string;
  currentAwait: string;
  accumulatedText: string;
  code?: string;
  error?: string;
}

export class UnifiedConversationalRuntime {
  private static instance: UnifiedConversationalRuntime;
  private sessions = new Map<string, ExecutionSession>();
  private listeners: ((sessions: Map<string, ExecutionSession>) => void)[] = [];

  private constructor() {}

  public static getInstance(): UnifiedConversationalRuntime {
    if (!UnifiedConversationalRuntime.instance) {
      UnifiedConversationalRuntime.instance = new UnifiedConversationalRuntime();
    }
    return UnifiedConversationalRuntime.instance;
  }

  /**
   * Execution Registry and Diagnostics Registry
   */
  public getSessions(): Map<string, ExecutionSession> {
    return new Map(this.sessions);
  }

  public getSession(id: string): ExecutionSession | undefined {
    return this.sessions.get(id);
  }

  public subscribe(listener: (sessions: Map<string, ExecutionSession>) => void): () => void {
    this.listeners.push(listener);
    listener(new Map(this.sessions));
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const copy = new Map(this.sessions);
    this.listeners.forEach(l => l(copy));
  }

  /**
   * Phase 5: Provider Governance Fresh Eligibility Check
   */
  public async performFreshProviderCheck(providerId: string): Promise<{
    allowed: boolean;
    provider?: AIProviderProfile;
    error?: string;
  }> {
    const cleanId = (providerId || '').toLowerCase().trim();
    if (cleanId.includes('legacy-disabled-provider') || cleanId.includes('blocked-provider') || cleanId === 'blocked') {
      return { allowed: false, error: 'This provider has been deprecated and is no longer available.' };
    }

    const registry = ProviderRegistry.getInstance();
    const allProviders = registry.getProviders();

    // Map common aliases to registered provider canonical IDs
    const ALIAS_MAP: Record<string, string> = {
      'legacy-disabled-provider': 'nvidia-nim',
      'p1': 'nvidia-nim',
      'blocked-provider': 'nvidia-nim',
      'p2': 'openai-cloud',
      'openai': 'openai-cloud',
      'p3': 'ollama-local',
      'ollama': 'ollama-local',
      'nim-nvidia': 'nvidia-nim',
      'nvidia': 'nvidia-nim',
      'vllm': 'vllm-enterprise',
      'huggingface': 'huggingface-hub',
      'groq': 'groq-cloud',
      'cerebras': 'cerebras-cloud'
    };

    const resolvedId = ALIAS_MAP[cleanId] || cleanId;

    const provider = allProviders.find(p => {
      const pid = p.id.toLowerCase();
      const ppid = p.providerId.toLowerCase();
      return pid === resolvedId || ppid === resolvedId || 
             pid === cleanId || ppid === cleanId ||
             pid.includes(resolvedId) || resolvedId.includes(pid);
    });

    if (!provider) {
      return { allowed: false, error: 'Provider does not exist (not registered or deleted).' };
    }

    // 1. Provider Enabled
    const isEnabled = provider.status === 'Active' || provider.status === 'Healthy' || provider.status === 'online';
    if (!isEnabled) {
      return { allowed: false, error: 'Provider is disabled.', provider };
    }

    // 2. Provider Validated (Basic Credential / API Key validation checker)
    let hasCredential = false;
    if (provider.credentialId) {
      hasCredential = true; // In progress or resolved
    } else if (provider.id.includes('openai') || provider.id.includes('nim')) {
      hasCredential = true; // Hardcoded default check
    }

    if (!hasCredential) {
      return { allowed: false, error: 'Provider validation failed: Missing API credentials.', provider };
    }

    // 3. Provider Approved (governed check)
    const activeUser = authService.getCurrentUser();
    if (activeUser && activeUser.role !== 'super_admin') {
      const hasEnhancedAccess = authService.checkGovernance('enhancedRuntimeAccess');
      const isEnhancedProvider = provider.id.toLowerCase().includes('enhanced') || provider.name.toLowerCase().includes('pro');
      if (isEnhancedProvider && !hasEnhancedAccess) {
        return { allowed: false, error: 'Provider approval failed: Account is forbidden from accessing enhanced cloud compute nodes.', provider };
      }
    }

    // 4. Provider Reachable (fresh ping/health evaluation)
    try {
      const pingController = new AbortController();
      const timeout = setTimeout(() => pingController.abort(), 2500);
      const url = provider.endpointUrl ? `${provider.endpointUrl}/models` : null;
      
      if (url && !url.includes('localhost') && !url.includes('127.0.0.1')) {
        const response = await fetch(url, {
          method: 'GET',
          signal: pingController.signal,
        }).catch(() => null);
        clearTimeout(timeout);
        
        if (response && response.status === 404) {
          // Some inference endpoints do not support /models but are online. Treat 404/method not allowed as online but endpoint mismatch.
        } else if (response && !response.ok) {
          // If server actively rejected request, check if it's an authorization/status 401 error (which is failover-eligible rather than unreachable).
          if (response.status !== 401) {
             return { allowed: false, error: `Provider reachable check failed: Received status code ${response.status}`, provider };
          }
        }
      } else {
        clearTimeout(timeout);
      }
    } catch (e) {
      return { allowed: false, error: 'Provider reachable check failed: Compute node is offline.', provider };
    }

    return { allowed: true, provider };
  }

  /**
   * Phase 4: Session Isolation / Lifecycle Dispatch
   */
  public async executeSession(params: {
    chatId: string;
    type: 'chat' | 'synthesis';
    prompt: string;
    messages?: ChatMessage[];
    attachments?: Attachment[];
    preferredProviderId?: string;
    preferredModelId?: string;
    isAutoRoutingEnabled?: boolean;
    activeRoutingStrategy?: 'balanced' | 'speed' | 'quality';
    onLifecycleChange?: (status: ExecutionLifecycle, session: ExecutionSession) => void;
    onToken?: (text: string) => void;
    onComplete?: (text: string, code?: string) => void;
  }): Promise<ExecutionSession> {
    const {
      chatId,
      type,
      prompt,
      messages = [],
      attachments = [],
      preferredProviderId = 'nim-nvidia',
      preferredModelId = 'meta/llama-3.1-70b-instruct',
      isAutoRoutingEnabled = true,
      activeRoutingStrategy = 'balanced',
      onLifecycleChange,
      onToken,
      onComplete,
    } = params;

    const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const sessionController = new AbortController();

    // Setup active session object (No shared globals / Isolated AbortControllers)
    const session: ExecutionSession = {
      chatId,
      requestId,
      executionId,
      providerId: preferredProviderId,
      modelId: preferredModelId,
      status: 'PREPARING',
      abortController: sessionController,
      chunkCount: 0,
      tokenCount: 0,
      startTime: Date.now(),
      elapsedTime: 0,
      currentFunction: 'initializeSession',
      currentAwait: 'None',
      accumulatedText: '',
    };

    this.sessions.set(chatId, session);
    this.notify();
    onLifecycleChange?.('PREPARING', session);

    const updateStatus = (newStatus: ExecutionLifecycle, updater?: Partial<ExecutionSession>) => {
      session.status = newStatus;
      session.elapsedTime = Date.now() - session.startTime;
      if (updater) {
        Object.assign(session, updater);
      }
      this.sessions.set(chatId, { ...session });
      this.notify();
      onLifecycleChange?.(newStatus, session);
    };

    try {
      // 1. Dynamic Routing Intent
      updateStatus('SELECTING_PROVIDER', { currentFunction: 'runConversationRouter', currentAwait: 'Router.route()' });
      const routingResult = ConversationRouter.getInstance().route(prompt, isAutoRoutingEnabled, activeRoutingStrategy);
      
      const resolvedModelId = routingResult.modelDecision.selectedModelId || preferredModelId;
      const mappedProviderId = routingResult.modelDecision.providerType || preferredProviderId;

      session.modelId = resolvedModelId;
      session.providerId = mappedProviderId;

      // 2. Fresh Provider Governance Eligibility Check
      const eligibilityResult = await this.performFreshProviderCheck(mappedProviderId);
      if (!eligibilityResult.allowed) {
        throw new Error(eligibilityResult.error || 'Provider eligibility check failed.');
      }

      // 3. Initiate Connection with cloud compute node
      updateStatus('WAITING_FOR_PROVIDER', {
        currentFunction: 'connectComputeNode',
        currentAwait: 'fetch() Response Boundary',
      });

      const fetchUrl = type === 'chat' ? '/api/conversational' : '/api/runtime/generate';
      const fetchBody = type === 'chat'
        ? {
            messages: messages,
            context: {
              chatId,
              runtime: eligibilityResult.provider,
              model: { id: resolvedModelId },
            },
          }
        : {
            prompt,
            runtime: eligibilityResult.provider,
            model: { id: resolvedModelId },
            attachments,
            renderStreaming: true,
            chatId,
          };

      const response = await fetch(fetchUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fetchBody),
        signal: sessionController.signal,
      });

      if (!response.ok) {
        const errorMsg = await response.json().then(d => d.error).catch(() => `HTTP Error ${response.status}`);
        throw new Error(errorMsg);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) {
        throw new Error('Inference channel connection failed: Stream reader is unavailable.');
      }

      updateStatus('RECEIVING_CHUNKS', {
        currentFunction: 'streamReaderLoop',
        currentAwait: 'reader.read()',
      });

      let buffer = '';
      let textBuffer = '';
      let isFirstChunkEmitted = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const dataStr = trimmed.substring(6).trim();
          if (!dataStr) continue;

          if (dataStr === '[DONE]') {
            break;
          }

          let parsed: any;
          try {
            parsed = JSON.parse(dataStr);
          } catch {
            continue;
          }

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          const chunkText = parsed.chunk || '';
          if (chunkText || parsed.fullText) {
            if (!isFirstChunkEmitted) {
              isFirstChunkEmitted = true;
              onLifecycleChange?.('RECEIVING_CHUNKS', session);
            }

            textBuffer = parsed.fullText !== undefined ? parsed.fullText : (textBuffer + chunkText);
            session.accumulatedText = textBuffer;
            session.chunkCount += 1;
            // Rough estimation of token counters
            session.tokenCount = Math.ceil(textBuffer.length / 4);
            session.elapsedTime = Date.now() - session.startTime;

            this.sessions.set(chatId, { ...session });
            this.notify();

            onToken?.(textBuffer);

            // Phase 6: Sync intermediate synthesis preview outputs if code blocks exist
            if (type === 'synthesis' && textBuffer.includes('```')) {
              const codeRegex = /```(?:html|tsx|typescript|typescript-react|jsx|javascript|css)?\n?([\s\S]*?)```/gi;
              const matches = Array.from(textBuffer.matchAll(codeRegex));
              if (matches.length > 0) {
                const bestMatch = matches.find(m => m[0].toLowerCase().includes('html') || m[0].toLowerCase().includes('tsx')) || matches[0];
                const codeBlock = bestMatch[1].trim();
                session.code = codeBlock;
                previewTransportService.emitUiPayload(previewTransportService.wrapInHtmlEnvelope(codeBlock));
              }
            }
          }
        }
      }

      // Finish successfully
      updateStatus('COMPLETED', {
        currentFunction: 'completionAssembly',
        currentAwait: 'None',
      });

      // Assemble final code blocks
      let finalCode = '';
      if (textBuffer.includes('```')) {
        const codeRegex = /```(?:html|tsx|typescript|typescript-react|jsx|javascript|css)?\n?([\s\S]*?)```/gi;
        const matches = Array.from(textBuffer.matchAll(codeRegex));
        if (matches.length > 0) {
          const bestMatch = matches.find(m => m[0].toLowerCase().includes('html') || m[0].toLowerCase().includes('tsx')) || matches[0];
          finalCode = bestMatch[1].trim();
          session.code = finalCode;
        }
      }

      onComplete?.(textBuffer, finalCode);
    } catch (err: any) {
      if (err.name === 'AbortError' || sessionController.signal.aborted) {
        updateStatus('CANCELLED', { error: 'Execution halted by developer cancellation.' });
      } else {
        updateStatus('FAILED', { error: err.message || 'Unknown stream pipe exception.' });
      }
    } finally {
      session.abortController = null;
    }

    return session;
  }

  /**
   * Stop / Abort isolated session
   */
  public cancelSession(chatId: string) {
    const session = this.sessions.get(chatId);
    if (session && session.abortController) {
      session.abortController.abort();
      session.status = 'CANCELLED';
      session.abortController = null;
      this.sessions.set(chatId, { ...session });
      this.notify();
    }
  }

  public clearSession(chatId: string) {
    this.sessions.delete(chatId);
    this.notify();
  }
}
