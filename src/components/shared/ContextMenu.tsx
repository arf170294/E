import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface ContextMenuProps {
  x: number;
  y: number;
  onBlur: () => void;
  children: React.ReactNode;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onBlur, children }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onBlur();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onBlur]);

  // Adjust position if too close to edges
  const adjustedX = Math.min(x, window.innerWidth - 200);
  const adjustedY = Math.min(y, window.innerHeight - 300);

  return (
    <div className="fixed inset-0 z-[9999]" onContextMenu={(e) => { e.preventDefault(); onBlur(); }}>
      <motion.div
        ref={menuRef}
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        className="absolute bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl shadow-2xl py-1.5 min-w-[180px] overflow-hidden backdrop-blur-xl"
        style={{ left: adjustedX, top: adjustedY }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export const ContextMenuItem: React.FC<{
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'danger';
}> = ({ icon: Icon, label, onClick, variant = 'default' }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={`w-full flex items-center gap-2.5 px-3 py-2 text-[11px] font-bold transition-colors text-left ${
      variant === 'danger' 
        ? 'text-red-500 hover:bg-red-500/10' 
        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-accent)]'
    }`}
  >
    <Icon className="w-3.5 h-3.5" />
    <span>{label}</span>
  </button>
);

export const ContextMenuSeparator: React.FC = () => (
  <div className="h-px bg-[var(--color-border-dim)] my-1.5 mx-3" />
);
