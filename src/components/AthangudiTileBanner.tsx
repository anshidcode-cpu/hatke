'use client';

import React from 'react';

interface AthangudiTileBannerProps {
  className?: string;
  height?: number;
}

export default function AthangudiTileBanner({ className = '', height = 28 }: AthangudiTileBannerProps) {
  const tileWidth = Math.round(height * 16);
  return (
    <div
      className={`w-full overflow-hidden border-y border-[#1A1410] bg-[#1F5C3A] select-none ${className}`}
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes hatkePatternScroll {
          0% { background-position-x: 0px; }
          100% { background-position-x: -${tileWidth}px; }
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
