'use client';

import React from 'react';

interface AthangudiTileBannerProps {
  className?: string;
  height?: number;
}

export default function AthangudiTileBanner({ className = '', height = 40 }: AthangudiTileBannerProps) {
  return (
    <div
      className={`w-full overflow-hidden flex border-y-2 border-[#111827] bg-[#1F5C3A] select-none ${className}`}
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes hatkePatternMarquee {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-33.3333%, 0, 0); }
        }
      `}</style>
      <div
        className="flex shrink-0 h-full"
        style={{
          animation: 'hatkePatternMarquee 22s linear infinite',
          willChange: 'transform',
        }}
      >
        {[0, 1, 2].map((idx) => (
          <img
            key={idx}
            src="/brand/pattern-v2-strip.png"
            alt=""
            draggable={false}
            className="h-full w-auto max-w-none shrink-0 block"
          />
        ))}
      </div>
    </div>
  );
}
