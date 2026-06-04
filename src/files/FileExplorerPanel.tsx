import React, { useState } from 'react';
import { 
  FolderOpen, 
  File, 
  Plus, 
  Search, 
  MoreVertical, 
  ChevronRight, 
  ChevronDown,
  FileCode,
  FileJson,
  FileText,
  Image as ImageIcon,
  FolderPlus,
  FilePlus,
  Trash2
} from 'lucide-react';

interface FileExplorerPanelProps {
  files: any[];
  activeFile: string | null;
  onFileSelect: (path: string) => void;
}

export const FileExplorerPanel: React.FC<FileExplorerPanelProps> = ({
  files,
  activeFile,
  onFileSelect
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['src', 'src/components']));

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const getFileIcon = (name: string) => {
    if (name.endsWith('.tsx') || name.endsWith('.ts')) return <FileCode className="w-3.5 h-3.5 text-blue-500" />;
    if (name.endsWith('.json')) return <FileJson className="w-3.5 h-3.5 text-amber-500" />;
    if (name.endsWith('.css')) return <FileText className="w-3.5 h-3.5 text-pink-500" />;
    if (name.endsWith('.png') || name.endsWith('.jpg')) return <ImageIcon className="w-3.5 h-3.5 text-emerald-500" />;
    return <File className="w-3.5 h-3.5 text-gray-400" />;
  };

  // Minimal flat-to-tree conversion for display
  const renderTree = (items: any[], level = 0) => {
    return items
      .filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .map(file => (
      <div key={file.path} className="flex flex-col">
        <button 
          onClick={() => onFileSelect(file.path)}
          className={`flex items-center gap-2 px-4 py-1.5 hover:bg-[var(--color-bg-secondary)] transition-colors text-left group ${activeFile === file.path ? 'bg-[var(--color-accent-dim)] text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)]'}`}
          style={{ paddingLeft: `${level * 12 + 16}px` }}
        >
          {getFileIcon(file.name)}
          <span className="text-[11px] font-medium truncate">{file.name}</span>
        </button>
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-[var(--color-bg-primary)]">
      <div className="p-4 border-b border-[var(--color-border-dim)] shrink-0">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)]">Project Explorer</span>
          <div className="flex items-center gap-1">
             <button className="p-1 hover:bg-[var(--color-bg-secondary)] rounded text-[var(--color-text-tertiary)]"><FilePlus className="w-3.5 h-3.5" /></button>
             <button className="p-1 hover:bg-[var(--color-bg-secondary)] rounded text-[var(--color-text-tertiary)]"><FolderPlus className="w-3.5 h-3.5" /></button>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)] opacity-50" />
          <input 
            placeholder="Filter files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[10px] outline-none focus:border-[var(--color-accent)] transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
        {renderTree(files)}
      </div>

      <div className="p-4 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 shrink-0">
         <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)]">
            <span>{files.length} Modules</span>
            <span>4.2 MB</span>
         </div>
      </div>
    </div>
  );
};
