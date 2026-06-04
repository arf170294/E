import React, { useState, useMemo, useRef } from 'react';
import { 
  Folder, 
  File, 
  FileCode, 
  Plus, 
  FolderPlus, 
  ChevronDown, 
  ChevronRight, 
  MoreVertical,
  Edit2,
  Trash2,
  X,
  Code2,
  FileJson,
  FileText,
  Search,
  Check,
  RotateCcw,
  Settings,
  FoldVertical,
  Copy,
  Move,
  Eye,
  Settings2,
  Trash,
  FolderOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ContextMenu, ContextMenuItem, ContextMenuSeparator } from './shared/ContextMenu';
import { EditorSettings } from '../types';

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

interface FileExplorerProps {
  files: Record<string, string>;
  activeFile: string;
  onFileSelect: (path: string) => void;
  onFileCreate: (path: string) => void;
  onFolderCreate: (path: string) => void;
  onFileDelete: (path: string) => void;
  onFileRename: (oldPath: string, newPath: string) => void;
  onFileCopy: (path: string) => void;
  onFileMove: (oldPath: string, newPath: string) => void;
  validationHints: { file: string; message: string }[];
  editorSettings: EditorSettings;
  onEditorSettingsChange: (settings: EditorSettings) => void;
  readOnly?: boolean;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  activeFile,
  onFileSelect,
  onFileCreate,
  onFolderCreate,
  onFileDelete,
  onFileRename,
  onFileCopy,
  onFileMove,
  validationHints,
  editorSettings,
  onEditorSettingsChange,
  readOnly = false
}) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['src']));
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; path: string; type: 'file' | 'folder' } | null>(null);
  const [editingPath, setEditingPath] = useState<{ path: string; label: string; isNew: boolean; type: 'file' | 'folder'; mode: 'rename' | 'move' } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);

  const filePaths = useMemo(() => Object.keys(files).sort(), [files]);

  const fileTree = useMemo(() => {
    const root: FileNode[] = [];
    filePaths.forEach(path => {
      const parts = path.split('/');
      let current = root;
      let currentPath = '';
      
      parts.forEach((part, index) => {
        currentPath = currentPath ? `${currentPath}/${part}` : part;
        const isLast = index === parts.length - 1;
        let node = current.find(n => n.name === part);
        
        if (!node) {
          node = {
            name: part,
            path: currentPath,
            type: isLast ? 'file' : 'folder',
            children: isLast ? undefined : []
          };
          current.push(node);
        } else if (node.type === 'file' && !isLast) {
          // Implicitly treat as folder if it has paths below it
          node.type = 'folder';
          if (!node.children) node.children = [];
        }
        
        if (node.children) {
          current = node.children;
        }
      });
    });
    return root;
  }, [filePaths]);

  const toggleFolder = (path: string) => {
    const next = new Set(expandedFolders);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    setExpandedFolders(next);
  };

  const handleContextMenu = (e: React.MouseEvent, path: string, type: 'file' | 'folder') => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, path, type });
  };

  const startNewItem = (parentPath: string, type: 'file' | 'folder') => {
    if (parentPath && !expandedFolders.has(parentPath)) {
      setExpandedFolders(prev => new Set([...prev, parentPath]));
    }
    setEditingPath({ path: parentPath, label: '', isNew: true, type, mode: 'rename' });
  };

  const getFileIcon = (path: string) => {
    if (path.endsWith('.tsx') || path.endsWith('.ts')) return <FileCode className="w-4 h-4 text-blue-500" />;
    if (path.endsWith('.css')) return <Code2 className="w-4 h-4 text-indigo-500" />;
    if (path.endsWith('.html')) return <Code2 className="w-4 h-4 text-orange-500" />;
    if (path.endsWith('.json')) return <FileJson className="w-4 h-4 text-amber-500" />;
    if (path.endsWith('.md')) return <FileText className="w-4 h-4 text-emerald-500" />;
    return <File className="w-4 h-4 text-gray-400" />;
  };

  const renderNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.path);
    const hasHint = node.type === 'file' && validationHints.some(h => h.file === node.path);
    const isEditing = editingPath?.path === node.path && !editingPath.isNew;

    if (searchQuery && node.type === 'file' && !node.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return null;
    }

    return (
      <div key={node.path} className="select-none">
        <div
          className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-all ${
            activeFile === node.path 
              ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)]' 
              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)]'
          }`}
          style={{ paddingLeft: `${depth * 12 + 12}px` }}
          onClick={() => {
            if (node.type === 'folder') toggleFolder(node.path);
            else onFileSelect(node.path);
          }}
          onContextMenu={(e) => handleContextMenu(e, node.path, node.type)}
        >
          {node.type === 'folder' ? (
            <>
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5 opacity-60" /> : <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
              {isExpanded ? (
                <FolderOpen className="w-4 h-4 text-amber-500/80 fill-amber-500/10" />
              ) : (
                <Folder className="w-4 h-4 text-amber-500/80 fill-amber-500/10" />
              )}
            </>
          ) : (
            getFileIcon(node.path)
          )}

          {isEditing ? (
            <input
              autoFocus
              className="bg-[var(--color-bg-primary)] border border-[var(--color-accent)] rounded px-1.5 py-0.5 text-[11px] outline-none w-full"
              value={editingPath.label}
              onChange={(e) => setEditingPath({ ...editingPath, label: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (editingPath.mode === 'move') {
                    onFileMove(node.path, editingPath.label);
                  } else {
                    const newPath = node.path.substring(0, node.path.lastIndexOf('/') + 1) + editingPath.label;
                    onFileRename(node.path, newPath);
                  }
                  setEditingPath(null);
                } else if (e.key === 'Escape') {
                  setEditingPath(null);
                }
              }}
              onBlur={() => setEditingPath(null)}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className={`text-[11px] font-bold truncate flex-1 ${activeFile === node.path ? 'text-[var(--color-accent)]' : ''}`}>
              {node.name}
            </span>
          )}

          {hasHint && <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse shrink-0" />}
          
          {!readOnly && (
            <button 
              className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-[var(--color-bg-tertiary)] rounded transition-all"
              onClick={(e) => {
                  e.stopPropagation();
                  handleContextMenu(e as any, node.path, node.type);
              }}
            >
              <MoreVertical className="w-3 h-3" />
            </button>
          )}
        </div>

        {node.type === 'folder' && isExpanded && (
          <div className="mt-0.5">
            {/* Input for new sub-items */}
            {editingPath?.isNew && editingPath.path === node.path && (
              <div key="new-sub-item-input" className="flex items-center gap-2 px-3 py-1.5" style={{ paddingLeft: `${(depth + 1) * 12 + 12}px` }}>
                {editingPath.type === 'folder' ? <Folder className="w-4 h-4 text-amber-500/80 fill-amber-500/10" /> : <File className="w-4 h-4 text-gray-400" />}
                <input
                  autoFocus
                  className="bg-[var(--color-bg-primary)] border border-[var(--color-accent)] rounded px-1.5 py-0.5 text-[11px] outline-none w-full"
                  value={editingPath.label}
                  placeholder={`new ${editingPath.type}...`}
                  onChange={(e) => setEditingPath({ ...editingPath, label: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && editingPath.label.trim()) {
                      const finalPath = `${node.path}/${editingPath.label.trim()}`;
                      if (editingPath.type === 'folder') onFolderCreate(finalPath);
                      else onFileCreate(finalPath);
                      setEditingPath(null);
                    } else if (e.key === 'Escape') {
                      setEditingPath(null);
                    }
                  }}
                  onBlur={() => setEditingPath(null)}
                />
              </div>
            )}
            {node.children && node.children.sort((a, b) => {
              if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
              return a.name.localeCompare(b.name);
            }).map(child => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">{label}</span>
      <button 
        onClick={() => onChange(!value)}
        className={`w-8 h-4 rounded-full transition-all relative ${value ? 'bg-[var(--color-accent)]' : 'bg-gray-400 dark:bg-gray-600'}`}
      >
        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${value ? 'right-0.5' : 'left-0.5'}`} />
      </button>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--color-bg-primary)]">
      <div className="p-4 border-b border-[var(--color-border-dim)] space-y-4 bg-[var(--color-bg-secondary)]/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[var(--color-text-primary)]">FILE EXPLORER</span>
          </div>
        </div>

        <div className="flex items-center justify-between w-full px-0.5 pr-1">
          <div className="flex items-center gap-3">
            {!readOnly && (
              <>
                <button 
                    onClick={() => startNewItem('', 'file')}
                    className="p-1.5 hover:bg-[var(--color-bg-tertiary)] rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] transition-all" 
                    title="New File"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button 
                    onClick={() => startNewItem('', 'folder')}
                    className="p-1.5 hover:bg-[var(--color-bg-tertiary)] rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] transition-all" 
                    title="New Folder"
                >
                  <FolderPlus className="w-4 h-4" />
                </button>
              </>
            )}
            <button 
                onClick={() => setShowSearch(!showSearch)}
                className={`p-1.5 hover:bg-[var(--color-bg-tertiary)] rounded-lg transition-all ${showSearch ? 'text-[var(--color-accent)] bg-[var(--color-accent)]/5' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)]'}`}
                title="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button 
                onClick={() => setExpandedFolders(new Set(['src']))}
                className="p-1.5 hover:bg-[var(--color-bg-tertiary)] rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] transition-all"
                title="Collapse All"
            >
              <FoldVertical className="w-4 h-4" />
            </button>
            <button 
                onClick={() => {}} // Refresh handled by react state normally
                className="p-1.5 hover:bg-[var(--color-bg-tertiary)] rounded-lg text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] transition-all"
                title="Refresh"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button 
                onClick={() => setShowSettings(!showSettings)}
                className={`p-1.5 hover:bg-[var(--color-bg-tertiary)] rounded-lg transition-all ${showSettings ? 'text-[var(--color-accent)] bg-[var(--color-accent)]/5' : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)]'}`}
                title="Editor Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        <AnimatePresence>
            {showSearch && (
                <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="relative overflow-hidden"
                >
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
                    <input 
                        type="text"
                        placeholder="Filter operational files..."
                        className="w-full bg-[var(--color-bg-primary)]/50 border border-[var(--color-border-dim)] rounded-xl py-1.5 pl-9 pr-4 text-[11px] font-medium outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]/20 transition-all placeholder:text-[var(--color-text-tertiary)]/50"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                    />
                </motion.div>
            )}
        </AnimatePresence>
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-[var(--color-border-dim)] relative">
        <AnimatePresence>
            {showSettings && (
                <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-2 right-2 left-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-4 shadow-2xl z-20 backdrop-blur-xl"
                >
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-[var(--color-border-dim)]">
                        <div className="flex items-center gap-2">
                            <Settings2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Rapid Config</span>
                        </div>
                        <button onClick={() => setShowSettings(false)} className="text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)]">
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <div className="space-y-1">
                        <Toggle label="Text Wrapping" value={editorSettings.wordWrap === 'on'} onChange={(v) => onEditorSettingsChange({ ...editorSettings, wordWrap: v ? 'on' : 'off' })} />
                        <Toggle label="Font Ligatures" value={editorSettings.fontLigatures} onChange={(v) => onEditorSettingsChange({ ...editorSettings, fontLigatures: v })} />
                        <Toggle label="Minimap" value={editorSettings.minimap} onChange={(v) => onEditorSettingsChange({ ...editorSettings, minimap: v })} />
                        <Toggle label="Folding" value={editorSettings.folding} onChange={(v) => onEditorSettingsChange({ ...editorSettings, folding: v })} />
                        <Toggle label="Line Numbers" value={editorSettings.lineNumbers === 'on'} onChange={(v) => onEditorSettingsChange({ ...editorSettings, lineNumbers: v ? 'on' : 'off' })} />
                        <Toggle label="Sticky Scroll" value={editorSettings.stickyScroll} onChange={(v) => onEditorSettingsChange({ ...editorSettings, stickyScroll: v })} />
                        <Toggle label="Indent Guides" value={editorSettings.indentGuides} onChange={(v) => onEditorSettingsChange({ ...editorSettings, indentGuides: v })} />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        <div className="space-y-0.5">
          {/* Input for new root items */}
          {editingPath?.isNew && editingPath.path === '' && (
            <div key="new-root-item-input" className="flex items-center gap-2 px-3 py-1.5">
              {editingPath.type === 'folder' ? <Folder className="w-4 h-4 text-amber-500/80 fill-amber-500/10" /> : <File className="w-4 h-4 text-gray-400" />}
              <input
                autoFocus
                className="bg-[var(--color-bg-primary)] border border-[var(--color-accent)] rounded px-1.5 py-0.5 text-[11px] outline-none w-full"
                value={editingPath.label}
                placeholder={`new ${editingPath.type}...`}
                onChange={(e) => setEditingPath({ ...editingPath, label: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && editingPath.label.trim()) {
                    if (editingPath.type === 'folder') onFolderCreate(editingPath.label.trim());
                    else onFileCreate(editingPath.label.trim());
                    setEditingPath(null);
                  } else if (e.key === 'Escape') {
                    setEditingPath(null);
                  }
                }}
                onBlur={() => setEditingPath(null)}
              />
            </div>
          )}
          {fileTree.sort((a, b) => {
            if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
            return a.name.localeCompare(b.name);
          }).map(node => renderNode(node))}
        </div>

        <AnimatePresence>
            {deleteConfirmation && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-3xl p-8 max-w-sm w-full shadow-2xl"
                    >
                        <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mb-6 mx-auto">
                            <Trash className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-black uppercase tracking-tight text-center mb-2">Governed Deletion</h3>
                        <p className="text-sm text-[var(--color-text-secondary)] text-center mb-8">
                            Are you certain you wish to delete <span className="font-bold text-[var(--color-text-primary)]">{deleteConfirmation.split('/').pop()}</span>? This operation will be logged in the audit trail.
                        </p>
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={() => {
                                    onFileDelete(deleteConfirmation);
                                    setDeleteConfirmation(null);
                                }}
                                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-lg shadow-red-500/20 transition-all active:scale-95"
                            >
                                Confirm Permanent Deletion
                            </button>
                            <button 
                                onClick={() => setDeleteConfirmation(null)}
                                className="w-full py-3 bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all"
                            >
                                Abort Operation
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {contextMenu && (
          <ContextMenu 
            x={contextMenu.x} 
            y={contextMenu.y} 
            onBlur={() => setContextMenu(null)}
          >
            <ContextMenuItem 
                icon={Eye} 
                label="Show in Editor" 
                onClick={() => {
                  if (contextMenu.type === 'file') onFileSelect(contextMenu.path);
                  setContextMenu(null);
                }} 
            />
            <ContextMenuSeparator />
            <ContextMenuItem 
                icon={Edit2} 
                label="Rename" 
                onClick={() => {
                  const node = contextMenu;
                  setEditingPath({ path: node.path, label: node.path.split('/').pop() || '', isNew: false, type: node.type, mode: 'rename' });
                  setContextMenu(null);
                }} 
            />
            <ContextMenuItem 
                icon={Move} 
                label="Move" 
                onClick={() => {
                  const node = contextMenu;
                  setEditingPath({ path: node.path, label: node.path, isNew: false, type: node.type, mode: 'move' });
                  setContextMenu(null);
                }} 
            />
            {contextMenu.type === 'file' && (
              <ContextMenuItem 
                  icon={Copy} 
                  label="Duplicate" 
                  onClick={() => {
                    onFileCopy(contextMenu.path);
                    setContextMenu(null);
                  }} 
              />
            )}
            <ContextMenuSeparator />
            <ContextMenuItem 
                icon={Plus} 
                label="New File" 
                onClick={() => {
                  const parentPath = contextMenu.type === 'folder' ? contextMenu.path : contextMenu.path.substring(0, contextMenu.path.lastIndexOf('/'));
                  startNewItem(parentPath, 'file');
                  setContextMenu(null);
                }} 
            />
            {contextMenu.type === 'folder' && (
              <ContextMenuItem 
                icon={FolderPlus} 
                label="New Subfolder" 
                onClick={() => {
                  startNewItem(contextMenu.path, 'folder');
                  setContextMenu(null);
                }} 
              />
            )}
            <ContextMenuSeparator />
            <ContextMenuItem 
                icon={Trash2} 
                label="Stage for Deletion" 
                variant="danger"
                onClick={() => {
                  setDeleteConfirmation(contextMenu.path);
                  setContextMenu(null);
                }} 
            />
          </ContextMenu>
        )}
      </AnimatePresence>
    </div>
  );
};
