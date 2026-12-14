'use client';

import React, { useState } from 'react';
import { Product } from '@/lib/types';
import { ArrowRight, Sparkles } from 'lucide-react';

interface EditorialStoriesAndTrendsProps {
  products: Product[];
  onSelectCategory: (slug: string) => void;
  onSelectProduct: (product: Product) => void;
  lang: 'en' | 'ml';
}

export default function EditorialStoriesAndTrends({
  products,
  onSelectCategory,
  onSelectProduct,
  lang,
}: EditorialStoriesAndTrendsProps) {
  const [activeAttentionIdx, setActiveAttentionIdx] = useState(3);
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);

  const edits = [
    {
      title: lang === 'ml' ? 'അടുക്കള വിഭവങ്ങൾ' : 'The Kitchen Edit',
      subtitle: 'Brass & Smart Choppers',
      slug: 'kitchen',
      image: '/categories/kitchen-cookware.jpg',
    },
    {
      title: lang === 'ml' ? 'ടെക് & ഗാഡ്‌ജെറ്റ്സ്' : 'The Tech Desk',
      subtitle: 'Audio & Everyday Gizmos',
      slug: 'tech',
      image: '/categories/cyber-audio.jpg',
    },
    {
      title: lang === 'ml' ? 'കുട്ടികളുടെ ലോകം' : 'The Kids Corner',
      subtitle: 'Playful Desi Toys',
      slug: 'kids',
      image: '/categories/kids-nursery.jpg',
    },
    {
      title: lang === 'ml' ? 'വീടിന്റെ അഴക്' : 'The Festive Home',
      subtitle: 'Warm Decor & Utility',
      slug: 'home',
      image: '/categories/home-appliances.jpg',
    },
  ];

  const attentionReels = [
    { tag: 'CRAFTED IN KERALA', title: 'Brass & Steel', image: products[0]?.image || '/products/cookware.jpg' },
    { tag: 'DAILY UTILITY', title: 'Smart Prep', image: products[1]?.image || '/products/cookware.jpg' },
    { tag: 'DESI VIBES', title: 'Retro Desk', image: products[2]?.image || '/products/cookware.jpg' },
    { tag: 'FESTIVE SALE', title: 'Vishu Kaineettam', image: '/categories/kitchen-cookware.jpg', highlight: true },
    { tag: 'KID APPROVED', title: 'Safe & Fun', image: products[3]?.image || '/products/cookware.jpg' },
    { tag: 'MONSOON READY', title: 'Home Care', image: products[4]?.image || '/products/cookware.jpg' },
  ];

  const stories = [
    {
      title: 'First Light',
      titleMl: 'പുലരി വെളിച്ചം',
      caption: 'Morning filter coffee & brassware rituals across Kochi courtyards.',
      image: '/categories/kitchen-cookware.jpg',
    },
    {
      title: 'Courtyard Air',
      titleMl: 'മുറ്റത്തെ കാറ്റ്',
      caption: 'Breezy everyday essentials crafted for tropical Kerala homes.',
      image: '/categories/home-appliances.jpg',
    },
    {
      title: 'Workshop Circle',
      titleMl: 'കരകൗശല കൂട്ടായ്മ',
      caption: 'Supporting local artisans with honest prices and fair craft.',
      image: '/categories/cyber-audio.jpg',
    },
    {
      title: 'Festive Steps',
      titleMl: 'ഉത്സവ നിറവ്',
      caption: 'Celebrate Vishu & Onam with thoughtful gifts delivered on time.',
      image: '/categories/kids-nursery.jpg',
    },
  ];

  const currentStory = stories[activeStoryIdx];

  return (
    <div className="w-full bg-[#FAF9F6]">
      {/* 1. "EDITS FOR every occasion" 4-Card Editorial Grid (Matches 00:25) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
          <h2 className="text-3xl sm:text-4xl text-[#111827]">
            <span className="font-['Bricolage_Grotesque'] font-black uppercase tracking-tight">
              {lang === 'ml' ? 'ഓരോ അവസരത്തിനും ' : 'EDITS FOR '}
            </span>
            <span className="font-editorial-serif italic font-semibold text-[#1F5C3A] text-4xl sm:text-5xl">
              {lang === 'ml' ? 'പ്രത്യേക ശേഖരം' : 'every occasion'}
            </span>
          </h2>
          <span className="text-xs text-[#111827]/60 font-medium">
            Curated aisles for every room
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {edits.map((edit) => (
            <button
              key={edit.slug}
              type="button"
              onClick={() => {
                onSelectCategory(edit.slug);
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#111827] text-left cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500"
            >
              <img
                src={edit.image}
                alt={edit.title}
                className="w-full h-full object-cover opacity-85 group-hover:scale-110 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E2E1D]/90 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#FACC15] block">
                  {edit.subtitle}
                </span>
                <h3 className="text-lg sm:text-xl font-editorial-serif font-bold leading-snug">
                  {edit.title}
                </h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/85 mt-1 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="w-3 h-3 text-[#FACC15]" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. "Worth Your Attention" Expanding Reel Strip (Matches 00:26 - 00:27) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-editorial-serif font-bold text-[#111827]">
            {lang === 'ml' ? 'ശ്രദ്ധിക്കേണ്ടവ' : 'Worth your attention'}
          </h3>
          <span className="text-xs font-bold text-[#1F5C3A]">Hover or tap cards</span>
        </div>

        <div className="flex gap-2.5 sm:gap-3 h-64 sm:h-72 overflow-x-auto pb-2 scrollbar-none">
          {attentionReels.map((reel, idx) => {
            const isExpanded = activeAttentionIdx === idx;
            return (
              <div
                key={idx}
                onMouseEnter={() => setActiveAttentionIdx(idx)}
                onClick={() => {
                  setActiveAttentionIdx(idx);
                  if (products[idx]) onSelectProduct(products[idx]);
                }}
                className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 ease-out shrink-0 sm:shrink ${
                  isExpanded
                    ? 'w-64 sm:flex-[2.4] shadow-xl border-2 border-[#1F5C3A]'
                    : 'w-28 sm:flex-1 opacity-85 hover:opacity-100 border border-[#111827]/15'
                }`}
              >
                <img
                  src={reel.image}
                  alt={reel.title}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  loading="lazy"
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    isExpanded
                      ? 'bg-gradient-to-t from-[#0E2E1D]/90 via-[#0E2E1D]/20 to-transparent'
                      : 'bg-[#111827]/45'
                  }`}
                />

                {isExpanded ? (
                  <div className="absolute bottom-4 left-4 right-4 text-white animate-fadeIn">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#111827] text-[9px] font-black uppercase tracking-wider inline-block mb-1.5">
                      {reel.tag}
                    </span>
                    <h4 className="text-xl font-editorial-serif font-bold">{reel.title}</h4>
                    <span className="text-[11px] text-white/80">Tap to view product →</span>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center p-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-white -rotate-90 whitespace-nowrap">
                      {reel.title}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Full-Bleed Atmospheric Story Carousel (Matches 00:28 - 00:31) */}
      <section className="relative w-full h-[440px] sm:h-[520px] bg-[#0E2E1D] text-white overflow-hidden">
        <img
          key={currentStory.image}
          src={currentStory.image}
          alt={currentStory.title}
          className="absolute inset-0 w-full h-full object-cover opacity-55 transition-all duration-700 animate-fadeIn"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081D12]/90 via-[#081D12]/50 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 py-12 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#FACC15]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>HATKE JOURNAL • KERALA</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6 space-y-3">
              <h2
                key={currentStory.title}
                className="text-5xl sm:text-7xl font-editorial-serif font-bold leading-none animate-fadeIn"
              >
                {lang === 'ml' ? currentStory.titleMl : currentStory.title}
              </h2>
              <p className="text-sm sm:text-base text-white/85 max-w-md font-medium">
                {currentStory.caption}
              </p>
            </div>

            {/* Bottom-Right Interactive Story Thumbnail Switcher */}
            <div className="lg:col-span-6 flex items-center lg:justify-end gap-3 overflow-x-auto pb-1 scrollbar-none">
              {stories.map((st, idx) => (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => setActiveStoryIdx(idx)}
                  className={`relative w-24 sm:w-28 aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer shrink-0 ${
                    activeStoryIdx === idx
                      ? 'border-[#FACC15] scale-105 shadow-xl'
                      : 'border-white/25 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={st.image} alt={st.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30 flex items-end p-1.5">
                    <span className="text-[9px] font-bold text-white truncate">{st.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. "LATEST TRENDS" Bold Editorial Section (Matches 00:32 - 00:34) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-5xl sm:text-7xl font-['Bricolage_Grotesque'] font-black text-[#111827] leading-[0.92] tracking-tight uppercase">
              LATEST <br />
              <span className="text-[#1F5C3A]">TRENDS</span>
            </h2>
            <div className="space-y-1.5">
              <span className="text-sm font-editorial-serif italic font-semibold text-[#111827] block">
                Stories Behind the Craft
              </span>
              <p className="text-xs sm:text-sm text-[#111827]/75 max-w-md leading-relaxed">
                Everyday finds that blend Kerala warmth with clever problem-solving. Honest pricing, transparent delivery dates, and small unexpected delights.
              </p>
            </div>
            <button
              type="button"
              onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] text-xs font-black uppercase tracking-wider border-2 border-[#111827] shadow-[3px_3px_0px_#111827] transition-all cursor-pointer"
            >
              <span>{lang === 'ml' ? 'ശേഖരം കാണുക' : 'Explore the Range'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6">
            <div
              onClick={() => products[0] && onSelectProduct(products[0])}
              className="group relative rounded-3xl overflow-hidden bg-white border-2 border-[#111827] shadow-[6px_6px_0px_#111827] aspect-[4/3] cursor-pointer"
            >
              <img
                src="/categories/kitchen-cookware.jpg"
                alt="Latest Hatke Trends"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#111827] text-[10px] font-black uppercase">
                    2026 Spotlight
                  </span>
                  <h3 className="text-2xl font-editorial-serif font-bold mt-1">
                    Handpicked for Every Home
                  </h3>
                </div>
                <span className="w-10 h-10 rounded-full bg-white text-[#111827] flex items-center justify-center group-hover:bg-[#FACC15] transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
