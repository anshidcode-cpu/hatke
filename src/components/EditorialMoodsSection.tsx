'use client';

import React, { useState } from 'react';
import { CategoryFolder, Product } from '@/lib/types';
import { ArrowRight, Sparkles } from 'lucide-react';

interface EditorialMoodsSectionProps {
  categories: CategoryFolder[];
  products: Product[];
  onSelectCategory: (slug: string) => void;
  onSelectProduct: (product: Product) => void;
  lang: 'en' | 'ml';
}

export default function EditorialMoodsSection({
  categories,
  products,
  onSelectCategory,
  onSelectProduct,
  lang,
}: EditorialMoodsSectionProps) {
  const [hoveredFanIdx, setHoveredFanIdx] = useState<number | null>(null);

  // 6 Archway Moods
  const sixMoods = categories.slice(0, 6);

  // 6 Fanned / Tilted Cards for "Curated to Be Remembered"
  const fanCards = products.slice(0, 6);
  const fanRotations = ['-rotate-3', '-rotate-1.5', 'rotate-0', 'rotate-1.5', 'rotate-3', '-rotate-2'];
  const fanOffsets = ['translate-y-2', 'translate-y-0', '-translate-y-2', 'translate-y-0', 'translate-y-2', 'translate-y-1'];

  const handleMoodClick = (slug: string) => {
    onSelectCategory(slug);
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full bg-[#FAF9F6] overflow-hidden">
      {/* 1. Top Editorial Marquee Ribbon (Matches 00:01 in reference video) */}
      <div className="w-full bg-[#0E2E1D] text-[#FAF9F6] border-y border-[#111827] py-2.5 overflow-hidden select-none">
        <div className="animate-marquee-editorial flex items-center gap-10 text-[11px] font-semibold tracking-[0.18em] uppercase">
          {[...Array(2)].map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-10 shrink-0">
              <span>Pure Craft, Soulfully Authentic</span>
              <span className="text-[#FACC15]">✦</span>
              <span>Desi At Heart • Launching First in Kerala</span>
              <span className="text-[#FACC15]">✦</span>
              <span>Useful First • Honest Prices</span>
              <span className="text-[#FACC15]">✦</span>
              <span>Handpicked Daily Finds</span>
              <span className="text-[#FACC15]">✦</span>
              <span>7-Day Easy Returns</span>
              <span className="text-[#FACC15]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. "SIX MOODS." Editorial Archway Grid (Matches 00:00 - 00:02) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#1F5C3A] block mb-1">
              {lang === 'ml' ? 'ഹട്കെ ശേഖരങ്ങൾ' : 'EXPLORE BY MOOD'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#111827] font-['Bricolage_Grotesque']">
              {lang === 'ml' ? 'ആറ് ഭാവങ്ങൾ.' : 'SIX MOODS.'}
            </h2>
          </div>
          <p className="text-xs text-[#111827]/65 max-w-xs font-medium">
            {lang === 'ml'
              ? 'നിങ്ങളുടെ വീടിനും അടുക്കളയ്ക്കും അനുയോജ്യമായത് തിരഞ്ഞെടുക്കൂ.'
              : 'Curated everyday aisles designed for modern Indian homes.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {sixMoods.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleMoodClick(cat.slug)}
              className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              {/* Archway Frame */}
              <div className="relative w-full aspect-[3/4] rounded-t-full rounded-b-2xl overflow-hidden bg-[#FFFFFF] border-2 border-[#111827]/15 group-hover:border-[#1F5C3A] shadow-sm group-hover:shadow-[0_18px_36px_-12px_rgba(31,92,58,0.28)] transition-all duration-500 ease-out group-hover:-translate-y-2 p-2">
                <div className="w-full h-full rounded-t-full rounded-b-xl overflow-hidden bg-[#FAF9F6] relative">
                  <img
                    src={cat.bannerImage || `/categories/${cat.slug}.jpg`}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/65 via-transparent to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-300" />
                  <div className="absolute bottom-3 left-2 right-2 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#FACC15] block">
                      {cat.itemCount || 12} Finds
                    </span>
                    <span className="text-xs sm:text-sm font-bold leading-tight block">
                      {lang === 'ml' ? cat.nameMl : cat.name}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. "Curated to Be Remembered" Tilted/Fanned Card Carousel (Matches 00:02 - 00:06) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#111827]/10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#1F5C3A] flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3 h-3 text-[#FACC15]" />
              {lang === 'ml' ? 'ഹട്കെ എഡിറ്റ്' : 'THE HATKE EDIT'}
            </span>
            <h2 className="text-3xl sm:text-5xl text-[#111827] leading-none">
              <span className="font-['Bricolage_Grotesque'] font-bold tracking-tight">
                {lang === 'ml' ? 'ഓർമ്മയിൽ തങ്ങുന്ന ' : 'Curated to Be '}
              </span>
              <span className="font-editorial-serif italic font-semibold text-[#1F5C3A] text-4xl sm:text-6xl">
                {lang === 'ml' ? 'കണ്ടെത്തലുകൾ' : 'Remembered'}
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1F5C3A] hover:text-[#111827] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>{lang === 'ml' ? 'എല്ലാം കാണുക' : 'Explore All Finds'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Fanned Cards Smooth Auto-Gliding Marquee Strip */}
        <div className="overflow-hidden py-8 -mx-4 px-4">
          <div className="animate-marquee-editorial flex items-center gap-5 sm:gap-7">
            {[...fanCards, ...fanCards].map((product, idx) => {
              const isHovered = hoveredFanIdx === idx;
              return (
                <div
                  key={`${product.id}-${idx}`}
                  onMouseEnter={() => setHoveredFanIdx(idx)}
                  onMouseLeave={() => setHoveredFanIdx(null)}
                  onClick={() => onSelectProduct(product)}
                  className={`relative shrink-0 w-48 sm:w-56 aspect-[3/4] rounded-2xl overflow-hidden bg-white border-2 border-[#111827]/15 shadow-[0_14px_30px_-10px_rgba(17,24,39,0.2)] cursor-pointer transition-all duration-500 ease-out ${
                    isHovered
                      ? 'rotate-0 -translate-y-4 scale-105 z-20 border-[#1F5C3A] shadow-[0_24px_45px_-12px_rgba(31,92,58,0.35)]'
                      : `${fanRotations[idx % fanRotations.length]} ${fanOffsets[idx % fanOffsets.length]} z-10`
                  }`}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/85 via-[#111827]/20 to-transparent" />

                  {product.badge && (
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#111827] text-[10px] font-black uppercase tracking-wider shadow-xs">
                      {product.badge}
                    </span>
                  )}

                  <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                    <span className="text-[10px] uppercase tracking-wider text-[#FACC15] font-bold block">
                      {product.category}
                    </span>
                    <h3 className="text-sm font-bold leading-snug line-clamp-1">
                      {lang === 'ml' && product.nameMl ? product.nameMl : product.name}
                    </h3>
                    <span className="text-xs font-extrabold text-white/90 mt-0.5 block">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
