'use client';

import React, { useState, useEffect } from 'react';
import { Product } from '@/lib/types';
import { X, Star, Eye, ShoppingBag, Check, Sparkles, ShieldCheck, Truck, RotateCcw, MapPin, Heart } from 'lucide-react';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
  lang: 'en' | 'ml';
}

function estimateDeliveryText(pin: string, lang: 'en' | 'ml'): { ok: boolean; msg: string } {
  const clean = pin.trim();
  if (!/^\d{6}$/.test(clean)) {
    return {
      ok: false,
      msg:
        lang === 'ml'
          ? 'അരേ, പിൻകോഡ് കുറഞ്ഞുപോയി — 6 അക്ക പിൻകോഡ് നൽകൂ.'
          : 'Arre, that pin code looks short. Six digits, please.',
    };
  }
  const days = clean.startsWith('67') || clean.startsWith('68') || clean.startsWith('69') ? 2 : 4;
  const arrival = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const formatted = arrival.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  return {
    ok: true,
    msg:
      lang === 'ml'
        ? `${formatted}-ന് മുമ്പ് എത്തും • ക്യാഷ് ഓൺ ഡെലിവറി ലഭ്യമാണ്`
        : `Arrives by ${formatted} • Dispatch from Kerala • COD available`,
  };
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  isWishlisted = false,
  onToggleWishlist,
  lang,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [pincode, setPincode] = useState('682001');
  const [deliveryInfo, setDeliveryInfo] = useState<{ ok: boolean; msg: string }>({
    ok: true,
    msg:
      lang === 'ml'
        ? '2 ദിവസത്തിനുള്ളിൽ എത്തും • ക്യാഷ് ഓൺ ഡെലിവറി ലഭ്യമാണ്'
        : 'Arrives in 2 days • Dispatch from Kerala • COD available',
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDeliveryInfo(estimateDeliveryText('682001', lang));
    }, 0);
    return () => clearTimeout(timer);
  }, [lang]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuy = () => {
    onBuyNow(product, quantity);
  };

  const handleCheckPin = (e: React.FormEvent) => {
    e.preventDefault();
    setDeliveryInfo(estimateDeliveryText(pincode, lang));
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#1A1410]/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 select-none animate-fadeIn cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl bg-[#F6F2E9] rounded-t-3xl sm:rounded-3xl border-t-3 sm:border-3 border-[#1A1410] shadow-[8px_8px_0px_#1A1410] overflow-hidden sm:my-8 text-[#1A1410] cursor-default font-hatke-body max-h-[92dvh] flex flex-col"
      >
        {/* Top Close & Wishlist Actions */}
        <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label="Save to wishlist"
              className="w-10 h-10 rounded-full bg-[#F6F2E9] hover:bg-[#F7C9D4] text-[#1A1410] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] flex items-center justify-center transition-all cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#E6337A] text-[#E6337A]' : 'text-[#1A1410]'}`} />
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close product details"
            className="w-10 h-10 rounded-full bg-[#F6F2E9] hover:bg-[#F4A62A] text-[#1A1410] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-9 pb-24 sm:pb-9">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Left: Product Media Gallery */}
            <div className="flex flex-col gap-4">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#F6F2E9] border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] p-4 flex items-center justify-center">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain drop-shadow-sm"
                />

                {product.is3dAvailable && (
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1F5C3A] text-[#F6F2E9] border-2 border-[#1A1410] text-xs font-black tracking-wider flex items-center gap-1.5 shadow-[1.5px_1.5px_0px_#1A1410]">
                    <Eye className="w-3.5 h-3.5 text-[#F4A62A]" />
                    <span>360° WORKSHOP READY</span>
                  </div>
                )}

                {product.traditionalArtTag && (
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#F4A62A] text-[#1A1410] border-2 border-[#1A1410] text-xs font-black shadow-[1.5px_1.5px_0px_#1A1410] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#1F5C3A]" />
                    <span>{product.traditionalArtTag}</span>
                  </div>
                )}
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 text-center font-hatke-body">
                <div className="p-2.5 rounded-xl bg-[#F6F2E9] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410]">
                  <ShieldCheck className="w-4 h-4 text-[#1F5C3A] mx-auto mb-1" />
                  <span className="text-[10px] text-[#1A1410] block font-black">100% Honest</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F6F2E9] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410]">
                  <Truck className="w-4 h-4 text-[#1F5C3A] mx-auto mb-1" />
                  <span className="text-[10px] text-[#1A1410] block font-black">Kerala Dispatch</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F6F2E9] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410]">
                  <RotateCcw className="w-4 h-4 text-[#1F5C3A] mx-auto mb-1" />
                  <span className="text-[10px] text-[#1A1410] block font-black">7-Day Return</span>
                </div>
              </div>
            </div>

            {/* Right: Product Details, Pincode Delivery Checker & Purchase Form */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2 pr-20">
                  <span className="text-xs uppercase font-black tracking-wider text-[#1F5C3A]">
                    {product.category}
                  </span>
                  <span className="text-xs text-[#1A1410]/40">•</span>
                  <div className="flex items-center gap-1 text-xs font-black">
                    <Star className="w-3.5 h-3.5 fill-[#F4A62A] text-[#1A1410]" />
                    <span className="text-[#1A1410]">{product.rating}</span>
                    <span className="text-[#1A1410]/50 font-mono">({product.reviewCount} reviews)</span>
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-[#1A1410] font-hatke-title mb-2">
                  {lang === 'ml' && product.nameMl ? product.nameMl : product.name}
                </h2>

                <p className="text-xs sm:text-sm text-[#1A1410]/80 leading-relaxed font-medium mb-4">
                  {lang === 'ml' && product.descriptionMl ? product.descriptionMl : product.description}
                </p>

                {/* Price Block (Mango Highlight Tag) */}
                <div className="p-4 rounded-2xl bg-[#F6F2E9] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] mb-4">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-3xl font-black text-[#1A1410] font-hatke-title">
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-[#1A1410]/50 line-through font-mono">
                        ₹{product.originalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                    {product.discountPercent ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4A62A] border border-[#1A1410] text-xs font-black text-[#1A1410]">
                        Save {product.discountPercent}%
                      </span>
                    ) : null}
                  </div>
                  <span className="text-xs text-[#1F5C3A] font-bold mt-1 block">
                    ✓ Free postal delivery on orders above ₹999
                  </span>
                </div>

                {/* Flipkart/DeoDap-Style Pincode Delivery Date Checker (Edition 03: Delivery date before pay) */}
                <form
                  onSubmit={handleCheckPin}
                  className="p-3.5 rounded-2xl bg-[#F6F2E9] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] mb-4"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label className="text-[11px] font-black uppercase tracking-wider text-[#1A1410] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1F5C3A]" />
                      <span>{lang === 'ml' ? 'ഡെലിവറി തീയതി പരിശോധിക്കുക' : 'Check Delivery Date'}</span>
                    </label>
                    <span className="text-[10px] font-bold text-[#1F5C3A]">Shown before payment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit pincode"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#F6F2E9] border border-[#1A1410] text-xs font-bold font-mono focus:outline-none focus:ring-2 focus:ring-[#F4A62A]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-1.5 rounded-xl bg-[#1F5C3A] text-[#F6F2E9] border border-[#1A1410] text-xs font-black hover:bg-[#14462B] cursor-pointer"
                    >
                      Check
                    </button>
                  </div>
                  <p
                    className={`mt-2 text-xs font-bold ${
                      deliveryInfo.ok ? 'text-[#1F5C3A]' : 'text-[#B03A1E]'
                    }`}
                  >
                    {deliveryInfo.msg}
                  </p>
                </form>

                {/* Features List */}
                {product.features && product.features.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-xs font-black text-[#1A1410] uppercase tracking-wider mb-2">
                      Key Highlights
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[#1A1410]/85 font-medium">
                      {product.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#1F5C3A] mt-1.5 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Quantity & Desktop Purchase Actions + DeoDap Multi-Pack Quick Chips */}
              <div className="pt-4 border-t-2 border-[#1A1410]/15">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-black text-[#1A1410]">
                      {lang === 'ml' ? 'എണ്ണം:' : 'Qty:'}
                    </span>
                    <div className="flex items-center border-2 border-[#1A1410] rounded-xl bg-[#F6F2E9] shadow-xs">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-3 py-1 text-[#1A1410] hover:bg-[#F4A62A] text-sm font-black cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-xs font-black text-[#1A1410] min-w-[2.25rem] text-center font-mono">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-3 py-1 text-[#1A1410] hover:bg-[#F4A62A] text-sm font-black cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Quick Pack Chips */}
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setQuantity(n)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black border border-[#1A1410] cursor-pointer ${
                          quantity === n
                            ? 'bg-[#1F5C3A] text-[#F6F2E9]'
                            : 'bg-[#F6F2E9] text-[#1A1410] hover:bg-[#FCE3B0]'
                        }`}
                      >
                        {n === 1 ? '1 Unit' : `Pack of ${n}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Desktop CTA Row */}
                <div className="hidden sm:grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className={`py-3.5 px-4 rounded-full font-black text-xs uppercase tracking-wider border-2 border-[#1A1410] transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isAdded
                        ? 'bg-[#1F5C3A] text-[#F6F2E9] shadow-[1px_1px_0px_#1A1410]'
                        : 'bg-[#F4A62A] text-[#1A1410] shadow-[3px_3px_0px_#1A1410] hover:bg-[#E09214]'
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
                        <span>{lang === 'ml' ? 'സഞ്ചിയിലേക്ക് ചേർക്കുക' : 'Add To Cart'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleBuy}
                    className="py-3.5 px-4 rounded-full font-black text-xs uppercase tracking-wider bg-[#1F5C3A] text-[#F6F2E9] border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] hover:bg-[#14462B] active:translate-x-[1px] active:translate-y-[1px] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{lang === 'ml' ? 'ഇപ്പോൾ വാങ്ങുക' : 'Buy Now'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Flipkart-Style Mobile Action Footer */}
        <div className="sm:hidden sticky bottom-0 left-0 right-0 bg-[#F6F2E9] border-t-2 border-[#1A1410] px-4 py-3 grid grid-cols-2 gap-2.5 z-30 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
          <button
            type="button"
            onClick={handleAdd}
            className={`py-3 px-3 rounded-full font-black text-xs uppercase tracking-wider border-2 border-[#1A1410] flex items-center justify-center gap-1.5 cursor-pointer ${
              isAdded ? 'bg-[#1F5C3A] text-[#F6F2E9]' : 'bg-[#F4A62A] text-[#1A1410]'
            }`}
          >
            {isAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
            <span>{isAdded ? 'Added!' : 'Add to Cart'}</span>
          </button>
          <button
            type="button"
            onClick={handleBuy}
            className="py-3 px-3 rounded-full font-black text-xs uppercase tracking-wider bg-[#1F5C3A] text-[#F6F2E9] border-2 border-[#1A1410] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Buy Now • ₹{(product.price * quantity).toLocaleString('en-IN')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
