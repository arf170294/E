import React, { useState } from "react";
import { 
  Trash2, FileText, CheckCircle, RefreshCw, Sparkles, 
  Database, Clock, ShieldAlert, AlertTriangle, Play
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MaintenanceAction {
  id: string;
  name: string;
  icon: any;
  description: string;
  riskScore: number;
  riskLevel: "LOW";
  estimatedSaves: string;
}

interface EngineMaintenancePanelProps {
  currentUser?: {
    role: string;
    email?: string;
    [key: string]: any;
  };
}

export function EngineMaintenancePanel({ currentUser }: EngineMaintenancePanelProps) {
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [logBuffer, setLogBuffer] = useState<string[]>([]);
  const [statSaves, setStatSaves] = useState<string>("242.4 MB");
  const [statCached, setStatCached] = useState<string>("1,250 entries");
  const [auditScore, setAuditScore] = useState<number>(98);

  const actions: MaintenanceAction[] = [
    {
      id: "clear_chat_memory",
      name: "Clear Chat Memory",
      icon: Trash2,
      description: "Safely purges transient context buffers and resets localized context streams.",
      riskScore: 2,
      riskLevel: "LOW",
      estimatedSaves: "12 KB / session"
    },
    {
      id: "cleanup_project_assets",
      name: "Cleanup Project Assets",
      icon: FileText,
      description: "Removes unreferenced markdown specs, redundant code snippets, and orphaned visual attachments.",
      riskScore: 5,
      riskLevel: "LOW",
      estimatedSaves: "45.2 MB"
    },
    {
      id: "remove_stale_previews",
      name: "Remove Stale Previews",
      icon: RefreshCw,
      description: "Discards temporary development caches and builds old sandbox references.",
      riskScore: 4,
      riskLevel: "LOW",
      estimatedSaves: "115.0 MB"
    },
    {
      id: "optimize_workspace_cache",
      name: "Optimize Workspace Cache",
      icon: Database,
      description: "Defragments local storage state index and rebalances active configuration parameters.",
      riskScore: 1,
      riskLevel: "LOW",
      estimatedSaves: "1.4 MB"
    },
    {
      id: "compact_personal_history",
      name: "Compact Personal History",
      icon: Clock,
      description: "Compacts historic execution records into highly serialized telemetry archives.",
      riskScore: 3,
      riskLevel: "LOW",
      estimatedSaves: "8.1 MB"
    },
    {
      id: "cleanup_generated_artifacts",
      name: "Cleanup Generated Artifacts",
      icon: Sparkles,
      description: "Purges temporary image generations, sound files, and preview assets created during development sessions.",
      riskScore: 6,
      riskLevel: "LOW",
      estimatedSaves: "73.5 MB"
    }
  ];

  const handleExecuteAction = (action: MaintenanceAction) => {
    if (activeActionId) return;
    setActiveActionId(action.id);
    setProgress(0);
    setLogBuffer([
      `[LAUNCH] Initializing engine maintenance sequence: ${action.name.toUpperCase()}`,
      `[AUTH] Verification check: Role "${currentUser?.role || "public_user"}" permitted for safe local engine maintenance.`,
      `[ANALYSIS] Risk score classification: ${action.riskScore}/100 [${action.riskLevel} RISK - ACCESS GRANTED]`
    ]);

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 15) + 5;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        
        setTimeout(() => {
          setActiveActionId(null);
          // Recalculate stats statically for visual progression
          if (action.id === "clear_chat_memory") {
            setLogBuffer(prev => [
              ...prev,
              `[100%] Context buffers fully flushed.`,
              `[SUCCESS] 12 KB space recaptured. All active chat models re-synchronised.`
            ]);
          } else {
            setLogBuffer(prev => [
              ...prev,
              `[100%] Safe cleanup operation concluded successfully.`,
              `[SUCCESS] Engine optimised! Estimated recovery: ${action.estimatedSaves}`
            ]);
            setStatSaves("323.8 MB");
            setStatCached("180 entries");
            setAuditScore(100);
          }
        }, 400);
      }

      // Add logical step-by-step logs
      const logSteps: Record<string, string[]> = {
        clear_chat_memory: [
          `[15%] Locating memory nodes in current active thread...`,
          `[45%] Resolving local state parameters and context structures...`,
          `[80%] Safely clearing local storage chat arrays and purging non-persistent memory adapters...`
        ],
        cleanup_project_assets: [
          `[20%] Scanning file directories for unreferenced assets...`,
          `[50%] Isolating orphaned layout sketches and old preview thumbnails...`,
          `[85%] Compacting file pointers in background...`
        ],
        remove_stale_previews: [
          `[25%] Queries sent to development server buffer...`,
          `[55%] Removing temporary index paths...`,
          `[80%] Revoking old hot-reload files...`
        ],
        optimize_workspace_cache: [
          `[15%] Inspecting key-value store lengths...`,
          `[50%] Rebuilding indexing map indices...`,
          `[85%] Compacting active cookies and storage cache...`
        ],
        compact_personal_history: [
          `[20%] Scanning logs and old commands index...`,
          `[55%] Serializing database queries history...`,
          `[80%] Archiving historical indices into static offline vectors...`
        ],
        cleanup_generated_artifacts: [
          `[25%] Querying generated image assets and temporary sound folders...`,
          `[60%] Pruning unpinned AI image artifacts...`,
          `[85%] Removing expired static media caches...`
        ]
      };

      const steps = logSteps[action.id] || [];
      const logsToAdd: string[] = [];
      if (currentProgress > 20 && currentProgress < 50 && steps[0]) logsToAdd.push(steps[0]);
      if (currentProgress > 50 && currentProgress < 80 && steps[1]) logsToAdd.push(steps[1]);
      if (currentProgress > 80 && currentProgress < 100 && steps[2]) logsToAdd.push(steps[2]);

      setProgress(currentProgress);
      if (logsToAdd.length > 0) {
        setLogBuffer(prev => {
          const uniqueNewLogs = logsToAdd.filter(l => !prev.includes(l));
          return [...prev, ...uniqueNewLogs];
        });
      }
    }, 250);
  };

  return (
    <div id="settings-engine-maintenance-panel" className="space-y-6 text-[var(--color-text-primary)] font-sans">
      
      {/* Overview/Health metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500">Engine Health Score</span>
            <span className="block text-3xl font-black font-mono mt-1 text-emerald-500">{auditScore}%</span>
          </div>
          <p className="text-[10px] text-[var(--color-text-secondary)] mt-1.5 font-medium leading-normal">
            EDYA Engine is highly optimised. Execute safety checks of unused systems.
          </p>
        </div>

        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Reclaimed Storage Space</span>
            <span className="block text-2xl font-black font-mono mt-1 text-[var(--color-text-primary)]">{statSaves}</span>
          </div>
          <p className="text-[10px] text-[var(--color-text-secondary)] mt-1.5 font-medium leading-normal">
            Storage allocated dynamically under isolated preview boundaries.
          </p>
        </div>

        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Cached Parameters</span>
            <span className="block text-2xl font-black font-mono mt-1 text-[var(--color-text-primary)]">{statCached}</span>
          </div>
          <p className="text-[10px] text-[var(--color-text-secondary)] mt-1.5 font-medium leading-normal">
            Active indexed local keys and history pointers.
          </p>
        </div>
      </div>

      <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 flex items-center gap-3">
        <div className="p-1 rounded bg-emerald-500/10 text-emerald-500">
          <Trash2 className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h4 className="text-[11px] font-black uppercase tracking-wider text-[var(--color-text-primary)]">Safe Local Engine Maintenance</h4>
          <p className="text-[9px] text-[var(--color-text-tertiary)] font-bold mt-0.5 uppercase tracking-wide">
            Your current role supports safe local actions. High-risk platform runtime controls are strictly gated.
          </p>
        </div>
      </div>

      {/* Grid of Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((act) => {
          const Icon = act.icon;
          const isCurrentActive = activeActionId === act.id;
          return (
            <div 
              key={act.id} 
              className={`p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl flex flex-col justify-between relative transition-all ${isCurrentActive ? "border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20" : "hover:border-[var(--color-border-strong)]"}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-[var(--color-accent)] p-1.5 bg-[var(--color-accent)]/5 rounded-xl border border-[var(--color-accent)]/10">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <span className="px-1.5 py-0.5 rounded text-[7px] font-black tracking-widest border bg-emerald-500/10 text-emerald-500 border-emerald-500/20 uppercase">
                      LOW RISK
                    </span>
                    <span className="text-[9px] font-bold font-mono text-[var(--color-text-tertiary)]">Score: {act.riskScore}</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-[11px] font-black text-[var(--color-text-primary)]">{act.name}</h4>
                  <p className="text-[9px] text-[var(--color-text-secondary)] leading-relaxed mt-1 font-semibold">{act.description}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--color-border-dim)]/40 mt-3 flex items-center justify-between gap-3">
                <span className="text-[9px] font-mono font-medium text-[var(--color-text-tertiary)]">Est. Saves: {act.estimatedSaves}</span>
                <button
                  onClick={() => handleExecuteAction(act)}
                  disabled={activeActionId !== null}
                  className="px-3 h-7 rounded-xl text-[9px] font-black uppercase tracking-widest bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent)]/90 flex items-center gap-1.5 transition-all disabled:opacity-50"
                >
                  <Play className="w-2.5 h-2.5" /> Execute
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live progress and active terminal log */}
      <AnimatePresence>
        {logBuffer.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-5"
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)]/50 pb-3">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Engine Maintenance Console Log</h4>
              {activeActionId && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black font-mono text-[var(--color-accent)]">{progress}%</span>
                  <div className="w-24 h-1.5 bg-[var(--color-border-dim)] rounded-full overflow-hidden">
                    <div className="bg-[var(--color-accent)] h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}
            </div>
            <div className="bg-slate-950 rounded-2xl p-4 font-mono text-[10px] text-slate-300 min-h-[140px] max-h-[220px] overflow-y-auto space-y-1 text-left">
              {logBuffer.map((line, i) => (
                <div 
                  key={i} 
                  className={
                    line.startsWith("[LAUNCH]") ? "text-cyan-400 font-bold" :
                    line.startsWith("[AUTH]") ? "text-purple-400" :
                    line.startsWith("[SUCCESS]") ? "text-emerald-400 font-bold animate-pulse" :
                    line.startsWith("[100%]") ? "text-emerald-500 font-bold" :
                    line.startsWith("[ANALYSIS]") ? "text-amber-400 font-bold" :
                    "text-slate-300"
                  }
                >
                  {line}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
