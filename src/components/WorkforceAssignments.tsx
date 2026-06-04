import React, { useState, useEffect, useRef } from 'react';
import { 
  UserPlus, 
  UserMinus, 
  Trash2, 
  Play, 
  CheckCircle2, 
  Pause, 
  Clock, 
  Cpu, 
  Layers, 
  Terminal, 
  Activity, 
  ChevronRight, 
  ShieldCheck, 
  AlertCircle, 
  Shuffle, 
  RefreshCcw,
  Zap,
  Lock,
  Search,
  Check,
  Code2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Section, StatCard } from './shared/Section';
import { Agent } from '../types/agents';
import { WorkforceProject } from '../types/governance';
import { CodingTask } from '../types/projects';

interface WorkforceAssignmentsProps {
  activeProject: WorkforceProject;
  currentUser: { id: string; name: string; role: string };
  onTasksUpdate?: (updatedTasks: CodingTask[]) => void;
}

// Initial simulation logs generator
const generateInitialLogs = () => [
  { id: 'l1', timestamp: Date.now() - 3600000, message: 'WORKFORCE::CONTROL_PLANE_ONLINE -> Port 3000 mapped.', type: 'sys' },
  { id: 'l2', timestamp: Date.now() - 2400000, message: 'ASSIGNMENT_ENGINE::BOOT_SEQUENCE -> Isolation policies initialised.', type: 'sys' },
  { id: 'l3', timestamp: Date.now() - 1200000, message: 'POLICIES::EVALUATE -> Zero security violations detected on active mesh.', type: 'ok' }
];

