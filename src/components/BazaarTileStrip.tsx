'use client';

import React from 'react';

interface BazaarTileStripProps {
  animated?: boolean;
  tileSizeClass?: string;
  className?: string;
}

function BazaarTilesSet() {
  return (
    <div className="flex items-stretch shrink-0">
      {/* Tile 1: Mango on Coconut */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <ellipse cx="20" cy="23" rx="9" ry="11" fill="#F4A62A" />
          <path d="M20 12 L26 6 L28 10 Z" fill="#1F5C3A" />
          <ellipse cx="17" cy="19" rx="2" ry="3.5" fill="#F6F2E9" />
        </svg>
      </div>
      {/* Tile 2: Plug on Vazhayila */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <rect x="16" y="7" width="2.5" height="6" rx="1" fill="#F6F2E9" />
          <rect x="21.5" y="7" width="2.5" height="6" rx="1" fill="#F6F2E9" />
          <rect x="13" y="13" width="14" height="9" rx="4" fill="#F6F2E9" />
          <circle cx="17.5" cy="17.5" r="1.3" fill="#F4A62A" />
          <circle cx="22.5" cy="17.5" r="1.3" fill="#F4A62A" />
          <path d="M20 22 L15 26 L25 30 L16 34 L21 37" stroke="#F4A62A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      </div>
      {/* Tile 3: Coconut with Mango Dot */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
        <span className="w-2.5 h-2.5 rounded-full bg-[#F4A62A]" />
      </div>
      {/* Tile 4: Vazhayila with Mango Dot */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
        <span className="w-2.5 h-2.5 rounded-full bg-[#F4A62A]" />
      </div>
      {/* Tile 5: Tiffin on Coconut */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <path d="M13 15 V10 C13 7 27 7 27 10 V15" stroke="#C4532D" strokeWidth="2.4" fill="none" />
          <rect x="13" y="14" width="14" height="19" rx="2" fill="#F4A62A" />
          <rect x="15" y="16" width="10" height="4" fill="#F6F2E9" />
          <rect x="15" y="21.5" width="10" height="4" fill="#F6F2E9" />
          <rect x="15" y="27" width="10" height="4" fill="#F6F2E9" />
        </svg>
      </div>
      {/* Tile 6: Auto on Vazhayila */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <path d="M11 16 C11 10 29 10 29 16 V28 H11 Z" fill="#F4A62A" />
          <rect x="13" y="16" width="14" height="6" rx="1.5" fill="#1F5C3A" />
          <circle cx="20" cy="24" r="2.2" fill="#F6F2E9" />
          <circle cx="14" cy="30" r="2.5" fill="#1A1410" />
          <circle cx="26" cy="30" r="2.5" fill="#1A1410" />
        </svg>
      </div>
      {/* Tile 7: Car on Coconut */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <path d="M12 20 L15 13 H25 L28 20 Z" fill="#F4A62A" />
          <rect x="8" y="19" width="24" height="8" rx="3" fill="#F4A62A" />
          <circle cx="14" cy="28" r="3" fill="#1A1410" />
          <circle cx="26" cy="28" r="3" fill="#1A1410" />
        </svg>
      </div>
      {/* Tile 8: Cooker on Vazhayila */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <rect x="11" y="18" width="16" height="12" rx="3" fill="#F4A62A" />
          <rect x="27" y="19" width="6" height="2.5" rx="1" fill="#F6F2E9" />
          <rect x="17" y="13" width="4" height="4" rx="1" fill="#F6F2E9" />
          <circle cx="19" cy="9" r="1.2" fill="#F6F2E9" />
          <circle cx="15" cy="10" r="1" fill="#F6F2E9" />
          <circle cx="23" cy="10" r="1" fill="#F6F2E9" />
        </svg>
      </div>
      {/* Tile 9: Beauty on Coconut */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <circle cx="15" cy="16" r="6" fill="#E6337A" />
          <circle cx="15" cy="16" r="4" fill="#F4A62A" />
          <rect x="14" y="22" width="2" height="10" fill="#F4A62A" />
          <rect x="24" y="19" width="6" height="13" rx="1" fill="#1F5C3A" />
          <path d="M25 19 V12 L29 14 V19 Z" fill="#F4A62A" />
        </svg>
      </div>
      {/* Tile 10: Monsoon Umbrella on Vazhayila */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <path d="M9 21 A11 11 0 0 1 31 21 Z" fill="#F4A62A" />
          <path d="M15 21 A5 11 0 0 1 25 21 Z" fill="#F6F2E9" />
          <path d="M20 21 V30 C20 32.5 16 32.5 16 30" stroke="#F6F2E9" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </svg>
      </div>
      {/* Tile 11: Cutting Chai on Coconut */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <path d="M14 14 H26 L24 32 H16 Z" fill="#F4A62A" />
          <line x1="17" y1="18" x2="17.5" y2="28" stroke="#F6F2E9" strokeWidth="1.2" />
          <line x1="20" y1="18" x2="20" y2="28" stroke="#F6F2E9" strokeWidth="1.2" />
          <line x1="23" y1="18" x2="22.5" y2="28" stroke="#F6F2E9" strokeWidth="1.2" />
          <path d="M15 10 Q18 8 20 10 T25 10" stroke="#1F5C3A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      </div>
      {/* Tile 12: Hatke Parcel on Vazhayila */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <rect x="11" y="11" width="18" height="18" rx="1.5" fill="#F4A62A" transform="rotate(-9 20 20)" />
          <line x1="11" y1="20" x2="29" y2="20" stroke="#1F5C3A" strokeWidth="2.4" transform="rotate(-9 20 20)" />
          <line x1="20" y1="11" x2="20" y2="29" stroke="#1F5C3A" strokeWidth="2.4" transform="rotate(-9 20 20)" />
        </svg>
      </div>
      {/* Tile 13: Spray Bottle on Coconut */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 40 40" className="w-9 h-9">
          <rect x="14" y="16" width="11" height="16" rx="3" fill="#1F5C3A" />
          <path d="M16 16 V12 H24 L26 14 H19" stroke="#1F5C3A" strokeWidth="2.5" fill="none" />
          <circle cx="28" cy="11" r="1.2" fill="#E6337A" />
          <circle cx="31" cy="13" r="1.2" fill="#E6337A" />
          <circle cx="29" cy="15" r="1.2" fill="#E6337A" />
        </svg>
      </div>
      {/* Tile 14: Vazhayila with Mango Dot (keeps Green-Cream alternation seamless when tiled) */}
      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
        <span className="w-2.5 h-2.5 rounded-full bg-[#F4A62A]" />
      </div>
    </div>
  );
}

/**
 * The Hatke Bazaar alternating Coconut / Vazhayila / Mango tile border strip
 * (Hatke Brand Guidelines Ed02 · Pages 17 & 25)
 */
export default function BazaarTileStrip({
  animated = false,
  className = '',
}: BazaarTileStripProps) {
  if (animated) {
    return (
      <div className={`w-full overflow-hidden border-y border-[#1A1410]/15 bg-[#1F5C3A] select-none ${className}`}>
        <div className="animate-marquee-editorial flex items-stretch">
          <BazaarTilesSet />
          <BazaarTilesSet />
          <BazaarTilesSet />
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full overflow-hidden border-t border-[#1A1410]/20 bg-[#1F5C3A] select-none ${className}`}>
      <div className="flex items-stretch justify-center min-w-max mx-auto">
        <BazaarTilesSet />
        <BazaarTilesSet />
      </div>
    </div>
  );
}
