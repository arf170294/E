import React from 'react';
import { useAutonomousExecution } from '../runtime/model-routing/AutonomousExecutionProvider';
import { 
  Play, Cpu, Activity, Clock, Shield, Database, AlertTriangle, 
  CheckCircle, Zap, Layers, RefreshCw, XCircle, Users, BarChart2
} from 'lucide-react';

export const ActiveAutonomousWorkflowPanel: React.FC = () => {
  const { 
    activeLock, 
    pendingQueue, 
    warnings, 
    pressureMetrics, 
    timeoutConfig, 
    workflowState, 
    agents, 
    sseStatus, 
    progressInfo,
    executeAction
  } = useAutonomousExecution();

  if (!activeLock) {
    return (
      <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl text-center h-full flex flex-col justify-center items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
          <Cpu className="w-6 h-6 animate-pulse" />
        </div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
          Autonomous Engine Dormant
        </h3>
        <p className="text-[10px] text-[var(--color-text-tertiary)] max-w-xs leading-normal">
          No exclusive executing threads are compiling currently. Use the input console below to trigger a task.
        </p>
      </div>
    );
  }

  // Count standard details
  const totalTasks = workflowState?.tasks?.length || 0;
  const completedTasks = workflowState?.tasks?.filter((t: any) => t.status === 'completed')?.length || 0;
  const processingTasks = workflowState?.tasks?.filter((t: any) => t.status === 'processing')?.length || 0;
  const failedTasks = workflowState?.tasks?.filter((t: any) => t.status === 'failed')?.length || 0;

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-2xl shadow-xl overflow-hidden flex flex-col h-full animate-in fade-in zoom-in duration-300">
      
      {/* Header telemetry ribbon */}
      <div className="bg-indigo-950 p-4 border-b border-indigo-500/20 text-white flex flex-col gap-2 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] uppercase font-black tracking-widest text-indigo-300">
              Active Executive Lock Thread
            </span>
          </div>

          <span className="text-[9px] font-mono bg-indigo-500/25 border border-indigo-500/50 p-0.5 px-2 rounded-lg text-indigo-200">
            {sseStatus === 'connected' ? '⚡ LIVE SYNC' : '🔄 AUTO-RECOVER'}
          </span>
        </div>

        <h2 className="text-xs font-bold leading-tight select-all text-indigo-100 font-sans tracking-tight pr-6 mt-1 text-left">
          "{activeLock.goalMarkdown}"
        </h2>

        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[8.5px] font-mono text-zinc-300 uppercase">
          <span>Owner: <strong className="text-white">{activeLock.ownerName} ({activeLock.ownerRole})</strong></span>
          <span>•</span>
          <span>Elapsed: <strong className="text-white">{activeLock.elapsedSeconds}s</strong></span>
          <span>•</span>
          <span>Timeout: <strong className="text-white">{timeoutConfig?.maxActiveRuntimeSeconds || 180}s</strong></span>
          {pendingQueue.length > 0 && (
            <>
              <span>•</span>
              <span className="text-amber-300">Queue Position: <strong>#1 of {pendingQueue.length}</strong></span>
            </>
          )}
        </div>
      </div>

      {/* Main inner details container */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
        
        {/* Progress Display */}
        <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-3.5 flex flex-col gap-2 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-secondary)] tracking-wider">
              Calculated Completion Estimations
            </span>
            <span className="text-xs font-black font-mono text-indigo-500 dark:text-indigo-400">
              {progressInfo.completionPercentage}%
            </span>
          </div>

          {/* Graphical Progress Fill */}
          <div className="relative w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500 ease-out"
              style={{ width: `${progressInfo.completionPercentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold mt-0.5">
            <span className="text-indigo-400 max-w-[200px] truncate">{progressInfo.currentPhase}</span>
            <span>~{progressInfo.timeRemainingSeconds}s estimated remaining</span>
          </div>
        </div>

        {/* Host pressure monitor indicators */}
        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-3 flex flex-col gap-1">
            <div className="flex items-center gap-1 text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider">
              <Cpu className="w-3.5 h-3.5 text-zinc-400 shrink-0" /> Host Utilizations
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-sm font-black font-mono text-[var(--color-text-primary)]">
                {pressureMetrics?.cpuUtilizationPercentage || 12}%
              </span>
              <span className="text-[7.5px] font-bold text-[var(--color-text-tertiary)] uppercase">CPU load</span>
            </div>
            {pressureMetrics && (
              <span className={`text-[7px] font-extrabold uppercase mt-1 tracking-wider ${
                pressureMetrics.pressureState === 'critical' ? 'text-red-400' :
                pressureMetrics.pressureState === 'elevated' ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                ● State: {pressureMetrics.pressureState}
              </span>
            )}
          </div>

          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-3 flex flex-col gap-1">
            <div className="flex items-center gap-1 text-[8.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-wider">
              <Database className="w-3.5 h-3.5 text-zinc-400 shrink-0" /> Memory Pressure
            </div>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-sm font-black font-mono text-[var(--color-text-primary)]">
                {pressureMetrics?.memoryUsagePercentage || 38}%
              </span>
              <span className="text-[7.5px] font-bold text-[var(--color-text-tertiary)] uppercase">Memory usage</span>
            </div>
            <span className="text-[7px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-wider mt-1 font-mono">
              ↕ {pressureMetrics?.runtimeLatencyMs || 4}ms response rate
            </span>
          </div>
        </div>

        {/* Task lists & state breakdown */}
        <div className="flex flex-col gap-2 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-secondary)] tracking-wider select-none">
              Decomposed Objective Pipelines ({completedTasks}/{totalTasks})
            </span>
            <div className="flex items-center gap-2 text-[7.5px] font-mono uppercase text-[var(--color-text-tertiary)]">
              {failedTasks > 0 && <span className="text-red-400 font-bold">{failedTasks} Failed</span>}
              {processingTasks > 0 && <span className="text-blue-400 font-bold">{processingTasks} Processing</span>}
              {completedTasks > 0 && <span className="text-emerald-400 font-bold">{completedTasks} Done</span>}
            </div>
          </div>

          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-1.5 flex flex-col gap-1 max-h-[160px] overflow-y-auto custom-scrollbar">
            {workflowState?.tasks && workflowState.tasks.length > 0 ? (
              workflowState.tasks.map((task: any) => (
                <div 
                  key={task.id} 
                  className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 text-left ${
                    task.status === 'processing' ? 'bg-blue-500/15 border-blue-500/30' :
                    task.status === 'completed' ? 'bg-emerald-500/10 border-emerald-500/15' :
                    task.status === 'failed' ? 'bg-red-500/10 border-red-500/20' :
                    'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] opacity-70'
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9.5px] font-bold text-[var(--color-text-primary)] leading-tight">
                      {task.title}
                    </span>
                    <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold">
                      {task.actionType} • Priority {task.priority}
                    </span>
                  </div>

                  <div className="shrink-0 flex items-center">
                    {task.status === 'completed' && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                    {task.status === 'processing' && <RefreshCw className="w-3.5 h-3.5 text-blue-400 animate-spin" />}
                    {task.status === 'failed' && <XCircle className="w-3.5 h-3.5 text-red-400" />}
                    {task.status === 'pending' && <Clock className="w-3.5 h-3.5 text-zinc-400" />}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-[9px] text-[var(--color-text-tertiary)] italic">
                Awaiting objective decomposition maps...
              </div>
            )}
          </div>
        </div>

        {/* Collaborating multi-agents monitor */}
        <div className="flex flex-col gap-2 text-left">
          <span className="text-[9px] font-black uppercase text-[var(--color-text-secondary)] tracking-wider select-none">
            Workspace Collaborator Agents ({agents?.length || 0})
          </span>

          <div className="grid grid-cols-2 gap-2">
            {agents && agents.length > 0 ? (
              agents.map((agent: any) => (
                <div 
                  key={agent.id}
                  className={`p-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg flex items-center gap-2 text-left ${
                    agent.status !== 'idle' ? 'bg-indigo-500/5 border-indigo-500/20' : ''
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <Users className={`w-3 h-3 ${agent.status !== 'idle' ? 'text-indigo-400' : 'text-zinc-500'}`} />
                  </div>
                  <div className="flex flex-col gap-0.5 truncate">
                    <span className="text-[9px] font-bold text-[var(--color-text-primary)] truncate">
                      {agent.name}
                    </span>
                    <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase font-bold truncate">
                      {agent.role} • {agent.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center text-[9px] text-[var(--color-text-tertiary)] italic p-2.5">
                No active agent registry.
              </div>
            )}
          </div>
        </div>

        {/* Governance alerts & warning history log */}
        {warnings.length > 0 && (
          <div className="flex flex-col gap-1.5 text-left">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-secondary)] tracking-wider select-none">
              Governance Monitor Ledger
            </span>
            <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-2.5 flex flex-col gap-1.5">
              {warnings.slice(-3).map((w, index) => (
                <div key={index} className="flex gap-2 text-[8.5px] leading-tight text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-extrabold uppercase text-[7.5px] text-amber-400">
                      {w.level} Warning Alert At {new Date(w.timestamp).toLocaleTimeString()}
                    </span>
                    <span>{w.message}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending goals queue */}
        {pendingQueue.length > 0 && (
          <div className="flex flex-col gap-2 text-left">
            <span className="text-[9px] font-black uppercase text-[var(--color-text-secondary)] tracking-wider flex items-center gap-1">
              <Layers className="w-3 h-3 text-indigo-400" /> Upcoming Goals Pipeline ({pendingQueue.length})
            </span>

            <div className="flex flex-col gap-1.5">
              {pendingQueue.map((item: any, idx: number) => (
                <div key={idx} className="p-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between text-[8px] font-bold">
                  <div className="flex flex-col text-left gap-0.5 truncate pl-1">
                    <span className="text-[9px] text-[var(--color-text-primary)] truncate">
                      "{item.goal}"
                    </span>
                    <span className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase">
                      Position #{idx + 1} • Owner: {item.user?.name || 'Simulation User'}
                    </span>
                  </div>
                  <span className="shrink-0 px-1.5 py-0.5 bg-indigo-505/10 bg-indigo-500/10 text-indigo-400 rounded-md font-mono uppercase tracking-wider text-[7px]">
                    QUEUED
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
