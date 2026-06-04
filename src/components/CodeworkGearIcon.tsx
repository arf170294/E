import React from 'react';

export const CodeworkGearIcon = React.forwardRef<
  SVGSVGElement,
  React.SVGProps<SVGSVGElement> & { size?: number | string }
>(({ size, width, height, className = '', strokeWidth = 1.6, ...props }, ref) => {
  const finalSize = size ?? width ?? height ?? 24;
  const numericStroke = strokeWidth !== undefined ? Number(strokeWidth) : 1.6;
  const innerStroke = Math.max(1.2, numericStroke * 1.15);

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={finalSize}
      height={finalSize}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={numericStroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} shrink-0`}
      {...props}
    >
      {/* Outer Browser Frame */}
      <rect x="2" y="3" width="20" height="18" rx="2" ry="2" />
      
      {/* Top Bar Separator */}
      <path d="M2 8h20" />
      
      {/* Browser Dots (o o o) */}
      <circle cx="5" cy="5.5" r="0.65" strokeWidth={numericStroke} fill="currentColor" />
      <circle cx="7.5" cy="5.5" r="0.65" strokeWidth={numericStroke} fill="currentColor" />
      <circle cx="10" cy="5.5" r="0.65" strokeWidth={numericStroke} fill="currentColor" />
      
      {/* Code Tag Elements </ > inside */}
      {/* Left Chevron < */}
      <path d="M8.5 11.5 L6 14 L8.5 16.5" strokeWidth={innerStroke} />
      
      {/* Code Slash / */}
      <path d="M13.5 10.5 L10.5 17.5" strokeWidth={innerStroke} />
      
      {/* Right Chevron > */}
      <path d="M15.5 11.5 L18 14 L15.5 16.5" strokeWidth={innerStroke} />
    </svg>
  );
});

CodeworkGearIcon.displayName = 'CodeworkGearIcon';
