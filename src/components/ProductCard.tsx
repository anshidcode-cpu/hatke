'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { getProductSlug } from '@/lib/catalog';
import { formatINR, FREE_SHIPPING_THRESHOLD_INR } from '@/lib/pricing';
import { getWishlist, toggleWishlistId } from '@/lib/hatke-client-store';
import { Heart, Star } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onSelect?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
  lang?: 'en' | 'ml';
}

export default function ProductCard({ product }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const sync = () => setWishlisted(getWishlist().includes(product.id));
    sync();
    window.addEventListener('hatke-store-sync', sync);
    return () => window.removeEventListener('hatke-store-sync', sync);
  }, [product.id]);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggleWishlistId(product.id);
    setWishlisted(next.includes(product.id));
  };

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : product.discountPercent || 0;

  return (
    <Link
      href={`/product/${getProductSlug(product)}`}
      className="group relative rounded-2xl bg-[#FFFFFF] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] hover:shadow-[5px_5px_0px_#111827] hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A]"
    >
      {/* Top: Clean Image Container + Wishlist Heart Top-Right */}
      <div className="relative aspect-[4/3] w-full bg-[#FAF8F0] border-b-2 border-[#111827] overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2 right-2 w-9 h-9 rounded-full bg-[#FFFFFF]/95 border border-[#111827] shadow-[1.5px_1.5px_0px_#111827] flex items-center justify-center text-[#111827] hover:bg-[#F4A62A] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlisted ? 'fill-[#1F5C3A] text-[#1F5C3A]' : 'text-[#111827]'
            }`}
          />
        </button>
      </div>

      {/* Details */}
      <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between gap-1.5 font-hatke-body bg-[#FFFFFF]">
        {/* Row 1: Concise 2-line max clamped title */}
        <h3 className="text-xs sm:text-sm font-black text-[#111827] group-hover:text-[#1F5C3A] transition-colors line-clamp-2 leading-snug font-hatke-title min-h-[2.25rem]">
          {product.name}
        </h3>

        {/* Row 2: Compact Green rating pill + muted review count */}
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#1F5C3A] text-[#FFFFFF] text-[10px] font-black leading-none tabular-nums">
            <span>{product.rating.toFixed(1)}</span>
            <Star className="w-2.5 h-2.5 fill-[#F4A62A] text-[#F4A62A]" />
          </span>
          <span className="text-[11px] font-semibold text-[#111827]/60 tabular-nums">
            ({product.reviewCount})
          </span>
        </div>

        {/* Row 3: Price Anchor (Bold price + strikethrough MRP + green discount) */}
        <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums pt-0.5">
          <span className="text-sm sm:text-base font-black text-[#111827] font-hatke-title">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] text-[#111827]/50 line-through font-medium">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discountPct > 0 && (
            <span className="text-[11px] font-black text-[#1F5C3A]">
              {discountPct}% off
            </span>
          )}
        </div>

        {/* Row 4: Clean single-line delivery microcopy */}
        <div className="text-[11px] font-bold text-[#1A1410]/70 truncate">
          {product.price >= FREE_SHIPPING_THRESHOLD_INR
            ? 'Free delivery'
            : 'Fast Kerala dispatch'}
        </div>
      </div>
    </Link>
  );
}
