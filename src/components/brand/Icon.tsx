'use client';

import React from 'react';

/**
 * Hatke icon set, built to the Ed03 p36 spec rather than borrowed from an icon font.
 *
 * The book: "24 px icons. 2 px stroke, round ends, 2 px padding. Ink by default, Leaf when
 * active. They sit lighter than the words beside them." So: a 24x24 grid, drawing inside 2..22,
 * 2 px stroke, round caps and joins, currentColor. Size is exposed only to match the text size
 * next to it; the default and the reference size is 24.
 *
 * The first block is the book's own 24 glyphs, named as the page names them. The second block is
 * admin-only vocabulary (edit, trash, sync, upload...) drawn in the same grid, weight and round
 * ends, because the console needs actions the page does not name. Nothing here is a font, and the
 * Material Symbols stylesheet is gone.
 */

const ICONS: Record<string, string> = {
  // --- Ed03 p36, the book's 24 ---
  trolley: '<path d="M3 4h2.2l2.6 11.5h10.4M7.2 8h13l-1.8 7H8.6"/><circle cx="9.2" cy="19.2" r="1.4"/><circle cx="17.4" cy="19.2" r="1.4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  home: '<path d="M4 11.2 12 4l8 7.2"/><path d="M6.2 9.6V20h11.6V9.6"/><path d="M10 20v-5h4v5"/>',
  user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20.4c0-3.8 3.2-6 7.2-6s7.2 2.2 7.2 6"/>',
  heart: '<path d="M12 20.2c-1.6-1.1-8-5.2-8-10.1A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 8 2.8c0 4.9-6.4 9-8 10.1Z"/>',
  parcel: '<path d="M12 3.2 20.4 7.6v8.8L12 20.8 3.6 16.4V7.6Z"/><path d="M3.6 7.6 12 12l8.4-4.4M12 12v8.8"/>',
  delivery: '<path d="M2.6 6.4h10.8v10H2.6z"/><path d="M13.4 9.6h3.6L21 12.8v3.6h-7.6"/><circle cx="6.6" cy="18.4" r="1.8"/><circle cx="17" cy="18.4" r="1.8"/>',
  rupee: '<path d="M7 4.6h10M7 9h10M15.4 4.6c0 4.4-3 5.6-6.6 5.6h-1.8L15.8 19.4"/>',
  chat: '<path d="M4 5.6h16v10.2H12.6L8 19.6v-3.8H4z"/><path d="M9 10.7h.01M12 10.7h.01M15 10.7h.01"/>',
  star: '<path d="M12 3.4l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.8l6.1-.8z"/>',
  filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  pin: '<path d="M12 21s6.2-6 6.2-10.4A6.2 6.2 0 0 0 5.8 10.6C5.8 15 12 21 12 21Z"/><circle cx="12" cy="10.4" r="2.2"/>',
  phone: '<path d="M8.4 3.8 6 4.6c-1 .3-1.6 1.3-1.5 2.4.5 6.6 5.9 12 12.5 12.5 1.1.1 2.1-.5 2.4-1.5l.8-2.4-4.4-2-1.8 1.8c-2-.9-3.6-2.5-4.5-4.5l1.8-1.8z"/>',
  shield: '<path d="M12 3.4 19 6v6c0 4.2-3 7.4-7 8.6-4-1.2-7-4.4-7-8.6V6Z"/><path d="M9 12l2.2 2.2 4.2-4.4"/>',
  tag: '<path d="M4 12.2V5.2A1.2 1.2 0 0 1 5.2 4h7l7.6 7.6-8 8z"/><circle cx="8.4" cy="8.4" r="1.4"/>',
  gift: '<path d="M3.6 9h16.8v3.4H3.6zM5 12.4V20h14v-7.6M12 9v11"/><path d="M12 9C10.4 9 8 8.6 8 6.8A2.2 2.2 0 0 1 12 5.6 2.2 2.2 0 0 1 16 6.8C16 8.6 13.6 9 12 9Z"/>',
  return: '<path d="M9.6 6.4 5 11l4.6 4.6"/><path d="M5 11h8.6c3.1 0 5.4 2 5.4 5v1.6"/>',
  check: '<path d="M5 12.6 10 17.6 19.4 7.6"/>',
  cod: '<path d="M3 7.4h18v9.2H3z"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/>',
  monsoon: '<path d="M3.4 11.4a8.6 8.6 0 0 1 17.2 0Z"/><path d="M12 11.4V18a2.2 2.2 0 0 0 4.4 0"/>',

  // --- admin vocabulary, same grid and weight ---
  checkCircle: '<circle cx="12" cy="12" r="8.6"/><path d="M8.2 12.2l2.6 2.6 5-5.4"/>',
  upload: '<path d="M12 15.6V4.4M8.2 8.2 12 4.4l3.8 3.8"/><path d="M4.6 15v3.6a1.8 1.8 0 0 0 1.8 1.8h11.2a1.8 1.8 0 0 0 1.8-1.8V15"/>',
  sparkle: '<path d="M11 3.6l1.8 4.6 4.6 1.8-4.6 1.8L11 16.4 9.2 11.8 4.6 10l4.6-1.8z"/><path d="M18 15.6l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  monitor: '<path d="M3.4 5.6h17.2v10.2H3.4z"/><path d="M9 19.4h6M12 15.8v3.6"/>',
  device: '<rect x="7" y="3.2" width="10" height="17.6" rx="2"/><path d="M11 17.8h2"/>',
  trashX: '<path d="M4.6 6.6h14.8M9.4 6.6V4.4h5.2v2.2"/><path d="M6.6 6.6 7.6 20h8.8l1-13.4"/><path d="M10.2 10.6l3.6 3.6M13.8 10.6l-3.6 3.6"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.4a3 3 0 0 1 6 0V8"/>',
  reply: '<path d="M10 7.2 5 12l5 4.8"/><path d="M5 12h14"/>',
  sync: '<path d="M20 12a8 8 0 0 1-13.4 5.9M4 12a8 8 0 0 1 13.4-5.9"/><path d="M17.4 3.4v3.2h-3.2M6.6 20.6v-3.2h3.2"/>',
  table: '<path d="M3.6 5.4h16.8v13.2H3.6z"/><path d="M3.6 10h16.8M9.4 10v8.6M15 10v8.6"/>',
  document: '<path d="M6 3.6h8L18.6 8v12.4H6z"/><path d="M13.8 3.6V8h4.6"/><path d="M9 12.4h6M9 15.6h4"/>',
  image: '<rect x="3.6" y="5" width="16.8" height="14" rx="1.6"/><circle cx="8.6" cy="10" r="1.4"/><path d="M4.6 17.4 10 12l3.4 3.4 2.6-2.4 3.4 3.2"/>',
  trend: '<path d="M4 16.6 9.6 11l3.4 3.4L20 7.4"/><path d="M15.4 7.4H20v4.6"/>',
  edit: '<path d="M5 19h3.4L19.2 8.2a2 2 0 0 0-2.8-2.8L5.6 16.2z"/>',
  trash: '<path d="M4.6 6.6h14.8M9.4 6.6V4.4h5.2v2.2"/><path d="M6.6 6.6 7.6 20h8.8l1-13.4"/>',
  hourglass: '<path d="M7 3.6h10M7 20.4h10"/><path d="M7.6 3.6v3.2c0 2 4.4 3.4 4.4 5.2s-4.4 3.2-4.4 5.2v3.2M16.4 3.6v3.2c0 2-4.4 3.4-4.4 5.2s4.4 3.2 4.4 5.2v3.2"/>',
  doneAll: '<path d="M2.4 12.4 6.2 16.2 13 8.4"/><path d="M9.4 15.4l1.2 1.2L21.6 6"/>',
  send: '<path d="M21 3.4 10.6 13.8M21 3.4l-6.6 17.2-3.8-6.8-6.8-3.8z"/>',
  cloudDone: '<path d="M7 17.6h9.8a3.4 3.4 0 0 0 .3-6.8 5 5 0 0 0-9.6-1.5A3.7 3.7 0 0 0 7 17.6Z"/><path d="M9.6 11.8l1.8 1.8 3.2-3.4"/>',
  lockOpen: '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2"/><path d="M8 10.4V7.6a4 4 0 0 1 7.8-1.4"/>',
  lock: '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2"/><path d="M8 10.4V7.6a4 4 0 0 1 8 0v2.8"/>',
};

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  /** Match the text beside it. 24 is the book's reference size. */
  size?: number;
  className?: string;
  /** Solid glyphs only (star, heart): fills with currentColor and drops the stroke. */
  filled?: boolean;
  title?: string;
}

export default function Icon({ name, size = 24, className = '', filled = false, title }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${title}</title>` : '') + ICONS[name] }}
    />
  );
}
