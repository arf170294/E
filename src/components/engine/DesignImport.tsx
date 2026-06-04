import React, { useState } from 'react';
import { 
  Upload, FileText, Image, FileCode, CheckCircle2,
  List, Trash2, ArrowRight, Layers, Sparkles, AlertCircle
} from 'lucide-react';

export type ImportFormat = 'png_jpg' | 'svg' | 'pdf' | 'figma';

export interface ImportedAsset {
  id: string;
  name: string;
  format: ImportFormat;
  size: string;
  status: 'scanned' | 'processing' | 'ready';
  previewUrl?: string;
  deviceTarget: 'desktop' | 'mobile' | 'both';
}

interface DesignImportProps {
  onImport: (assets: ImportedAsset[]) => void;
  onSelectPremade: (type: 'fintech' | 'crm' | 'marketplace') => void;
  currentAssets: ImportedAsset[];
  onRemoveAsset: (id: string) => void;
}

export const DesignImport: React.FC<DesignImportProps> = ({
  onImport,
  onSelectPremade,
  currentAssets,
  onRemoveAsset
}) => {
  const [selectedFormat, setSelectedFormat] = useState<ImportFormat>('png_jpg');
  const [dragActive, setDragActive] = useState(false);
  const [deviceOption, setDeviceOption] = useState<'desktop' | 'mobile' | 'both'>('desktop');

  const formatOptions = [
    { id: 'png_jpg', name: 'PNG / JPG Image', desc: 'Synthesise using visual OCR & component element scanner', icon: Image },
    { id: 'svg', name: 'SVG Vectors', desc: 'Vector XML layout extraction & direct layer matching', icon: FileCode },
    { id: 'pdf', name: 'PDF Documents', desc: 'Document layout structural segmentation & extraction', icon: FileText },
    { id: 'figma', name: 'Figma Canvas Package', desc: 'Full Figma API JSON frame & node layer reconstruction', icon: Layers }
  ] as const;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const newAsset: ImportedAsset = {
        id: Math.random().toString(36).substring(7),
        name: file.name,
        format: selectedFormat,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        status: 'ready',
        deviceTarget: deviceOption
      };
      onImport([...currentAssets, newAsset]);
    }
  };

  const simulateAddFile = () => {
    const fileNames = {
      png_jpg: 'dashboard_visual_layout_desktop.png',
      svg: 'saas_marketing_wireframe.svg',
      pdf: 'customer_portal_blueprint.pdf',
      figma: 'figma_workspace_export.json'
    };

    const newAsset: ImportedAsset = {
      id: Math.random().toString(36).substring(7),
      name: fileNames[selectedFormat],
      format: selectedFormat,
      size: '1.4 MB',
      status: 'ready',
      deviceTarget: deviceOption
    };
    onImport([...currentAssets, newAsset]);
  };

  return (
    <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl overflow-hidden flex flex-col h-full text-left">
      <div className="px-4.5 py-3 border-b border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Upload className="w-4 h-4 text-sky-500" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">
            Multi-Asset Design Import & Ingress Panel
          </span>
        </div>
        <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] uppercase">Drag Drop Files</span>
      </div>

      <div className="p-5 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto custom-scrollbar">
        {/* Left column: Format select and dropzone */}
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
              1. Select Source Asset Format
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {formatOptions.map(opt => {
                const Icon = opt.icon;
                const active = selectedFormat === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedFormat(opt.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      active 
                        ? 'bg-[var(--color-bg-secondary)] border-sky-500/40 text-[var(--color-text-primary)] shadow-sm' 
                        : 'bg-[var(--color-bg-secondary)]/30 border-[var(--color-border-dim)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)]'
                    }`}
                  >
                    <div className="flex gap-2.5 items-start">
                      <div className={`p-1.5 rounded-lg shrink-0 border ${
                        active ? 'bg-sky-500/10 border-sky-500/20 text-sky-400' : 'bg-[var(--color-bg-primary)] border-[var(--color-border-dim)] text-[var(--color-text-tertiary)]'
                      }`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className="text-[9.5px] font-black uppercase block leading-none mb-1">{opt.name}</span>
                        <span className="text-[7.5px] font-bold text-[var(--color-text-tertiary)] uppercase block leading-relaxed">{opt.desc}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
                2. Layout Device Target Context
              </span>
              <div className="flex gap-1">
                {(['desktop', 'mobile', 'both'] as const).map(opt => (
                  <button
                    key={opt}
                    onClick={() => setDeviceOption(opt)}
                    className={`px-2 py-0.5 text-[8px] font-black uppercase rounded ${
                      deviceOption === opt ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border border-[var(--color-border-dim)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Drag Drop simulated interface */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={simulateAddFile}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center select-none flex flex-col items-center justify-center space-y-3.5 transition-all ${
              dragActive 
                ? 'border-sky-500 bg-sky-500/5' 
                : 'border-[var(--color-border-strong)] hover:border-sky-500/40 bg-[var(--color-bg-secondary)]/25'
            }`}
          >
            <div className="w-11 h-11 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] shadow-sm flex items-center justify-center text-[var(--color-text-tertiary)]">
              <Upload className="w-5 h-5 text-sky-500" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase text-[var(--color-text-primary)]">
                Drag spec layouts here or click to import
              </p>
              <p className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase mt-0.5">
                Supports multiple sequence files or mobile/desktop wireframes
              </p>
            </div>
          </div>
        </div>

        {/* Right column: Pre-made and Current list */}
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
              Load Blueprint Blueprints
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { type: 'fintech', label: 'Treasury Dashboard', sub: 'Desktop Grid' },
                { type: 'crm', label: 'Broker Ledger', sub: 'Interactive Table' },
                { type: 'marketplace', label: 'API Marketplace', sub: 'Bento Cards Layout' }
              ].map(pre => (
                <button
                  key={pre.type}
                  onClick={() => onSelectPremade(pre.type as any)}
                  className="p-3 bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)] transition-all rounded-xl text-left flex flex-col justify-between h-[68px]"
                >
                  <span className="text-[9px] font-black uppercase text-[var(--color-accent)] block leading-snug truncate">{pre.label}</span>
                  <span className="text-[7px] font-bold text-[var(--color-text-tertiary)] uppercase block truncate mt-1">{pre.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 flex-1 flex flex-col">
            <span className="text-[8.5px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block">
              Current Upload Pack ({currentAssets.length} Assets)
            </span>

            {currentAssets.length === 0 ? (
              <div className="p-8 border border-[var(--color-border-dim)] rounded-2xl bg-[var(--color-bg-secondary)]/20 text-center text-gray-500 uppercase font-bold text-[8.5px] flex-1 flex items-center justify-center">
                <span>No source sheets uploaded yet</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-[160px] overflow-y-auto no-scrollbar flex-1">
                {currentAssets.map(asset => (
                  <div key={asset.id} className="p-3 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1 rounded bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)]">
                        {asset.format === 'png_jpg' ? <Image className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <p className="text-[9.5px] font-black uppercase text-[var(--color-text-primary)] truncate max-w-[140px]">{asset.name}</p>
                        <p className="text-[7.5px] font-mono text-[var(--color-text-tertiary)] uppercase mt-0.5">Size: {asset.size} | target: {asset.deviceTarget}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[7px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400">
                        {asset.status}
                      </span>
                      <button 
                        onClick={() => onRemoveAsset(asset.id)}
                        className="p-1 shrink-0 text-red-500 hover:bg-red-500/10 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
