import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Maximize2, X, Trash2, CheckCircle2, Bot, Plus, UserPlus, ShieldAlert } from 'lucide-react';
import { AppNotification, FeedbackEntry, User, ViewType } from '../types';

export const NotificationCentre = ({ 
  notifications, 
  onMarkAsRead, 
  onClearAll, 
  onClose,
  onNavigate
}: { 
  notifications: AppNotification[], 
  onMarkAsRead: (id: string) => void, 
  onClearAll: (confirmed?: boolean) => void,
  onClose: () => void,
  onNavigate: (view: ViewType, projectId?: string) => void
}) => {
  const unreadCount = notifications.filter(n => n.status === 'unread').length;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className={`absolute top-full right-0 mt-2 w-80 bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-2xl shadow-2xl z-[100] overflow-hidden flex flex-col ${notifications.length > 10 ? 'max-h-[500px]' : 'max-h-[85vh]'}`}
    >
      <div className="px-4 py-3 border-b border-[var(--color-border-dim)] flex items-center justify-between bg-[var(--color-bg-secondary)]/50 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">Notifications</span>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[var(--color-accent)] text-white text-[9px] font-black">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              onNavigate('notifications_full');
              onClose();
            }}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            title="Open Workspace"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
          </button>
          <button 
            onClick={() => onClearAll()}
            className="text-[9px] font-bold uppercase tracking-widest text-[var(--color-text-tertiary)] hover:text-red-500 transition-colors"
          >
            Clear All
          </button>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
            <X className="w-3.5 h-3.5 text-[var(--color-text-tertiary)]" />
          </button>
        </div>
      </div>

      <div className={`flex-1 overflow-y-auto divide-y divide-[var(--color-border-dim)] ${notifications.length > 10 ? 'max-h-[400px]' : ''}`}>
        {notifications.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center gap-3 opacity-30">
            <Bell className="w-8 h-8" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]">All clear</p>
          </div>
        ) : (
          [...notifications]
            .sort((a, b) => b.timestamp - a.timestamp)
            .map(n => (
            <div 
              key={n.id} 
              className={`p-4 flex flex-col gap-1.5 hover:bg-[var(--color-bg-secondary)] transition-colors cursor-pointer relative group ${n.status === 'unread' ? 'bg-[var(--color-accent)]/[0.02]' : ''}`}
              onClick={() => {
                onMarkAsRead(n.id);
                if (n.type === 'feedback') {
                  onNavigate('notifications_full');
                } else if (n.projectId) {
                  onNavigate('projects', n.projectId);
                }
                onClose();
              }}
            >
              {n.status === 'unread' && (
                <div className="absolute left-2 top-5 w-1 h-1 rounded-full bg-[var(--color-accent)]" />
              )}
              <div className="flex items-start justify-between gap-4">
                <span className="text-[11px] font-black text-[var(--color-text-primary)] leading-tight">{n.title}</span>
                <span className="text-[9px] font-medium text-[var(--color-text-tertiary)] whitespace-nowrap shrink-0">
                  {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-[10px] text-[var(--color-text-secondary)] leading-relaxed">{n.message}</p>
              
              <div className="flex items-center justify-between mt-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                    n.priority === 'critical' ? 'bg-red-500/10 text-red-600' :
                    n.priority === 'high' ? 'bg-orange-500/10 text-orange-600' :
                    'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)]'
                  }`}>
                    {n.priority}
                  </span>
                  <span className="text-[8px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest opacity-50">
                    {n.type.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      {notifications.length > 0 && (
        <button 
          onClick={() => {
            onNavigate('notifications_full');
            onClose();
          }}
          className="w-full p-2.5 text-[9px] font-black uppercase tracking-[0.2em] text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] bg-[var(--color-bg-secondary)]/30 border-t border-[var(--color-border-dim)] transition-colors"
        >
          View Notification Workspace
        </button>
      )}
    </motion.div>
  );
};
