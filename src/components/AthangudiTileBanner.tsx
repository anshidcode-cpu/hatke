'use client';

import React from 'react';

interface AthangudiTileBannerProps {
  className?: string;
  height?: number;
}

export default function AthangudiTileBanner({ className = '', height = 40 }: AthangudiTileBannerProps) {
  return (
    <div
      className={`w-full overflow-hidden border-y-2 border-[#111827] bg-[#1F5C3A] select-none ${className}`}
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes hatkePatternScroll {
          0% { background-position-x: 0px; }
          100% { background-position-x: -480px; }
        }
      `}</style>
      <div
        className="w-full h-full"
        style={{
          backgroundImage: 'url(/brand/pattern-v2-strip.png)',
          backgroundRepeat: 'repeat-x',
          backgroundSize: 'auto 100%',
          backgroundPositionY: 'center',
          animation: 'hatkePatternScroll 18s linear infinite',
          willChange: 'background-position',
        }}
      />
    </div>
  );
}
