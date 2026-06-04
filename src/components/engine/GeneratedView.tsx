import React, { useState } from 'react';
import { Activity, Cpu, ShieldAlert, Sparkles, Terminal } from 'lucide-react';
import { ComponentBridge } from './ComponentBridge';

export default function GeneratedUI() {
  const [clickCount, setClickCount] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'system' | 'telemetry'>('system');

  const handleInteractiveTrigger = () => {
    const updatedCount = clickCount + 1;
    setClickCount(updatedCount);
    
    // Log telemetry back via standard prebuilt bridge
    ComponentBridge.registerTelemetry('User Tap Simulation', 'success', {
      clickIndex: updatedCount,
      timestamp: Date.now()
    });

    ComponentBridge.dispatchEvent('TASK_WORKSPACE_COUNT_UPDATE', {
      clicks: updatedCount
    });
  };

  return (
    <div id="generated-workspace-viewport" className="min-h-screen bg-[#0F1115] text-[#E9ECEF] p-4 md:p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Dashboard Header Banner */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-[#161920] p-6 rounded-2xl border border-[#222630] gap-4" id="view-dashboard-header">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1 px-2.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[9px] font-mono text-cyan-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" /> Dynamic UI Layer Verified
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#E9ECEF] flex items-center gap-2">
              Mission Control Workspace
            </h1>
            <p className="text-xs md:text-sm text-[#A0AEC0] mt-1">High-performance React layout (Dynamic UI Synthesis)</p>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-[#0F1115] px-4 py-2 rounded-xl border border-[#2D323E] text-center">
              <span className="text-[10px] text-[#718096] block font-mono uppercase">Interactive Taps</span>
              <span className="text-base font-bold text-cyan-400 font-mono transition-colors">{clickCount}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Nav Tabs */}
        <div className="flex border-b border-[#222630] gap-6 text-sm" id="view-tabs">
          <button 
            onClick={() => setActiveTab('system')} 
            className={`pb-3 font-semibold transition-all ${activeTab === 'system' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            System Operations
          </button>
          <button 
            onClick={() => setActiveTab('telemetry')} 
            className={`pb-3 font-semibold transition-all ${activeTab === 'telemetry' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Diagnostics Logs
          </button>
        </div>

        {activeTab === 'system' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="ops-panel-grid">
            
            {/* Bento Grid Item 1: Actions */}
            <div className="bg-[#161920] p-5 rounded-2xl border border-[#222630] flex flex-col justify-between space-y-4" id="ops-card-actions">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-rose-400">
                  <Terminal className="w-4 h-4" />
                  <span className="text-xs font-mono uppercase tracking-wider font-bold">Action Suite</span>
                </div>
                <h3 className="text-md font-bold text-white">Event Dispatch Pipeline</h3>
                <p className="text-xs text-[#A0AEC0] leading-relaxed">
                  Trigger mock micro-agent processes directly inside the sandbox frame environment.
                </p>
              </div>
              <button 
                onClick={handleInteractiveTrigger}
                className="w-full bg-[#1F2432] hover:bg-cyan-500/10 hover:border-cyan-500/40 text-cyan-400 border border-[#2D323E] py-2.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
              >
                <span>Trigger Event Log</span>
              </button>
            </div>

            {/* Bento Grid Item 2: Telemetry status */}
            <div className="bg-[#161920] p-5 rounded-2xl border border-[#222630] space-y-3" id="ops-card-telemetry">
              <div className="flex items-center gap-2 text-[#48BB78]">
                <Activity className="w-4 h-4" />
                <span className="text-xs font-mono uppercase tracking-wider font-bold">State Observability</span>
              </div>
              <h3 className="text-md font-bold text-white">Telemetry Channels</h3>
              
              <div className="space-y-2.5">
                <div className="flex justify-between items-center bg-[#0F1115] p-2 px-3 rounded-lg border border-[#222630] text-xs">
                  <span className="text-slate-400 font-mono">Stream Connection</span>
                  <span className="text-[#48BB78] font-semibold flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#48BB78] animate-ping"></span> Live Active
                  </span>
                </div>
                <div className="flex justify-between items-center bg-[#0F1115] p-2 px-3 rounded-lg border border-[#222630] text-xs">
                  <span className="text-slate-400 font-mono">Frame Ingress</span>
                  <span className="text-cyan-400 font-semibold font-mono">3000/TCP</span>
                </div>
                <div className="flex justify-between items-center bg-[#0F1115] p-2 px-3 rounded-lg border border-[#222630] text-xs">
                  <span className="text-slate-400 font-mono">Hydration Offset</span>
                  <span className="text-[#A0AEC0] font-mono">0.05ms</span>
                </div>
              </div>
            </div>

            {/* Bento Grid Item 3: Core CPU */}
            <div className="bg-[#161920] p-5 rounded-2xl border border-[#222630] space-y-3" id="ops-card-hardware">
              <div className="flex items-center gap-2 text-orange-400">
                <Cpu className="w-4 h-4" />
                <span className="text-xs font-mono uppercase tracking-wider font-bold">Hardware Vector</span>
              </div>
              <h3 className="text-md font-bold text-white">Process Metrics</h3>
              <p className="text-xs text-[#A0AEC0] leading-relaxed">
                Asynchronous worker node balances rendering tasks gracefully across sandbox environments.
              </p>
              
              <div className="w-full bg-[#0F1115] h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-cyan-400 to-indigo-500 h-full w-[42%] rounded-full"></div>
              </div>
              <div className="flex justify-between text-[10px] text-[#718096] font-mono pt-1">
                <span>CPU: 42%</span>
                <span>VRAM: 1.2 GB</span>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-[#161920] rounded-2xl border border-[#222630] p-6" id="diagnostics-log-view">
            <h3 className="text-sm font-semibold text-[#E9ECEF] uppercase tracking-wider font-mono mb-4 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-orange-400" /> Micro-Agent Diagnostics Feed
            </h3>
            <div className="bg-[#0F1115] border border-[#2D323E] rounded-xl p-4 font-mono text-xs text-amber-500 space-y-2 max-h-[16rem] overflow-y-auto">
              <div>[INFO] [STATION-WAVE] Frame loading complete. Fast render mode initiated...</div>
              {clickCount > 0 && (
                <div className="text-cyan-400 animate-[pulse_1s_infinite]">
                  [EVENT] Dispatching custom notification log parameter index: {clickCount}
                </div>
              )}
              <div>[INFO] Connecting telemetry routing loops...</div>
              <div>[SUCCESS] mTLS secure authentication established.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
