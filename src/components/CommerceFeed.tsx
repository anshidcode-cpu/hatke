'use client';

import React, { useRef } from 'react';
import { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { ChevronLeft, ChevronRight, ArrowRight, Flame, Sparkles, Tag, Eye } from 'lucide-react';

interface CommerceFeedProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onQuickFilter: (opts: { category?: string; under499?: boolean; is3d?: boolean; sort?: 'featured' | 'price-asc' | 'price-desc' | 'rating' }) => void;
  lang: 'en' | 'ml';
}

function ProductRail({
  title,
  badge,
  badgeBg = '#F4A62A',
  badgeText = '#1A1410',
  subtitle,
  items,
  onSelect,
  onAddToCart,
  onSeeAll,
  lang,
}: {
  title: string;
  badge: string;
  badgeBg?: string;
  badgeText?: string;
  subtitle: string;
  items: Product[];
  onSelect: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  onSeeAll: () => void;
  lang: 'en' | 'ml';
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCards = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <div className="mb-12">
      <div className="flex items-end justify-between gap-3 mb-4">
        <div>
          <span
            className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border-2 border-[#111827] text-[10px] font-black uppercase tracking-wider mb-1.5 shadow-[1.5px_1.5px_0px_#111827]"
            style={{ backgroundColor: badgeBg, color: badgeText }}
          >
            <Flame className="w-3 h-3" />
            <span>{badge}</span>
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-[#1A1410] font-hatke-title leading-tight">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-[#1A1410]/70 font-medium mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Scroll rail left"
              className="w-8 h-8 rounded-full bg-[#FFFFFF] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] hover:bg-[#F4A62A] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Scroll rail right"
              className="w-8 h-8 rounded-full bg-[#FFFFFF] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] hover:bg-[#F4A62A] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
          <button
            type="button"
            onClick={onSeeAll}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#FFFFFF] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] hover:bg-[#F4A62A] text-xs font-black text-[#1A1410] cursor-pointer transition-colors"
          >
            <span>{lang === 'ml' ? 'എല്ലാം കാണുക' : 'View All'}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#1F5C3A]" />
          </button>
        </div>
      </div>

      {/* Horizontal snap-scrolling Flipkart/DeoDap product shelf (uses intact ProductCard) */}
      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scrollbar-none"
      >
        {items.map((product) => (
          <div key={product.id} className="w-[calc((100%-1rem)/2)] sm:w-[270px] shrink-0 snap-start">
            <ProductCard
              product={product}
              onSelect={onSelect}
              onAddToCart={onAddToCart}
              lang={lang}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CommerceFeed({
  products,
  onSelectProduct,
  onAddToCart,
  onQuickFilter,
  lang,
}: CommerceFeedProps) {
  const budgetFinds = products.filter((p) => p.price <= 599).slice(0, 8);
  const pocketFinds = budgetFinds.length >= 3 ? budgetFinds : [...products].sort((a, b) => a.price - b.price).slice(0, 8);
  const topRatedFinds = [...products].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, 8);

  return (
    <section
      id="deals-feed"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto font-hatke-body scroll-mt-32"
    >
      {/* DeoDap-Style Quick Budget & Value Zone Cards (3-up Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        <button
          type="button"
          onClick={() => onQuickFilter({ category: 'all', under499: true, is3d: false, sort: 'price-asc' })}
          className="text-left p-5 rounded-2xl bg-[#F4A62A] border-2 border-[#111827] shadow-[4px_4px_0px_#111827] hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1A1410] text-[#F6F2E9] text-[10px] font-black uppercase tracking-wider mb-1.5">
              <Tag className="w-3 h-3 text-[#F4A62A]" />
              <span>Value Picks</span>
            </span>
            <h4 className="text-xl font-black text-[#1A1410] font-hatke-title">
              {lang === 'ml' ? '₹499 താഴെയുള്ളവ' : 'Pocket Finds Under ₹499'}
            </h4>
            <p className="text-xs font-bold text-[#1A1410]/80 mt-0.5">
              Daily kitchen &amp; home hacks that pay for themselves
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[#FFFFFF] border-2 border-[#111827] flex items-center justify-center shrink-0">
            <ArrowRight className="w-4 h-4 text-[#1F5C3A] stroke-[2.5]" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onQuickFilter({ category: 'all', under499: false, is3d: false, sort: 'rating' })}
          className="text-left p-5 rounded-2xl bg-[#D5E6B5] border-2 border-[#111827] shadow-[4px_4px_0px_#111827] hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1F5C3A] text-[#FFFFFF] text-[10px] font-black uppercase tracking-wider mb-1.5">
              <Sparkles className="w-3 h-3 text-[#F4A62A]" />
              <span>Customer Favorites</span>
            </span>
            <h4 className="text-xl font-black text-[#1A1410] font-hatke-title">
              {lang === 'ml' ? 'ഏറ്റവും പ്രിയപ്പെട്ടവ' : 'Best Rated in Bazaar'}
            </h4>
            <p className="text-xs font-bold text-[#1A1410]/80 mt-0.5">
              Top picks loved across Kochi, Kozhikode &amp; India
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[#FFFFFF] border-2 border-[#111827] flex items-center justify-center shrink-0">
            <ArrowRight className="w-4 h-4 text-[#1F5C3A] stroke-[2.5]" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onQuickFilter({ category: 'all', under499: false, is3d: true, sort: 'featured' })}
          className="text-left p-5 rounded-2xl bg-[#FCE3B0] border-2 border-[#111827] shadow-[4px_4px_0px_#111827] hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#1F5C3A] text-[#FFFFFF] text-[10px] font-black uppercase tracking-wider mb-1.5">
              <Eye className="w-3 h-3 text-[#F4A62A]" />
              <span>360° Interactive</span>
            </span>
            <h4 className="text-xl font-black text-[#1A1410] font-hatke-title">
              {lang === 'ml' ? '360° കറക്കി കാണാം' : 'Inspect Before You Pay'}
            </h4>
            <p className="text-xs font-bold text-[#1A1410]/80 mt-0.5">
              Rotate craft details &amp; check exact arrival dates
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[#FFFFFF] border-2 border-[#111827] flex items-center justify-center shrink-0">
            <ArrowRight className="w-4 h-4 text-[#1F5C3A] stroke-[2.5]" />
          </span>
        </button>
      </div>

      {/* Rail 1: DeoDap Value Deals */}
      <ProductRail
        badge={lang === 'ml' ? 'പോക്കറ്റ് ഫ്രണ്ട്‌ലി' : 'PAISA VASOOL DEALS'}
        title={lang === 'ml' ? 'ബഡ്ജറ്റ് കണ്ടെത്തലുകൾ' : 'Smart Everyday Value Drops'}
        subtitle={
          lang === 'ml'
            ? 'ദൈനംദിന ചെറിയ പ്രശ്നങ്ങൾക്കുള്ള ലളിതമായ പരിഹാരങ്ങൾ'
            : 'Real value finds inspired by smart bazaar essentials — no fake discounts.'
        }
        items={pocketFinds}
        onSelect={onSelectProduct}
        onAddToCart={onAddToCart}
        onSeeAll={() => onQuickFilter({ category: 'all', under499: true, is3d: false, sort: 'price-asc' })}
        lang={lang}
      />

      {/* Rail 2: Flipkart-Style Bestsellers */}
      <ProductRail
        badge={lang === 'ml' ? 'ഏറ്റവും വിറ്റഴിക്കപ്പെടുന്നവ' : 'TOP RATED PICKS'}
        badgeBg="#1F5C3A"
        badgeText="#FFFFFF"
        title={lang === 'ml' ? 'ബസാറിലെ താരങ്ങൾ' : 'Most Loved Across Indian Homes'}
        subtitle={
          lang === 'ml'
            ? 'കസ്റ്റമേഴ്സ് ഏറ്റവും കൂടുതൽ ഇഷ്ടപ്പെട്ട ഹട്കെ ഉൽപ്പന്നങ്ങൾ'
            : 'Handpicked bestsellers ready to dispatch with real courier dates.'
        }
        items={topRatedFinds}
        onSelect={onSelectProduct}
        onAddToCart={onAddToCart}
        onSeeAll={() => onQuickFilter({ category: 'all', under499: false, is3d: false, sort: 'rating' })}
        lang={lang}
      />
    </section>
  );
}
