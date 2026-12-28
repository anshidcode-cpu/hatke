'use client';

import React from 'react';

/**
 * The Hatke Bazaar tile field, as a reusable surface.
 *
 * The artwork is a straight crop of the "Everyday (default)" field on page 3 of Pattern v2:
 * seven whole columns by three whole rows of the sheet's own 300 px tile grid, taken edge to edge
 * between the field's own boundaries. Nothing is redrawn, recoloured or re-composed.
 *
 * Page 3 sets the rules this crop already obeys, and that any future edit has to keep:
 *   - Everyday mode is the default, with at least one empty tile in three.
 *   - Big 2x2 tiles for the dabba, auto, umbrella and chai.
 *   - About one tile in four breaks the square: arch, dome, circle, leaf corner.
 *   - No rounded-square tiles.
 *
 * Seven columns is the point: at the book's 58 px cell the unit is 406 px wide, so no motif can
 * appear twice inside a 390 px viewport. A four or five column crop (232-290 px) repeats inside
 * one screen, which is what we shipped before and what he rejected.
 */

/** Columns in the cropped field. Seven is what keeps the repeat wider than a phone. */
const UNIT_COLUMNS = 7;
/** Rows in the cropped field, as a fraction of a column: the field is 921 px tall at a 300 px tile. */
const UNIT_ROWS = 921 / 300;

interface BazaarPatternProps {
  /** Rendered cell size in px. The book's tile is 58 px. */
  cell?: number;
  className?: string;
  /** Ink rules top and bottom, for when the field sits between two light sections. */
  edges?: boolean;
}

export default function BazaarPattern({ cell = 58, className = '', edges = false }: BazaarPatternProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full bg-[#1F5C3A] bg-repeat-x bg-left-top ${
        edges ? 'border-y-2 border-[#1A1410]' : ''
      } ${className}`}
      style={{
        height: Math.round(UNIT_ROWS * cell),
        backgroundImage: 'url(/brand/pattern-field.png)',
        backgroundSize: `${UNIT_COLUMNS * cell}px auto`,
        backgroundOrigin: 'border-box',
        backgroundClip: 'border-box',
      }}
    />
  );
}
