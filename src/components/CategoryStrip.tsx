'use client';

import React from 'react';
import Link from 'next/link';
import AthangudiTileBanner from '@/components/AthangudiTileBanner';
import {
  UtensilsCrossed,
  Home,
  Cpu,
  Archive,
  Layers,
} from 'lucide-react';

interface CategoryStripProps {
  activeSlug?: string;
  onlyUnder499?: boolean;
  only3D?: boolean;
  lang?: 'en' | 'ml';
  onSelectCategory?: (slug: string, opts?: { under499?: boolean; is3d?: boolean; targetId?: string }) => void;
}

const CATEGORIES = [
  { slug: 'kitchen', label: 'Kitchen', icon: UtensilsCrossed, tint: '#D5E6B5' },
  { slug: 'home', label: 'Home & Decor', icon: Home, tint: '#FCE3B0' },
  { slug: 'gadgets', label: 'Gadgets', icon: Cpu, tint: '#CFE0F5' },
  { slug: 'storage', label: 'Storage', icon: Archive, tint: '#F6F2E9' },
  { slug: 'combos', label: 'Combos', icon: Layers, tint: '#F4A62A' },
];

export default function CategoryStrip({ activeSlug }: CategoryStripProps) {
  return (
    <div className="w-full bg-[#FFFFFF] border-b-2 border-[#111827] select-none font-hatke-body">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-start justify-between sm:justify-around gap-3 overflow-x-auto scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeSlug === cat.slug;
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="group shrink-0 flex flex-col items-center gap-1.5 min-w-[68px] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A] rounded-xl"
              >
                <div
                  className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-transform group-hover:-translate-y-0.5 ${
                    isActive
                      ? 'border-[#1F5C3A] ring-2 ring-[#F4A62A] shadow-[2px_2px_0px_#111827]'
                      : 'border-[#111827] shadow-[2px_2px_0px_#111827]'
                  }`}
                  style={{ backgroundColor: cat.tint }}
                >
                  <Icon className="w-5 h-5 text-[#1A1410] stroke-[2]" />
                </div>
                <span
                  className={`text-[11px] sm:text-xs text-center leading-tight whitespace-nowrap ${
                    isActive ? 'font-black text-[#1F5C3A]' : 'font-bold text-[#1A1410]'
                  }`}
                >
                  {cat.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Full-width repeating decorative strip on Desktop */}
      <div className="hidden lg:block w-full">
        <AthangudiTileBanner height={22} className="border-b-0 border-t-2" />
      </div>
    </div>
  );
}
