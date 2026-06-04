import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { 
  PanelLeft, 
  ChevronLeft, 
  ChevronRight,
  GripVertical,
  Shield,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Activity,
  ChevronDown,
  ChevronUp,
  Brain,
  Terminal,
  Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PreviewPanel } from './PreviewPanel';
import { BuildChatPanel } from './BuildChatPanel';
import { FileExplorerPanel } from '../files/FileExplorerPanel';
import { EditorSettings, ChatMessage, ViewType } from '../types';
import { previewTransportService } from '../services/previewTransportService';
import { guidedBuildService } from '../services/guidedBuildService';

interface BuildWorkspaceProps {
  // File State
  files: any[];
  activeFile: string | null;
  onFileSelect: (path: string) => void;
  // Editor State
  code: string;
  onCodeChange: (code: string | undefined) => void;
  editorSettings: EditorSettings;
  // Build State
  messages: ChatMessage[];
  isGenerating: boolean;
  onSendMessage: (text: string) => void;
  // Preview State
  previewUrl: string;
  isLoading: boolean;
  error: string | null;
  // Navigation
  onNavigate: (view: ViewType) => void;
  currentUser: any;
  // Unified Voice Props
  voiceState?: 'idle' | 'recording' | 'transcribing' | 'error';
  voiceError?: string | null;
  onToggleVoiceRecording?: () => void;
}

