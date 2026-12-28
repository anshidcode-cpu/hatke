'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUp, Truck, ShieldCheck, Package } from 'lucide-react';
import BazaarPattern from '@/components/brand/BazaarPattern';
import BazaarTape from '@/components/brand/BazaarTape';

interface FooterProps {
  lang?: 'en' | 'ml';
  onSelectCategory?: (slug: string) => void;
}

export default function Footer({ lang, onSelectCategory }: FooterProps) {
  const handleScrollTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const quickLinks = [
    { label: lang === 'ml' ? 'എല്ലാം കാണുക' : 'All Finds', slug: 'all' },
    { label: lang === 'ml' ? 'അടുക്കള' : 'Kitchen & Dabbas', slug: 'kitchen' },
    { label: lang === 'ml' ? 'ടെക് & ഡെസ്ക്' : 'Tech & Desk', slug: 'tech' },
    { label: lang === 'ml' ? 'കുട്ടികൾ & കളിപ്പാട്ടങ്ങൾ' : 'Kids & Toys', slug: 'kids' },
    { label: lang === 'ml' ? 'ഹോം & ലിവിംഗ്' : 'Home & Living', slug: 'home' },
  ];

  return (
    <footer className="w-full bg-[#1F5C3A] text-[#F6F2E9] border-t-4 border-[#1A1410] select-none overflow-hidden pb-16 md:pb-0">
      {/* Pattern v2 p3 item 3: the border strip, which the book puts on "tape, website footer,
          receipt edge". It is the footer's top edge, so it sits here as the footer's own rule. */}
      <BazaarTape cell={58} />

      {/* Pattern v2 p3 item 1: the Everyday tile field. Seven columns at the book's 58 px cell,
          so the unit is 406 px wide and no motif repeats inside a 390 px viewport. The book draws
          this field as a bleed, so the strip above and below closes it the way a kasavu border
          closes a cloth: the band is framed, not cropped. */}
      <BazaarPattern cell={58} />
      <BazaarTape cell={58} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-hatke-body">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand Column: Official Wordmark & Seal */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-4">
              <img
                src="/brand/wordmark-coconut.png"
                alt="Hatke"
                className="h-11 sm:h-12 w-auto object-contain"
              />
              <img
                src="/brand/hatke-seal-mango.png"
                alt="Har cheez, thoda hatke"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0"
              />
            </div>
            <p className="text-sm font-bold text-[#FCE3B0]">
              {lang === 'ml'
                ? 'ഓരോന്നും, ഇത്തിരി ഹട്കെ.'
                : 'Har cheez, thoda hatke. Useful everyday Indian finds, picked with a smile.'}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14462B] border border-[#F4A62A]/50 text-[#F6F2E9]">
                <Truck className="w-3.5 h-3.5 text-[#F4A62A]" />
                <span>Delivery date before payment</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14462B] border border-[#F4A62A]/50 text-[#F6F2E9]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F4A62A]" />
                <span>Honest price always</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14462B] border border-[#F4A62A]/50 text-[#F6F2E9]">
                <Package className="w-3.5 h-3.5 text-[#F4A62A]" />
                <span>Kerala-first dispatch</span>
              </span>
            </div>
          </div>

          {/* Categories Column */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#F4A62A] mb-3">
              {lang === 'ml' ? 'വിഭാഗങ്ങൾ' : 'Shop Categories'}
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {quickLinks.map((lnk) => (
                <button
                  key={lnk.slug}
                  type="button"
                  onClick={() => onSelectCategory?.(lnk.slug)}
                  className="text-left text-xs font-bold text-[#F6F2E9]/90 hover:text-[#F4A62A] transition-colors py-1 cursor-pointer"
                >
                  {lnk.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Actions & Top Jump */}
          <div className="md:col-span-3 flex flex-col md:items-end justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/login"
                className="px-4 py-2 rounded-full bg-[#F6F2E9] text-[#1A1410] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] text-xs font-black hover:bg-[#F4A62A] transition-colors"
              >
                {lang === 'ml' ? 'അക്കൗണ്ട്' : 'Account & Orders'}
              </Link>
              <button
                type="button"
                onClick={handleScrollTop}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4A62A] text-[#1A1410] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] text-xs font-black hover:bg-[#E09214] transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{lang === 'ml' ? 'മുകളിലേക്ക്' : 'Top'}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#F6F2E9]/70 md:text-right">
              © 2026 Hatke • Kerala first, all India next.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
