'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Product } from '@/lib/types';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Plus,
  Check,
  Sparkles,
  Star,
  ShoppingBag,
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
  // Active product displayed in the big left card of "The Signature Collection"
  const signatureItems = products.slice(2, 6);
  const [selectedSignatureIdx, setSelectedSignatureIdx] = useState(0);
  const activeSignatureProduct = signatureItems[selectedSignatureIdx] || products[0];

  // Flying-image FLIP animation state for Curated Highlights -> Big Spotlight Box
  const spotlightBoxRef = useRef<HTMLDivElement>(null);
  const highlightImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [flyingItem, setFlyingItem] = useState<{
    src: string;
    from: { top: number; left: number; width: number; height: number };
    dx: number;
    dy: number;
    sx: number;
    sy: number;
    active: boolean;
  } | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSelectSignature = useCallback(
    (idx: number) => {
      if (idx === selectedSignatureIdx) return;
      const fromEl = highlightImgRefs.current[idx];
      const toEl = spotlightBoxRef.current;
      const targetProduct = signatureItems[idx];

      if (!fromEl || !toEl || !targetProduct) {
        setSelectedSignatureIdx(idx);
        return;
      }

      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      const inViewport =
        toRect.top < window.innerHeight && toRect.bottom > 0;

      if (!inViewport) {
        setSelectedSignatureIdx(idx);
        return;
      }

      const targetW = Math.max(120, toRect.width - 48);
      const targetH = Math.max(120, toRect.height - 48);
      const targetLeft = toRect.left + 24;
      const targetTop = toRect.top + 24;

      const dx = targetLeft + targetW / 2 - (fromRect.left + fromRect.width / 2);
      const dy = targetTop + targetH / 2 - (fromRect.top + fromRect.height / 2);
      const sx = targetW / Math.max(1, fromRect.width);
      const sy = targetH / Math.max(1, fromRect.height);

      setFlyingItem({
        src: targetProduct.image,
        from: {
          top: fromRect.top,
          left: fromRect.left,
          width: fromRect.width,
          height: fromRect.height,
        },
        dx,
        dy,
        sx,
        sy,
        active: false,
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setFlyingItem((prev) => (prev ? { ...prev, active: true } : null));
        });
      });

      setTimeout(() => {
        setSelectedSignatureIdx(idx);
      }, 620);

      setTimeout(() => {
        setFlyingItem(null);
      }, 880);
    },
    [selectedSignatureIdx, signatureItems]
  );

  // Trigger first smooth transition shortly after entering view, then every 8s (pauses only when hovering a card)
  const hasStartedInitialCycleRef = useRef(false);
  useEffect(() => {
    if (isCardHovered || signatureItems.length <= 1) return;

    const delay = !hasStartedInitialCycleRef.current ? 2200 : 8000;
    const timer = setTimeout(() => {
      hasStartedInitialCycleRef.current = true;
      const nextIdx = (selectedSignatureIdx + 1) % signatureItems.length;
      handleSelectSignature(nextIdx);
    }, delay);

    return () => clearTimeout(timer);
  }, [isCardHovered, selectedSignatureIdx, signatureItems.length, handleSelectSignature]);

  // Interactive "Change Look" spotlight state (matches 00:18 - 00:24)
  const spotlightProducts = products.slice(0, 4);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);

  const activeSpotlight = spotlightProducts[spotlightIdx] || products[0];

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
    <div className="w-full bg-[#FAF9F6]">
      {/* 1. "New Arrivals" Minimal Carousel (Matches 00:07 - 00:08) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1F5C3A] block">
              {lang === 'ml' ? 'പുതിയ ശേഖരം' : 'FRESH IN BAZAAR'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-editorial-serif font-bold text-[#111827]">
              {lang === 'ml' ? 'പുതിയ കണ്ടെത്തലുകൾ' : 'New Arrivals'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(newArrivalsRef, 'left')}
              className="w-9 h-9 rounded-full bg-white border border-[#111827]/20 hover:border-[#111827] hover:bg-[#FACC15] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(newArrivalsRef, 'right')}
              className="w-9 h-9 rounded-full bg-white border border-[#111827]/20 hover:border-[#111827] hover:bg-[#FACC15] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Scroll right"
            >
              <ArrowRight className="w-4 h-4" />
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
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[#111827]/10 group-hover:border-[#1F5C3A]/40 shadow-xs group-hover:shadow-lg transition-all duration-300 p-4 flex items-center justify-center">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />

                    {p.discountPercent ? (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#FACC15] text-[#111827] text-[10px] font-black">
                        -{p.discountPercent}%
                      </span>
                    ) : (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-[#1F5C3A] text-white text-[10px] font-bold">
                        NEW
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
                          ? 'bg-[#1F5C3A] text-[#FACC15] border-[#1F5C3A]'
                          : 'bg-white/90 text-[#111827] border-[#111827]/15 hover:bg-[#FACC15]'
                      }`}
                      aria-label="Toggle wishlist"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-current' : ''}`} />
                    </button>

                    {/* Slide-up Quick Add on hover */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, p)}
                      className="absolute bottom-3 left-3 right-3 py-2 rounded-xl bg-[#111827] text-white hover:bg-[#1F5C3A] text-xs font-bold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#FACC15]" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#FACC15]" />
                          <span>Quick Add</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="pt-3 px-1">
                    <h3 className="text-sm font-bold text-[#111827] line-clamp-1 group-hover:text-[#1F5C3A] transition-colors">
                      {lang === 'ml' && p.nameMl ? p.nameMl : p.name}
                    </h3>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-black text-[#111827]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-[#111827]/60 flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-[#FACC15] text-[#FACC15]" />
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

      {/* 2. "Best Sellers" Minimal Carousel (Matches 00:09 - 00:10) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#835400] block">
              {lang === 'ml' ? 'ഏറ്റവും പ്രിയപ്പെട്ടവ' : 'MOST LOVED'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-editorial-serif font-bold text-[#111827]">
              {lang === 'ml' ? 'ബെസ്റ്റ് സെല്ലറുകൾ' : 'Best Sellers'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(bestSellersRef, 'left')}
              className="w-9 h-9 rounded-full bg-white border border-[#111827]/20 hover:border-[#111827] hover:bg-[#FACC15] flex items-center justify-center transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(bestSellersRef, 'right')}
              className="w-9 h-9 rounded-full bg-white border border-[#111827]/20 hover:border-[#111827] hover:bg-[#FACC15] flex items-center justify-center transition-all cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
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
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-white border border-[#111827]/10 group-hover:border-[#1F5C3A]/40 shadow-xs group-hover:shadow-lg transition-all duration-300 p-4 flex items-center justify-center">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#111827] text-[#FACC15] text-[9px] font-black uppercase tracking-wider">
                      TOP RATED
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist(p.id);
                      }}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                        isWish
                          ? 'bg-[#1F5C3A] text-[#FACC15] border-[#1F5C3A]'
                          : 'bg-white/90 text-[#111827] border-[#111827]/15 hover:bg-[#FACC15]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="pt-3 px-1">
                    <h3 className="text-sm font-bold text-[#111827] line-clamp-1 group-hover:text-[#1F5C3A]">
                      {lang === 'ml' && p.nameMl ? p.nameMl : p.name}
                    </h3>
                    <span className="text-sm font-black text-[#111827] mt-0.5 block">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* GPU-Accelerated 60fps Flying Product Image Overlay via Portal */}
      {isMounted &&
        flyingItem &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              zIndex: 9999,
              pointerEvents: 'none',
              borderRadius: '1.5rem',
              top: flyingItem.from.top,
              left: flyingItem.from.left,
              width: flyingItem.from.width,
              height: flyingItem.from.height,
              transform: flyingItem.active
                ? `translate3d(${flyingItem.dx}px, ${flyingItem.dy}px, 0) scale(${flyingItem.sx}, ${flyingItem.sy}) rotate(0deg)`
                : 'translate3d(0px, 0px, 0) scale(1.06) rotate(-6deg)',
              opacity: flyingItem.active ? 0.96 : 1,
              willChange: 'transform, opacity',
              boxShadow: flyingItem.active
                ? '0 26px 60px -10px rgba(250, 204, 21, 0.55), 0 18px 36px rgba(0,0,0,0.4)'
                : '0 10px 24px rgba(0,0,0,0.28)',
              transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 760ms ease-out',
              background: 'rgba(250, 249, 246, 0.96)',
              border: '2px solid #FACC15',
              padding: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src={flyingItem.src}
              alt=""
              className="w-full h-full object-contain drop-shadow-xl"
            />
          </div>,
          document.body
        )}

      {/* 3. "The Signature Collection" Dark Green Split Showcase (Matches 00:10 - 00:14) */}
      <section className="w-full bg-[#0E2E1D] text-white py-16 my-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Dramatic Spotlight Card (Updates smoothly when clicking any of the 4 right cards) */}
            {activeSignatureProduct && (
              <div
                ref={spotlightBoxRef}
                key={activeSignatureProduct.id}
                onClick={() => onSelectProduct(activeSignatureProduct)}
                className="lg:col-span-4 relative rounded-3xl overflow-hidden bg-[#1F5C3A] border-2 border-[#FACC15]/50 aspect-[3/4] flex flex-col justify-end p-7 shadow-2xl group cursor-pointer animate-fadeIn"
              >
                <img
                  src={activeSignatureProduct.image}
                  alt={activeSignatureProduct.name}
                  className="absolute inset-0 w-full h-full object-contain bg-[#FAF9F6] p-8 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081D12] via-[#081D12]/55 to-transparent" />
                <div className="relative z-10">
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#FACC15] block mb-1.5">
                    {activeSignatureProduct.category} • ₹{activeSignatureProduct.price.toLocaleString('en-IN')}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-editorial-serif font-bold leading-tight mb-1.5">
                    {lang === 'ml' && activeSignatureProduct.nameMl
                      ? activeSignatureProduct.nameMl
                      : activeSignatureProduct.name}
                  </h2>
                  <p className="text-xs text-white/85 mb-4 leading-relaxed line-clamp-2">
                    {lang === 'ml' && activeSignatureProduct.descriptionMl
                      ? activeSignatureProduct.descriptionMl
                      : activeSignatureProduct.description}
                  </p>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FACC15] group-hover:text-white transition-colors">
                    <span>{lang === 'ml' ? 'പ്രൊഡക്റ്റ് കാണുക' : 'Inspect Full Product'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            )}

            {/* Right 3D Curved Perspective Moving Cards (Click any card to fly into the big left card) */}
            <div className="lg:col-span-8 overflow-hidden" style={{ perspective: '1100px' }}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl sm:text-2xl font-editorial-serif font-semibold text-[#FAF9F6]">
                  {lang === 'ml' ? 'തിരഞ്ഞെടുത്ത വിഭവങ്ങൾ' : 'Curated Highlights'}
                </h3>
                <span className="text-xs text-[#94d2a7]">
                  {lang === 'ml' ? 'വലുതായി കാണാൻ കാർഡിൽ ക്ലിക്ക് ചെയ്യുക →' : 'Click any card to preview →'}
                </span>
              </div>

              <div className="overflow-hidden py-4 -mx-2 px-2">
                <div className="animate-marquee-editorial flex items-center gap-4 sm:gap-5">
                  {[...signatureItems, ...signatureItems].map((p, loopIdx) => {
                    const idx = loopIdx % signatureItems.length;
                    const isActive = selectedSignatureIdx === idx;
                    const angleClass =
                      idx % 4 === 0
                        ? '-rotate-2 scale-95'
                        : idx % 4 === 1
                        ? 'rotate-0 scale-100'
                        : idx % 4 === 2
                        ? 'rotate-0 scale-100'
                        : 'rotate-2 scale-95';

                    return (
                      <div
                        key={`${p.id}-sig-${loopIdx}`}
                        onMouseEnter={() => setIsCardHovered(true)}
                        onMouseLeave={() => setIsCardHovered(false)}
                        onClick={() => handleSelectSignature(idx)}
                        className={`group shrink-0 w-44 sm:w-48 rounded-2xl overflow-hidden bg-white text-[#111827] flex flex-col justify-between cursor-pointer transition-all duration-500 shadow-xl border-2 ${
                          isActive
                            ? 'border-[#FACC15] -translate-y-2 scale-105 shadow-[0_18px_36px_-8px_rgba(250,204,21,0.5)] z-10'
                            : `border-transparent ${angleClass} opacity-90 hover:opacity-100 hover:rotate-0 hover:scale-105 hover:-translate-y-2`
                        }`}
                      >
                        <div className="aspect-square bg-[#FAF9F6] p-3 flex items-center justify-center overflow-hidden relative">
                          <img
                            ref={(el) => {
                              if (loopIdx < signatureItems.length) {
                                highlightImgRefs.current[idx] = el;
                              }
                            }}
                            src={p.image}
                            alt={p.name}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          {isActive && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#1F5C3A] text-[#FACC15] text-[9px] font-black uppercase">
                              Viewing
                            </span>
                          )}
                        </div>
                        <div className="p-3">
                          <h4 className="text-xs font-bold line-clamp-1">{p.name}</h4>
                          <span className="text-xs font-black text-[#1F5C3A] block mt-0.5">
                            ₹{p.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, p)}
                          className="w-full py-2 bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          {addedId === p.id ? 'Added ✓' : 'Add to Potli'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. "Trend of the Day" & "Seasonal Special" with Wavy Top/Bottom Feel (Matches 00:15 - 00:17) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Trend of the Day */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-editorial-serif font-bold text-[#111827]">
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
                className="group p-3 rounded-2xl bg-white border border-[#111827]/10 hover:border-[#1F5C3A] shadow-xs hover:shadow-md transition-all flex items-center gap-3 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-xl bg-[#FAF9F6] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-[#111827] truncate">{p.name}</h4>
                  <span className="text-xs font-black text-[#1F5C3A] block mt-0.5">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(e, p)}
                  className="w-8 h-8 rounded-full bg-[#FACC15] hover:bg-[#1F5C3A] hover:text-white text-[#111827] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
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
            <h3 className="text-2xl font-editorial-serif font-bold text-[#111827]">
              {lang === 'ml' ? 'സീസണൽ സ്പെഷ്യൽ' : 'Seasonal Special'}
            </h3>
            <span className="text-xs font-bold text-[#835400] uppercase tracking-wider">
              Festive Bazaar
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {seasonalSpecial.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="group p-3 rounded-2xl bg-white border border-[#111827]/10 hover:border-[#1F5C3A] shadow-xs hover:shadow-md transition-all flex items-center gap-3 cursor-pointer"
              >
                <div className="w-16 h-16 rounded-xl bg-[#FAF9F6] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-[#111827] truncate">{p.name}</h4>
                  <span className="text-xs font-black text-[#1F5C3A] block mt-0.5">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(e, p)}
                  className="w-8 h-8 rounded-full bg-[#1F5C3A] hover:bg-[#FACC15] hover:text-[#111827] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  {addedId === p.id ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Interactive "Change Look" Spotlight with Rotating Circular Stamp (Matches 00:18 - 00:24) */}
      {activeSpotlight && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#111827]/10">
          {/* Editorial Season Header */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mb-12">
            <div className="md:col-span-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#1F5C3A] block mb-1">
                FESTIVE EDIT
              </span>
              <h2 className="text-4xl sm:text-5xl font-editorial-serif font-bold text-[#111827] leading-tight">
                Festive — <br />
                <span className="italic font-semibold text-[#1F5C3A]">Bazaar 2026</span>
              </h2>
            </div>
            <div className="md:col-span-8 grid grid-cols-3 gap-3 sm:gap-4">
              {spotlightProducts.slice(0, 3).map((sp, i) => (
                <div
                  key={sp.id}
                  onClick={() => setSpotlightIdx(i)}
                  className={`aspect-[4/3] rounded-t-full rounded-b-xl overflow-hidden border-2 cursor-pointer transition-all duration-300 ${
                    spotlightIdx === i
                      ? 'border-[#1F5C3A] shadow-lg scale-[1.03]'
                      : 'border-[#111827]/10 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src={sp.image}
                    alt={sp.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Interactive 3-Column Spotlight Stage */}
          <div className="rounded-3xl bg-white border border-[#111827]/10 shadow-sm p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: "Change Look" Thumbnail Switcher */}
            <div className="lg:col-span-2 flex lg:flex-col items-center gap-3 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              <span className="font-editorial-serif italic text-sm text-[#1F5C3A] font-semibold whitespace-nowrap">
                Change Look
              </span>
              {spotlightProducts.map((sp, i) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpotlightIdx(i)}
                  className={`w-16 h-20 rounded-xl overflow-hidden border-2 p-1 bg-[#FAF9F6] transition-all duration-300 cursor-pointer shrink-0 ${
                    spotlightIdx === i
                      ? 'border-[#1F5C3A] scale-105 shadow-md'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={sp.image} alt={sp.name} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>

            {/* Center: Smoothly Transitioning Spotlight Image */}
            <div
              onClick={() => onSelectProduct(activeSpotlight)}
              className="lg:col-span-5 flex items-center justify-center cursor-pointer group"
            >
              <div
                key={activeSpotlight.id}
                className="relative w-full max-w-sm aspect-[4/5] rounded-3xl bg-[#FAF9F6] border border-[#111827]/10 p-6 flex items-center justify-center overflow-hidden animate-fadeIn"
              >
                <img
                  src={activeSpotlight.image}
                  alt={activeSpotlight.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-md"
                />
                <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/90 text-[#111827] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                  New Drop 2026
                </span>
              </div>
            </div>

            {/* Right: Editorial Details & Rotating Circular "ADD TO POTLI" Stamp */}
            <div className="lg:col-span-5 space-y-5 relative">
              <div className="flex items-center gap-2">
                <div className="flex items-center text-[#FACC15]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-bold text-[#111827]/60">
                  ({activeSpotlight.reviewCount || 48} reviews)
                </span>
              </div>

              <div>
                <h3 className="text-3xl sm:text-4xl font-editorial-serif font-bold text-[#111827] leading-tight">
                  {activeSpotlight.name}
                </h3>
                {activeSpotlight.nameMl && (
                  <p className="font-['Baloo_Chettan_2'] text-base text-[#1F5C3A] font-semibold mt-1">
                    {activeSpotlight.nameMl}
                  </p>
                )}
                <div className="text-2xl font-black text-[#111827] mt-2">
                  ₹{activeSpotlight.price.toLocaleString('en-IN')}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-[#111827]/75 leading-relaxed">
                {activeSpotlight.description}
              </p>

              {/* Color / Finish Swatches */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#111827]/60 block mb-2">
                  Select Finish
                </span>
                <div className="flex items-center gap-2.5">
                  {swatchColors.map((col, idx) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        selectedColorIdx === idx
                          ? 'border-[#111827] scale-115 shadow-sm'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: col }}
                      aria-label="Color option"
                    />
                  ))}
                </div>
              </div>

              {/* Rotating Circular Stamp "ADD TO CART / POTLI" Button */}
              <div className="pt-2 flex items-center gap-4">
                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(e, activeSpotlight)}
                  className="group relative w-24 h-24 rounded-full bg-[#1F5C3A] hover:bg-[#111827] text-white flex flex-col items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer shrink-0"
                >
                  <span className="absolute inset-1 rounded-full border border-dashed border-[#FACC15]/80 animate-spin-slow pointer-events-none" />
                  <ShoppingBag className="w-5 h-5 text-[#FACC15] mb-1" />
                  <span className="text-[9px] font-black uppercase tracking-wider text-center leading-tight px-2">
                    {addedId === activeSpotlight.id ? 'ADDED ✓' : 'ADD TO POTLI'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectProduct(activeSpotlight)}
                  className="px-5 py-3 rounded-full bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] text-xs font-black uppercase tracking-wider border-2 border-[#111827] shadow-[2px_2px_0px_#111827] cursor-pointer transition-all"
                >
                  Inspect Full Details →
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