export const WorkforceAssignments: React.FC<WorkforceAssignmentsProps> = ({ 
  activeProject, 
  currentUser,
  onTasksUpdate
}) => {
  // 1. Core State
  const [tasks, setTasks] = useState<CodingTask[]>([
    {
      id: 'task-101',
      projectId: activeProject.id,
      title: 'Synthesize Secure JWT Vault Middleware',
      description: 'Implement secure cryptographic key storage using HSM backing layers with restricted memory scopes.',
      status: 'in_progress',
      priority: 'critical',
      category: 'Security',
      estimate: 'Medium',
      assignedAgents: [],
      workflowType: 'feature development',
      humanApprovalRequired: true,
      createdAt: Date.now() - 86400000
    },
    {
      id: 'task-102',
      projectId: activeProject.id,
      title: 'Optimise Database Indexing Engine',
      description: 'Analyse querying profiles and rewrite high-frequency join parameters for linear-to-brutalist queries.',
      status: 'planning',
      priority: 'high',
      category: 'Database',
      estimate: 'Large',
      assignedAgents: [],
      workflowType: 'refactor',
      humanApprovalRequired: true,
      createdAt: Date.now() - 43200000
    },
    {
      id: 'task-103',
      projectId: activeProject.id,
      title: 'Form Validation AST Overrides',
      description: 'Create AST security parser validating user submissions within isolated compilation bounds.',
      status: 'completed',
      priority: 'medium',
      category: 'Governance',
      estimate: 'Small',
      assignedAgents: [],
      workflowType: 'bug fixing',
      humanApprovalRequired: false,
      createdAt: Date.now() - 120000000
    }
  ]);

  const [agents, setAgents] = useState<Agent[]>(activeProject.agents || []);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('task-101');
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  
  // Interaction Filters
  const [taskSearch, setTaskSearch] = useState('');
  const [taskFilter, setTaskFilter] = useState<'all' | 'planning' | 'in_progress' | 'completed'>('all');
  
  // Telemetry & Logs State
  const [logs, setLogs] = useState(generateInitialLogs());
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [simulatedTaskProgress, setSimulatedTaskProgress] = useState<Record<string, number>>({
    'task-101': 45,
    'task-102': 0,
    'task-103': 100
  });

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Sync agents if active project changes
  useEffect(() => {
    setAgents(activeProject.agents || []);
    // Seed assignments with some default agents on mount to look populated and real
    if (activeProject.agents && activeProject.agents.length > 0) {
      setTasks(prev => prev.map((t, idx) => {
        if (t.assignedAgents && t.assignedAgents.length === 0 && idx < activeProject.agents.length) {
          return {
            ...t,
            assignedAgents: [activeProject.agents[idx % activeProject.agents.length].id]
          };
        }
        return t;
      }));
    }
  }, [activeProject]);

  // Scroll terminal logs
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // 2. Action Handlers
  const addLog = (message: string, type: 'sys' | 'ok' | 'err' | 'warn' = 'sys') => {
    const timestamp = Date.now();
    const formattedTime = new Date(timestamp).toLocaleTimeString();
    setLogs(prev => [
      ...prev,
      { id: `log-${timestamp}-${Math.random()}`, timestamp, message: `[${formattedTime}] ${message}`, type }
    ]);
  };

  // Assign Selected Agent to Selected Task
  const handleAssignSelected = () => {
    if (!selectedTaskId || !selectedAgentId) {
      addLog('ASSIGNMENT_ERROR:: Please select both a task and an agent.', 'err');
      return;
    }

    const task = tasks.find(t => t.id === selectedTaskId);
    const agent = agents.find(a => a.id === selectedAgentId);

    if (!task || !agent) return;

    // Check if duplicate assignment
    if (task.assignedAgents?.includes(agent.id)) {
      addLog(`ASSIGNMENT_WARN:: Agent '${agent.name}' is already assigned to '${task.title}'.`, 'warn');
      return;
    }

    // Capability Match Diagnostics
    const requiredTags = [task.category.toLowerCase(), task.workflowType?.toLowerCase()].filter(Boolean) as string[];
    const agentCaps = (agent.capabilities || []).map(c => c.toLowerCase());
    const matchedCaps = requiredTags.filter(tag => agentCaps.some(cap => cap.includes(tag) || tag.includes(cap)));

    // Perform Assignment Update
    const updatedTasks = tasks.map(t => {
      if (t.id === selectedTaskId) {
        return {
          ...t,
          assignedAgents: [...(t.assignedAgents || []), agent.id],
          status: t.status === 'planning' ? 'in_progress' : t.status
        };
      }
      return t;
    });

    setTasks(updatedTasks);
    if (onTasksUpdate) onTasksUpdate(updatedTasks);

    addLog(`WORKFORCE::ASSIGN_SUCCESS -> Agent '${agent.name}' assigned to core task '${task.title}'.`, 'ok');
    if (matchedCaps.length > 0) {
      addLog(`GOVERNANCE::MATCH_PASS -> Capabilities detected: [${matchedCaps.join(', ').toUpperCase()}] MATCHED.`, 'ok');
    } else {
      addLog(`GOVERNANCE::ALIGN_WARN -> Agent is operational, but does not present a exact capability match.`, 'warn');
    }
  };

  // Revoke Agent Assignment
  const handleRevokeAssignment = (taskId: string, agentId: string) => {
    const task = tasks.find(t => t.id === taskId);
    const agent = agents.find(a => a.id === agentId);

    if (!task || !agent) return;

    const updatedTasks = tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          assignedAgents: (t.assignedAgents || []).filter(id => id !== agentId),
          status: (t.assignedAgents || []).length <= 1 && t.status === 'in_progress' ? 'planning' : t.status
        };
      }
      return t;
    });

    setTasks(updatedTasks);
    if (onTasksUpdate) onTasksUpdate(updatedTasks);

    addLog(`WORKFORCE::REVOKE_SUCCESS -> '${agent.name}' privileges removed from '${task.title}'.`, 'warn');
  };

  // Provision New Task inline
  const handleProvisionTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const desc = formData.get('desc') as string;
    const category = formData.get('category') as string;
    const priority = formData.get('priority') as 'low' | 'medium' | 'high' | 'critical';
    const workflowType = formData.get('workflowType') as string;

    if (!title.trim()) {
      addLog('PROVISION_ERROR:: Task title cannot be empty.', 'err');
      return;
    }

    const newTask: CodingTask = {
      id: `task-${Date.now()}`,
      projectId: activeProject.id,
      title,
      description: desc || 'Continuous integration synthesis task.',
      status: 'planning',
      priority,
      category,
      estimate: 'Medium',
      assignedAgents: [],
      workflowType,
      humanApprovalRequired: priority === 'critical' || priority === 'high',
      createdAt: Date.now()
    };

    const updated = [...tasks, newTask];
    setTasks(updated);
    if (onTasksUpdate) onTasksUpdate(updated);

    setSelectedTaskId(newTask.id);
    addLog(`WORKFORCE::TASK_PROVISIONED -> Integrated '${title}' under active telemetry.`, 'ok');
    e.currentTarget.reset();
  };

  // Hot Reassignment Shuffle Logic
  const handleHotReassignShuffle = () => {
    if (tasks.length === 0 || agents.length === 0) {
      addLog('REASSIGNMENT_FAIL:: Insufficient tasks or agents to distribute workloads.', 'err');
      return;
    }

    addLog('WORKFORCE::SHUFFLE_MODE_ACTIVATED -> Analysing optimal allocation path.', 'sys');
    
    // Simple heuristic reassignment based on matching categories
    const shuffled = tasks.map((task) => {
      // Find agent with closest capability matches
      const matchedAgent = agents.find(agent => {
        const caps = (agent.capabilities || []).map(c => c.toLowerCase());
        return caps.some(c => c.includes(task.category.toLowerCase()) || task.category.toLowerCase().includes(c));
      }) || agents[Math.floor(Math.random() * agents.length)];

      return {
        ...task,
        assignedAgents: [matchedAgent.id],
        status: task.status === 'planning' ? 'in_progress' : task.status
      };
    });

    setTasks(shuffled);
    if (onTasksUpdate) onTasksUpdate(shuffled);

    addLog('WORKFORCE::SHUFFLE_COMMITTED -> Mesh assignments hot-reallocated smoothly.', 'ok');
  };

  // Simulated Assignment Execution Test
  const handleTriggerSimulation = () => {
    if (isSimulating) return;

    const task = tasks.find(t => t.id === selectedTaskId);
    if (!task) {
      addLog('SIMULATION_ERROR:: Selected task state is invalid.', 'err');
      return;
    }

    const assignedAgentIds = task.assignedAgents || [];
    if (assignedAgentIds.length === 0) {
      addLog('SIMULATION_ERROR:: No agents allocated to task. Please assign an agent first.', 'err');
      return;
    }

    setIsSimulating(true);
    setSimulationProgress(0);
    addLog(`EXECUTION_SIMULATION:: Initialising compilation environment for '${task.title}'...`, 'sys');

    let currentProg = 0;
    const interval = setInterval(() => {
      currentProg += 20;
      setSimulationProgress(currentProg);
      
      if (currentProg === 20) {
        addLog(`EXECUTION_SIMULATION:: Pulling target repositories... SUCCESS`, 'sys');
        addLog(`EXECUTION_SIMULATION:: Checking container isolation locks... SECURE`, 'ok');
      } else if (currentProg === 40) {
        addLog(`EXECUTION_SIMULATION:: Micro-agents dispatched: [${assignedAgentIds.map(id => agents.find(a => a.id === id)?.name).join(', ')}]`, 'sys');
        addLog(`EXECUTION_SIMULATION:: Synthesizing artifact blocks...`, 'sys');
      } else if (currentProg === 60) {
        addLog(`EXECUTION_SIMULATION:: Running real-time compilation checks... (tsc --noEmit)... STANDBY`, 'sys');
      } else if (currentProg === 80) {
        addLog(`EXECUTION_SIMULATION:: Type-checks completed. Linter found zero errors!`, 'ok');
        addLog(`EXECUTION_SIMULATION:: Running automated QA behavioural shields...`, 'sys');
      } else if (currentProg >= 100) {
        clearInterval(interval);
        setIsSimulating(false);
        setSimulationProgress(0);
        
        // Complete the task state
        setTasks(prev => prev.map(t => {
          if (t.id === task.id) {
            return {
              ...t,
              status: 'completed'
            };
          }
          return t;
        }));

        setSimulatedTaskProgress(prev => ({
          ...prev,
          [task.id]: 100
        }));

        addLog(`EXECUTION_SIMULATION:: Task '${task.title}' fully synthesized! Artifact promoted to workspace registry.`, 'ok');
      }
    }, 1200);
  };

  // Selected State helpers
  const selectedTask = tasks.find(t => t.id === selectedTaskId);
  const selectedAgent = agents.find(a => a.id === selectedAgentId);

  // Dynamic status/reassignment warnings
  const getAssignmentAlert = () => {
    if (!selectedTask) return null;
    const assignedIds = selectedTask.assignedAgents || [];
    if (assignedIds.length === 0) {
      return { text: 'PENDING ALLOCATION: No computational agents are assigned to this workspace pipeline.', variant: 'warn' };
    }
    if (assignedIds.length > 2) {
      return { text: 'HIGH CONTAINER ROAD: Multiple agents assigned might increase context overhead and resource collisions.', variant: 'info' };
    }
    return { text: 'ALIGNMENT NOMINAL: Allocation parameters match design criteria.', variant: 'ok' };
  };

  const alertBox = getAssignmentAlert();

  return (
    <div className="space-y-8">
      {/* 1. SECTION HEADER: Telemetry metrics */}
      <Section
        title="Agent Assignment Core"
        subtitle="Manage and allocate computational agents to active engineering workstreams and isolated sandbox tasks"
        stats={
          <>
            <StatCard label="Task Execution" value={`${tasks.filter(t => t.status === 'completed').length}/${tasks.length}`} subValue="STABILITY SCORE: OPTIMAL" icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />} />
            <StatCard label="Computational Load" value={`${agents.filter(a => a.orchestrationStatus === 'Active').length}/${agents.length}`} subValue="COHORTS DEPLOYED" icon={<Cpu className="w-4 h-4 text-[#8b5cf6]" />} />
            <StatCard label="Telemetry Sockets" value="Linked" subValue="PORT: 3000 -> PROXY SECURE" icon={<Activity className="w-4 h-4 text-emerald-500" />} />
            <StatCard label="Reactive Triggers" value="100%" subValue="AUDIT LOGS CONNECTED" icon={<ShieldCheck className="w-4 h-4 text-indigo-500" />} />
          </>
        }
      >
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* LEFT PANEL: ACTIVE WORKFORCE TASK BOARD (Col-span: 4) */}
          <div className="xl:col-span-4 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
                WORKSPACE TASKS
              </span>
              <span className="text-[9px] font-mono text-[var(--color-text-tertiary)] bg-[var(--color-bg-secondary)] px-2 py-0.5 rounded-md border border-[var(--color-border-dim)]">
                {tasks.length} DECLARED
              </span>
            </div>

            {/* Micro Filter Bar */}
            <div className="flex gap-2 min-w-0">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
                <input
                  type="text"
                  placeholder="Filter tasks..."
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[10px] font-medium outline-none text-[var(--color-text-primary)]"
                />
              </div>
              <select
                value={taskFilter}
                onChange={(e) => setTaskFilter(e.target.value as any)}
                className="px-2 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[10px] text-[var(--color-text-primary)] outline-none"
              >
                <option value="all">All States</option>
                <option value="planning">Planning</option>
                <option value="in_progress">Executing</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Task list container */}
            <div className="max-h-[420px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
              {tasks
                .filter(t => {
                  const matchesSearch = t.title.toLowerCase().includes(taskSearch.toLowerCase()) || t.category.toLowerCase().includes(taskSearch.toLowerCase());
                  const matchesFilter = taskFilter === 'all' || t.status === taskFilter;
                  return matchesSearch && matchesFilter;
                })
                .map((t) => {
                  const isSelected = t.id === selectedTaskId;
                  const assignedCount = (t.assignedAgents || []).length;
                  
                  return (
                    <div
                      key={t.id}
                      onClick={() => { setSelectedTaskId(t.id); }}
                      className={`p-3.5 rounded-xl border transition-all duration-300 cursor-pointer text-left relative overflow-hidden group ${
                        isSelected 
                          ? 'bg-[var(--color-bg-secondary)] border-indigo-500/50 shadow-md shadow-indigo-950/15'
                          : 'bg-[var(--color-bg-secondary)]/40 border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                      }`}
                    >
                      {/* Priority accent strip */}
                      <div className={`absolute top-0 left-0 w-1 h-full ${
                        t.priority === 'critical' ? 'bg-red-500' :
                        t.priority === 'high' ? 'bg-amber-500' :
                        t.priority === 'medium' ? 'bg-blue-500' : 'bg-gray-400'
                      }`} />

                      <div className="flex items-start justify-between gap-2 pl-1.5">
                        <div className="space-y-1 min-w-0">
                          <p className="text-[11px] font-bold text-[var(--color-text-primary)] leading-tight truncate">
                            {t.title}
                          </p>
                          <p className="text-[9px] font-medium text-[var(--color-text-tertiary)] line-clamp-1 leading-normal">
                            {t.description}
                          </p>
                        </div>
                        <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0 ${
                          t.priority === 'critical' ? 'bg-red-900/20 text-red-500 border border-red-500/20' :
                          t.priority === 'high' ? 'bg-amber-900/20 text-amber-500 border border-amber-500/20' :
                          'bg-zinc-800 text-zinc-400 border border-zinc-700'
                        }`}>
                          {t.priority}
                        </span>
                      </div>

                      {/* Meta stats block */}
                      <div className="mt-3 pt-2.5 border-t border-[var(--color-border-dim)]/50 flex items-center justify-between text-[8px] font-medium text-[var(--color-text-tertiary)] pl-1.5">
                        <div className="flex items-center gap-1.5 uppercase font-mono tracking-widest text-indigo-500">
                          <Clock className="w-2.5 h-2.5" />
                          {t.category}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`uppercase tracking-widest font-mono ${t.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'}`}>
                            {t.status === 'in_progress' ? 'executing' : t.status}
                          </span>
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-border-strong)]" />
                          <span className="text-[var(--color-text-primary)] font-bold">{assignedCount} AGENT(S)</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Inline Creation Console */}
            <form onSubmit={handleProvisionTask} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl text-left space-y-3 shadow-inner">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[var(--color-text-tertiary)] block">
                [+] QUICK PROVISION WORKSTREAM
              </span>
              <div className="space-y-1.5">
                <input
                  type="text"
                  name="title"
                  placeholder="Stream title (e.g., Secure Sandbox Auth)..."
                  className="w-full px-3 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[10px] font-medium outline-none text-[var(--color-text-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  name="category"
                  className="px-2 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-bold text-[var(--color-text-primary)]"
                >
                  <option value="Security">Security</option>
                  <option value="Compiler">Compiler</option>
                  <option value="Database">Database</option>
                  <option value="System">System</option>
                  <option value="Governance">Governance</option>
                </select>
                <select
                  name="priority"
                  className="px-2 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-bold text-[var(--color-text-primary)]"
                >
                  <option value="medium">Important (Med)</option>
                  <option value="high">Urgent (High)</option>
                  <option value="critical">Critical</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-1.5 bg-[var(--color-accent)] hover:opacity-90 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
              >
                PROVISION WORKSPACE
              </button>
            </form>
          </div>

          {/* MIDDLE PANEL: AGENT ALLOCATION POOL & DETAILS (Col-span: 5) */}
          <div className="xl:col-span-5 space-y-6">
            
            {/* 1. Selected Task details & Allocation Hub */}
            <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl text-left relative">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#a855f7] block mb-2.5 font-mono">
                [ PIPELINE SELECTION telemeters ]
              </span>
              {selectedTask ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h4 className="text-[13px] font-black text-[var(--color-text-primary)] uppercase tracking-tight leading-snug">
                      {selectedTask.title}
                    </h4>
                    <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">
                      {selectedTask.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-[9px] font-bold text-[var(--color-text-tertiary)] uppercase font-mono">
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      PRIORITY: <span className="text-[var(--color-text-primary)]">{selectedTask.priority}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                      CATEGORY: <span className="text-[var(--color-text-primary)]">{selectedTask.category}</span>
                    </div>
                  </div>

                  {/* Allocated Agents section */}
                  <div className="space-y-2 pt-3 border-t border-[var(--color-border-dim)]/50">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                      CURRENT AGENTS PRIVILEGED IN PIPELINE
                    </span>
                    {(selectedTask.assignedAgents || []).length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {(selectedTask.assignedAgents || []).map(agentId => {
                          const agent = agents.find(a => a.id === agentId);
                          if (!agent) return null;
                          return (
                            <div 
                              key={agentId}
                              className="inline-flex items-center gap-1.5 px-2 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg text-[9px] font-black uppercase py-1 text-[var(--color-text-primary)] font-mono animate-in zoom-in-95 duration-200"
                            >
                              <span>{agent.name}</span>
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleRevokeAssignment(selectedTask.id, agent.id); }}
                                className="p-0.5 hover:bg-red-500/25 rounded text-red-500 transition-colors tooltip"
                                title="Revoke permissions"
                              >
                                <UserMinus className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-3 text-center border border-dashed border-[var(--color-border-dim)] rounded-xl bg-[var(--color-bg-primary)]/40">
                        <p className="text-[9px] text-amber-500 font-bold uppercase tracking-widest">No computational agent assigned to this thread!</p>
                      </div>
                    )}
                  </div>

                  {/* Alert system message */}
                  {alertBox && (
                    <div className={`p-3 rounded-2xl border text-[9px] font-bold flex items-start gap-2.5 duration-300 transition-all ${
                      alertBox.variant === 'warn' ? 'bg-amber-50/50 border-amber-500/20 text-amber-700 dark:bg-amber-950/10 dark:text-amber-500' :
                      alertBox.variant === 'ok' ? 'bg-emerald-50/50 border-emerald-500/20 text-emerald-700 dark:bg-emerald-950/10 dark:text-emerald-400' :
                      'bg-indigo-50/50 border-indigo-500/20 text-indigo-700 dark:bg-indigo-950/10 dark:text-indigo-400'
                    }`}>
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="leading-relaxed uppercase tracking-wider">{alertBox.text}</span>
                    </div>
                  )}

                  {/* Actions Console button */}
                  <div className="flex items-center gap-2.5 pt-2">
                    <button
                      onClick={handleAssignSelected}
                      disabled={!selectedAgentId}
                      className="flex-1 py-2.5 bg-indigo-600 font-black text-white rounded-xl text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/10 disabled:opacity-40"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      ALLOCATE PRIVILEGE
                    </button>
                    <button
                      onClick={handleHotReassignShuffle}
                      className="px-3 py-2.5 border border-[var(--color-border-strong)] rounded-xl text-[10px] font-black uppercase hover:bg-[var(--color-bg-primary)] transition-all flex items-center gap-1.5"
                      title="Load Balancing Shuffle"
                    >
                      <Shuffle className="w-3.5 h-3.5 text-purple-400" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center text-zinc-500">
                  Select a task workspace to analyse allocations
                </div>
              )}
            </div>

            {/* 2. AGENT SELECTION BOARD POOL */}
            <div className="space-y-4 text-left">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-[#8b5cf6]" />
                AVAILABLE AGENTIC RESOURCES COHORT
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[295px] overflow-y-auto pr-1">
                {agents.map((agent) => {
                  const isSelected = agent.id === selectedAgentId;
                  const currentLoad = tasks.filter(t => t.assignedAgents?.includes(agent.id)).length;
                  const hasProperCap = selectedTask && (agent.capabilities || []).some(c => c.toLowerCase().includes(selectedTask.category.toLowerCase()));
                  
                  return (
                    <div
                      key={agent.id}
                      onClick={() => setSelectedAgentId(agent.id)}
                      className={`p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer relative ${
                        isSelected 
                          ? 'bg-[var(--color-bg-secondary)] border-[#8b5cf6] shadow-md shadow-purple-900/15 ring-2 ring-purple-500/10'
                          : 'bg-[var(--color-bg-secondary)]/30 border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]'
                      }`}
                    >
                      {/* Active green status light */}
                      <span className={`absolute top-3 right-3 w-1.5 h-1.5 rounded-full ${
                        agent.orchestrationStatus === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
                      }`} />

                      <div className="space-y-2">
                        <div>
                          <p className="text-[11px] font-black text-[var(--color-text-primary)]">
                            {agent.name}
                          </p>
                          <p className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase mt-0.5">
                            ROLE: {agent.role.toUpperCase()}
                          </p>
                        </div>

                        {hasProperCap && (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 rounded text-[7px] font-black uppercase leading-none font-mono tracking-widest">
                            <Check className="w-2.5 h-2.5" /> High Capability Match
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1 border-t border-[var(--color-border-dim)]/50 text-[8px] font-medium text-[var(--color-text-tertiary)]">
                          <span>{agent.orchestrationStatus}</span>
                          <span className="px-1.5 py-0.5 bg-zinc-800 text-zinc-300 font-mono rounded">
                            {currentLoad} LOAD
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RIGHT PANEL: COMPILE TERMINAL AND SIMULATION RUN (Col-span: 3) */}
          <div className="xl:col-span-3 space-y-6">
            
            {/* 1. Compile simulation controls */}
            <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-3xl text-left space-y-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                DOCKER EXECUTION SHELL
              </span>

              <p className="text-[10px] text-[var(--color-text-secondary)] leading-normal">
                Trigger execution model test compilation checks inside the sandboxed environment matching control-plane policies.
              </p>

              {/* Animation simulation meter */}
              {isSimulating && (
                <div className="space-y-1.5 bg-[var(--color-bg-primary)] p-3.5 rounded-2xl border border-[var(--color-border-dim)]">
                  <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-[var(--color-text-primary)] font-mono">
                    <span>Compiling Node Applet...</span>
                    <span>{simulationProgress}%</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      key={simulationProgress}
                      initial={{ width: 0 }}
                      animate={{ width: `${simulationProgress}%` }}
                      transition={{ duration: 0.3 }}
                      className="bg-emerald-500 h-full rounded-full" 
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleTriggerSimulation}
                disabled={isSimulating || !selectedTask || (selectedTask.assignedAgents || []).length === 0}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 font-black text-white rounded-xl text-[10px] uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <Play className="w-3.5 h-3.5" />
                EXECUTE SYNTHESIS RUN
              </button>
            </div>

            {/* 2. Real-time logging console */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl flex flex-col h-[280px]">
              <span className="text-[8.5px] font-mono text-zinc-500 uppercase tracking-widest text-left block border-b border-zinc-900 pb-1.5 mb-2">
                stdout / diagnostic telemetry logs
              </span>
              <div className="flex-1 overflow-y-auto font-mono text-[9px] text-left space-y-1.5 pr-1 scrollbar-thin">
                {logs.map(log => (
                  <p 
                    key={log.id} 
                    className={`${
                      log.type === 'err' ? 'text-red-500' :
                      log.type === 'ok' ? 'text-emerald-400' :
                      log.type === 'warn' ? 'text-amber-500' : 'text-zinc-400'
                    } break-words leading-relaxed`}
                  >
                    {log.message}
                  </p>
                ))}
                <div ref={terminalEndRef} />
              </div>
              <button
                onClick={() => setLogs(generateInitialLogs())}
                className="mt-3 py-1 text-center bg-zinc-900 border border-zinc-800 text-[8px] font-black tracking-widest text-zinc-400 uppercase rounded-md hover:bg-zinc-800 transition-colors"
              >
                Flush Logs
              </button>
            </div>

          </div>

        </div>
      </Section>
    </div>
  );
};
