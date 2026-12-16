'use client';

import React, { useState } from 'react';
import { Product } from '@/lib/types';
import { X, Star, Eye, ShoppingBag, Check, Sparkles, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  lang: 'en' | 'ml';
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  lang,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuy = () => {
    onBuyNow(product, quantity);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#1A1410]/65 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-fadeIn cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-[#FFFFFF] rounded-3xl border border-[#1A1410]/15 shadow-2xl overflow-hidden my-8 text-[#1A1410] cursor-default font-hatke-body"
      >
        {/* Top Brand Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1F5C3A] via-[#F4A62A] to-[#1F5C3A]" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F6F2E9] hover:bg-[#F4A62A] text-[#1A1410] border border-[#1A1410]/15 flex items-center justify-center transition-all cursor-pointer"
          aria-label="Close product spotlight"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-10">
          {/* Left: Product Media Gallery (One product. One colour. Coconut tile) */}
          <div className="flex flex-col gap-4">
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#F6F2E9] border border-[#1A1410]/10 p-6 flex items-center justify-center">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain drop-shadow-sm"
              />

              {product.is3dAvailable && (
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1F5C3A] text-[#F6F2E9] text-[11px] font-black tracking-wider flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#F4A62A]" />
                  <span>360° READY</span>
                </div>
              )}

              {product.traditionalArtTag && (
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#F4A62A] text-[#1A1410] text-[11px] font-black flex items-center gap-1.5 -rotate-3">
                  <Sparkles className="w-3.5 h-3.5 text-[#1F5C3A]" />
                  <span>{product.traditionalArtTag}</span>
                </div>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2.5 text-center font-hatke-body">
              <div className="p-2.5 rounded-2xl bg-[#F6F2E9] border border-[#1A1410]/10">
                <ShieldCheck className="w-4 h-4 text-[#1F5C3A] mx-auto mb-1" />
                <span className="text-[10px] text-[#1A1410] block font-bold">100% Genuine</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F2E9] border border-[#1A1410]/10">
                <Truck className="w-4 h-4 text-[#1F5C3A] mx-auto mb-1" />
                <span className="text-[10px] text-[#1A1410] block font-bold">24h Kerala Hub</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6F2E9] border border-[#1A1410]/10">
                <RotateCcw className="w-4 h-4 text-[#1F5C3A] mx-auto mb-1" />
                <span className="text-[10px] text-[#1A1410] block font-bold">7-Day Easy</span>
              </div>
            </div>
          </div>

          {/* Right: Product Details & Purchase Form */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs uppercase font-black tracking-wider text-[#1F5C3A]">
                  {product.category}
                </span>
                <span className="text-xs text-[#1A1410]/30">•</span>
                <div className="flex items-center gap-1 text-xs font-black">
                  <Star className="w-3.5 h-3.5 fill-[#F4A62A] text-[#F4A62A]" />
                  <span className="text-[#1A1410]">{product.rating}</span>
                  <span className="text-[#1A1410]/50 font-medium">({product.reviewCount} reviews)</span>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-[#1A1410] font-['Bricolage_Grotesque'] mb-2 leading-tight">
                {lang === 'ml' && product.nameMl ? product.nameMl : product.name}
              </h2>

              <p className="text-xs sm:text-sm text-[#1A1410]/75 leading-relaxed font-medium mb-4">
                {lang === 'ml' && product.descriptionMl ? product.descriptionMl : product.description}
              </p>

              {/* Price Block */}
              <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#1A1410]/10 mb-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-black text-[#1A1410] font-['Bricolage_Grotesque']">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-[#1A1410]/45 line-through">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                  {product.discountPercent ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F4A62A] text-xs font-black text-[#1A1410] -rotate-3">
                      {product.discountPercent}% OFF
                    </span>
                  ) : null}
                </div>
                <span className="text-xs text-[#1F5C3A] font-bold mt-1.5 block">
                  ✓ Free Kerala Express shipping on orders above ₹499
                </span>
              </div>

              {/* Features List */}
              {product.features && product.features.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-[11px] font-black text-[#1A1410] uppercase tracking-wider mb-2">
                    Key Highlights
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#1A1410]/80 font-medium">
                    {product.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1F5C3A] mt-1.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Bottom Actions: Quantity & Buy Buttons */}
            <div className="pt-4 border-t border-[#1A1410]/10">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-xs font-black text-[#1A1410]">
                  {lang === 'ml' ? 'എണ്ണം:' : 'Quantity:'}
                </span>
                <div className="flex items-center border border-[#1A1410]/20 rounded-full bg-[#F6F2E9] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3.5 py-1 text-[#1A1410] hover:bg-[#F4A62A] text-sm font-black transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-xs font-black text-[#1A1410] min-w-[2.5rem] text-center tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3.5 py-1 text-[#1A1410] hover:bg-[#F4A62A] text-sm font-black transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <span className="text-xs text-[#1F5C3A] font-bold">
                  {product.stock > 0 ? `${product.stock} units in stock` : 'Out of stock'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Add to Potli Button in Mango Yellow */}
                <button
                  type="button"
                  onClick={handleAdd}
                  className={`py-3.5 px-4 rounded-full font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    isAdded
                      ? 'bg-[#1F5C3A] text-[#F6F2E9]'
                      : 'bg-[#F4A62A] text-[#1A1410] hover:bg-[#E09216]'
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
                      <span>{lang === 'ml' ? 'സഞ്ചിയിലേക്ക് ചേർക്കുക' : 'Add To Potli'}</span>
                    </>
                  )}
                </button>

                {/* Instant Checkout Button in Vazhayila Green */}
                <button
                  type="button"
                  onClick={handleBuy}
                  className="py-3.5 px-4 rounded-full font-black text-xs uppercase tracking-wider bg-[#1F5C3A] text-[#F6F2E9] hover:bg-[#153E27] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{lang === 'ml' ? 'ഇപ്പോൾ വാങ്ങുക' : 'Instant Checkout'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