export const BuildWorkspace: React.FC<BuildWorkspaceProps> = ({
  files,
  activeFile,
  onFileSelect,
  code,
  onCodeChange,
  editorSettings,
  messages,
  isGenerating,
  onSendMessage,
  previewUrl,
  isLoading,
  error,
  onNavigate,
  currentUser,
  voiceState = 'idle',
  voiceError = null,
  onToggleVoiceRecording
}) => {
  const isReviewer = currentUser.role === 'reviewer';
  const [leftSidebarVisible, setLeftSidebarVisible] = useState(true);
  const [rightPanelVisible, setRightPanelVisible] = useState(true);
  const [activeTab, setActiveTab] = useState<'preview' | 'chat'>('preview');

  // Live Coding Alignment Alert State
  const [liveAlerts, setLiveAlerts] = useState<any[]>([]);
  const [alertsCollapsed, setAlertsCollapsed] = useState(false);

  useEffect(() => {
    const handleAutoSwitch = () => {
      console.log("[BuildWorkspace.tsx] Automatically switching workspace active tab to preview on synthesis complete.");
      setActiveTab('preview');
    };
    window.addEventListener('AUTO_SWITCH_TO_PREVIEW_TAB', handleAutoSwitch);
    window.addEventListener('PREVIEW_REFRESH_REQUIRED', handleAutoSwitch);
    return () => {
      window.removeEventListener('AUTO_SWITCH_TO_PREVIEW_TAB', handleAutoSwitch);
      window.removeEventListener('PREVIEW_REFRESH_REQUIRED', handleAutoSwitch);
    };
  }, []);

  // Debounced scan heuristics for active file code content
  useEffect(() => {
    if (!code) {
      setLiveAlerts([]);
      return;
    }

    const timer = setTimeout(async () => {
      const alerts = await guidedBuildService.scanCodeHeuristics(code, activeFile);
      setLiveAlerts(alerts);
    }, 400);

    return () => clearTimeout(timer);
  }, [code, activeFile]);

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chatInput, setChatInput] = useState('');

  const handleSendChat = () => {
    if (!chatInput.trim() || isGenerating || isReviewer) return;
    onSendMessage(chatInput);
    setChatInput('');
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-[var(--color-bg-tertiary)]">
      {/* File Explorer Sidebar */}
      <AnimatePresence initial={false}>
        {leftSidebarVisible && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="flex flex-col border-r border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] overflow-hidden shrink-0"
          >
            <FileExplorerPanel 
              files={files}
              activeFile={activeFile}
              onFileSelect={onFileSelect}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content: Editor + (Preview or Chat) */}
      <div className="flex-1 flex min-w-0 relative">
        {/* Resize Handle / Toggle Sidebar */}
        <button 
          onClick={() => setLeftSidebarVisible(!leftSidebarVisible)}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 w-4 h-8 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-full flex items-center justify-center hover:bg-[var(--color-bg-secondary)] transition-colors shadow-sm"
        >
          {leftSidebarVisible ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>

        {/* Code Editor */}
        <div className="flex-1 flex flex-col min-w-0 bg-[var(--color-bg-primary)] mb-0.5">
          {/* Editor Header */}
          <div className="h-12 border-b border-[var(--color-border-dim)] flex items-center justify-between px-4 shrink-0 bg-[var(--color-bg-secondary)]">
             <div className="flex items-center gap-2">
                <span className="text-[10px] font-[var(--font-system-label)] font-black uppercase tracking-[var(--tracking-system)] text-[var(--color-text-tertiary)] font-system-label">Active File:</span>
                <span className="text-[11px] font-bold text-[var(--color-text-primary)] font-mono">{activeFile || 'No file selected'}</span>
             </div>

             {/* Live compliance mini ticker */}
             <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[9px] font-black uppercase tracking-[var(--tracking-system)] border border-emerald-500/15 font-system-label">
               <span className="relative flex h-1.5 w-1.5">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
               </span>
               {liveAlerts.length > 0 ? `${liveAlerts.length} Warnings Resolved` : 'SOT Compliant'}
             </div>
          </div>

          <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
            <div className="flex-1 overflow-hidden">
              <Editor
                height="100%"
                language={activeFile?.endsWith('.tsx') || activeFile?.endsWith('.ts') ? 'typescript' : 'javascript'}
                value={code}
                theme={editorSettings.theme}
                onChange={isReviewer ? undefined : onCodeChange}
                options={{
                  readOnly: isReviewer,
                  fontSize: editorSettings.fontSize,
                  wordWrap: editorSettings.wordWrap,
                  minimap: { enabled: editorSettings.minimap },
                  lineNumbers: editorSettings.lineNumbers,
                  tabSize: editorSettings.tabSize,
                  fontLigatures: editorSettings.fontLigatures,
                  folding: editorSettings.folding,
                  guides: {
                    indentation: editorSettings.indentGuides,
                  },
                  stickyScroll: { enabled: editorSettings.stickyScroll },
                  padding: { top: 16, bottom: 16 },
                  smoothScrolling: true,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on'
                }}
              />
            </div>

            {/* Live Coding Heuristics Alerts Section */}
            {liveAlerts.length > 0 && (
              <div className="border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex flex-col shrink-0 transition-all shadow-lg z-[40]">
                {/* Header title */}
                <div 
                  onClick={() => setAlertsCollapsed(!alertsCollapsed)}
                  className="px-4 py-2 bg-rose-500/5 hover:bg-rose-500/10 border-b border-[var(--color-border-dim)] flex items-center justify-between cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-500" />
                    <span className="text-[9.5px] font-black uppercase tracking-[var(--tracking-platform)] text-[#991b1b] font-platform-heading">EDYA Live Architectural Guardian Alert</span>
                    <span className="px-2 py-0.2 bg-rose-100 text-rose-700 rounded-md text-[8px] font-black font-system-label">
                      {liveAlerts.length} Drift Issues
                    </span>
                  </div>
                  {alertsCollapsed ? <ChevronUp className="w-4 h-4 text-rose-800" /> : <ChevronDown className="w-4 h-4 text-rose-800" />}
                </div>

                {/* Rules Violations list details */}
                <AnimatePresence>
                  {!alertsCollapsed && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="p-4 space-y-3 max-h-[160px] overflow-y-auto custom-scrollbar"
                    >
                      {liveAlerts.map((alert, idx) => (
                        <div key={idx} className="p-3 bg-[var(--color-bg-primary)] border border-rose-500/20 rounded-xl flex gap-3.5 items-start shadow-sm">
                          <AlertTriangle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5 animate-pulse" />
                          <div className="space-y-1">
                            <span className="text-[9.5px] font-black uppercase tracking-wide tracking-tight text-rose-700 leading-none">
                              {alert.title} ({alert.ruleId})
                            </span>
                            <p className="text-[10px] font-bold text-[var(--color-text-secondary)] leading-relaxed">{alert.description}</p>
                            <p className="text-[9.5px] text-blue-600 font-extrabold flex items-center gap-1.5 bg-blue-500/5 px-2 py-0.5 rounded-md border border-blue-500/10 max-w-[500px] mt-1.5">
                              <Brain className="w-3 h-3 text-[var(--color-accent)]" /> {alert.recommendation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel Toggle Container */}
        <div className="flex items-center relative z-20 h-full">
           <button 
             onClick={() => setRightPanelVisible(!rightPanelVisible)}
             className="w-1.5 h-full bg-transparent hover:bg-[var(--color-accent)]/30 border-r border-[var(--color-border-dim)] group transition-all flex items-center justify-center cursor-col-resize shrink-0"
           />
        </div>

        {/* Right Panel: Preview / Build Chat */}
        <AnimatePresence initial={false}>
          {rightPanelVisible && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 500, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="flex flex-col border-l border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] overflow-hidden shrink-0 shadow-2xl z-10"
            >
              {/* Tabs */}
              <div className="flex border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] shrink-0">
                <button 
                  onClick={() => setActiveTab('preview')}
                  className={`flex-1 h-10 text-[9px] font-black uppercase tracking-[var(--tracking-system)] font-system-label transition-all ${activeTab === 'preview' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] border-t-2 border-[var(--color-accent)]' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
                >
                  Live Preview
                </button>
                <button 
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 h-10 text-[9px] font-black uppercase tracking-[var(--tracking-system)] font-system-label transition-all ${activeTab === 'chat' ? 'bg-[var(--color-bg-primary)] text-[var(--color-accent)] border-t-2 border-[var(--color-accent)]' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
                >
                  Agent Chat (Coach)
                </button>
              </div>

              <div 
                className="flex-1 flex flex-col min-h-0" 
                style={{ display: activeTab === 'preview' ? 'flex' : 'none' }}
              >
                <PreviewPanel 
                  isLoading={isLoading}
                  error={error}
                  previewUrl={previewUrl}
                  previewDevice={previewDevice}
                  isFullscreen={isFullscreen}
                  onRefresh={() => {
                    previewTransportService.dispatchPreviewRefresh();
                  }}
                  onFullscreenToggle={() => setIsFullscreen(!isFullscreen)}
                  onDeviceChange={setPreviewDevice}
                  onOpenNewTab={() => window.open(previewUrl, '_blank')}
                />
              </div>
              <div 
                className="flex-1 flex flex-col min-h-0" 
                style={{ display: activeTab === 'chat' ? 'flex' : 'none' }}
              >
                <BuildChatPanel 
                  messages={messages}
                  inputValue={chatInput}
                  isGenerating={isGenerating || isReviewer}
                  onInputChange={isReviewer ? () => {} : setChatInput}
                  onSendMessage={handleSendChat}
                  onFileUpload={() => {}}
                  voiceState={voiceState}
                  voiceError={voiceError}
                  onToggleVoiceRecording={onToggleVoiceRecording}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
