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
                ? '0 26px 60px -10px rgba(244, 166, 42, 0.55), 0 18px 36px rgba(26,20,16,0.38)'
                : '0 10px 24px rgba(26,20,16,0.28)',
              transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 760ms ease-out',
              background: 'rgba(246, 242, 233, 0.96)',
              border: '2px solid #F4A62A',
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

      {/* 3. "The Signature Collection" Dark Vazhayila Split Showcase */}
      <section className="w-full bg-[#153E27] text-[#F6F2E9] py-16 my-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Dramatic Spotlight Card (Updates smoothly when clicking any of the 4 right cards) */}
            {activeSignatureProduct && (
              <div
                ref={spotlightBoxRef}
                key={activeSignatureProduct.id}
                onClick={() => onSelectProduct(activeSignatureProduct)}
                className="lg:col-span-4 relative rounded-3xl overflow-hidden bg-[#1F5C3A] border-2 border-[#F4A62A]/60 aspect-[3/4] flex flex-col justify-end p-7 shadow-2xl group cursor-pointer animate-fadeIn"
              >
                <img
                  src={activeSignatureProduct.image}
                  alt={activeSignatureProduct.name}
                  className="absolute inset-0 w-full h-full object-contain bg-[#F6F2E9] p-8 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1410] via-[#1A1410]/55 to-transparent" />
                <div className="relative z-10">
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F4A62A] block mb-1.5">
                    {activeSignatureProduct.category} • ₹{activeSignatureProduct.price.toLocaleString('en-IN')}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-editorial-serif font-bold leading-tight mb-1.5 text-[#F6F2E9]">
                    {lang === 'ml' && activeSignatureProduct.nameMl
                      ? activeSignatureProduct.nameMl
                      : activeSignatureProduct.name}
                  </h2>
                  <p className="text-xs text-[#F6F2E9]/85 mb-4 leading-relaxed line-clamp-2">
                    {lang === 'ml' && activeSignatureProduct.descriptionMl
                      ? activeSignatureProduct.descriptionMl
                      : activeSignatureProduct.description}
                  </p>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F4A62A] group-hover:text-white transition-colors">
                    <span>{lang === 'ml' ? 'പ്രൊഡക്റ്റ് കാണുക' : 'Inspect Full Product'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            )}

            {/* Right 3D Curved Perspective Moving Cards (Click any card to fly into the big left card) */}
            <div className="lg:col-span-8 overflow-hidden" style={{ perspective: '1100px' }}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl sm:text-2xl font-editorial-serif font-semibold text-[#F6F2E9]">
                  {lang === 'ml' ? 'തിരഞ്ഞെടുത്ത വിഭവങ്ങൾ' : 'Curated Highlights'}
                </h3>
                <span className="text-xs text-[#D5E6B5]">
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
                        className={`group shrink-0 w-44 sm:w-48 rounded-2xl overflow-hidden bg-white text-[#1A1410] flex flex-col justify-between cursor-pointer transition-all duration-500 shadow-xl border-2 ${
                          isActive
                            ? 'border-[#F4A62A] -translate-y-2 scale-105 shadow-[0_18px_36px_-8px_rgba(244,166,42,0.5)] z-10'
                            : `border-transparent ${angleClass} opacity-90 hover:opacity-100 hover:rotate-0 hover:scale-105 hover:-translate-y-2`
                        }`}
                      >
                        <div className="aspect-square bg-[#F6F2E9] p-3 flex items-center justify-center overflow-hidden relative">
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
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#1F5C3A] text-[#F4A62A] text-[9px] font-black uppercase">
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
                          className="w-full py-2 bg-[#F4A62A] hover:bg-[#E09216] text-[#1A1410] text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer"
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

      {/* 4. "Trend of the Day" & "Seasonal Special" Minimal Grids */}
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
      </section>
    </div>
  );
}
