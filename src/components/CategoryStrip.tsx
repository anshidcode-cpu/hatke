'use client';

import React, { useEffect, useRef } from 'react';
import {
  LayoutGrid,
  Tag,
  UtensilsCrossed,
  Laptop,
  Gamepad2,
  Home,
  Eye,
  Sparkles,
  Flame,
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
  const stripRef = useRef<HTMLDivElement>(null);

  // Publish this strip's own height so scroll padding can clear navbar + strip together.
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    const apply = () => {
      document.documentElement.style.setProperty('--strip-h', `${Math.round(el.getBoundingClientRect().height)}px`);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => observer.disconnect();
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
      id: 'under499',
      label: lang === 'ml' ? '₹499 താഴെ' : 'Under ₹499',
      badge: 'STEAL',
      icon: Tag,
      tint: '#FCE3B0',
      isActive: onlyUnder499,
      action: () => onSelectCategory('all', { under499: true, is3d: false, targetId: 'deals-feed' }),
    },
    {
      id: 'deals',
      label: lang === 'ml' ? 'ടോപ്പ് ഡീലുകൾ' : 'Top Deals',
      badge: 'HOT',
      icon: Flame,
      tint: '#F4A62A',
      isActive: false,
      action: () => onSelectCategory('all', { under499: false, is3d: false, targetId: 'deals-feed' }),
    },
    {
      id: 'kitchen',
      label: lang === 'ml' ? 'അടുക്കള' : 'Kitchen',
      badge: null,
      icon: UtensilsCrossed,
      tint: '#D5E6B5',
      isActive: activeSlug === 'kitchen' && !onlyUnder499,
      action: () => onSelectCategory('kitchen', { under499: false, is3d: false, targetId: 'products' }),
    },
    {
      id: 'tech',
      label: lang === 'ml' ? 'ടെക് & ഡെസ്ക്' : 'Tech & Desk',
      badge: null,
      icon: Laptop,
      tint: '#CFE0F5',
      isActive: activeSlug === 'tech' && !onlyUnder499,
      action: () => onSelectCategory('tech', { under499: false, is3d: false, targetId: 'products' }),
    },
    {
      id: 'kids',
      label: lang === 'ml' ? 'കുട്ടികൾ' : 'Kids & Toys',
      badge: null,
      icon: Gamepad2,
      tint: '#F7C9D4',
      isActive: activeSlug === 'kids' && !onlyUnder499,
      action: () => onSelectCategory('kids', { under499: false, is3d: false, targetId: 'products' }),
    },
    {
      id: 'home',
      label: lang === 'ml' ? 'ഹോം & ഡെക്കർ' : 'Home & Decor',
      badge: null,
      icon: Home,
      tint: '#FCE3B0',
      isActive: activeSlug === 'home' && !onlyUnder499,
      action: () => onSelectCategory('home', { under499: false, is3d: false, targetId: 'products' }),
    },
    {
      id: 'craft',
      label: lang === 'ml' ? 'കല & കരകൗശലം' : 'Brass & Craft',
      badge: null,
      icon: Sparkles,
      tint: '#D5E6B5',
      isActive: false,
      action: () => onSelectCategory('all', { under499: false, is3d: false, targetId: 'categories' }),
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
    <div ref={stripRef} className="sticky top-[var(--navbar-h,104px)] z-30 w-full bg-[#FFFFFF]/95 backdrop-blur-sm border-b-2 border-[#111827] shadow-[0_2px_0_rgba(17,24,39,0.08)] select-none">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center gap-2 sm:gap-3 overflow-x-auto scrollbar-none font-hatke-body">
        {items.map((item) => {
          const IconComp = item.icon;
          const isDarkIcon = item.id === '3d';
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className={`group relative shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full border-2 border-[#111827] transition-all cursor-pointer ${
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
    </div>
  );
}
