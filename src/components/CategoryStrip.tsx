'use client';

import React, { useEffect, useRef, useState } from 'react';
import AthangudiTileBanner from '@/components/AthangudiTileBanner';
import {
  LayoutGrid,
  Tag,
  UtensilsCrossed,
  Home,
  Eye,
} from 'lucide-react';

interface CategoryStripProps {
  activeSlug: string;
  onlyUnder499: boolean;
  only3D: boolean;
  lang: 'en' | 'ml';
  onSelectCategory: (slug: string, opts?: { under499?: boolean; is3d?: boolean; targetId?: string }) => void;
}

export default function CategoryStrip({
  activeSlug,
  onlyUnder499,
  only3D,
  lang,
  onSelectCategory,
}: CategoryStripProps) {
  const [collapsedOnMobile, setCollapsedOnMobile] = useState(false);
  const lastYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 140 && y > lastYRef.current + 8) {
        setCollapsedOnMobile(true);
      } else if (y < lastYRef.current - 8 || y < 80) {
        setCollapsedOnMobile(false);
      }
      lastYRef.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items = [
    {
      id: 'all',
      label: lang === 'ml' ? 'എല്ലാം' : 'All Finds',
      badge: null,
      icon: LayoutGrid,
      tint: '#F6F2E9',
      isActive: activeSlug === 'all' && !onlyUnder499 && !only3D,
      action: () => onSelectCategory('all', { under499: false, is3d: false, targetId: 'products' }),
    },
    {
      id: 'kitchen',
      label: lang === 'ml' ? 'അടുക്കള' : 'Kitchen',
      badge: null,
      icon: UtensilsCrossed,
      tint: '#D5E6B5',
      isActive: activeSlug === 'kitchen' && !onlyUnder499 && !only3D,
      action: () => onSelectCategory('kitchen', { under499: false, is3d: false, targetId: 'products' }),
    },
    {
      id: 'home',
      label: lang === 'ml' ? 'ഹോം & ഡെക്കർ' : 'Home & Decor',
      badge: null,
      icon: Home,
      tint: '#FCE3B0',
      isActive: activeSlug === 'home' && !onlyUnder499 && !only3D,
      action: () => onSelectCategory('home', { under499: false, is3d: false, targetId: 'products' }),
    },
    {
      id: 'under499',
      label: lang === 'ml' ? '₹499 താഴെ' : 'Under ₹499',
      badge: 'STEAL',
      icon: Tag,
      tint: '#FCE3B0',
      isActive: onlyUnder499,
      action: () => onSelectCategory('all', { under499: true, is3d: false, targetId: 'products' }),
    },
    {
      id: '3d',
      label: lang === 'ml' ? '360° വ്യൂ' : '360° Ready',
      badge: '3D',
      icon: Eye,
      tint: '#1F5C3A',
      isActive: only3D,
      action: () => onSelectCategory('all', { under499: false, is3d: true, targetId: 'products' }),
    },
  ];

  return (
    <div
      className={`sticky top-[56px] md:top-[68px] z-30 w-full bg-[#FFFFFF]/95 backdrop-blur-sm border-b-2 border-[#111827] shadow-[0_2px_0_rgba(17,24,39,0.08)] select-none transition-all duration-200 overflow-hidden ${
        collapsedOnMobile
          ? 'max-h-0 opacity-0 border-b-0 md:max-h-40 md:opacity-100 md:border-b-2'
          : 'max-h-40 opacity-100'
      }`}
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-2 flex items-center gap-2 sm:gap-3 overflow-x-auto scrollbar-none pr-8 font-hatke-body">
          {items.map((item) => {
            const IconComp = item.icon;
            const isDarkIcon = item.id === '3d';
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`group relative shrink-0 flex items-center gap-2 px-3 py-1.5 min-h-[40px] rounded-full border-2 border-[#111827] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A] ${
                  item.isActive
                    ? 'bg-[#1F5C3A] text-[#FFFFFF] shadow-[2px_2px_0px_#111827]'
                    : 'bg-[#F6F2E9] text-[#1A1410] hover:bg-[#FCE3B0] shadow-[1.5px_1.5px_0px_#111827]'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-full border border-[#111827] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: item.isActive ? '#F4A62A' : item.tint }}
                >
                  <IconComp
                    className={`w-3.5 h-3.5 stroke-[2.2] ${
                      item.isActive ? 'text-[#1A1410]' : isDarkIcon ? 'text-[#FFFFFF]' : 'text-[#1A1410]'
                    }`}
                  />
                </span>
                <span className="text-[11px] sm:text-xs font-black whitespace-nowrap">
                  {item.label}
                </span>
                {item.badge && (
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-[#F4A62A] text-[#1A1410] border border-[#111827]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {/* Right-edge fade mask for horizontal scroll on mobile */}
        <div
          aria-hidden="true"
          className="md:hidden pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF]/80 to-transparent"
        />
      </div>

      {/* Full-width repeating decorative strip on Desktop */}
      <div className="hidden lg:block w-full">
        <AthangudiTileBanner height={24} className="border-b-0 border-t-2" />
      </div>
    </div>
  );
}
