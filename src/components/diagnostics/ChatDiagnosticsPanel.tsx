import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Clock, 
  Database, 
  Terminal, 
  XOctagon, 
  RefreshCcw, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle,
  Copy,
  Check,
  Search,
  Filter,
  ArrowRight,
  Info
} from 'lucide-react';

interface ChatExecution {
  requestId: string;
  chatId: string;
  executionId: string;
  provider: string;
  status: string;
  chunkCount: number;
  tokenCount: number;
  startTime: number;
  endTime?: number;
  elapsedTime: number;
  currentFunction: string;
  currentAwait: string;

  providerStatus: string;
  executionState: string;
  firstChunkReceived: 'YES' | 'NO';
  chunksCount: number;
  lastChunkTimestamp: number;
  currentBlockingFunction: string;
  currentBlockingAwait: string;
  failoverTriggered: 'YES' | 'NO';
  fallbackProvider: string;
  tokensGenerated?: number;
}

export const ChatDiagnosticsPanel: React.FC = () => {
  const [activeExecutions, setActiveExecutions] = useState<ChatExecution[]>([]);
  const [recentExecutions, setRecentExecutions] = useState<ChatExecution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterProvider, setFilterProvider] = useState<string>('all');
  const [filterState, setFilterState] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cancelStatus, setCancelStatus] = useState<{ [key: string]: 'idle' | 'cancelling' | 'success' | 'failed' }>({});
  const [showHelpModal, setShowHelpModal] = useState(false);

  const fetchTelemetry = async () => {
    try {
      const response = await fetch('/api/chat-diagnostics');
      if (response.ok) {
        const data = await response.json();
        setActiveExecutions(data.active || []);
        setRecentExecutions(data.recent || []);
      }
    } catch (err) {
      console.error('Failed to fetch chat diagnostics telemetry:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Poll active executions every 1 second
  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(() => {
      fetchTelemetry();
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleCancelRequest = async (requestId: string) => {
    setCancelStatus(prev => ({ ...prev, [requestId]: 'cancelling' }));
    try {
      const res = await fetch('/api/chat-cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId })
      });
      if (res.ok) {
        setCancelStatus(prev => ({ ...prev, [requestId]: 'success' }));
        fetchTelemetry();
        setTimeout(() => {
          setCancelStatus(prev => {
            const copy = { ...prev };
            delete copy[requestId];
            return copy;
          });
        }, 2000);
      } else {
        setCancelStatus(prev => ({ ...prev, [requestId]: 'failed' }));
      }
    } catch {
      setCancelStatus(prev => ({ ...prev, [requestId]: 'failed' }));
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Calculate high-level performance metrics
  const totalQueries = activeExecutions.length + recentExecutions.length;
  const failoverCount = [...activeExecutions, ...recentExecutions].filter(x => x.failoverTriggered === 'YES').length;
  const failoverRate = totalQueries > 0 ? ((failoverCount / totalQueries) * 100).toFixed(1) : '0.0';

  const completedCount = recentExecutions.filter(x => x.executionState === 'Completed').length;
  const averageLatency = completedCount > 0
    ? (recentExecutions.filter(x => x.executionState === 'Completed').reduce((acc, curr) => acc + curr.elapsedTime, 0) / completedCount / 1000).toFixed(2)
    : '0.00';

  const stateColors: Record<string, string> = {
    'Queued': 'bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 border-gray-300 dark:border-zinc-700',
    'Routing': 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900/50',
    'Waiting For Provider': 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/50',
    'Receiving Chunks': 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900/50',
    'Sending Chunks': 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900/50',
    'Completed': 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/50',
    'Cancelled': 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/50',
    'Failed': 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900/50',
  };

  const getUniqueProviders = () => {
    const list = new Set([...activeExecutions, ...recentExecutions].map(x => x.provider));
    return Array.from(list);
  };

  // Filter lists
  const matchFilter = (item: ChatExecution) => {
    if (filterProvider !== 'all' && item.provider !== filterProvider) return false;
    if (filterState !== 'all' && item.executionState !== filterState) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        item.requestId.toLowerCase().includes(q) ||
        item.chatId.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.executionState.toLowerCase().includes(q) ||
        (item.currentBlockingFunction && item.currentBlockingFunction.toLowerCase().includes(q))
      );
    }
    return true;
  };

  const filteredActive = activeExecutions.filter(matchFilter);
  const filteredRecent = recentExecutions.filter(matchFilter);

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  return (
    <div className="space-y-6" id="chat-diagnostics-dashboard">
      {/* Top Title Bar with Interactive Refresh and Help */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl relative shadow-md overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-indigo-500 animate-pulse" />
            <h2 className="text-lg font-bold tracking-tight text-[var(--color-text-primary)]">Chat Diagnostics Operational Centre</h2>
          </div>
          <p className="text-xs text-[var(--color-text-tertiary)] max-w-2xl">
            Real-time server-side execution analysis. Diagnose streaming blockages, provider timeouts, failovers, and connection issues instantly without viewing browser console output.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowHelpModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-indigo-500 hover:text-indigo-500 transition-all cursor-pointer"
            id="btn-show-telemetry-guide"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Telemetry Guide
          </button>
          <button
            onClick={fetchTelemetry}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all shadow-md cursor-pointer cursor-default"
            id="btn-force-refresh-telemetry"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            Refresh Control
          </button>
        </div>
      </div>

      {/* Analytics Cards Dashboard */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="telemetry-overview-metrics">
        {/* Metric 1 */}
        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">Active Streams</span>
            <div className="text-2xl font-black font-mono text-[var(--color-text-primary)]">{activeExecutions.length}</div>
            <span className="text-[10px] text-indigo-500 flex items-center gap-1">
              <Activity className="w-3 h-3 animate-ping" />
              Live Telemetry Streams
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">Average Latency</span>
            <div className="text-2xl font-black font-mono text-[var(--color-text-primary)]">{averageLatency}s</div>
            <span className="text-[10px] text-emerald-500 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Fully Complete Responses
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">Failover Protection</span>
            <div className="text-2xl font-black font-mono text-[var(--color-text-primary)]">{failoverRate}%</div>
            <span className="text-[10px] text-amber-500 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              Auto local falls trigger count
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-1">
            <span className="text-xs font-medium text-[var(--color-text-tertiary)] uppercase tracking-wider">Total Diagnostic Log</span>
            <div className="text-2xl font-black font-mono text-[var(--color-text-primary)]">{totalQueries}</div>
            <span className="text-[10px] text-[var(--color-text-tertiary)] flex items-center gap-1">
              <Database className="w-3 h-3" />
              Combined database instances
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-zinc-500/10 flex items-center justify-center text-[var(--color-text-secondary)]">
            <Database className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control Filters Layer */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl shadow-sm">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-[var(--color-text-tertiary)]" />
          <input
            type="text"
            placeholder="Search by ID, active provider, workflow state, etc..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] focus:outline-none focus:border-indigo-500 transition-all"
            id="field-search-telemetry"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
            <span className="text-xs text-[var(--color-text-tertiary)]">Provider:</span>
            <select
              value={filterProvider}
              onChange={(e) => setFilterProvider(e.target.value)}
              className="py-1 px-2.5 text-xs rounded-lg border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] focus:outline-none focus:border-indigo-500"
              id="select-filter-provider"
            >
              <option value="all">Unfiltered View</option>
              {getUniqueProviders().map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--color-text-tertiary)]">Workflow State:</span>
            <select
              value={filterState}
              onChange={(e) => setFilterState(e.target.value)}
              className="py-1 px-2.5 text-xs rounded-lg border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] focus:outline-none focus:border-indigo-500"
              id="select-filter-state"
            >
              <option value="all">All States</option>
              <option value="Queued">Queued</option>
              <option value="Routing">Routing</option>
              <option value="Waiting For Provider">Waiting For Provider</option>
              <option value="Receiving Chunks">Receiving Chunks</option>
              <option value="Sending Chunks">Sending Chunks</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* ACTIVE LIVE EXECUTIONS COMPONENT */}
      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl shadow-sm overflow-hidden" id="diagnostics-live-executions-block">
        <div className="p-4 bg-[var(--color-bg-primary)] border-b border-[var(--color-border-dim)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <h3 className="text-sm font-extrabold tracking-tight text-[var(--color-text-primary)] uppercase">Active Live Executions ({filteredActive.length})</h3>
          </div>
          <span className="text-[10px] font-mono font-medium text-[var(--color-text-tertiary)]">POLLING REALTIME INTERVAL: 1500MS</span>
        </div>

        {filteredActive.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Activity className="w-10 h-10 text-[var(--color-text-tertiary)] mx-auto opacity-40" />
            <p className="text-sm font-semibold text-[var(--color-text-secondary)]">No Active Conversational Streams Detected</p>
            <p className="text-xs text-[var(--color-text-tertiary)] max-w-md mx-auto">
              Ready to analyse incoming traffic. Run a generation or chat from the model sandbox workspace to see internal streaming states register live right here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--color-bg-primary)]/50 border-b border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">
                  <th className="p-4">Identifications</th>
                  <th className="p-4">Active Provider</th>
                  <th className="p-4">Operational Status & State</th>
                  <th className="p-4 text-center">Telemetry Data</th>
                  <th className="p-4">Current Bottleneck Await</th>
                  <th className="p-4">Failover System</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-dim)]">
                {filteredActive.map((exec) => (
                  <tr key={exec.requestId} className="hover:bg-[var(--color-bg-primary)]/30 transition-all group">
                    {/* Identifications Column */}
                    <td className="p-4 space-y-1.5 max-w-[200px]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">REQ</span>
                        <span className="font-mono font-semibold text-[var(--color-text-secondary)]">{exec.requestId}</span>
                        <button 
                          onClick={() => copyToClipboard(exec.requestId)}
                          className="p-1 text-[var(--color-text-tertiary)] hover:text-indigo-400 rounded hover:bg-zinc-800 transition-all cursor-pointer"
                        >
                          {copiedId === exec.requestId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-emerald-400" />}
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">EXEC</span>
                        <span className="font-mono text-[var(--color-text-tertiary)] truncate block" title={exec.executionId}>{exec.executionId}</span>
                        <button 
                          onClick={() => copyToClipboard(exec.executionId)}
                          className="p-1 text-[var(--color-text-tertiary)] hover:text-indigo-400 rounded hover:bg-zinc-800 transition-all cursor-pointer"
                        >
                          {copiedId === exec.executionId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wide text-zinc-400 bg-zinc-500/10 px-1.5 py-0.5 rounded">CHAT</span>
                        <span className="font-mono text-[var(--color-text-tertiary)] truncate block" title={exec.chatId}>{exec.chatId}</span>
                        <button 
                          onClick={() => copyToClipboard(exec.chatId)}
                          className="p-1 text-[var(--color-text-tertiary)] hover:text-indigo-400 rounded hover:bg-zinc-800 transition-all cursor-pointer"
                        >
                          {copiedId === exec.chatId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </td>

                    {/* Active Provider Column */}
                    <td className="p-4 space-y-1">
                      <div className="font-semibold text-[var(--color-text-primary)]">{exec.provider}</div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[11px] text-[var(--color-text-tertiary)] font-mono">{exec.providerStatus}</span>
                      </div>
                    </td>

                    {/* Operational Status & State Badges */}
                    <td className="p-4 space-y-1.5">
                      <div>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-extrabold tracking-wide border ${stateColors[exec.executionState] || stateColors.Queued}`}>
                          {exec.executionState}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--color-text-tertiary)] font-mono flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        Start: {formatTime(exec.startTime)} ({formatDuration(Date.now() - exec.startTime)} active)
                      </div>
                    </td>

                    {/* Telemetry Data Column */}
                    <td className="p-4 font-mono text-center space-y-1.5">
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-left min-w-[170px] bg-[var(--color-bg-primary)]/40 p-2 rounded-xl border border-[var(--color-border-dim)]">
                        <span className="text-[10px] text-[var(--color-text-tertiary)]">Chunks:</span>
                        <span className="text-[11px] text-[var(--color-text-secondary)] font-bold text-right">{exec.chunksCount}</span>
                        
                        <span className="text-[10px] text-[var(--color-text-tertiary)]">First Chunk:</span>
                        <span className={`text-[11px] font-bold text-right ${exec.firstChunkReceived === 'YES' ? 'text-emerald-400' : 'text-red-400'}`}>
                          {exec.firstChunkReceived}
                        </span>

                        <span className="text-[10px] text-[var(--color-text-tertiary)]">Tokens Out:</span>
                        <span className="text-[11px] text-zinc-400 font-bold text-right">{exec.tokensGenerated || 0}</span>
                        
                        <span className="text-[10px] text-[var(--color-text-tertiary)]">Last Chunk:</span>
                        <span className="text-[10px] text-indigo-400 text-right font-semibold">
                          {exec.lastChunkTimestamp > 0 ? formatTime(exec.lastChunkTimestamp) : 'Never'}
                        </span>
                      </div>
                    </td>

                    {/* Current Bottleneck/Await Column */}
                    <td className="p-4 space-y-1.5 max-w-[220px]">
                      <div className="space-y-1 p-2 bg-red-950/20 border border-red-500/10 rounded-xl">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-bold uppercase py-0.5 px-1 bg-red-500/20 text-red-300 rounded">Function</span>
                          <span className="font-mono text-[11px] text-red-300 font-semibold truncate block max-w-[150px]" title={exec.currentBlockingFunction}>
                            {exec.currentBlockingFunction}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-bold uppercase py-0.5 px-1 bg-rose-500/20 text-rose-300 rounded">Awaiter</span>
                          <span className="font-mono text-[10px] text-rose-300 truncate block max-w-[150px]" title={exec.currentBlockingAwait}>
                            {exec.currentBlockingAwait}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Failover Protection Column */}
                    <td className="p-4 space-y-1 font-mono text-left">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[11px] font-extrabold ${exec.failoverTriggered === 'YES' ? 'text-amber-400' : 'text-[var(--color-text-tertiary)]'}`}>
                          Triggered: {exec.failoverTriggered}
                        </span>
                      </div>
                      {exec.failoverTriggered === 'YES' && (
                        <div className="text-[10px] text-amber-500/80 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded truncate max-w-[140px]" title={exec.fallbackProvider}>
                          {exec.fallbackProvider}
                        </div>
                      )}
                    </td>

                    {/* Manual Cancel Actions */}
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleCancelRequest(exec.requestId)}
                        disabled={cancelStatus[exec.requestId] === 'cancelling' || cancelStatus[exec.requestId] === 'success'}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all shadow-sm ${
                          cancelStatus[exec.requestId] === 'cancelling'
                            ? 'bg-zinc-700 text-zinc-400 border border-zinc-600 cursor-not-allowed'
                            : cancelStatus[exec.requestId] === 'success'
                            ? 'bg-emerald-600 text-white cursor-default'
                            : 'bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/10 hover:border-red-600 cursor-pointer'
                        }`}
                        id={`btn-cancel-${exec.requestId}`}
                      >
                        <XOctagon className="w-3.5 h-3.5" />
                        {cancelStatus[exec.requestId] === 'cancelling' ? 'Cancelling...' :
                         cancelStatus[exec.requestId] === 'success' ? 'Cancelled!' : 'Force Close'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RECENT HISTORICAL EXECUTIONS */}
      <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl shadow-sm overflow-hidden" id="diagnostics-recent-history-block">
        <div className="p-4 bg-[var(--color-bg-primary)] border-b border-[var(--color-border-dim)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-extrabold tracking-tight text-[var(--color-text-primary)] uppercase">Recent Executions Log & History ({filteredRecent.length})</h3>
          </div>
          <span className="text-[10px] font-mono font-medium text-[var(--color-text-tertiary)]">CAP: LAST 50 COMPLETED REQUESTS</span>
        </div>

        {filteredRecent.length === 0 ? (
          <div className="p-12 text-center text-[var(--color-text-tertiary)] text-xs">
            No completed executions recorded in this diagnostic session yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--color-bg-primary)]/50 border-b border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] font-bold uppercase tracking-wider">
                  <th className="p-4">Indentations</th>
                  <th className="p-4">Provider</th>
                  <th className="p-4">Status & Run Interval</th>
                  <th className="p-4">Telemetry Specs</th>
                  <th className="p-4">Failover Details</th>
                  <th className="p-4">Blocking Call Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-dim)]">
                {filteredRecent.map((exec) => (
                  <tr key={exec.requestId} className="hover:bg-[var(--color-bg-primary)]/20 transition-all">
                    {/* Identifications Column */}
                    <td className="p-4 space-y-1">
                      <div className="font-mono font-semibold text-[var(--color-text-secondary)]">{exec.requestId}</div>
                      <div className="font-mono text-[10px] text-[var(--color-text-tertiary)] truncate max-w-[150px]" title={exec.chatId}>
                        Chat: {exec.chatId}
                      </div>
                    </td>

                    {/* Provider Column */}
                    <td className="p-4">
                      <div className="font-semibold text-[var(--color-text-primary)]">{exec.provider}</div>
                    </td>

                    {/* Status & Run Interval */}
                    <td className="p-4 space-y-1">
                      <div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${stateColors[exec.executionState] || stateColors.Queued}`}>
                          {exec.executionState}
                        </span>
                      </div>
                      <div className="text-[10px] text-[var(--color-text-tertiary)] font-mono">
                        Ran for: <span className="font-bold text-[var(--color-text-secondary)]">{formatDuration(exec.elapsedTime)}</span>
                      </div>
                    </td>

                    {/* Telemetry specs */}
                    <td className="p-4 font-mono text-[11px] space-y-0.5">
                      <div>Chunks: <span className="font-bold text-[var(--color-text-secondary)]">{exec.chunksCount}</span></div>
                      <div>Tokens Generated: <span className="font-bold text-zinc-400">{exec.tokensGenerated || 0}</span></div>
                    </td>

                    {/* Failover Triggered */}
                    <td className="p-4 space-y-0.5 font-mono">
                      <div className={`text-[11px] ${exec.failoverTriggered === 'YES' ? 'text-amber-400 font-bold' : 'text-[var(--color-text-tertiary)]'}`}>
                        Failover: {exec.failoverTriggered}
                      </div>
                      {exec.failoverTriggered === 'YES' && (
                        <div className="text-[10px] text-amber-500/80 max-w-[180px] truncate" title={exec.fallbackProvider}>
                          {exec.fallbackProvider}
                        </div>
                      )}
                    </td>

                    {/* Blocking Call Target */}
                    <td className="p-4 font-mono text-[10px] text-[var(--color-text-tertiary)] space-y-0.5 max-w-[200px] truncate">
                      <div>Func: <span className="text-[var(--color-text-secondary)]">{exec.currentBlockingFunction || 'None'}</span></div>
                      <div>Await: <span className="text-[var(--color-text-secondary)]">{exec.currentBlockingAwait || 'None'}</span></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* HELP MODAL DIALOG */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2.5 text-indigo-400">
              <Info className="w-5 h-5" />
              <h3 className="text-base font-bold text-[var(--color-text-primary)]">Chat Diagnostics Telemetry Guide</h3>
            </div>
            
            <p className="text-xs text-[var(--color-text-secondary)]">
              This panel exposes server-side execution steps during live streaming. Here is what each status represents:
            </p>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-2.5 bg-[var(--color-bg-primary)] rounded-lg">
                <span className="font-bold text-indigo-400 block mb-0.5">1. Routing</span>
                <span className="text-[var(--color-text-tertiary)]">The gateway is validating credentials, checking quotas, and selecting server endpoints is completed.</span>
              </div>
              <div className="p-2.5 bg-[var(--color-bg-primary)] rounded-lg">
                <span className="font-bold text-amber-400 block mb-0.5">2. Waiting For Provider</span>
                <span className="text-[var(--color-text-tertiary)]">A HTTP post connection has been dispatched. The server is waiting for response headers from NVIDIA/Cloud endpoints. If stuck here, the API endpoints or network routes are congested.</span>
              </div>
              <div className="p-2.5 bg-[var(--color-bg-primary)] rounded-lg">
                <span className="font-bold text-blue-400 block mb-0.5">3. Receiving Chunks / Sending Chunks</span>
                <span className="text-[var(--color-text-tertiary)]">TCP stream is active. Binary packets are decoded and piped immediately to client. Chunk counts count raw message increments.</span>
              </div>
              <div className="p-2.5 bg-[var(--color-bg-primary)] rounded-lg">
                <span className="font-bold text-amber-500 block mb-0.5">4. Failover</span>
                <span className="text-[var(--color-text-tertiary)]">Detected 401 unauth or credential challenges. Automatically spawned local resilient synthetic completion engine on server side to preserve terminal workspace uptime.</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
