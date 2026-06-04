import React from 'react';
import { 
  Monitor, 
  Smartphone, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  ExternalLink, 
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EdyaLogo } from '../components/EdyaLogo';
import { previewTransportService } from '../services/previewTransportService';
import { PreviewSandboxSecurity } from '../services/PreviewSandboxSecurity';

interface PreviewPanelProps {
  isLoading: boolean;
  error: string | null;
  previewUrl: string;
  previewDevice: 'desktop' | 'mobile';
  isFullscreen: boolean;
  onRefresh: () => void;
  onFullscreenToggle: () => void;
  onDeviceChange: (device: 'desktop' | 'mobile') => void;
  onOpenNewTab: () => void;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  isLoading,
  error,
  previewUrl,
  previewDevice,
  isFullscreen,
  onRefresh,
  onFullscreenToggle,
  onDeviceChange,
  onOpenNewTab
}) => {
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  React.useEffect(() => {
    previewTransportService.logPreviewMount();
    const unsubscribe = previewTransportService.subscribeToUiPayload((code) => {
      if (iframeRef.current) {
        console.log("[PreviewPanel] Hydration flow: Hydrating iframe with newly received UI synthesis payload from subscription.");
        iframeRef.current.srcdoc = previewTransportService.wrapInHtmlEnvelope(code);
      }
    });
    return () => unsubscribe();
  }, []);



  return (
    <div className={`flex flex-col h-full bg-[var(--color-bg-secondary)] border-l border-[var(--color-border-dim)] transition-all ${isFullscreen ? 'fixed inset-0 z-[1000] bg-black' : 'relative'}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-12 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex bg-[var(--color-bg-secondary)] p-0.5 rounded-lg border border-[var(--color-border-dim)]">
            <button 
              onClick={() => onDeviceChange('desktop')}
              className={`p-1.5 rounded-sm transition-all ${previewDevice === 'desktop' ? 'bg-[var(--color-bg-primary)] shadow-sm text-[var(--color-accent)]' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button 
              onClick={() => onDeviceChange('mobile')}
              className={`p-1.5 rounded-sm transition-all ${previewDevice === 'mobile' ? 'bg-[var(--color-bg-primary)] shadow-sm text-[var(--color-accent)]' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-secondary)]'}`}
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)]">Live Preview</span>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={onRefresh}
            className={`p-2 hover:bg-[var(--color-bg-secondary)] rounded-lg transition-colors ${isLoading ? 'animate-spin text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)]'}`}
            title="Refresh Preview"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button 
            onClick={onOpenNewTab}
            className="p-2 hover:bg-[var(--color-bg-secondary)] rounded-lg text-[var(--color-text-secondary)] transition-colors"
            title="Open in New Tab"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
          <button 
            onClick={onFullscreenToggle}
            className="p-2 hover:bg-[var(--color-bg-secondary)] rounded-lg text-[var(--color-text-secondary)] transition-colors"
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Frame Container */}
      <div className="flex-1 overflow-hidden flex items-center justify-center p-4 relative">
        <AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute top-6 right-6 z-50 flex items-center gap-2.5 bg-[#161920]/95 border border-[#3182CE]/50 px-3 py-1.5 rounded-full backdrop-blur-md shadow-xl"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3182CE] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3182CE]"></span>
              </span>
              <span className="text-[9px] font-mono font-black tracking-wider text-[#E9ECEF] uppercase">Streaming Hydration Active</span>
            </motion.div>
          )}
        </AnimatePresence>

        {error ? (
          <div className="flex flex-col items-center gap-4 text-center max-w-sm">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Deployment Interrupted</h3>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{error}</p>
            <button onClick={onRefresh} className="btn-primary flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Retry Build
            </button>
          </div>
        ) : (
          <div 
            className={`transition-all duration-500 ease-out shadow-2xl relative ${
              previewDevice === 'mobile' 
                ? 'w-[375px] h-[667px] border-[12px] border-gray-900 rounded-[3rem]' 
                : 'w-full h-full rounded-xl border border-[var(--color-border-dim)] overflow-hidden'
            }`}
          >
            {previewDevice === 'mobile' && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl z-20" />}
            <iframe 
              ref={iframeRef}
              src={previewUrl} 
              className="w-full h-full bg-white transition-opacity duration-300"
              title="EDYA Live Preview"
              id="preview-iframe"
              sandbox={PreviewSandboxSecurity.getSecuredSandboxFlags()}
            />
          </div>
        )}
      </div>
    </div>
  );
};
