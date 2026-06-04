import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { OperationalDetectionOrchestrator } from '../../services/operationalDetection/OperationalDetectionOrchestrator';
import { OperationalDetectionEventBus } from '../../services/operationalDetection/OperationalDetectionEventBus';
import { DetectionAnomaly, HealthMetrics } from '../../services/operationalDetection/types';
import { publicBetaUsageGovernor } from '../../services/PublicBetaUsageGovernor';

export interface AutonomousLock {
  sessionId: string;
  goalMarkdown: string;
  ownerId: string;
  ownerName: string;
  ownerRole: string;
  ownerEmail: string;
  queueCount: number;
  elapsedSeconds: number;
  startedAt: string;
  updatedAt: string;
}

export interface TimeoutWarning {
  level: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: string;
}

export interface HostPressure {
  cpuUtilizationPercentage: number;
  memoryUsagePercentage: number;
  queueDepth: number;
  websocketConnections: number;
  runtimeLatencyMs: number;
  pressureState: 'nominal' | 'elevated' | 'critical';
}

export interface TimeoutConfig {
  maxActiveRuntimeSeconds: number;
  maxInactivitySeconds: number;
}

export interface SuperAdminConfig {
  maxConcurrentWorkflows: number;
  maxActiveRuntimeSessions: number;
  queueSaturationThreshold: number;
  websocketPressureThreshold: number;
  scalingCap: number;
}

export interface EstimatedProgress {
  completionPercentage: number;
  timeRemainingSeconds: number;
  currentPhase: string;
  isRecovering: boolean;
}

interface AutonomousExecutionContextProps {
  activeLock: AutonomousLock | null;
  allLocks: AutonomousLock[];
  pendingQueue: any[];
  warnings: TimeoutWarning[];
  pressureMetrics: HostPressure | null;
  timeoutConfig: TimeoutConfig | null;
  superAdminConfig: SuperAdminConfig | null;
  workflowState: any | null;
  agents: any[];
  sseStatus: 'connected' | 'reconnecting' | 'failed';
  progressInfo: EstimatedProgress;
  statusMessage: string;
  setStatusMessage: (msg: string) => void;
  fetchState: () => Promise<void>;
  dispatchGoal: (goal: string, mode: string, user: any, queueNext: boolean) => Promise<any>;
  executeAction: (action: string, options?: any) => Promise<boolean>;
  clearQueue: () => Promise<void>;
  reconfigureGovernance: (timeoutParams: Partial<TimeoutConfig>, adminParams: Partial<SuperAdminConfig>) => Promise<void>;
  
  // Operational Detection Additions
  detections: DetectionAnomaly[];
  health: HealthMetrics;
  ignoreDetection: (id: string) => void;
}

const AutonomousExecutionContext = createContext<AutonomousExecutionContextProps | undefined>(undefined);

