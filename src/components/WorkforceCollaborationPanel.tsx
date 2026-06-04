import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  MessageSquare, 
  Layers, 
  Zap, 
  Send, 
  Bot, 
  User, 
  Database,
  ShieldCheck, 
  Activity, 
  Play, 
  Plus, 
  Clock, 
  Terminal, 
  Briefcase, 
  CheckCircle2, 
  HelpCircle,
  TrendingUp,
  Cpu,
  Unplug,
  AlertTriangle,
  FileCode,
  Gauge,
  X,
  Sparkles
} from 'lucide-react';
import { CollaborativeOrchestrationEngine, CollaboratorActor, SharedSessionTask, LiveMessage } from '../runtime/collaboration/collaborationEngine';
import { WorkforceProject } from '../types/governance';
import { Badge } from './shared/DataTable';

interface WorkforceCollaborationPanelProps {
  activeProject: WorkforceProject;
  currentUser: { id: string; name: string; role: string };
}

export const WorkforceCollaborationPanel: React.FC<WorkforceCollaborationPanelProps> = ({
  activeProject,
  currentUser
}) => {
  const engine = CollaborativeOrchestrationEngine.getInstance();

  // state
  const [actors, setActors] = useState<CollaboratorActor[]>([]);
  const [tasks, setTasks] = useState<SharedSessionTask[]>([]);
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks' | 'actors'>('chat');

  // stats state
  const [cycles, setCycles] = useState(1);
  const [throughput, setThroughput] = useState(254);
  const [consensusRate, setConsensusRate] = useState(99.4);
  const [selectedActorId, setSelectedActorId] = useState<string | null>(null);

  // New task builder state
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskComplexity, setNewTaskComplexity] = useState<'low' | 'medium' | 'high'>('medium');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Synchronize state with engine instance
  const syncState = () => {
    setActors([...engine.getActors()]);
    setTasks([...engine.getTasks()]);
    setMessages([...engine.getChatFeed()]);
  };

  useEffect(() => {
    syncState();

    // Minor simulation ticks to show active multi-agent life
    const interval = setInterval(() => {
      setCycles(prev => prev + 1);
      setThroughput(prev => Math.max(120, Math.min(480, prev + Math.floor(Math.random() * 21) - 10)));
      syncState();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Auto scroll to chat bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  // Handle human message send & trigger realistic multi-agent responses
  const handleSendMessage = () => {
    if (!inputMsg.trim()) return;

    // 1. Post human message
    const senderName = currentUser.name || 'Human SRE Operator';
    engine.postMessage(senderName, inputMsg.trim());
    setInputMsg('');
    syncState();

    // 2. Simulate smart Multi-Agent replies
    setIsTyping('SRE Co-Pilot');
    setTimeout(() => {
      // First reply from SRE bot
      const responseOption = [
        "Analyzing instruction tokens. Verifying thread safety bounds for External Workspace connectors.",
        "Initiating trace-routines across nodes. AST security scan has registered optimal coverage.",
        "That lines up with active telemetry workloads. Directing RuntimeHealthAgent to perform a brief handshake sequence.",
        "Governance checklist matches current operational parameters. I am locking this task scope to prevent drift."
      ];
      const selectedResponse = responseOption[Math.floor(Math.random() * responseOption.length)];
      engine.postMessage('lead-sre-bot@edya.io', selectedResponse);
      setIsTyping(null);
      syncState();

      // Second reply from an autonomous agent
      setTimeout(() => {
        setIsTyping('RuntimeHealthAgent');
        setTimeout(() => {
          const agentOption = [
            "Handshake verified! External API rate limiting parameters configured. Jitter backoff settled at 12ms.",
            "Database trace scan completed successfully. No critical anomalies or lock conflicts reported on node registries.",
            "Task conditions matched. Operational sandbox compiled with zero-leak confirmation.",
            "VPC endpoints successfully secured against latest AST check bounds. Proceeding with standby tasks."
          ];
          const agentResponse = agentOption[Math.floor(Math.random() * agentOption.length)];
          engine.postMessage('RuntimeHealthAgent', agentResponse, 'success');
          setIsTyping(null);
          syncState();
        }, 1500);
      }, 1000);

    }, 2000);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    engine.addTask({
      title: newTaskTitle.trim(),
      assignedTo: newTaskAssignee || 'lead-sre-bot@edya.io',
      complexity: newTaskComplexity,
      workflowContextId: 'wf-general-coord'
    });

    setNewTaskTitle('');
    setNewTaskAssignee('');
    setShowAddTaskModal(false);
    syncState();
  };

  const handleToggleTaskStatus = (id: string, currentStatus: SharedSessionTask['status']) => {
    const nextStatusMap: Record<SharedSessionTask['status'], SharedSessionTask['status']> = {
      'pending': 'in_progress',
      'in_progress': 'completed',
      'completed': 'pending'
    };
    engine.setTaskStatus(id, nextStatusMap[currentStatus]);
    syncState();
  };

  const renderVisualMetricChart = () => {
    // Elegant custom reactive area SVG chart tracking multi-agent thread capacity
    return (
      <div className="h-44 w-full relative border border-[var(--color-border-dim)]/50 rounded-2xl bg-[var(--color-bg-primary)]/40 p-4 flex flex-col justify-end">
        <div className="absolute top-3 left-4 flex gap-4 font-mono text-[8px] text-[var(--color-text-tertiary)]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-0.5 bg-[var(--color-accent)]" />
            CONVERSATION TELEMETRY (MSG/M)
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-0.5 bg-indigo-500 animate-pulse" />
            COLLABORATION JITTER
          </span>
        </div>

        {/* Custom SVG Line drawing */}
        <div className="flex-1 w-full flex items-end">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 400 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="collabChartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <line x1="0" y1="20" x2="400" y2="20" stroke="var(--color-border-dim)" strokeWidth="0.5" strokeDasharray="3,3" />
            <line x1="0" y1="50" x2="400" y2="50" stroke="var(--color-border-dim)" strokeWidth="0.5" strokeDasharray="3,3" />
            <line x1="0" y1="80" x2="400" y2="80" stroke="var(--color-border-dim)" strokeWidth="0.5" strokeDasharray="3,3" />

            {/* Area Path */}
            <path 
              d={`M 0 100 L 0 65 L 50 45 L 100 85 L 150 35 L 200 70 L 250 50 L 300 90 L 350 40 L 400 60 L 400 100 Z`}
              fill="url(#collabChartGradient)"
            />

            {/* Trace path */}
            <path 
              d={`M 0 65 L 50 45 L 100 85 L 150 35 L 200 70 L 250 50 L 300 90 L 350 40 L 400 60`}
              fill="none" 
              stroke="var(--color-accent)" 
              strokeWidth="2.5" 
            />

            {/* Jitter reference line */}
            <path 
              d={`M 0 35 L 50 25 L 100 55 L 150 65 L 200 45 L 250 35 L 300 40 L 350 30 L 400 25`}
              fill="none" 
              stroke="#6366f1" 
              strokeWidth="1.2" 
              strokeDasharray="4,4"
            />
          </svg>
        </div>

        <div className="flex justify-between font-mono text-[8px] text-[var(--color-text-tertiary)] pt-2 border-t border-[var(--color-border-dim)]/40 mt-1 uppercase">
          <span>Buffer #1</span>
          <span>Buffer #2</span>
          <span>Buffer #3</span>
          <span>Latest Sync Frame ({cycles} Cycles)</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 relative select-none animate-in fade-in duration-300">
      
      {/* 20 RULES BANNER HEADER */}
      <div className="p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-4 font-mono text-[9px] text-[var(--color-text-tertiary)] flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            COORD SYSTEM: ACTIVE
          </span>
          <span>MUTEX LOCKS: SECURED</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[var(--color-border-dim)]">
          <div className="space-y-1">
            <h2 className="text-xl font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-2">
              <Users className="w-5 h-5 text-[var(--color-accent)]" />
              Agent Coordination & Collaboration Workspace
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)] font-medium">
              Multi-Agent negotiation pools, active execution chat feedback, and shared task backlogs synchronised in an isolated environment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] font-mono text-[10px] text-[var(--color-text-secondary)]">
              ACTIVE POOL: <span className="font-extrabold text-[var(--color-text-primary)] uppercase">{activeProject.name || 'PLATFORM'}</span>
            </div>
          </div>
        </div>

        {/* CORE STATS BOARD */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Collaborators Connected</span>
              <Users className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)] font-mono">
              {actors.length} <span className="text-xs text-[var(--color-text-tertiary)] font-normal">ACTORS</span>
            </div>
            <div className="mt-1.5 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>ACTIVE RATINGS</span>
              <span className="font-extrabold text-indigo-400">100% HEALTH</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Shared Backlog Tasks</span>
              <Layers className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)] font-mono">
              {tasks.filter(t => t.status !== 'completed').length} / {tasks.length} <span className="text-xs text-[var(--color-text-tertiary)] font-normal">REMAIN</span>
            </div>
            <div className="mt-1.5 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>SOLVED CAPACITY</span>
              <span className="font-extrabold text-emerald-400">
                {Math.round((tasks.filter(t => t.status === 'completed').length / (tasks.length || 1)) * 100)}% DONE
              </span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Communication Rate</span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)] font-mono">
              {throughput} <span className="text-xs text-[var(--color-text-tertiary)] font-normal">MSG/M</span>
            </div>
            <div className="mt-1.5 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>COMPRESSION RATIO</span>
              <span className="font-extrabold text-emerald-400">14.1x SAVES</span>
            </div>
          </div>

          <div className="p-4 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">Consensus Confidence</span>
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-black text-[var(--color-text-primary)] font-mono">
              {consensusRate.toFixed(1)}% <span className="text-xs text-[var(--color-text-tertiary)] font-normal">MATCH</span>
            </div>
            <div className="mt-1.5 text-[9px] font-mono text-[var(--color-text-tertiary)] flex justify-between">
              <span>GOVERNANCE PASS</span>
              <span className="font-extrabold text-amber-400">STABLE</span>
            </div>
          </div>
        </div>
      </div>

      {/* CORE INTERACTIVITY COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: ACTIVE ACTORS & TELEMETRY (GRID 4) */}
        <div className="lg:col-span-4 space-y-6 flex flex-col justify-start">
          
          {/* ACTOR DIRECTORY CARD */}
          <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)]/50">
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Collaboration Actors</h3>
                <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Connected mesh nodes in operational room</p>
              </div>
              <Badge variant="indigo">{actors.length} Active</Badge>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {actors.map(actor => {
                const isSelected = selectedActorId === actor.id;
                const isAgent = actor.role === 'Autonomous Agent';
                const isSre = actor.role === 'SRE Co-Pilot';
                
                return (
                  <div 
                    key={actor.id}
                    onClick={() => setSelectedActorId(isSelected ? null : actor.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected 
                        ? 'bg-[var(--color-bg-primary)] border-[var(--color-accent)]' 
                        : 'bg-[var(--color-bg-primary)]/40 border-[var(--color-border-dim)] hover:border-[var(--color-text-tertiary)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isAgent ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 
                        isSre ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 
                        'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {isAgent || isSre ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </div>
                      <div className="truncate">
                        <p className="text-[10px] font-black text-[var(--color-text-primary)] truncate font-mono">{actor.name}</p>
                        <p className="text-[8px] text-[var(--color-text-tertiary)] uppercase tracking-widest font-bold mt-0.5">{actor.role}</p>
                      </div>
                    </div>

                    <span className="flex items-center gap-1 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[8px] font-mono text-emerald-400 uppercase font-black">{actor.status}</span>
                    </span>
                  </div>
                );
              })}
            </div>

            {selectedActorId && (() => {
              const activeActor = actors.find(a => a.id === selectedActorId);
              if (!activeActor) return null;
              return (
                <div className="p-3 bg-[var(--color-bg-primary)] border border-dashed border-[var(--color-border-dim)] rounded-xl space-y-1.5 font-mono text-[9px]">
                  <p className="font-extrabold uppercase text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)]/50 pb-1 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                    Node Endpoint Diagnostics
                  </p>
                  <p className="text-[var(--color-text-secondary)]">CHANNEL ID: <span className="text-[var(--color-text-primary)]">{activeActor.clientChannel}</span></p>
                  <p className="text-[var(--color-text-secondary)]">INTERACTION STATE: <span className="text-emerald-400">SYNC_SECURED_V2</span></p>
                  <p className="text-[var(--color-text-secondary)]">BOUND ARTIFACTS: <span className="text-indigo-400">MEMORY_ROOT_LINK</span></p>
                </div>
              );
            })()}
          </div>

          {/* TELEMETRY CHART */}
          <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4">
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Coordination Telemetry</h3>
              <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Continuous jitter analysis and message load frequency</p>
            </div>
            {renderVisualMetricChart()}
          </div>

        </div>

        {/* MID COLUMN: CHAT INTERACTION & UX (GRID 5) */}
        <div className="lg:col-span-5 flex flex-col justify-between p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl min-h-[500px]">
          
          <div className="space-y-4 flex-1 flex flex-col justify-between h-full">
            
            {/* CHAT HEADER */}
            <div className="flex justify-between items-center pb-3 border-b border-[var(--color-border-dim)]/50 shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4.5 h-4.5 text-[var(--color-accent)] animate-pulse" />
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Live Operations Room</h3>
                  <p className="text-[8px] text-[var(--color-text-tertiary)] uppercase font-mono tracking-wider">Inter-agent negotiation blackboard channel</p>
                </div>
              </div>
              <Badge variant="green">Live Stream</Badge>
            </div>

            {/* CHAT MESSAGES CONTAINER */}
            <div className="flex-1 overflow-y-auto max-h-[340px] space-y-3 pr-1 scrollbar-thin">
              {messages.map(msg => {
                const isSystem = msg.actorName === 'System Monitor';
                const isMe = msg.actorName === currentUser.name;
                const isAgent = msg.actorName.includes('@') || msg.actorName === 'RuntimeHealthAgent';
                
                return (
                  <div 
                    key={msg.id}
                    className={`flex flex-col max-w-[90%] ${
                      isMe ? 'ml-auto items-end' : isSystem ? 'mx-auto w-full max-w-full items-center text-center' : 'mr-auto items-start'
                    }`}
                  >
                    {isSystem ? (
                      <div className="w-full text-center px-4 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)]/40 rounded-xl font-mono text-[8.5px] text-[var(--color-text-tertiary)] leading-normal uppercase">
                        {msg.text}
                      </div>
                    ) : (
                      <>
                        <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] mb-0.5 px-1 font-bold uppercase tracking-wider flex items-center gap-1.5">
                          {isAgent && <Bot className="w-3 h-3 text-indigo-400 shrink-0" />}
                          {msg.actorName} &bull; {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>

                        <div className={`p-3 rounded-2xl text-[11px] leading-relaxed relative ${
                          isMe 
                            ? 'bg-[var(--color-accent)] text-white font-medium border border-transparent rounded-tr-none' 
                            : isAgent 
                              ? 'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] border border-indigo-500/20 rounded-tl-none font-mono shadow-[0_2px_8px_rgba(99,102,241,0.03)]'
                              : 'bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] border border-[var(--color-border-dim)] rounded-tl-none font-medium'
                        }`}>
                          {msg.text}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {isTyping && (
                <div className="flex items-center gap-2 font-mono text-[8px] text-indigo-400 uppercase tracking-widest pl-2">
                  <Bot className="w-3.5 h-3.5 animate-bounce shrink-0" />
                  <span>{isTyping} is formulating instruction set...</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping-fast shrink-0" />
                </div>
              )}
              
              <div ref={chatEndRef} />
            </div>

            {/* SEND MESSAGE BOX */}
            <div className="pt-3 border-t border-[var(--color-border-dim)]/50 flex gap-2 shrink-0">
              <input 
                type="text" 
                value={inputMsg}
                onChange={e => setInputMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                placeholder="Disseminate a new coordinate vector or instruction set to running agents..."
                className="flex-1 px-3 py-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-xs font-medium text-[var(--color-text-primary)] focus:outline-none focus:border-indigo-500 transition-colors uppercase placeholder:text-[var(--color-text-tertiary)]/70"
              />
              <button 
                onClick={handleSendMessage}
                className="w-10 h-10 rounded-xl bg-[var(--color-accent)] text-white hover:opacity-90 transition-all active:scale-95 flex items-center justify-center shrink-0 shadow-lg shadow-[var(--color-accent)]/20"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: SHARED TASK ORCHESTRATION BLOCK (GRID 3) */}
        <div className="lg:col-span-3 p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl space-y-4 flex flex-col justify-start">
          
          <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-dim)]/50">
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Coordination Backlog</h3>
              <p className="text-[9px] text-[var(--color-text-tertiary)] uppercase mt-0.5">Joint collaborative task pipelines</p>
            </div>
            
            <button 
              onClick={() => setShowAddTaskModal(true)}
              className="p-1.5 rounded-lg border border-[var(--color-border-dim)] hover:border-[var(--color-text-secondary)] text-[var(--color-text-secondary)] bg-[var(--color-bg-primary)] transition-all hover:scale-105 active:scale-95 flex items-center gap-1 shrink-0"
              title="Add Shared Task"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="text-[8px] font-black uppercase tracking-widest hidden sm:inline">Add Task</span>
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
            {tasks.map(task => {
              const isCompleted = task.status === 'completed';
              const isInProgress = task.status === 'in_progress';
              
              return (
                <div 
                  key={task.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isCompleted 
                      ? 'bg-[var(--color-bg-primary)]/20 border-[var(--color-border-dim)] opacity-60' 
                      : 'bg-[var(--color-bg-primary)]/50 border-[var(--color-border-dim)] hover:border-[var(--color-text-secondary)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className={`text-[10px] font-black leading-normal text-[var(--color-text-primary)] ${isCompleted ? 'line-through' : ''}`}>
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">
                          ASSIGNEE: {task.assignedTo}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-widest font-mono border ${
                          task.complexity === 'high' ? 'bg-red-500/15 text-red-400 border-red-500/20' : 
                          task.complexity === 'medium' ? 'bg-amber-500/15 text-amber-400 border-amber-500/20' : 
                          'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                        }`}>
                          {task.complexity} COMP
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleTaskStatus(task.id, task.status)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isCompleted 
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' 
                          : isInProgress 
                            ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400 animate-pulse' 
                            : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] hover:border-gray-400 text-transparent'
                      }`}
                      title="Toggle Pipeline Status"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* ADD SHARED TASK DIALOG / MODAL FRAME */}
      {showAddTaskModal && (
        <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl p-6 space-y-5 relative">
            <button 
              onClick={() => setShowAddTaskModal(false)}
              className="absolute top-4 right-4 text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <div className="space-y-1">
              <h4 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-[var(--color-accent)]" /> Add Collaborative Task
              </h4>
              <p className="text-[10px] text-[var(--color-text-tertiary)] uppercase font-semibold">Deploy new shared backlog vector target to execution teams</p>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 font-mono text-[10px]">
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)]">Task Title / Target Spec</label>
                <input 
                  type="text" 
                  required
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Auditing POS webhooks VPC endpoints"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)] transition-colors uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)]">Target Assignee Node</label>
                <select 
                  value={newTaskAssignee}
                  onChange={e => setNewTaskAssignee(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent)]"
                >
                  <option value="">Select Assignee</option>
                  {actors.map(actor => (
                    <option key={actor.id} value={actor.name}>{actor.name} ({actor.role})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-[var(--color-text-tertiary)]">Complexity Threshold</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map(level => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setNewTaskComplexity(level)}
                      className={`flex-1 py-1 px-2 border rounded-lg font-black uppercase transition-all ${
                        newTaskComplexity === level
                          ? 'bg-[var(--color-accent)] border-[var(--color-accent)] text-white'
                          : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] hover:border-zinc-500'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-[var(--color-accent)] hover:opacity-90 transition-all text-white rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-1 shadow-lg shadow-[var(--color-accent)]/20"
              >
                <Plus className="w-3.5 h-3.5" /> Initialise Target
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
