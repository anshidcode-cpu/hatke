'use client';

import React from 'react';

/**
 * The Hatke Bazaar border strip, as a reusable rule.
 *
 * Pattern v2 page 3, item 3: "Border strip - tape, website footer, receipt edge, like a kasavu
 * border". The book names the website footer for this element by name, so it is the strip and not
 * the tile field that belongs on the footer's edge.
 *
 * The artwork is the page's own strip, seven whole tiles of it at the sheet's 300 px pitch, cut
 * between tiles so the repeat lands on a tile boundary. Nothing is redrawn.
 *
 * The strip's tiles are 300 px wide by 166 px tall, so at a 58 px tile width the rule renders
 * 32 px tall and repeats every 406 px - wider than a 390 px viewport, same as the field.
 */

const UNIT_COLUMNS = 7;
const STRIP_RATIO = 166 / 300;

interface BazaarTapeProps {
  /** Rendered tile width in px. Matches the pattern field's cell so the two line up. */
  cell?: number;
  className?: string;
}

export default function BazaarTape({ cell = 58, className = '' }: BazaarTapeProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full bg-[#F6F2E9] bg-repeat-x bg-left-top ${className}`}
      style={{
        height: Math.round(STRIP_RATIO * cell),
        backgroundImage: 'url(/brand/pattern-strip.png)',
        backgroundSize: `${UNIT_COLUMNS * cell}px auto`,
        backgroundOrigin: 'border-box',
        backgroundClip: 'border-box',
      }}
    />
  );
}