export const AutonomousExecutionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeLock, setActiveLock] = useState<AutonomousLock | null>(null);
  const [allLocks, setAllLocks] = useState<AutonomousLock[]>([]);
  const [pendingQueue, setPendingQueue] = useState<any[]>([]);
  const [warnings, setWarnings] = useState<TimeoutWarning[]>([]);
  const [pressureMetrics, setPressureMetrics] = useState<HostPressure | null>(null);
  const [timeoutConfig, setTimeoutConfig] = useState<TimeoutConfig | null>(null);
  const [superAdminConfig, setSuperAdminConfig] = useState<SuperAdminConfig | null>(null);
  const [workflowState, setWorkflowState] = useState<any | null>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [sseStatus, setSseStatus] = useState<'connected' | 'reconnecting' | 'failed'>('connected');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Operational state
  const [detections, setDetections] = useState<DetectionAnomaly[]>([]);
  const [health, setHealth] = useState<HealthMetrics>({
    runtimeStability: 100,
    memoryGovernance: 100,
    orchestrationConsistency: 100,
    dependencyHealth: 100,
    websocketStability: 100,
    cleanupDebt: 10,
    previewStability: 100,
    executionReliability: 100,
    overallScore: 98
  });

  const sseRef = useRef<EventSource | null>(null);

  const fetchState = async () => {
    try {
      const res = await fetch('/api/autonomous/state', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data) {
          if ('activeLock' in data) {
            setActiveLock(data.activeLock);
          } else {
            setActiveLock(null);
          }
          if ('allLocks' in data) setAllLocks(data.allLocks || []);
          if ('pendingQueue' in data) setPendingQueue(data.pendingQueue || []);
          if ('warnings' in data) setWarnings(data.warnings || []);
          if ('pressureMetrics' in data) setPressureMetrics(data.pressureMetrics);
          if ('timeoutConfig' in data) setTimeoutConfig(data.timeoutConfig);
          if ('superAdminConfig' in data) setSuperAdminConfig(data.superAdminConfig);
          if ('state' in data) setWorkflowState(data.state || null);
          if ('agents' in data) setAgents(data.agents || []);

          // Sync Telemetry with Operational Detection Orchestrator
          OperationalDetectionOrchestrator.updateTelemetry({
            memoryPercent: data.pressureMetrics?.memoryUsagePercentage || 40,
            latencyMs: data.pressureMetrics?.runtimeLatencyMs || 6,
            sseStatus: sseStatus,
            activeLock: data.activeLock,
            pendingQueueCount: data.pendingQueue?.length || 0,
            warningsCount: data.warnings?.length || 0
          });
        }
      }
    } catch (e) {
      console.warn("[Global Autonomous Consumer] Failed to sync core lock state:", e);
    }
  };


  useEffect(() => {
    // Perform initial state boot fetch
    fetchState();

    // Start background Operational Detection Loop & Subscriptions
    OperationalDetectionOrchestrator.startObservationLoop();
    
    const unsubscribeDetections = OperationalDetectionEventBus.subscribeDetections((newDetections) => {
      setDetections(newDetections);
    });

    const unsubscribeHealth = OperationalDetectionEventBus.subscribeHealth((newHealth) => {
      setHealth(newHealth);
    });

    // Setup authoritative SSE Listener
    let sse: EventSource | null = null;
    const initSSE = () => {
      try {
        if (sseRef.current) {
          sseRef.current.close();
        }
        sse = new EventSource('/api/autonomous/stream');
        sseRef.current = sse;
        setSseStatus('connected');

        sse.onopen = () => {
          setSseStatus('connected');
        };

        sse.onmessage = (event) => {
          try {
            const payload = JSON.parse(event.data);
            // Auto-trigger synchronisation upon relevant lock structural transformations
            if (
              payload.channel === 'SecurityWorker' || 
              payload.channel === 'TimeoutGovernor' || 
              payload.channel === 'ResourcePressure' ||
              payload.topic === 'system_reset' ||
              payload.type === 'lifecycle' ||
              payload.type === 'governance'
            ) {
              fetchState();
            }

            if (payload.topic === 'warning' || payload.topic === 'critical') {
              setWarnings(prev => {
                const matches = prev.some(w => w.message === payload.payload);
                if (matches) return prev;
                return [
                  ...prev,
                  {
                    level: payload.topic,
                    message: payload.payload || 'Warning issue reported',
                    timestamp: new Date().toISOString()
                  }
                ].slice(-4);
              });
            }
          } catch (err) {
            // Silent parse failure
          }
        };

        sse.onerror = () => {
          console.warn("[Global Autonomous SSE] Socket offline or disconnected. Re-connecting...");
          setSseStatus('reconnecting');
          // Self-heal SSE connection after a structural delay
          setTimeout(initSSE, 6000);
        };
      } catch (err) {
        console.error("[Autonomous Context SSE Initialisation Error]:", err);
        setSseStatus('failed');
      }
    };

    initSSE();

    // Set polling fallbacks for elapsed clock calculations & absolute sync
    const stateInterval = setInterval(() => {
      fetchState();
    }, 3000);

    return () => {
      if (sse) sse.close();
      clearInterval(stateInterval);
      unsubscribeDetections();
      unsubscribeHealth();
      OperationalDetectionOrchestrator.stopObservationLoop();
    };
  }, []);

  const ignoreDetection = (id: string) => {
    setDetections(prev => {
      const updated = prev.map(d => d.id === id ? { ...d, ignored: true } : d);
      // Immediately calculate health from updated
      import('../../services/operationalDetection/WorkspaceOperationalHealthScore').then(({ WorkspaceOperationalHealthScore }) => {
        const h = WorkspaceOperationalHealthScore.calculateHealth(updated);
        setHealth(h);
      });
      return updated;
    });
  };


  const dispatchGoal = async (goal: string, mode: string, user: any, queueNext: boolean) => {
    try {
      // Apply Public Beta Usage Governor checks before initiating any workspace executions
      const activeUserRole = user?.role || 'public_user';
      const activeUserId = user?.id || 'anonymous';
      
      const limitCheck = publicBetaUsageGovernor.evaluateAndCheckAutonomous(activeUserId, activeUserRole);
      if (!limitCheck.allowed) {
        throw new Error(`${limitCheck.errorTitle || "Autonomous Task Limit Reached"}\n\n${limitCheck.error || "Public beta users may run one autonomous task per day."}`);
      }

      setStatusMessage('Requesting workspace authorisation lock...');
      const res = await fetch('/api/autonomous/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, mode, user, queueNext })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to trigger goal dispatch');
      }

      // Record successful execution
      publicBetaUsageGovernor.recordAutonomousTaskStart(activeUserId, activeUserRole);

      if (data.status === 'queued') {
        setStatusMessage(`QUEUED SUCCESS: Goal has been appended to upcoming list in position #${pendingQueue.length + 1}.`);
      } else {
        setStatusMessage('Lease Lock acquired successfully! Autonomous compilation loops started.');
      }
      setTimeout(() => setStatusMessage(''), 4500);
      await fetchState();
      return data;
    } catch (err: any) {
      setStatusMessage(`BLOCKED: ${err.message}`);
      setTimeout(() => setStatusMessage(''), 6000);
      throw err;
    }
  };

  const executeAction = async (action: string, options?: any) => {
    try {
      const res = await fetch('/api/autonomous/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...options })
      });
      if (res.ok) {
        await fetchState();
        return true;
      }
      return false;
    } catch (err) {
      console.warn("Operational action invocation failed:", err);
      return false;
    }
  };

  const clearQueue = async () => {
    await executeAction('clear-pending');
  };

  const reconfigureGovernance = async (timeoutParams: Partial<TimeoutConfig>, adminParams: Partial<SuperAdminConfig>) => {
    await executeAction('reconfigure-governance', { timeoutParams, superAdminParams: adminParams });
  };

  // -----------------------------------------------------------------
  // Adaptive Completion & Progress Estimation Engine
  // -----------------------------------------------------------------
  const getAdaptiveProgress = (): EstimatedProgress => {
    let completionPercentage = 0;
    let timeRemainingSeconds = 0;
    let currentPhase = 'System Dormant';
    let isRecovering = sseStatus === 'reconnecting';

    if (activeLock) {
      currentPhase = 'Initialising Autonomous Thread';
      const totalTasks = workflowState?.tasks?.length || 0;
      const completedTasks = workflowState?.tasks?.filter((t: any) => t.status === 'completed')?.length || 0;
      const failedTasks = workflowState?.tasks?.filter((t: any) => t.status === 'failed')?.length || 0;
      
      if (totalTasks > 0) {
        const finishedRatio = (completedTasks + failedTasks * 0.5) / totalTasks;
        completionPercentage = Math.round(finishedRatio * 80); // cap at 80% if there is stuff executing
        
        const runningTask = workflowState?.tasks?.find((t: any) => t.status === 'processing');
        if (runningTask) {
          currentPhase = `Executing: ${runningTask.title}`;
        } else if (completedTasks === totalTasks) {
          currentPhase = 'Consolidating workspace artifacts & deployment testing';
          completionPercentage = 95;
        } else {
          currentPhase = 'Synthesizing objective task structures...';
        }
      } else {
        completionPercentage = 15;
      }

      // Layer in agent thinking state and metrics to keep the progress organic and professional
      if (agents && agents.length > 0) {
        const activeAgent = agents.find((a: any) => a.status !== 'idle');
        if (activeAgent) {
          if (activeAgent.status === 'thinking') {
            currentPhase = `${activeAgent.name || activeAgent.role}: Structuring models logic...`;
            completionPercentage = Math.min(97, completionPercentage + 3);
          } else if (activeAgent.status === 'writing_code') {
            currentPhase = `${activeAgent.name || activeAgent.role}: Writing responsive code layouts...`;
            completionPercentage = Math.min(97, completionPercentage + 6);
          } else if (activeAgent.status === 'testing') {
            currentPhase = `${activeAgent.name || activeAgent.role}: Conducting validation test assertions...`;
            completionPercentage = Math.min(97, completionPercentage + 8);
          } else if (activeAgent.status === 'recovering') {
            currentPhase = `Self-healing: Active error remediation & code correction loops...`;
            isRecovering = true;
          }
        }
      }

      // Adaptive Time Estimate
      const elapsed = activeLock.elapsedSeconds || 0;
      const maxSec = timeoutConfig?.maxActiveRuntimeSeconds || 180;
      const baseRemaining = Math.max(12, maxSec - elapsed);
      
      let scaleMultiplier = 1.0;
      if (pressureMetrics) {
        if (pressureMetrics.pressureState === 'elevated') {
          scaleMultiplier = 1.25;
        } else if (pressureMetrics.pressureState === 'critical') {
          scaleMultiplier = 1.75;
        }
      }
      if (isRecovering) {
        scaleMultiplier *= 1.4;
      }
      
      timeRemainingSeconds = Math.round(baseRemaining * scaleMultiplier);
    }

    return {
      completionPercentage,
      timeRemainingSeconds,
      currentPhase,
      isRecovering
    };
  };

  const progressInfo = getAdaptiveProgress();

  return (
    <AutonomousExecutionContext.Provider
      value={{
        activeLock,
        allLocks,
        pendingQueue,
        warnings,
        pressureMetrics,
        timeoutConfig,
        superAdminConfig,
        workflowState,
        agents,
        sseStatus,
        progressInfo,
        statusMessage,
        setStatusMessage,
        fetchState,
        dispatchGoal,
        executeAction,
        clearQueue,
        reconfigureGovernance,
        
        // Expose operational detections & score
        detections,
        health,
        ignoreDetection
      }}
    >
      {children}
    </AutonomousExecutionContext.Provider>
  );
};

export const useAutonomousExecution = () => {
  const context = useContext(AutonomousExecutionContext);
  if (context === undefined) {
    throw new Error('useAutonomousExecution must be used inside an AutonomousExecutionProvider');
  }
  return context;
};
