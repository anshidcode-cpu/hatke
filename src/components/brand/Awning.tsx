'use client';

import React from 'react';

/**
 * Hatke awning stripes, built to the Ed03 p32 construction spec rather than drawn by eye.
 *
 * The book's rule: "One unit (U) is 48 px on screen or 8 mm in print. Stripes are always 1U
 * wide... The hem is a half circle of 1/2 U. Stripes run vertical; only the tilt stripe leans."
 *
 * Measured off the page at 300 dpi: the Ink rail is 0.16 U (8 px at U = 48) and the stripes are
 * exactly 1 U.
 *
 * SITE ADAPTATION, deliberate, do not "correct" it back: the book draws the rail along the top
 * only, but on the site the rail runs along BOTH edges at the book's weight. He circled the
 * single-sided frame on the live site and said the top had no thick black stroke while the bottom
 * did; matching both edges is his call, and it is why this component is not a literal copy of the
 * page. The weight is still the book's 0.16 U, not a 2 px hairline.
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
  const rail = Math.round(unit * 0.16);
  // Stripes fill the space between the two rails, so the total band height stays 1 U.
  const stripeHeight = unit - rail * 2;
  // Enough stripes to cover any viewport; the row is clipped by overflow-hidden.
  const count = 48;

  return (
    <div
      aria-hidden="true"
      className={`w-full flex overflow-hidden bg-[#F6F2E9] ${className}`}
      style={{
        height: unit,
        borderTop: `${rail}px solid #1A1410`,
        borderBottom: `${rail}px solid #1A1410`,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="shrink-0 rounded-b-full"
          style={{
            width: unit,
            height: stripeHeight,
            backgroundColor: palette[i % palette.length],
          }}
        />
      ))}
    </div>
  );
}
