'use client';

import React, { useState, useRef } from 'react';
import { Product } from '@/lib/types';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Plus,
  Check,
  Star,
} from 'lucide-react';

interface EditorialCollectionsSectionProps {
  products: Product[];
  wishlist: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onFilterCategory: (slug: string) => void;
  lang: 'en' | 'ml';
}

export default function EditorialCollectionsSection({
  products,
  wishlist,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  onFilterCategory,
  lang,
}: EditorialCollectionsSectionProps) {
  const newArrivalsRef = useRef<HTMLDivElement>(null);
  const bestSellersRef = useRef<HTMLDivElement>(null);

  const [addedId, setAddedId] = useState<string | null>(null);
  const [selectedGridCategory, setSelectedGridCategory] = useState<string>('all');

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, dir: 'left' | 'right') => {
    if (!ref.current) return;
    const offset = dir === 'left' ? -320 : 320;
    ref.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    onAddToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1400);
  };

  const newArrivals = products.slice(0, 8);
  const bestSellers = [...products].sort((a, b) => b.rating - a.rating).slice(0, 8);
  const trendOfDay = products.slice(0, 4);
  const seasonalSpecial = products.slice(4, 8);

  const swatchColors = ['#1F5C3A', '#FACC15', '#111827', '#835400'];

  return (
    <div className="w-full bg-[#F6F2E9]">
      {/* 1. "New Arrivals" Minimal Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1F5C3A] block">
              {lang === 'ml' ? 'പുതിയ ശേഖരം' : 'FRESH IN BAZAAR'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-editorial-serif font-bold text-[#1A1410]">
              {lang === 'ml' ? 'പുതിയ കണ്ടെത്തലുകൾ' : 'New Arrivals'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(newArrivalsRef, 'left')}
              className="w-9 h-9 rounded-full bg-white border border-[#1A1410]/20 hover:border-[#1A1410] hover:bg-[#F4A62A] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-4 h-4 text-[#1A1410]" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(newArrivalsRef, 'right')}
              className="w-9 h-9 rounded-full bg-white border border-[#1A1410]/20 hover:border-[#1A1410] hover:bg-[#F4A62A] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Scroll right"
            >
              <ArrowRight className="w-4 h-4 text-[#1A1410]" />
            </button>
          </div>
        </div>

        <div ref={newArrivalsRef} className="overflow-hidden pb-4 -mx-2 px-2">
          <div className="animate-marquee-editorial flex gap-4 sm:gap-5">
            {[...newArrivals, ...newArrivals].map((p, idx) => {
              const isWish = wishlist.includes(p.id);
              const isAdded = addedId === p.id;
              return (
                <div
                  key={`${p.id}-new-${idx}`}
                  onClick={() => onSelectProduct(p)}
                  className="group shrink-0 w-56 sm:w-64 cursor-pointer"
                >
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[#1A1410]/10 group-hover:border-[#1F5C3A]/45 shadow-xs group-hover:shadow-lg transition-all duration-300 p-4 flex items-center justify-center">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />

                    {p.discountPercent ? (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#F4A62A] text-[#1A1410] text-[10px] font-black -rotate-6">
                        -{p.discountPercent}%
                      </span>
                    ) : (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#1F5C3A] text-[#F6F2E9] text-[10px] font-bold -rotate-6">
                        NEW FIND
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(p.id);
                      }}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                        isWish
                          ? 'bg-[#1F5C3A] text-[#F4A62A] border-[#1F5C3A]'
                          : 'bg-white/95 text-[#1A1410] border-[#1A1410]/15 hover:bg-[#F4A62A]'
                      }`}
                      aria-label="Toggle wishlist"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-current' : ''}`} />
                    </button>

                    {/* Slide-up Quick Add on hover */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, p)}
                      className="absolute bottom-3 left-3 right-3 py-2 rounded-xl bg-[#1A1410] text-[#F6F2E9] hover:bg-[#1F5C3A] text-xs font-bold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#F4A62A]" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#F4A62A]" />
                          <span>Quick Add</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="pt-3 px-1">
                    <h3 className="text-sm font-bold text-[#1A1410] line-clamp-1 group-hover:text-[#1F5C3A] transition-colors">
                      {lang === 'ml' && p.nameMl ? p.nameMl : p.name}
                    </h3>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black text-[#1A1410]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-[#1A1410]/60 flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-[#F4A62A] text-[#F4A62A]" />
                        {p.rating}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. "Best Sellers" Minimal Carousel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C4532D] block">
              {lang === 'ml' ? 'ഏറ്റവും പ്രിയപ്പെട്ടവ' : 'DESI FAVOURITES'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-editorial-serif font-bold text-[#1A1410]">
              {lang === 'ml' ? 'ബെസ്റ്റ് സെല്ലറുകൾ' : 'Best Sellers'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(bestSellersRef, 'left')}
              className="w-9 h-9 rounded-full bg-white border border-[#1A1410]/20 hover:border-[#1A1410] hover:bg-[#F4A62A] flex items-center justify-center transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#1A1410]" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(bestSellersRef, 'right')}
              className="w-9 h-9 rounded-full bg-white border border-[#1A1410]/20 hover:border-[#1A1410] hover:bg-[#F4A62A] flex items-center justify-center transition-all cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 text-[#1A1410]" />
            </button>
          </div>
        </div>

        <div ref={bestSellersRef} className="overflow-hidden pb-4 -mx-2 px-2">
          <div className="animate-marquee-editorial-reverse flex gap-4 sm:gap-5">
            {[...bestSellers, ...bestSellers].map((p, idx) => {
              const isWish = wishlist.includes(p.id);
              return (
                <div
                  key={`${p.id}-best-${idx}`}
                  onClick={() => onSelectProduct(p)}
                  className="group shrink-0 w-56 sm:w-64 cursor-pointer"
                >
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[#1A1410]/10 group-hover:border-[#1F5C3A]/45 shadow-xs group-hover:shadow-lg transition-all duration-300 p-4 flex items-center justify-center">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#1A1410] text-[#F4A62A] text-[9px] font-black uppercase tracking-wider -rotate-6">
                      DESI FIND
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(p.id);
                      }}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                        isWish
                          ? 'bg-[#1F5C3A] text-[#F4A62A] border-[#1F5C3A]'
                          : 'bg-white/95 text-[#1A1410] border-[#1A1410]/15 hover:bg-[#F4A62A]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="pt-3 px-1">
                    <h3 className="text-sm font-bold text-[#1A1410] line-clamp-1 group-hover:text-[#1F5C3A]">
                      {lang === 'ml' && p.nameMl ? p.nameMl : p.name}
                    </h3>
                    <span className="text-sm font-black text-[#1A1410] mt-0.5 block">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. "Trend of the Day" & "Seasonal Special" Minimal Grids */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Trend of the Day */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-editorial-serif font-bold text-[#1A1410]">
              {lang === 'ml' ? 'ഇന്നത്തെ ട്രെൻഡ്' : 'Trend of the Day'}
            </h3>
            <span className="text-xs font-bold text-[#1F5C3A] uppercase tracking-wider">
              Daily Hot Picks
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trendOfDay.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="group p-3 rounded-2xl bg-white border border-[#1A1410]/10 hover:border-[#1F5C3A] shadow-xs hover:shadow-md transition-all flex items-center gap-3 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-xl bg-[#F6F2E9] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-[#1A1410] truncate">{p.name}</h4>
                  <span className="text-xs font-black text-[#1F5C3A] block mt-0.5">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(e, p)}
                  className="w-8 h-8 rounded-full bg-[#F4A62A] hover:bg-[#1F5C3A] hover:text-[#F6F2E9] text-[#1A1410] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  {addedId === p.id ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Seasonal Special */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-editorial-serif font-bold text-[#1A1410]">
              {lang === 'ml' ? 'സീസണൽ സ്പെഷ്യൽ' : 'Seasonal Special'}
            </h3>
            <span className="text-xs font-bold text-[#C4532D] uppercase tracking-wider">
              Gift Ready
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {seasonalSpecial.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="group p-3 rounded-2xl bg-white border border-[#1A1410]/10 hover:border-[#1F5C3A] shadow-xs hover:shadow-md transition-all flex items-center gap-3 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-xl bg-[#F6F2E9] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-[#1A1410] truncate">{p.name}</h4>
                  <span className="text-xs font-black text-[#1F5C3A] block mt-0.5">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(e, p)}
                  className="w-8 h-8 rounded-full bg-[#1F5C3A] hover:bg-[#F4A62A] hover:text-[#1A1410] text-[#F6F2E9] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  {addedId === p.id ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Meesho-Style "For You" Full Catalog Grid (Category Filter + Dense Product Cards) */}
        <div className="pt-6 border-t border-[#1A1410]/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1F5C3A] block">
                {lang === 'ml' ? 'നിങ്ങൾക്കായി' : 'PRODUCTS FOR YOU'}
              </span>
              <h3 className="text-2xl sm:text-3xl font-editorial-serif font-bold text-[#1A1410]">
                {lang === 'ml' ? 'ദൈനംദിന ബസാർ ശേഖരം' : 'Everyday Bazaar Catalog'}
              </h3>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { slug: 'all', label: 'All' },
                { slug: 'kitchen', label: 'Kitchen' },
                { slug: 'tech', label: 'Tech' },
                { slug: 'kids', label: 'Kids' },
                { slug: 'home', label: 'Home' },
                { slug: 'stationery', label: 'Stationery' },
                { slug: 'personal-care', label: 'Personal Care' },
              ].map((tab) => {
                const isActive = selectedGridCategory === tab.slug;
                return (
                  <button
                    key={tab.slug}
                    type="button"
                    onClick={() => {
                      setSelectedGridCategory(tab.slug);
                      onFilterCategory(tab.slug);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#1F5C3A] text-[#F6F2E9] border-[#1F5C3A]'
                        : 'bg-white text-[#1A1410] border-[#1A1410]/15 hover:border-[#1F5C3A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {products
              .filter((p) => {
                if (selectedGridCategory === 'all') return true;
                const catLower = p.category.toLowerCase();
                if (selectedGridCategory === 'kitchen') {
                  return p.categorySlug === 'kitchen' || p.categorySlug === 'kitchen-cookware' || catLower.includes('kitchen');
                }
                if (selectedGridCategory === 'tech') {
                  return p.categorySlug === 'tech' || p.categorySlug === 'cyber-audio' || p.categorySlug === 'computing-workspace' || catLower.includes('tech') || catLower.includes('audio');
                }
                if (selectedGridCategory === 'kids') {
                  return p.categorySlug === 'kids' || p.categorySlug === 'kids-nursery' || catLower.includes('kids');
                }
                if (selectedGridCategory === 'home') {
                  return p.categorySlug === 'home' || p.categorySlug === 'home-appliances' || p.categorySlug === 'ambient-living' || catLower.includes('home');
                }
                return p.categorySlug === selectedGridCategory || catLower.includes(selectedGridCategory.replace('-', ' '));
              })
              .map((p) => {
                const isWish = wishlist.includes(p.id);
                const isAdded = addedId === p.id;
                return (
                  <div
                    key={`bazaar-${p.id}`}
                    onClick={() => onSelectProduct(p)}
                    className="group bg-white rounded-2xl border border-[#1A1410]/10 hover:border-[#1F5C3A]/50 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
                  >
                    <div className="relative aspect-[4/5] bg-[#F6F2E9]/60 p-4 flex items-center justify-center overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      {p.discountPercent ? (
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#F4A62A] text-[#1A1410] text-[10px] font-black -rotate-6">
                          -{p.discountPercent}%
                        </span>
                      ) : (
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#1F5C3A] text-[#F6F2E9] text-[10px] font-bold -rotate-6">
                          {p.badge || 'Desi find'}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(p.id);
                        }}
                        className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                          isWish
                            ? 'bg-[#1F5C3A] text-[#F4A62A] border-[#1F5C3A]'
                            : 'bg-white/95 text-[#1A1410] border-[#1A1410]/15 hover:bg-[#F4A62A]'
                        }`}
                        aria-label="Toggle wishlist"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#1F5C3A] block">
                          {p.category}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-[#1A1410] line-clamp-2 leading-snug mt-0.5">
                          {lang === 'ml' && p.nameMl ? p.nameMl : p.name}
                        </h4>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          <span className="text-sm sm:text-base font-black text-[#1A1410]">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                          {p.originalPrice && (
                            <span className="text-[11px] text-[#1A1410]/45 line-through">
                              ₹{p.originalPrice.toLocaleString('en-IN')}
                            </span>
                          )}
                          {p.discountPercent ? (
                            <span className="text-[10px] font-bold text-[#1F5C3A]">
                              {p.discountPercent}% off
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-center justify-between text-[10px]">
                          <span className="px-2 py-0.5 rounded-full bg-[#F6F2E9] text-[#1A1410]/75 font-bold">
                            Free Delivery
                          </span>
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#1F5C3A] text-[#F6F2E9] font-bold">
                            {p.rating}
                            <Star className="w-2.5 h-2.5 fill-[#F4A62A] text-[#F4A62A]" />
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, p)}
                          className="w-full py-2 rounded-xl bg-[#1A1410] hover:bg-[#1F5C3A] text-[#F6F2E9] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#F4A62A]" />
                              <span>Added!</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 text-[#F4A62A]" />
                              <span>Add to Potli</span>
                            </>
                          )}
                        </button>
                      </div>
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
