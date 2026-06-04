import React from 'react';

interface BrainGearsIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

export const BrainGearsIcon: React.FC<BrainGearsIconProps> = ({
  size,
  className = '',
  ...props
}) => {
  const widthHeight = size || '1em';

  return (
    <svg
      viewBox="0 0 100 100"
      width={widthHeight}
      height={widthHeight}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} shrink-0`}
      {...props}
    >
      {/* Central Dotted Integration Divider Line */}
      <line 
        x1="50" 
        y1="15" 
        x2="50" 
        y2="85" 
        stroke="currentColor" 
        strokeWidth="3.5" 
        strokeLinecap="round" 
        strokeDasharray="1 6"
        className="opacity-40"
      />

      {/* --- Left Half: Organic Human Brain --- */}
      <g>
        {/* Main Outer Lobe Outline */}
        <path
          d="M 50 15 
             C 32 15, 23 21, 23 32 
             C 23 32, 10 32, 10 47 
             C 10 60, 15 63, 19 65 
             C 19 65, 14 78, 28 83 
             C 38 86, 48 83, 50 83"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Brain folding sulci */}
        <g className="opacity-80">
          <path
            d="M 50 26 C 36 26, 32 35, 41 40"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 41 40 C 33 44, 30 54, 42 56"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 42 56 C 46 56, 46 65, 40 71"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 50 46 C 28 46, 24 59, 36 63"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M 50 70 C 34 70, 31 76, 42 78"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* --- Right Half: Interlocking Mechanical Gears --- */}
      <g>
        {/* 1. Top-Right Medium Gear (Center: 68, 30) */}
        <g>
          <circle cx="68" cy="30" r="4.5" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="68" cy="30" r="9" stroke="currentColor" strokeWidth="1.5" className="opacity-65" />
          <circle cx="68" cy="30" r="13" stroke="currentColor" strokeWidth="3.5" strokeDasharray="5 5" />
        </g>

        {/* 2. Bottom-Right Larger Gear (Center: 68, 65) */}
        <g>
          <circle cx="68" cy="65" r="7" stroke="currentColor" strokeWidth="3" />
          <circle cx="68" cy="65" r="13.5" stroke="currentColor" strokeWidth="2" className="opacity-65" />
          <circle cx="68" cy="65" r="19" stroke="currentColor" strokeWidth="5" strokeDasharray="7 7" />
        </g>

        {/* 3. Outer Small Interlocking Gear (Center: 86, 48) */}
        <g>
          <circle cx="86" cy="48" r="3" stroke="currentColor" strokeWidth="2" />
          <circle cx="86" cy="48" r="8.5" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3.5 3.5" />
        </g>
      </g>

      {/* --- Brain-Machine Intelligent Sparks / Energy Rays (Top-Right) --- */}
      <g className="opacity-75">
        <line x1="84" y1="20" x2="94" y2="10" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="90" y1="32" x2="100" y2="28" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="72" y1="10" x2="76" y2="2" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};

export default BrainGearsIcon;
