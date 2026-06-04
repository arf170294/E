/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  X, Cloud, Bot, FileText, Search, Grid, HelpCircle, 
  AlertTriangle, Play, CheckCircle2, File, Globe, BookOpen,
  MessageSquare, PenTool, Box, Calendar, Trello, Layers, 
  GitBranch, Shield, Sparkles, Terminal, Ban, LayoutGrid, Info, Check
} from 'lucide-react';
import { Connector, Skill } from '../types/projects';

export interface AttachedFile {
  id: string;
  name: string;
  size: string;
  type: string;
}

interface CapabilityAttachmentManagerProps {
  selectedIntegrations: (Connector | Skill)[];
  attachedFiles: AttachedFile[];
  onRemoveIntegration: (item: Connector | Skill) => void;
  onRemoveFile: (fileId: string) => void;
  maxAgentsAllowed?: number;
  maxAppsAllowed?: number;
}

export const CapabilityAttachmentManager: React.FC<CapabilityAttachmentManagerProps> = ({
  selectedIntegrations,
  attachedFiles,
  onRemoveIntegration,
  onRemoveFile,
  maxAgentsAllowed = 2,
  maxAppsAllowed = 3
}) => {
  const agents = selectedIntegrations.filter(item => !('logo' in item));
  const apps = selectedIntegrations.filter(item => 'logo' in item);

  // Validate limits & safety warnings
  const warnings: string[] = [];
  if (agents.length > maxAgentsAllowed) {
    warnings.push(`⚠️ Excessive Orchestration Warning: ${agents.length} active agents exceeds standard isolation policy (${maxAgentsAllowed}). Concurrency limits may spark CPU throttle.`);
  }
  if (apps.length > maxAppsAllowed) {
    warnings.push(`💡 Rate-Limit warning: Accessing ${apps.length} external workspaces simultaneously might trigger transient API call throttle.`);
  }

  // Detect incompatible combinations (e.g., both Design Agent and Bug Fix Agent attached to a visual mockup task might create race conditions)
  const containsDesign = agents.some(a => a.id === 'p_doc' || a.id === 'p_web');
  const containsBugFix = agents.some(a => a.id === 'p2');
  if (containsDesign && containsBugFix) {
    warnings.push('⚠️ Orchestration Precaution: Running physical UI design engines parallel to Bug Fix compiler run loops can introduce race-conditions.');
  }

  // Get distinct icon for agents
  const getAgentIcon = (id: string) => {
    switch (id) {
      case 'p1': return <Search className="w-3.5 h-3.5 text-blue-500" />; // Research
      case 'p2': return <Terminal className="w-3.5 h-3.5 text-rose-500" />; // Bug Fix
      case 'p_doc': return <PenTool className="w-3.5 h-3.5 text-emerald-500" />; // Design
      case 'p_web': return <Sparkles className="w-3.5 h-3.5 text-indigo-500" />; // Branding
      case 'p_ocr': return <FileText className="w-3.5 h-3.5 text-sky-500" />; // Cleanup
      case 'p_pdf': return <Layers className="w-3.5 h-3.5 text-violet-500" />; // Presentation
      case 'p_sheet': return <Grid className="w-3.5 h-3.5 text-emerald-500" />; // Spreadsheet
      case 'p_img': return <LayoutGrid className="w-3.5 h-3.5 text-amber-500" />; // Dashboard
      default: return <Bot className="w-3.5 h-3.5 text-indigo-500" />;
    }
  };

  // Get distinct logo/icon for App integrations
  const getAppIcon = (id: string, customLogoUrl?: string) => {
    switch (id) {
      case 'notion': return <BookOpen className="w-3.5 h-3.5 text-zinc-800 dark:text-zinc-200" />;
      case 'c1': return <Cloud className="w-3.5 h-3.5 text-blue-500" />; // Drive
      case 'c3': return <MessageSquare className="w-3.5 h-3.5 text-emerald-550" />; // Slack
      case 'figma': return <PenTool className="w-3.5 h-3.5 text-purple-500" />;
      case 'm365': return <Box className="w-3.5 h-3.5 text-orange-500" />;
      case 'gcal': return <Calendar className="w-3.5 h-3.5 text-rose-400" />;
      case 'linear': return <Trello className="w-3.5 h-3.5 text-indigo-500" />;
      case 'jira': return <Layers className="w-3.5 h-3.5 text-blue-600" />;
      case 'c2': return <GitBranch className="w-3.5 h-3.5 text-stone-700 dark:text-stone-300" />; // GitHub
      case 'github_ent': return <Shield className="w-3.5 h-3.5 text-red-500" />;
      default: 
        if (customLogoUrl) {
          return <img src={customLogoUrl} className="w-3.5 h-3.5 object-contain" alt="" />;
        }
        return <Cloud className="w-3.5 h-3.5 text-blue-500" />;
    }
  };

  const handleChipClick = (item: Connector | Skill) => {
    // Select agent/connector or show information about it
  };

  return (
    <div className="space-y-2">
      {/* Capability chips container */}
      {(selectedIntegrations.length > 0 || attachedFiles.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 min-h-[32px] p-1 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl p-2 shadow-inner">
          {/* Render Attached Agents */}
          {agents.map((item) => (
            <div 
              key={item.id} 
              className="flex items-center gap-2 pl-2 pr-1.5 py-1 bg-gradient-to-r from-indigo-500/10 to-indigo-500/5 hover:from-indigo-500/15 border border-indigo-500/20 rounded-xl group/chip shadow-xs transition-all duration-200 animate-in fade-in zoom-in-95"
            >
              <div className="w-5 h-5 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                {getAgentIcon(item.id)}
              </div>
              <span className="text-[10px] font-mono font-black text-indigo-500 px-0.5 tracking-tight flex items-center">
                🤖 [{item.name}]
              </span>
              <button 
                onClick={() => onRemoveIntegration(item)}
                className="p-1 hover:bg-indigo-500/15 rounded-lg text-indigo-400 hover:text-indigo-350 transition-colors"
                title="Detach Agent"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}

          {/* Render Attached Connectors / Apps */}
          {apps.map((item) => (
            <div 
              key={item.id} 
              className="flex items-center gap-2 pl-2 pr-1.5 py-1 bg-gradient-to-r from-blue-500/10 to-blue-500/5 hover:from-blue-500/15 border border-blue-500/20 rounded-xl group/chip shadow-xs transition-all duration-200 animate-in fade-in zoom-in-95"
            >
              <div className="w-5 h-5 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                {getAppIcon(item.id, 'logo' in item ? item.logo : undefined)}
              </div>
              <span className="text-[10px] font-mono font-black text-blue-500 px-0.5 tracking-tight flex items-center">
                🔌 [{item.name}]
              </span>
              <button 
                onClick={() => onRemoveIntegration(item)}
                className="p-1 hover:bg-blue-500/15 rounded-lg text-blue-400 hover:text-blue-350 transition-colors"
                title="Detach App"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}

          {/* Render Attached Files */}
          {attachedFiles.map((file) => (
            <div 
              key={file.id} 
              className="flex items-center gap-2 pl-2 pr-1.5 py-1 bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 hover:from-emerald-500/15 border border-emerald-500/20 rounded-xl group/chip shadow-xs transition-all duration-200 animate-in fade-in zoom-in-95"
            >
              <div className="w-5 h-5 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                <File className="w-3 h-3 text-emerald-500" />
              </div>
              <div className="flex flex-col pr-1">
                <span className="text-[10px] font-mono font-black text-emerald-550 leading-tight">
                  📄 {file.name}
                </span>
                <span className="text-[8px] font-mono text-[var(--color-text-tertiary)] font-bold uppercase leading-none">
                  {file.size}
                </span>
              </div>
              <button 
                onClick={() => onRemoveFile(file.id)}
                className="p-1 hover:bg-emerald-500/15 rounded-lg text-emerald-550 hover:text-emerald-400 transition-colors"
                title="Detach File"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Safety and Orchestration Warnings Panel */}
      {warnings.length > 0 && (
        <div className="p-2 bg-amber-500/5 border border-amber-500/15 rounded-xl space-y-1 text-[10px] text-left">
          {warnings.map((warn, wIdx) => (
            <div key={wIdx} className="flex items-start gap-1.5 text-amber-500 font-bold leading-normal">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>{warn}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
