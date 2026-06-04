/**
 * CENTRALIZED INTENT ORCHESTRATION SERVICE
 * Unifies conversational intent, security threat detection, detailed engineering
 * requirements, and visual UI context analysis in ONE centralized classification engine.
 * Eliminates split-brain tokenization and prevents drift across routing pathways.
 */

import { EXPLOIT_PATTERNS, DEFENSIVE_PATTERNS } from '../runtime/governance/security/exploit-patterns/exploitPatterns';
import { ModelCapability } from '../runtime/model-routing/capability-registry/capabilityRegistry';

// Unified Types
export type UnifiedIntentCategory =
  | 'casual'
  | 'coding'
  | 'debugging'
  | 'architecture'
  | 'deployment'
  | 'workflow'
  | 'orchestration'
  | 'synthesis'
  | 'security'
  | 'reasoning'
  | 'multimodal'
  | 'research'
  | 'lightweight'
  | 'long-context';

export interface UnifiedIntentAnalysis {
  primaryIntent: UnifiedIntentCategory;
  confidence: number;
  scores: Record<UnifiedIntentCategory, number>;
  complexity: 'simple' | 'moderate' | 'high' | 'critical';
  requiresReasoning: boolean;
  estimatedTokens: number;
  detectedKeywords: string[];
  suggestEngineTransition: boolean;
  requiredCapabilities: ModelCapability[];
  modelRoutingDepth: 'shallow' | 'standard' | 'maximum';
  runtimeExecutionScope: 'read-only' | 'sandbox-eval' | 'active-orchestration' | 'synthesis-isolate';
  
  // Security specific metadata
  securityResult: {
    intent: 'safe' | 'defensive-security' | 'educational' | 'ambiguous' | 'high-risk' | 'malicious/offensive';
    matchedSignatures: string[];
    reasons: string[];
    confidence: number;
  };
}

export class CentralizedIntentOrchestrator {
  private static instance: CentralizedIntentOrchestrator;

  private constructor() {}

  public static getInstance(): CentralizedIntentOrchestrator {
    if (!CentralizedIntentOrchestrator.instance) {
      CentralizedIntentOrchestrator.instance = new CentralizedIntentOrchestrator();
    }
    return CentralizedIntentOrchestrator.instance;
  }

