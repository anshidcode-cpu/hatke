'use client';

import React from 'react';

/**
 * Hatke awning stripes, built to the Ed03 p32 construction spec rather than drawn by eye.
 *
 * The book's rule: "One unit (U) is 48 px on screen or 8 mm in print. Stripes are always 1U
 * wide... The hem is a half circle of 1/2 U. Stripes run vertical; only the tilt stripe leans."
 *
 * Measured off the page at 300 dpi: the Ink rail across the top is 0.16 U (8 px at U = 48), the
 * stripes are exactly 1 U, and the hem is the bottom half circle. There is no rule along the
 * bottom edge - the hem is the bottom edge.
 *
 * Colourways, exactly the three the page sets. There is no fourth:
 *   kada     Leaf + Coconut          everyday default
 *   shutter  Mango + Coconut         sales and new drops
 *   festival Rani + Mango + Leaf + Coconut   festivals only
 */

export type AwningColourway = 'kada' | 'shutter' | 'festival';

const PALETTES: Record<AwningColourway, string[]> = {
  kada: ['#1F5C3A', '#F6F2E9'],
  shutter: ['#F4A62A', '#F6F2E9'],
  festival: ['#E6337A', '#F4A62A', '#1F5C3A', '#F6F2E9'],
};

interface AwningProps {
  colourway?: AwningColourway;
  /** Unit size in px. The book fixes it at 48; expose it only for print/export. */
  unit?: number;
  className?: string;
}

export default function Awning({ colourway = 'kada', unit = 48, className = '' }: AwningProps) {
  const palette = PALETTES[colourway];
  // Enough stripes to cover any viewport; the row is clipped by overflow-hidden.
  const count = 48;

  return (
    <div
      aria-hidden="true"
      className={`w-full flex overflow-hidden bg-[#F6F2E9] ${className}`}
      style={{ height: unit, borderTop: `${Math.round(unit * 0.16)}px solid #1A1410` }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="shrink-0 rounded-b-full"
          style={{
            width: unit,
            height: unit,
            backgroundColor: palette[i % palette.length],
          }}
        />
      ))}
    </div>
  );
}
