import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  iconBgColor?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
  zIndex?: number;
  showCloseButton?: boolean;
}

/**
 * Standardised Modal component for EDYA application.
 * Handles overlay, ESC key, outside-click, and animations consistently.
 */
const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  icon,
  iconBgColor = 'bg-[var(--color-accent-dim)]',
  children,
  footer,
  maxWidth = 'max-w-lg',
  className = '',
  headerClassName = 'mh',
  bodyClassName = 'mb',
  footerClassName = 'mfoot',
  zIndex = 100,
  showCloseButton = true,
}) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 flex items-center justify-center p-4 overflow-hidden" 
          style={{ zIndex }}
        >
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className={`relative bg-white rounded-[2rem] w-full ${maxWidth} overflow-hidden shadow-2xl border border-white/20 flex flex-col max-h-[90vh] ${className}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            {(title || icon) && (
              <div className={headerClassName}>
                <div className="flex items-start justify-between w-full">
                  <div className="flex flex-col flex-1">
                    {icon && (
                      <div className={`w-12 h-12 rounded-2xl ${iconBgColor} flex items-center justify-center mb-4 shadow-sm`}>
                        {icon}
                      </div>
                    )}
                    <div className="mhtitle">{title}</div>
                    {description && <div className="mhsub mt-2">{description}</div>}
                  </div>
                  {showCloseButton && (
                    <button
                      onClick={onClose}
                      className="p-2 hover:bg-black/5 rounded-full transition-colors flex items-center justify-center shrink-0 -mt-2 -mr-2"
                    >
                      <X className="w-5 h-5 opacity-60" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Body */}
            <div className={bodyClassName}>
              {children}
            </div>

            {/* Footer */}
            {footer && (
              <div className={footerClassName}>
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
