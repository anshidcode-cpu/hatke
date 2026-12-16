'use client';

import React, { useState, useEffect } from 'react';
import { Product } from '@/lib/types';
import {
  X,
  Star,
  Eye,
  ShoppingBag,
  Check,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Zap,
  ArrowRight,
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts?: Product[];
  onSelectProduct?: (product: Product) => void;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  lang: 'en' | 'ml';
}

type SpotlightTheme = 'mango' | 'green' | 'white';

export default function ProductDetailModal({
  product,
  allProducts = [],
  onSelectProduct,
  onClose,
  onAddToCart,
  onBuyNow,
  lang,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [theme, setTheme] = useState<SpotlightTheme>('mango');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    setQuantity(1);
    setDrawerOpen(false);
    if (product.tileColor === 'leaf') setTheme('green');
    else if (product.tileColor === 'coconut') setTheme('white');
    else setTheme('mango');
  }, [product?.id]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuy = () => {
    onBuyNow(product, quantity);
  };

  const relatedProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 8);

  const isGreen = theme === 'green';
  const isMango = theme === 'mango';

  const pageBgClass = isGreen
    ? 'bg-[#1F5C3A] text-[#F6F2E9]'
    : isMango
    ? 'bg-[#F4A62A] text-[#1A1410]'
    : 'bg-[#FFFFFF] text-[#1A1410]';

  const headerBorderClass = isGreen
    ? 'border-[#F6F2E9]/15 bg-[#1F5C3A]/95'
    : isMango
    ? 'border-[#1A1410]/15 bg-[#F4A62A]/95'
    : 'border-[#1A1410]/10 bg-[#FFFFFF]/95';

  const subtleTextClass = isGreen ? 'text-[#F6F2E9]/80' : 'text-[#1A1410]/80';

  const cardSurfaceClass = isGreen
    ? 'bg-[#153E27] border-[#F6F2E9]/15 text-[#F6F2E9]'
    : 'bg-white/95 border-[#1A1410]/12 text-[#1A1410]';

  return (
    <div
      className={`fixed inset-0 z-40 overflow-y-auto pt-16 sm:pt-[72px] ${pageBgClass} flex flex-col justify-between pb-24 animate-fadeIn font-hatke-body`}
    >
      {/* Compact Spotlight Sub-Header (Below Main Navbar) */}
      <div className={`w-full border-b ${headerBorderClass} backdrop-blur-md sticky top-0 z-30`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 rounded-full bg-white text-[#1A1410] hover:bg-[#1A1410] hover:text-[#F6F2E9] border border-[#1A1410]/15 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>← Back</span>
            </button>
            <span
              className={`hidden sm:inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                isGreen
                  ? 'bg-[#F4A62A] text-[#1A1410]'
                  : 'bg-[#1F5C3A] text-[#F6F2E9]'
              }`}
            >
              Product Spotlight
            </span>
          </div>

          {/* 3-Edition Theme Switcher (Yellow / Green / White from Stitch) */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white/90 px-2.5 py-1.5 rounded-full border border-[#1A1410]/15 shadow-xs">
              <span className="text-[10px] font-bold text-[#1A1410]/70 hidden sm:inline mr-1">
                Theme:
              </span>
              <button
                type="button"
                onClick={() => setTheme('mango')}
                title="Mango Yellow Edition"
                className={`w-5 h-5 rounded-full bg-[#F4A62A] border-2 transition-transform cursor-pointer ${
                  theme === 'mango' ? 'border-[#1A1410] scale-110' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              />
              <button
                type="button"
                onClick={() => setTheme('green')}
                title="Vazhayila Green Edition"
                className={`w-5 h-5 rounded-full bg-[#1F5C3A] border-2 transition-transform cursor-pointer ${
                  theme === 'green' ? 'border-[#1A1410] scale-110' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              />
              <button
                type="button"
                onClick={() => setTheme('white')}
                title="Coconut White Edition"
                className={`w-5 h-5 rounded-full bg-[#F6F2E9] border-2 transition-transform cursor-pointer ${
                  theme === 'white' ? 'border-[#1A1410] scale-110' : 'border-[#1A1410]/25 opacity-70 hover:opacity-100'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white text-[#1A1410] hover:bg-[#1A1410] hover:text-[#F6F2E9] border border-[#1A1410]/15 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close product spotlight"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Stitch Product Spotlight */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Column (4 cols): Title, Price, Key Highlights */}
        <section className="lg:col-span-4 flex flex-col gap-5">
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                  isGreen
                    ? 'bg-[#F4A62A] text-[#1A1410]'
                    : 'bg-[#1F5C3A] text-[#F6F2E9]'
                }`}
              >
                {product.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-white text-[#1A1410] text-[11px] font-black flex items-center gap-1 shadow-xs">
                <Star className="w-3.5 h-3.5 fill-[#F4A62A] text-[#F4A62A]" />
                {product.rating} ({product.reviewCount})
              </span>
            </div>

            <h1 className="font-['Bricolage_Grotesque'] text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.1] tracking-tight">
              {lang === 'ml' && product.nameMl ? product.nameMl : product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-['Bricolage_Grotesque'] text-3xl sm:text-4xl font-black tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <span className={`text-base line-through tabular-nums ${subtleTextClass}`}>
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              {product.discountPercent ? (
                <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1F5C3A] text-xs font-black -rotate-3 shadow-xs">
                  {product.discountPercent}% OFF
                </span>
              ) : null}
            </div>

            <p className={`text-xs sm:text-sm leading-relaxed ${subtleTextClass}`}>
              {lang === 'ml' && product.descriptionMl ? product.descriptionMl : product.description}
            </p>
          </div>

          {/* Features Listed on the Left (Stitch Style) */}
          {product.features && product.features.length > 0 && (
            <div
              className={`flex flex-col gap-3 pt-4 border-t ${
                isGreen ? 'border-[#F6F2E9]/20' : 'border-[#1A1410]/15'
              }`}
            >
              <h2 className="text-[11px] font-black uppercase tracking-widest opacity-80">
                Key Features
              </h2>
              <ul className="flex flex-col gap-3">
                {product.features.slice(0, 4).map((feat, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-white text-[#1F5C3A] flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      <Zap className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold leading-snug">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Center Column (5 cols): Seamless Centered Product Object (Stitch Spotlight Style) */}
        <section className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-lg flex flex-col items-center justify-center">
            {product.is3dAvailable && (
              <div className="mb-3 px-3 py-1 rounded-full bg-[#1F5C3A] text-[#F6F2E9] border border-white/20 text-[10px] font-black tracking-wider inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#F4A62A]" />
                <span>360° READY</span>
              </div>
            )}

            <img
              src={product.image}
              alt={product.name}
              className={`w-full max-h-[58vh] object-contain drop-shadow-[0_24px_36px_rgba(26,20,16,0.28)] transition-transform duration-500 hover:scale-[1.03] ${
                theme === 'white' ? 'mix-blend-multiply' : 'rounded-3xl'
              }`}
            />

            {product.traditionalArtTag && (
              <div className="mt-4 px-3.5 py-1 rounded-full bg-white text-[#1A1410] text-[11px] font-black inline-flex items-center gap-1.5 -rotate-3 shadow-md">
                <Sparkles className="w-3.5 h-3.5 text-[#1F5C3A]" />
                <span>{product.traditionalArtTag}</span>
              </div>
            )}
          </div>
        </section>

        {/* Right Column (3 cols): Quick Specs, Delivery Promise & Quantity */}
        <aside className="lg:col-span-3 flex flex-col gap-4">
          <div className={`rounded-2xl p-5 border shadow-lg flex flex-col gap-4 ${cardSurfaceClass}`}>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#F4A62A]">
              <Truck className="w-4 h-4" />
              <span className={isGreen ? 'text-[#F4A62A]' : 'text-[#1F5C3A]'}>
                24h Kerala Express Delivery
              </span>
            </div>

            <p className={`text-xs leading-relaxed ${isGreen ? 'text-[#F6F2E9]/80' : 'text-[#1A1410]/70'}`}>
              Dispatches today from our Edappally, Kochi Hub. Free shipping above ₹499 &amp; 7-day easy replacement.
            </p>

            {/* Trust Grid */}
            <div className="grid grid-cols-2 gap-2 text-center">
              <div
                className={`p-2.5 rounded-xl border ${
                  isGreen ? 'bg-[#1F5C3A] border-white/10' : 'bg-[#F6F2E9] border-[#1A1410]/10'
                }`}
              >
                <ShieldCheck className={`w-4 h-4 mx-auto mb-1 ${isGreen ? 'text-[#F4A62A]' : 'text-[#1F5C3A]'}`} />
                <span className="text-[10px] font-bold block">100% Genuine</span>
              </div>
              <div
                className={`p-2.5 rounded-xl border ${
                  isGreen ? 'bg-[#1F5C3A] border-white/10' : 'bg-[#F6F2E9] border-[#1A1410]/10'
                }`}
              >
                <RotateCcw className={`w-4 h-4 mx-auto mb-1 ${isGreen ? 'text-[#F4A62A]' : 'text-[#1F5C3A]'}`} />
                <span className="text-[10px] font-bold block">7-Day Returns</span>
              </div>
            </div>

            {/* Quantity & Stock */}
            <div
              className={`flex items-center justify-between pt-3 border-t ${
                isGreen ? 'border-white/15' : 'border-[#1A1410]/10'
              }`}
            >
              <div>
                <span className="text-xs font-bold block">
                  {lang === 'ml' ? 'എണ്ണം' : 'Quantity'}
                </span>
                <span className={`text-[10px] font-bold ${isGreen ? 'text-[#D5E6B5]' : 'text-[#1F5C3A]'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <div className="flex items-center gap-2 bg-[#F6F2E9] text-[#1A1410] rounded-full px-2 py-1 border border-[#1A1410]/15">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-7 h-7 rounded-full hover:bg-[#F4A62A] font-black text-sm flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="font-black text-sm min-w-[1.5rem] text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-7 h-7 rounded-full hover:bg-[#F4A62A] font-black text-sm flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`w-full py-3 rounded-full font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isAdded
                  ? 'bg-[#1F5C3A] text-[#F6F2E9]'
                  : isGreen
                  ? 'bg-[#F4A62A] text-[#1A1410] hover:bg-[#F6F2E9]'
                  : 'bg-[#1F5C3A] text-[#F6F2E9] hover:bg-[#153E27]'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{lang === 'ml' ? 'സഞ്ചിയിൽ ചേർത്തു' : 'Added to Potli!'}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>{lang === 'ml' ? 'സഞ്ചിയിലേക്ക് ചേർക്കുക' : 'Add to Potli'}</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </main>

      {/* Expandable YouTube-Style Related Products Drawer */}
      {drawerOpen && relatedProducts.length > 0 && (
        <div className="fixed bottom-[72px] left-0 right-0 z-40 bg-[#F6F2E9] text-[#1A1410] border-t-2 border-[#1A1410]/15 shadow-[0_-18px_40px_rgba(26,20,16,0.25)] animate-fadeIn">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-[#1F5C3A]">
                More Hatke Finds
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="text-xs font-bold text-[#1A1410]/70 hover:text-[#1A1410] flex items-center gap-1 cursor-pointer"
              >
                <span>Close</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => {
                    if (onSelectProduct) onSelectProduct(rel);
                    setDrawerOpen(false);
                  }}
                  className="shrink-0 w-40 bg-white rounded-2xl border border-[#1A1410]/12 hover:border-[#1F5C3A] p-2.5 text-left transition-all cursor-pointer group"
                >
                  <div className="aspect-square rounded-xl bg-[#F6F2E9] p-2 mb-2 flex items-center justify-center overflow-hidden">
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <p className="text-xs font-bold text-[#1A1410] line-clamp-1">{rel.name}</p>
                  <span className="text-xs font-black text-[#1F5C3A]">
                    ₹{rel.price.toLocaleString('en-IN')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full-Width Bottom Mango Yellow Buy Bar + YouTube-Style Upward Arrow */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#F4A62A] border-t-2 border-[#1A1410] shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3">
          {relatedProducts.length > 0 && (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="w-11 h-11 rounded-full bg-[#1A1410] text-[#F4A62A] hover:bg-[#1F5C3A] hover:text-[#F6F2E9] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              title="Browse more products"
              aria-label="Browse more products"
            >
              {drawerOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
            </button>
          )}

          <button
            type="button"
            onClick={handleBuy}
            className="flex-1 py-3 px-6 rounded-full bg-[#1A1410] hover:bg-[#1F5C3A] text-[#F6F2E9] font-['Bricolage_Grotesque'] font-black text-sm sm:text-base uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>
              {lang === 'ml'
                ? `ഇപ്പോൾ വാങ്ങുക — ₹${(product.price * quantity).toLocaleString('en-IN')}`
                : `Buy Now — ₹${(product.price * quantity).toLocaleString('en-IN')}`}
            </span>
            <ArrowRight className="w-4 h-4 text-[#F4A62A]" />
          </button>
        </div>
      </div>
    </div>
  );
}
