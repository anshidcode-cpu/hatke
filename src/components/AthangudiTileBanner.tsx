'use client';

import React from 'react';

interface AthangudiTileBannerProps {
  className?: string;
  height?: number;
}

export default function AthangudiTileBanner({ className = '', height = 40 }: AthangudiTileBannerProps) {
  // Hatke Pattern v2 Border Strip: Leaf Green (#1F5C3A), Coconut (#F6F2E9), Mango (#F4A62A) & pinch of Rani (#EC4899)
  const motifs = [
    {
      name: 'masala-dabba',
      bg: '#1F5C3A',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <circle cx="12" cy="12" r="8.5" fill="#F6F2E9" />
          <circle cx="12" cy="12" r="7" fill="#F4A62A" />
          <circle cx="12.5" cy="8.8" r="1.7" fill="#F6F2E9" />
          <circle cx="9.2" cy="12.8" r="1.7" fill="#F4A62A" stroke="#F6F2E9" strokeWidth="0.6" />
          <circle cx="12.5" cy="15.2" r="1.7" fill="#EC4899" />
          <circle cx="15.3" cy="12.2" r="1.7" fill="#F6F2E9" />
        </svg>
      ),
    },
    {
      name: 'calm-dot-coconut',
      bg: '#F6F2E9',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <circle cx="12" cy="12" r="1.8" fill="#F4A62A" />
        </svg>
      ),
    },
    {
      name: 'cutting-chai',
      bg: '#1F5C3A',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <path d="M8 8h8l-1.3 10.5H9.3L8 8z" fill="#F4A62A" />
          <rect x="7.5" y="7" width="9" height="1.8" fill="#EC4899" />
          <rect x="10" y="10.2" width="0.9" height="6.5" fill="#1F5C3A" />
          <rect x="12" y="10.2" width="0.9" height="6.5" fill="#1F5C3A" />
          <rect x="14" y="10.2" width="0.9" height="6.5" fill="#1F5C3A" />
          <path d="M9.5 4.5c1-1.1 2 1.1 3 0s2 1.1 3 0" stroke="#F6F2E9" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      name: 'vallam',
      bg: '#F6F2E9',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <path d="M4 13.5c3 1.8 13 1.8 16 0l-1.2 2.2c-3 1.2-10.6 1.2-13.6 0L4 13.5z" fill="#1F5C3A" />
          <path d="M4 13.5L2.5 8.5M20 13.5l1.5-5" stroke="#1F5C3A" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="8" cy="12.2" r="0.9" fill="#EC4899" />
          <circle cx="10.6" cy="12.4" r="0.9" fill="#EC4899" />
          <circle cx="13.4" cy="12.4" r="0.9" fill="#EC4899" />
          <circle cx="16" cy="12.2" r="0.9" fill="#EC4899" />
          <path d="M4 18.2c2-1.2 4-1.2 6 0s4-1.2 6 0 4-1.2 4 0" stroke="#F4A62A" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      name: 'monsoon-umbrella',
      bg: '#1F5C3A',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <path d="M4.5 13C4.5 8.2 7.8 5 12 5s7.5 3.2 7.5 8H4.5z" fill="#F6F2E9" />
          <path d="M8.5 13C9 8.6 10.4 5 12 5s3 3.6 3.5 8H8.5z" fill="#F4A62A" />
          <path d="M12 13v5.2a1.6 1.6 0 01-3.2 0" stroke="#F4A62A" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="6.5" cy="16.5" r="0.9" fill="#F4A62A" />
          <circle cx="17.5" cy="16.5" r="0.9" fill="#F4A62A" />
        </svg>
      ),
    },
    {
      name: 'calm-dot-green',
      bg: '#F6F2E9',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <circle cx="12" cy="12" r="1.8" fill="#1F5C3A" />
        </svg>
      ),
    },
    {
      name: 'auto-rickshaw',
      bg: '#1F5C3A',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <rect x="6" y="5.5" width="12" height="3.2" rx="1.6" fill="#F4A62A" />
          <rect x="5" y="9" width="14" height="7" rx="2.5" fill="#F6F2E9" />
          <rect x="7" y="10.2" width="10" height="2.8" rx="1" fill="#1F5C3A" />
          <circle cx="12" cy="14.4" r="1.1" fill="#1F5C3A" />
          <circle cx="7.5" cy="17.8" r="1.6" fill="#111827" />
          <circle cx="12" cy="18.2" r="1.6" fill="#111827" />
          <circle cx="16.5" cy="17.8" r="1.6" fill="#111827" />
        </svg>
      ),
    },
    {
      name: 'pressure-cooker',
      bg: '#F6F2E9',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <rect x="6" y="11" width="11" height="7.5" rx="3" fill="#1F5C3A" />
          <rect x="5" y="9.8" width="13" height="2" rx="1" fill="#F4A62A" />
          <rect x="16.5" y="10.1" width="4" height="1.4" rx="0.7" fill="#EC4899" />
          <rect x="10.5" y="7" width="2" height="2.8" rx="0.8" fill="#EC4899" />
          <circle cx="9.5" cy="4.6" r="0.8" fill="#1F5C3A" />
          <circle cx="11.5" cy="3.6" r="0.9" fill="#EC4899" />
          <circle cx="13.5" cy="4.6" r="0.8" fill="#1F5C3A" />
        </svg>
      ),
    },
    {
      name: 'mulla-poo',
      bg: '#1F5C3A',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <path d="M3.5 9.5c4.5 4.5 12.5 4.5 17 0" stroke="#F6F2E9" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="6.5" cy="11.5" r="1.9" fill="#F6F2E9" />
          <circle cx="6.5" cy="11.5" r="0.7" fill="#EC4899" />
          <circle cx="12" cy="12.8" r="2.1" fill="#F6F2E9" />
          <circle cx="12" cy="12.8" r="0.8" fill="#EC4899" />
          <circle cx="17.5" cy="11.5" r="1.9" fill="#F6F2E9" />
          <circle cx="17.5" cy="11.5" r="0.7" fill="#EC4899" />
          <circle cx="9" cy="17.2" r="0.9" fill="#F6F2E9" />
          <circle cx="12" cy="17.2" r="0.9" fill="#F6F2E9" />
          <circle cx="15" cy="17.2" r="0.9" fill="#F6F2E9" />
        </svg>
      ),
    },
    {
      name: 'hatke-parcel',
      bg: '#F6F2E9',
      render: () => (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
          <g transform="rotate(-9 12 12)">
            <rect x="6" y="6" width="12" height="12" fill="#1F5C3A" />
            <rect x="11" y="6" width="2" height="12" fill="#F4A62A" />
            <rect x="6" y="11" width="12" height="2" fill="#F4A62A" />
            <rect x="13.8" y="14" width="3" height="1.8" fill="#F6F2E9" />
          </g>
        </svg>
      ),
    },
  ];

  const track = [...motifs, ...motifs, ...motifs];

  return (
    <div
      className={`w-full overflow-hidden flex border-y-2 border-[#111827] select-none ${className}`}
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes athangudiMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-33.3333%); }
        }
      `}</style>
      <div
        className="flex shrink-0"
        style={{
          animation: 'athangudiMarquee 18s linear infinite',
          willChange: 'transform',
        }}
      >
        {track.map((tile, i) => (
          <div
            key={i}
            className="w-[38px] sm:w-[46px] shrink-0 h-full flex items-center justify-center border-r border-[#111827]/30"
            style={{ backgroundColor: tile.bg }}
            title={tile.name}
          >
            {tile.render()}
          </div>
        ))}
      </div>
    </div>
  );
}
