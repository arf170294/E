import React from 'react';
import { motion } from 'motion/react';

interface EdyaLogoProps {
  size?: number | string;
  className?: string;
  variant?: 'light' | 'dark' | 'adaptive' | 'currentColor';
  animateState?: 'thinking' | 'loading' | 'success' | 'static';
}

export const EdyaLogo: React.FC<EdyaLogoProps> = ({
  size = 24,
  className = '',
  variant = 'adaptive',
  animateState = 'static'
}) => {
  // Check if there is an explicit white/light text color passed in className that must be preserved for legibility contrast (such as on active colored action buttons)
  const isWhiteOrLight = className.includes('text-white') || 
                         className.includes('text-slate-100') || 
                         className.includes('text-slate-200') ||
                         className.includes('text-zinc-100') ||
                         className.includes('text-gray-100');

  // Strip other text colors to prevent Tailwind style conflicts, unless we require light/white contrast
  let cleanClassName = className;
  if (!isWhiteOrLight) {
    cleanClassName = className
      .split(' ')
      .filter(c => !c.startsWith('text-') || c === 'text-white' || c.startsWith('text-white/'))
      .join(' ');
  }

  // Force the system logo to its distinctive signature brand blue (#3b82f6) everywhere, unless overridden by a light contrast color.
  const colorClass = isWhiteOrLight ? '' : 'text-[#3b82f6]';

  // Spokes configuration
  const spokes = [
    { x2: 95, y2: 50 },
    { x2: 81.82, y2: 81.82 },
    { x2: 50, y2: 95 },
    { x2: 18.18, y2: 81.82 },
    { x2: 5, y2: 50 },
    { x2: 18.18, y2: 18.18 },
    { x2: 50, y2: 5 },
    { x2: 81.82, y2: 18.18 }
  ];

  // Common transitions 
  const cubicBezierEase = [0.16, 1, 0.3, 1] as const; // Premium system-level ease

  // Rendering logic based on state
  return (
    <motion.svg
      id="edya-orchestration-logo"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${colorClass} ${cleanClassName} shrink-0`}
      animate={animateState === 'success' ? {
        scale: [1, 1.08, 1],
      } : {}}
      transition={animateState === 'success' ? {
        duration: 0.8,
        ease: "easeInOut"
      } : undefined}
    >
      {/* 8 Straight Spokes pointing outwards */}
      {spokes.map((spoke, i) => {
        if (animateState === 'loading') {
          return (
            <motion.line
              key={i}
              x1={50}
              y1={50}
              x2={spoke.x2}
              y2={spoke.y2}
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                delay: 0.2 + i * 0.04,
                duration: 0.6,
                ease: cubicBezierEase
              }}
            />
          );
        }

        if (animateState === 'thinking') {
          return (
            <g key={i}>
              {/* Dim underlying base spoke */}
              <line
                x1={50}
                y1={50}
                x2={spoke.x2}
                y2={spoke.y2}
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                className="opacity-20"
              />
              {/* Flowing animated dash segment on top */}
              <motion.line
                x1={50}
                y1={50}
                x2={spoke.x2}
                y2={spoke.y2}
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="10 15"
                animate={{ strokeDashoffset: [0, -50] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  ease: "linear"
                }}
              />
            </g>
          );
        }

        // Default or success/static
        return (
          <line
            key={i}
            x1={50}
            y1={50}
            x2={spoke.x2}
            y2={spoke.y2}
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      })}

      {/* Inner Web ring - 8 concave curved segments */}
      {animateState === 'loading' ? (
        <motion.path
          d="M 72 50 A 23 23 0 0 0 65.556 65.556 A 23 23 0 0 0 50 72 A 23 23 0 0 0 34.444 65.556 A 23 23 0 0 0 28 50 A 23 23 0 0 0 34.444 34.444 A 23 23 0 0 0 50 28 A 23 23 0 0 0 65.556 34.444 A 23 23 0 0 0 72 50 Z"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            delay: 0.6,
            duration: 0.8,
            ease: cubicBezierEase
          }}
        />
      ) : animateState === 'thinking' ? (
        <g>
          {/* Base Inner Ring */}
          <path
            d="M 72 50 A 23 23 0 0 0 65.556 65.556 A 23 23 0 0 0 50 72 A 23 23 0 0 0 34.444 65.556 A 23 23 0 0 0 28 50 A 23 23 0 0 0 34.444 34.444 A 23 23 0 0 0 50 28 A 23 23 0 0 0 65.556 34.444 A 23 23 0 0 0 72 50 Z"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-20"
          />
          {/* Intermittent tracing pulse on inner mesh */}
          <motion.path
            d="M 72 50 A 23 23 0 0 0 65.556 65.556 A 23 23 0 0 0 50 72 A 23 23 0 0 0 34.444 65.556 A 23 23 0 0 0 28 50 A 23 23 0 0 0 34.444 34.444 A 23 23 0 0 0 50 28 A 23 23 0 0 0 65.556 34.444 A 23 23 0 0 0 72 50 Z"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="25 60"
            animate={{ strokeDashoffset: [0, 170] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        </g>
      ) : (
        <path
          d="M 72 50 A 23 23 0 0 0 65.556 65.556 A 23 23 0 0 0 50 72 A 23 23 0 0 0 34.444 65.556 A 23 23 0 0 0 28 50 A 23 23 0 0 0 34.444 34.444 A 23 23 0 0 0 50 28 A 23 23 0 0 0 65.556 34.444 A 23 23 0 0 0 72 50 Z"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Outer Web ring - 8 concave curved segments */}
      {animateState === 'loading' ? (
        <motion.path
          d="M 86 50 A 37.5 37.5 0 0 0 75.456 75.456 A 37.5 37.5 0 0 0 50 86 A 37.5 37.5 0 0 0 24.544 75.456 A 37.5 37.5 0 0 0 14 50 A 37.5 37.5 0 0 0 24.544 24.544 A 37.5 37.5 0 0 0 50 14 A 37.5 37.5 0 0 0 75.456 24.544 A 37.5 37.5 0 0 0 86 50 Z"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            delay: 0.9,
            duration: 0.9,
            ease: cubicBezierEase
          }}
        />
      ) : animateState === 'thinking' ? (
        <g>
          {/* Base Outer Ring */}
          <path
            d="M 86 50 A 37.5 37.5 0 0 0 75.456 75.456 A 37.5 37.5 0 0 0 50 86 A 37.5 37.5 0 0 0 24.544 75.456 A 37.5 37.5 0 0 0 14 50 A 37.5 37.5 0 0 0 24.544 24.544 A 37.5 37.5 0 0 0 50 14 A 37.5 37.5 0 0 0 75.456 24.544 A 37.5 37.5 0 0 0 86 50 Z"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-25"
          />
          {/* Reverse tracking pulse on the outer mesh boundary */}
          <motion.path
            d="M 86 50 A 37.5 37.5 0 0 0 75.456 75.456 A 37.5 37.5 0 0 0 50 86 A 37.5 37.5 0 0 0 24.544 75.456 A 37.5 37.5 0 0 0 14 50 A 37.5 37.5 0 0 0 24.544 24.544 A 37.5 37.5 0 0 0 50 14 A 37.5 37.5 0 0 0 75.456 24.544 A 37.5 37.5 0 0 0 86 50 Z"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="40 90"
            animate={{ strokeDashoffset: [0, -235] }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        </g>
      ) : (
        <path
          d="M 86 50 A 37.5 37.5 0 0 0 75.456 75.456 A 37.5 37.5 0 0 0 50 86 A 37.5 37.5 0 0 0 24.544 75.456 A 37.5 37.5 0 0 0 14 50 A 37.5 37.5 0 0 0 24.544 24.544 A 37.5 37.5 0 0 0 50 14 A 37.5 37.5 0 0 0 75.456 24.544 A 37.5 37.5 0 0 0 86 50 Z"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Rounded Centre Node */}
      {animateState === 'loading' ? (
        <motion.circle
          cx="50"
          cy="50"
          r="6"
          fill="currentColor"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            duration: 0.4,
            ease: "backOut"
          }}
        />
      ) : animateState === 'thinking' ? (
        <motion.circle
          cx="50"
          cy="50"
          r="6"
          fill="currentColor"
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.85, 1, 0.85]
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      ) : (
        <circle
          cx="50"
          cy="50"
          r="6"
          fill="currentColor"
        />
      )}
    </motion.svg>
  );
};
