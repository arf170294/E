import React, { useState, useEffect } from 'react';
import { 
  Network, 
  Database, 
  GitCommit, 
  Layers, 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  Cpu, 
  Plus, 
  Trash2, 
  Info, 
  CheckCircle,
  TrendingUp,
  Clock,
  ExternalLink,
  Zap,
  Check
} from 'lucide-react';
import { RuntimeKnowledgeGraph, KnowledgeNode, KnowledgeEdge, KnowledgeNodeType } from '../../runtime/knowledge-graph/knowledgeGraph';
import { PersistentMemoryFabric, SystemAuditTrail, OptimizationPattern } from '../../runtime/operational-memory/memoryFabric';
import { RelationshipEngine, SystemCorrelation } from '../../runtime/relationship-engine/relationshipEngine';
import { RuntimeContextManager, TelemetryMetrics } from '../../runtime/runtime-context/runtimeContext';
import { OrchestrationHistoryTracker, PromotionRecord } from '../../runtime/orchestration-history/orchestrationHistory';

export const SharedKnowledgeMemoryDashboard: React.FC = () => {
  // Graph instances
  const graph = RuntimeKnowledgeGraph.getInstance();
  const fabric = PersistentMemoryFabric.getInstance();
  const contextManager = RuntimeContextManager.getInstance();
  const tracker = OrchestrationHistoryTracker.getInstance();

  // Component states
  const [nodes, setNodes] = useState<KnowledgeNode[]>([]);
  const [edges, setEdges] = useState<KnowledgeEdge[]>([]);
  const [auditTrails, setAuditTrails] = useState<SystemAuditTrail[]>([]);
  const [learnedPatterns, setLearnedPatterns] = useState<OptimizationPattern[]>([]);
  const [correlations, setCorrelations] = useState<SystemCorrelation[]>([]);
  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [metrics, setMetrics] = useState<TelemetryMetrics>(contextManager.getMetrics());

  // Input states for custom nodes/edges
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [newNodeTitle, setNewNodeTitle] = useState('');
  const [newNodeType, setNewNodeType] = useState<KnowledgeNodeType>('workflow');
  const [newNodeStatus, setNewNodeStatus] = useState<KnowledgeNode['status']>('stable');
  
  const [newEdgeSource, setNewEdgeSource] = useState('');
  const [newEdgeTarget, setNewEdgeTarget] = useState('');
  const [newEdgeRelation, setNewEdgeRelation] = useState('routes_via');
  const [newEdgeSeverity, setNewEdgeSeverity] = useState<'low' | 'medium' | 'high'>('low');

  // Load state on mount and trigger periodic poll or refresh
  const triggerReload = () => {
    setNodes(graph.getNodes());
    setEdges(graph.getEdges());
    setAuditTrails([...fabric.getAuditTrails()]);
    setLearnedPatterns([...fabric.getLearnedPatterns()]);
    setCorrelations(RelationshipEngine.findCascadingFailures());
    setPromotions(tracker.getPromotions());
    setMetrics(contextManager.getMetrics());
  };

  useEffect(() => {
    triggerReload();
  }, []);

  const handleAddCustomNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeTitle) return;

    const id = `node-${Math.round(Math.random() * 100000)}`;
    const newNode: KnowledgeNode = {
      id,
      type: newNodeType,
      title: newNodeTitle,
      status: newNodeStatus,
      properties: {
        createdLocalTime: new Date().toLocaleTimeString(),
        customCreated: true
      }
    };

    graph.addNode(newNode);
    fabric.addTrail({
      category: 'optimization',
      title: `Custom Node Registered: ${newNodeTitle}`,
      description: `Mapped custom '${newNodeType}' element into the runtime knowledge network.`,
      success: true,
      meta: { nodeId: id }
    });

    setNewNodeTitle('');
    triggerReload();
  };

  const handleAddCustomEdge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEdgeSource || !newEdgeTarget) return;

    const id = `edge-${Math.round(Math.random() * 100000)}`;
    const newEdge: KnowledgeEdge = {
      id,
      sourceId: newEdgeSource,
      targetId: newEdgeTarget,
      relationType: newEdgeRelation,
      severity: newEdgeSeverity
    };

    graph.addEdge(newEdge);
    fabric.addTrail({
      category: 'governance_decision',
      title: "Relationship Linkage Established",
      description: `Linked ${newEdgeSource} with ${newEdgeTarget} via relation: ${newEdgeRelation}`,
      success: true,
      meta: { relationId: id }
    });

    setNewEdgeSource('');
    setNewEdgeTarget('');
    triggerReload();
  };

  const handleDeleteNode = (id: string) => {
    graph.deleteNode(id);
    fabric.addTrail({
      category: 'governance_decision',
      title: `Node Cleared: ${id}`,
      description: "Cleaned architectural nodes and related connections dynamically.",
      success: true,
      meta: { clearedNode: id }
    });
    if (selectedNodeId === id) setSelectedNodeId(null);
    triggerReload();
  };

  // Run dynamic impact test
  const executeFailureSimulationToggle = (mode: 'none' | 'timeout' | 'auth_expired' | 'rate_limited') => {
    contextManager.setFailureMode(mode);
    
    if (mode !== 'none') {
      fabric.addTrail({
        category: 'failure',
        title: `Simulated Failure State Bound: ${mode.toUpperCase()}`,
        description: `Correlating downstream cascades. Actioned rate limits and authentication parameters dynamically.`,
        success: false,
        meta: { triggerMode: mode }
      });
    } else {
      fabric.addTrail({
        category: 'recovery',
        title: "All Failures Cleared Successfully",
        description: "Restored telemetry parameters. Reset connection thresholds.",
        success: true,
        meta: { restoreTime: new Date().toLocaleTimeString() }
      });
    }

    triggerReload();
  };

  // Node styles map
  const getNodeColorClass = (type: KnowledgeNodeType, status: KnowledgeNode['status']) => {
    let color = 'bg-slate-800 border-slate-700 text-slate-100';
    if (status === 'critical') {
      color = 'bg-red-500/10 border-red-500 text-red-400';
    } else if (status === 'degraded') {
      color = 'bg-amber-500/10 border-amber-500 text-amber-400';
    } else if (type === 'governance_policy') {
      color = 'bg-cyan-500/10 border-cyan-500 text-cyan-400';
    } else if (type === 'workflow') {
      color = 'bg-purple-500/10 border-purple-500 text-purple-400';
    } else if (type === 'connector') {
      color = 'bg-emerald-500/10 border-emerald-500 text-emerald-400';
    } else if (type === 'deployment') {
      color = 'bg-blue-500/10 border-blue-500 text-blue-400';
    }
    return color;
  };

  // Focus detail selected interactive mapping
  const activeFocusMap = selectedNodeId ? RelationshipEngine.getIntersectsForNode(selectedNodeId) : null;
  const activeFocusNode = selectedNodeId ? nodes.find(n => n.id === selectedNodeId) : null;

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. System Master Dashboard Header */}
      <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-slate-900 text-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Network className="w-4 h-4 text-cyan-400 animate-pulse" /> Persistent Knowledge Graph & Memory Fabric
          </h3>
          <p className="text-xs text-slate-400 max-w-3xl">
            EDYA Operational Intelligence Network. Micro-agents interact, store deployment histories, correlate dynamic connector exceptions, and trace risk impacts safely within governed sandbox namespaces.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            onClick={() => {
              graph.clear();
              fabric.clear();
              tracker.clear();
              // Re-seed original data
              window.location.reload();
            }}
            className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/20 rounded-lg text-[10px] uppercase font-bold tracking-wider transition-all"
          >
            Reset Fabric Seed
          </button>
        </div>
      </div>

      {/* 2. Operational Scorecards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] text-center">
          <span className="text-[8px] uppercase font-bold text-[var(--color-text-tertiary)] block">Knowledge Nodes</span>
          <span className="text-xl font-black text-white block mt-1">{nodes.length}</span>
          <span className="text-[7.5px] uppercase text-cyan-400 mt-1 block">Entity Boundaries</span>
        </div>
        <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] text-center">
          <span className="text-[8px] uppercase font-bold text-[var(--color-text-tertiary)] block">Connection Mappings</span>
          <span className="text-xl font-black text-white block mt-1">{edges.length}</span>
          <span className="text-[7.5px] uppercase text-purple-400 mt-1 block">Logical Links</span>
        </div>
        <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] text-center">
          <span className="text-[8px] uppercase font-bold text-[var(--color-text-tertiary)] block">Average Response SLA</span>
          <span className="text-xl font-black text-cyan-400 block mt-1">{metrics.averageResponseMs}ms</span>
          <span className="text-[7.5px] uppercase text-slate-400 mt-1 block">Active Network Latency</span>
        </div>
        <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] text-center">
          <span className="text-[8px] uppercase font-bold text-[var(--color-text-tertiary)] block">Governance Code Compliance</span>
          <span className="text-xl font-black text-emerald-400 block mt-1">{metrics.governanceComplianceScore}%</span>
          <span className="text-[7.5px] uppercase text-emerald-500 mt-1 block">100% Gated Sandbox Compliance</span>
        </div>
        <div className="p-4 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] text-center col-span-2 md:col-span-1">
          <span className="text-[8px] uppercase font-bold text-[var(--color-text-tertiary)] block">Continuous Learnings</span>
          <span className="text-xl font-black text-purple-400 block mt-1">{learnedPatterns.length}</span>
          <span className="text-[7.5px] uppercase text-purple-400 mt-1 block">Active Healing Recs</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Node Graph Explorer & Mappings Control Room (7 cols) */}
        <div className="xl:col-span-7 space-y-6">
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
              <GitCommit className="w-4 h-4 text-purple-400" /> Interactive Runtime Relationship Graph
            </h4>

            {/* Simulated interactive grid visualizer representing nodes */}
            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              Click any element below to trace incoming/outgoing dependencies, review sandbox state parameters, or inspect operational cascade rules.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {nodes.map(node => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <div 
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all flex flex-col justify-between space-y-2 relative overflow-hidden ${
                      isSelected 
                        ? 'ring-2 ring-cyan-400 shadow-md shadow-cyan-500/5' 
                        : 'hover:bg-slate-800/20'
                    } ${getNodeColorClass(node.type, node.status)}`}
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="text-[8px] uppercase tracking-wider font-extrabold px-1 py-0.2 rounded bg-slate-900 border border-slate-700">
                          {node.type.replace('_', ' ')}
                        </span>
                        <div className={`w-2 h-2 rounded-full ${
                          node.status === 'stable' ? 'bg-emerald-400' :
                          node.status === 'active' ? 'bg-blue-400' :
                          node.status === 'degraded' ? 'bg-amber-400' : 'bg-red-400'
                        }`} />
                      </div>
                      <span className="text-[10.5px] font-black tracking-tight block text-slate-100 uppercase leading-snug">
                        {node.title}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[7.5px] font-bold text-[var(--color-text-tertiary)] uppercase mt-1">
                      <span>ID: {node.id}</span>
                      {node.properties.customCreated && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteNode(node.id);
                          }}
                          className="text-red-400 hover:text-red-300 transition-all p-1 rounded hover:bg-red-500/10"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Node Relationship Detail Panel */}
            {activeFocusNode && activeFocusMap && (
              <div className="p-4 rounded-xl bg-[var(--color-bg-primary)] border border-cyan-500/25 space-y-4">
                <div className="flex justify-between items-start border-b border-[var(--color-border-dim)] pb-2">
                  <div>
                    <span className="text-[8px] uppercase tracking-wider text-cyan-400 font-bold block">Focus Element Detail</span>
                    <strong className="text-xs font-black uppercase tracking-tight text-white block mt-0.5">
                      {activeFocusNode.title} (ID: {activeFocusNode.id})
                    </strong>
                  </div>
                  <button 
                    onClick={() => setSelectedNodeId(null)}
                    className="text-[8.5px] uppercase font-bold text-slate-400 hover:text-white"
                  >
                    ✕ Clear Focus
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Outgoing links */}
                  <div className="space-y-2">
                    <span className="text-[9px] uppercase font-extrabold text-[var(--color-text-secondary)] block">
                      Outgoing Link Mappings:
                    </span>
                    {activeFocusMap.outgoing.length === 0 ? (
                      <div className="text-[8.5px] uppercase text-[var(--color-text-tertiary)] italic">Zero outgoing links mapped.</div>
                    ) : (
                      <div className="space-y-1.5">
                        {activeFocusMap.outgoing.map(({ node, edge }) => (
                          <div key={node.id} className="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between items-center">
                            <div>
                              <span className="text-[8px] text-purple-400 font-bold uppercase block">{edge.relationType}</span>
                              <span className="text-[9.5px] font-bold text-slate-200 uppercase">{node.title}</span>
                            </div>
                            <span className="text-[7.5px] font-black uppercase text-slate-500">
                              REL:{edge.severity}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Incoming links */}
                  <div className="space-y-2">
                    <span className="text-[9px] uppercase font-extrabold text-[var(--color-text-secondary)] block">
                      Incoming Dependents:
                    </span>
                    {activeFocusMap.incoming.length === 0 ? (
                      <div className="text-[8.5px] uppercase text-[var(--color-text-tertiary)] italic">Zero incoming dependents mapped.</div>
                    ) : (
                      <div className="space-y-1.5">
                        {activeFocusMap.incoming.map(({ node, edge }) => (
                          <div key={node.id} className="p-2 rounded bg-slate-900 border border-slate-800 flex justify-between items-center">
                            <div>
                              <span className="text-[8px] text-sky-400 font-bold uppercase block">is target of: {edge.relationType}</span>
                              <span className="text-[9.5px] font-bold text-slate-200 uppercase">{node.title}</span>
                            </div>
                            <span className="text-[7.5px] font-black uppercase text-slate-500">
                              REL:{edge.severity}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Add custom node/edge controllers */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-2">
              🛠️ Structural Linkage Management Controller
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Form 1: Add Custom Node */}
              <form onSubmit={handleAddCustomNode} className="space-y-3">
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Map Custom Structural Node</span>
                <input 
                  type="text" 
                  placeholder="e.g. Inbound Marketing Webhook Client" 
                  value={newNodeTitle}
                  onChange={(e) => setNewNodeTitle(e.target.value)}
                  className="w-full px-3 py-1.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[10px] uppercase outline-none focus:border-purple-500/50 text-[var(--color-text-primary)]"
                />
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[7px] uppercase font-black text-slate-500 block mb-1">Node Domain Category</label>
                    <select 
                      value={newNodeType} 
                      onChange={(e) => setNewNodeType(e.target.value as KnowledgeNodeType)}
                      className="w-full p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[9.5px] uppercase text-[var(--color-text-primary)]"
                    >
                      <option value="workflow">Workflow</option>
                      <option value="connector">Connector</option>
                      <option value="entity">Entity State</option>
                      <option value="governance_policy">Governance Policy</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[7px] uppercase font-black text-slate-500 block mb-1">Initial Status</label>
                    <select 
                      value={newNodeStatus} 
                      onChange={(e) => setNewNodeStatus(e.target.value as KnowledgeNode['status'])}
                      className="w-full p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[9.5px] uppercase text-[var(--color-text-primary)]"
                    >
                      <option value="stable">Stable</option>
                      <option value="degraded">Degraded</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Map Custom Node Node
                </button>
              </form>

              {/* Form 2: Add Custom Edge */}
              <form onSubmit={handleAddCustomEdge} className="space-y-3">
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Deploy Relationships Edge Mappings</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[7px] uppercase font-black text-slate-500 block mb-1">Source Node ID</label>
                    <select 
                      value={newEdgeSource}
                      onChange={(e) => setNewEdgeSource(e.target.value)}
                      className="w-full p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[9.5px] uppercase text-[var(--color-text-primary)]"
                    >
                      <option value="">Select ID</option>
                      {nodes.map(n => <option key={n.id} value={n.id}>{n.id} ({n.type})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[7px] uppercase font-black text-slate-500 block mb-1">Target Node ID</label>
                    <select 
                      value={newEdgeTarget}
                      onChange={(e) => setNewEdgeTarget(e.target.value)}
                      className="w-full p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[9.5px] uppercase text-[var(--color-text-primary)]"
                    >
                      <option value="">Select ID</option>
                      {nodes.map(n => <option key={n.id} value={n.id}>{n.id} ({n.type})</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[7px] uppercase font-black text-slate-500 block mb-1">Relation Type</label>
                    <select 
                      value={newEdgeRelation}
                      onChange={(e) => setNewEdgeRelation(e.target.value)}
                      className="w-full p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[9.5px] uppercase text-[var(--color-text-primary)]"
                    >
                      <option value="routes_via">Routes via</option>
                      <option value="validates">Validates</option>
                      <option value="monitors">Monitors</option>
                      <option value="dependencies_on">Dependencies on</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[7px] uppercase font-black text-slate-500 block mb-1">Severity Weight</label>
                    <select 
                      value={newEdgeSeverity}
                      onChange={(e) => setNewEdgeSeverity(e.target.value as any)}
                      className="w-full p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded text-[9.5px] uppercase text-[var(--color-text-primary)]"
                    >
                      <option value="low">Low Impact</option>
                      <option value="medium">Medium Impact</option>
                      <option value="high">High Impact</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Deploy Edge Mapping
                </button>
              </form>

            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Persistent Memory Timeline & Cascade Risk Analysis (5 cols) */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Real-time Correlations / Cascade Analysis module */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-red-400 flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
              <AlertTriangle className="w-4 h-4" /> Cascade Failure Correlator Index
            </h4>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              Micro-agents continuously analyse system risks and link exceptions directly. Simulate a failures trigger mode to see the ripple analysis below.
            </p>

            {/* Simulated failures controllers */}
            <div className="grid grid-cols-2 gap-2 text-[9.5px]">
              {[
                { label: "✅ Stable Health", value: 'none' },
                { label: "⚠️ Rate Limited", value: 'rate_limited' },
                { label: "🚫 Conn Expired", value: 'auth_expired' },
                { label: "🔥 Slack Timeout", value: 'timeout' }
              ].map(f => (
                <button 
                  key={f.value}
                  onClick={() => executeFailureSimulationToggle(f.value as any)}
                  className={`p-2 rounded border uppercase font-bold transition-all text-center ${
                    contextManager.getFailureMode() === f.value 
                      ? 'bg-purple-600 text-white border-purple-500' 
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {correlations.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-emerald-500/20 bg-emerald-500/5 text-[9px] text-emerald-400 uppercase font-bold text-center">
                ✓ Perfect correlation: Zero active system cascades or integration risks identified.
              </div>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto no-scrollbar">
                {correlations.map(corr => (
                  <div key={corr.id} className="p-3 rounded bg-red-500/5 border border-red-500/20 text-[9.5px] leading-relaxed">
                    <div className="flex justify-between items-center text-[8px] border-b border-red-500/10 pb-1 uppercase font-bold text-red-400 mb-1">
                      <span>IMPACT LEVEL: {corr.impactRadius}</span>
                      <span>Cascade Hazard</span>
                    </div>
                    <p className="uppercase text-slate-200">
                      {corr.impactDescription}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Persistent Memory Logs Timeline */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
              <Database className="w-4 h-4 text-cyan-400" /> Operational Memory Trails
            </h4>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
              {auditTrails.map(trail => (
                <div key={trail.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg flex gap-3 text-[10px]">
                  <div className="pt-0.5">
                    {trail.category === 'deployment' ? (
                      <div className="w-5 h-5 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 text-blue-400 font-bold font-mono text-[9px]">D</div>
                    ) : trail.category === 'failure' ? (
                      <div className="w-5 h-5 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 text-red-400 font-bold font-mono text-[9px]">F</div>
                    ) : trail.category === 'recovery' ? (
                      <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400 font-bold font-mono text-[9px]">R</div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20 text-purple-400 font-bold font-mono text-[9px]">O</div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <strong className="text-slate-100 uppercase tracking-tight">{trail.title}</strong>
                      <span className="text-[8px] text-[var(--color-text-tertiary)]">{new Date(trail.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
                      {trail.description}
                    </p>
                    {Object.keys(trail.meta).length > 0 && (
                      <div className="bg-slate-900/40 p-1.5 rounded text-[8px] font-mono uppercase text-cyan-400 flex flex-wrap gap-x-2">
                        {Object.entries(trail.meta).map(([key, value]) => (
                          <span key={key}>{key}: {String(value)}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Machine Learning / Patterns Repository */}
          <div className="p-5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-purple-400 flex items-center gap-1.5 border-b border-[var(--color-border-dim)] pb-2">
              <TrendingUp className="w-4 h-4 text-purple-400" /> Pattern Learning Repository
            </h4>

            <p className="text-[10px] text-[var(--color-text-secondary)] uppercase">
              Operational memory tracks successful self-healing and optimisation structures learned from automated traces.
            </p>

            <div className="space-y-3">
              {learnedPatterns.map(pat => (
                <div key={pat.id} className="p-3 rounded-lg border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] space-y-2">
                  <div className="flex justify-between items-center text-[9px]">
                    <span className="text-slate-100 font-black uppercase">{pat.patternName}</span>
                    <span className="text-[8px] uppercase px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold">
                      {pat.effectivenessRateScore}% Score
                    </span>
                  </div>
                  <div className="text-[9px] uppercase leading-relaxed text-[var(--color-text-secondary)] space-y-1">
                    <div>Original anomaly triggered: <em className="text-red-400 not-italic font-mono">{pat.originalFailureMode}</em></div>
                    <div className="text-[8px] text-emerald-400 bg-emerald-500/10 p-1 rounded font-bold">
                      Mitigation template: {pat.remedyActionDeployed}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