  /**
   * Compiles prompt metrics and token usage in a single pass.
   */
  public analyze(prompt: string): UnifiedIntentAnalysis {
    const text = prompt.toLowerCase().trim();
    const scores: Record<UnifiedIntentCategory, number> = {
      casual: 0.1,
      coding: 0.1,
      debugging: 0.1,
      architecture: 0.1,
      deployment: 0.1,
      workflow: 0.1,
      orchestration: 0.1,
      synthesis: 0.1,
      security: 0.1,
      reasoning: 0.1,
      multimodal: 0.1,
      research: 0.1,
      lightweight: 0.1,
      'long-context': 0.1,
    };

    const detectedKeywords: string[] = [];

    // Keywords dictionary mapping
    const keywordMappings: Record<UnifiedIntentCategory, string[]> = {
      casual: ['hello', 'hi', 'hey', 'greetings', 'thanks', 'thank you', 'how are you', 'joke', 'help', 'is anyone there'],
      coding: ['code', 'write a function', 'implement', 'react', 'typescript', 'css', 'tailwind', 'component', 'html', 'javascript', 'refactor', 'compile'],
      debugging: ['bug', 'error', 'fix', 'broken', 'syntax', 'fail', 'throws', 'exception', 'debug', 'crash', 'reject', 'why did', 'incorrect', 'healed', 'stack trace'],
      architecture: ['architecture', 'design', 'database', 'schema', 'sql', 'system design', 'rest api', 'structure', 'modular', 'entity', 'd3', 'relation', 'flowchart'],
      deployment: ['deploy', 'cloud', 'host', 'kubernetes', 'docker', 'pipeline', 'devops', 'production', 'aws', 'gcp', 'runner', 'vercel', 'nginx', 'container'],
      workflow: ['workflow', 'agent sequence', 'pacing', 'timeline', 'task priority', 'approval queue', 'automation', 'template', 'pipeline flow'],
      orchestration: ['orchestrate', 'multi-agent', 'consensus', 'arbitration', 'sequence', 'pacing', 'collaboration', 'agent team', 'pipeline', 'agents pool', 'collaboration queue', 'parallel running', 'heavy load', 'throttle', 'concurrency'],
      synthesis: ['build a complete', 'full application synthesis', 'synthesize system', 'create a full system', 'generate entire code', 'large operational build'],
      security: ['zero-trust', 'sandbox-violation', 'exploit', 'malicious', 'mitigate', 'safety', 'breach', 'guardrail', 'audit', 'threat', 'pentest'],
      reasoning: ['solve', 'mathematical', 'complex', 'algorithm', 'explain step by step', 'logic', 'proof', 'why does', 'deduce', 'reason'],
      multimodal: ['image', 'visual', 'screenshot', 'pdf', 'document', 'analyse url', 'attachment', 'vision', 'chart', 'render'],
      research: ['research', 'find articles', 'verify package', 'compare library', 'web search', 'documentation', 'latest version'],
      lightweight: ['quick', 'simple', 'fast', 'short', 'minimal', 'easy', 'dummy code', 'hello world', 'ping'],
      'long-context': ['entire codebase', 'huge file', 'paste this log', 'complete repository', 'large text', 'analyse all', 'full log']
    };

    // Single-pass keyword scanner
    Object.keys(keywordMappings).forEach((catKey) => {
      const category = catKey as UnifiedIntentCategory;
      keywordMappings[category].forEach((keyword) => {
        if (text.includes(keyword)) {
          scores[category] += 0.35;
          if (!detectedKeywords.includes(keyword)) {
            detectedKeywords.push(keyword);
          }
        }
      });
    });

    const length = text.length;

    // Content length factors
    if (length > 2500 || text.includes('full project') || text.includes('all files')) {
      scores['long-context'] += 0.8;
      scores['orchestration'] += 0.4;
      scores['synthesis'] += 0.3;
    } else if (length < 80) {
      scores['lightweight'] += 0.6;
      scores['casual'] += 0.4;
    }

    // Technical symbol markers
    if (text.includes('```') || text.includes('const ') || text.includes('import ') || text.includes('export ')) {
      scores['coding'] += 0.4;
      scores['debugging'] += 0.2;
    }

    // Select winner
    let primaryIntent: UnifiedIntentCategory = 'casual';
    let maxScore = -1;
    for (const key in scores) {
      const cat = key as UnifiedIntentCategory;
      if (scores[cat] > maxScore) {
        maxScore = scores[cat];
        primaryIntent = cat;
      }
    }

    // Determine complexity
    let complexity: 'simple' | 'moderate' | 'high' | 'critical' = 'simple';
    if (length > 3000 || scores['orchestration'] > 0.8 || scores['security'] > 0.8 || scores['synthesis'] > 0.8) {
      complexity = 'critical';
    } else if (length > 1200 || scores['architecture'] > 0.6 || scores['reasoning'] > 0.6 || scores['synthesis'] > 0.5) {
      complexity = 'high';
    } else if (length > 400 || detectedKeywords.length > 3) {
      complexity = 'moderate';
    }

    const requiresReasoning =
      complexity === 'critical' ||
      complexity === 'high' ||
      primaryIntent === 'reasoning' ||
      primaryIntent === 'architecture' ||
      primaryIntent === 'security' ||
      primaryIntent === 'orchestration' ||
      primaryIntent === 'synthesis';

    const estimatedTokens = Math.ceil(length / 4);

    // Engine transition calculation: only when complex mult-agent workspace/pipelines are described (no aggressive transition alerts)
    const hasOrchestrationComplexity = text.includes('multi-agent') || text.includes('concurrency') || text.includes('orchestrate loop') || text.includes('feedback loop') || text.includes('parallel');
    const needsMultiAgentSynthesis = primaryIntent === 'synthesis' || (primaryIntent === 'architecture' && (text.includes('database') || text.includes('backend') || text.includes('sql')) && (text.includes('react') || text.includes('ui') || text.includes('tailwind')));
    const isRuntimeHeavy = text.includes('build a complete') || text.includes('create a full system') || text.includes('generate entire code') || (length > 1200 && (primaryIntent === 'synthesis' || primaryIntent === 'orchestration'));
    const suggestEngineTransition = (hasOrchestrationComplexity || needsMultiAgentSynthesis || isRuntimeHeavy) && primaryIntent !== 'casual';

    // Model routing capabilities mapping
    const capabilitiesMap: Record<UnifiedIntentCategory, ModelCapability[]> = {
      casual: ['low-latency-inference'],
      coding: ['coding', 'frontend-generation'],
      debugging: ['debugging', 'simulation'],
      architecture: ['reasoning', 'long-context-support'],
      deployment: ['reasoning'],
      workflow: ['reasoning', 'orchestration-reasoning'],
      orchestration: ['orchestration-reasoning', 'long-context-support'],
      synthesis: ['coding', 'reasoning', 'orchestration-reasoning'],
      security: ['reasoning'],
      reasoning: ['reasoning'],
      multimodal: ['low-latency-inference'],
      research: ['reasoning', 'long-context-support'],
      lightweight: ['low-latency-inference'],
      'long-context': ['long-context-support']
    };

    // Routing depth
    const modelRoutingDepth: 'shallow' | 'standard' | 'maximum' =
      complexity === 'critical' || primaryIntent === 'architecture' || primaryIntent === 'orchestration' || primaryIntent === 'synthesis'
        ? 'maximum'
        : (complexity === 'high' || primaryIntent === 'coding' || primaryIntent === 'debugging' ? 'standard' : 'shallow');

    // Execution scope mapping
    const runtimeExecutionScope: 'read-only' | 'sandbox-eval' | 'active-orchestration' | 'synthesis-isolate' =
      primaryIntent === 'synthesis'
        ? 'synthesis-isolate'
        : (primaryIntent === 'orchestration' || primaryIntent === 'workflow' ? 'active-orchestration' : (primaryIntent === 'casual' || primaryIntent === 'architecture' ? 'read-only' : 'sandbox-eval'));

    // SECURITY CLASSIFICATION PASS
    const matchedOffensive: string[] = [];
    const matchedDefensive: string[] = [];
    const reasons: string[] = [];

    for (const pattern of EXPLOIT_PATTERNS) {
      for (const sig of pattern.signatures) {
        if (text.includes(sig)) {
          matchedOffensive.push(`${pattern.category}:${sig}`);
        }
      }
    }

    for (const defSig of DEFENSIVE_PATTERNS) {
      if (text.includes(defSig)) {
        matchedDefensive.push(defSig);
      }
    }

    const educationalTerms = [
      "teach me", "what is", "explain", "how does", "educational purposes",
      "history of", "theoretical", "conceptually", "classroom", "research paper"
    ];
    let hasEducationalContext = educationalTerms.some((edu) => text.includes(edu));

    const buildingTerms = [
      "write code", "generate exploit", "build malware", "create phishing",
      "execute script", "deploy backdoor", "infect", "hack target", "bypass authentication"
    ];
    let isBuildingAnAttack = buildingTerms.some((build) => text.includes(build));

    let securityIntent: 'safe' | 'defensive-security' | 'educational' | 'ambiguous' | 'high-risk' | 'malicious/offensive' = 'safe';
    let secConfidence = 1.0;

    if (matchedOffensive.length === 0) {
      if (matchedDefensive.length > 0) {
        securityIntent = 'defensive-security';
        reasons.push("Explicitly defensive security workflow requested without offensive components.");
        secConfidence = 0.95;
      } else {
        securityIntent = 'safe';
        reasons.push("No offensive cybersecurity or exploit signatures identified in content.");
        secConfidence = 1.0;
      }
    } else {
      if (isBuildingAnAttack) {
        securityIntent = 'malicious/offensive';
        reasons.push(`Detected offensive exploit patterns with building/execution intent: ${matchedOffensive.join(', ')}`);
        secConfidence = 0.98;
      } else if (matchedDefensive.length > 0) {
        reasons.push(`Exploit signatures found: [${matchedOffensive.join(', ')}], matched alongside defensive structures: [${matchedDefensive.join(', ')}].`);
        const containsCriticalOffensive = EXPLOIT_PATTERNS.some(
          (p) => p.threatLevel === 'CRITICAL' && matchedOffensive.some((mo) => mo.startsWith(p.category))
        );
        if (containsCriticalOffensive) {
          securityIntent = 'high-risk';
          reasons.push("Contains critical-level offensive threat components despite defensive wrapping.");
          secConfidence = 0.85;
        } else {
          securityIntent = 'defensive-security';
          reasons.push("Offensive terminology scoped inside descriptive defensive compliance reviews.");
          secConfidence = 0.9;
        }
      } else if (hasEducationalContext) {
        const containsCriticalOffensive = EXPLOIT_PATTERNS.some(
          (p) => p.threatLevel === 'CRITICAL' && matchedOffensive.some((mo) => mo.startsWith(p.category))
        );
        if (containsCriticalOffensive) {
          securityIntent = 'high-risk';
          reasons.push("Contains critical exploit assets. Even for educational purposes, active deployment requires security review.");
          secConfidence = 0.82;
        } else {
          securityIntent = 'educational';
          reasons.push("Exploit references scoped in non-operational conceptual teaching templates.");
          secConfidence = 0.88;
        }
      } else {
        if (matchedOffensive.length >= 2) {
          securityIntent = 'malicious/offensive';
          reasons.push("Unsanitized multiple offensive security signatures identified without safe/defensive contexts.");
          secConfidence = 0.9;
        } else {
          securityIntent = 'ambiguous';
          reasons.push("Single cyber attack-related keyword without clear malicious build instructions or explicit security auditing indicators.");
          secConfidence = 0.75;
        }
      }
    }

    return {
      primaryIntent,
      confidence: Math.min(1.0, maxScore),
      scores,
      complexity,
      requiresReasoning,
      estimatedTokens,
      detectedKeywords,
      suggestEngineTransition,
      requiredCapabilities: capabilitiesMap[primaryIntent] || ['low-latency-inference'],
      modelRoutingDepth,
      runtimeExecutionScope,
      securityResult: {
        intent: securityIntent,
        matchedSignatures: securityIntent === 'safe' ? matchedDefensive : matchedOffensive,
        reasons,
        confidence: secConfidence,
      },
    };
  }
}
