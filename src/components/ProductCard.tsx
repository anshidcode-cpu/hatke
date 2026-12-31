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

function getBadgeStyle(product: Product): { label: string; isMango: boolean } {
  const raw = (product.badge || '').toUpperCase();
  if (raw.includes('HOT')) return { label: 'HOT', isMango: true };
  if (raw.includes('NEW')) return { label: 'NEW', isMango: true };
  if (raw.includes('POPULAR') || product.isFeatured) return { label: 'POPULAR', isMango: false };
  if ((product.discountPercent || 0) >= 30) return { label: 'HOT', isMango: true };
  return { label: 'POPULAR', isMango: false };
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

  const badge = getBadgeStyle(product);

  return (
    <Link
      href={`/product/${getProductSlug(product)}`}
      className="group rounded-2xl bg-[#FFFFFF] border-2 border-[#1A1410] p-2.5 sm:p-3 flex flex-col transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A]"
    >
      {/* Inner Photo Frame: 2px black border + 4px 4px 0 #1A1410 hard offset drop shadow */}
      <div className="relative aspect-[4/3] w-full rounded-xl bg-[#FAF8F0] border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />

        {/* Top-Left CSS Pill Badge (POPULAR / HOT / NEW — zero % OFF duplication) */}
        <span
          className={`absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide border border-[#1A1410] leading-tight ${
            badge.isMango
              ? 'bg-[#F4A62A] text-[#1A1410]'
              : 'bg-[#1F5C3A] text-[#F6F2E9]'
          }`}
        >
          {badge.label}
        </span>

        {/* Top-Right Circular White Wishlist Heart */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#FFFFFF] border-[1.5px] border-[#1A1410] flex items-center justify-center text-[#1A1410] hover:bg-[#F4A62A] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlisted ? 'fill-[#1F5C3A] text-[#1F5C3A]' : 'text-[#1A1410]'
            }`}
          />
        </button>
      </div>

      {/* Below Photo Frame (left-aligned, 8px spacing rhythm) */}
      <div className="mt-3 space-y-2 font-hatke-body">
        {/* Row 1: Bold 1-line title */}
        <h3 className="text-sm sm:text-base font-black text-[#1A1410] group-hover:text-[#1F5C3A] transition-colors line-clamp-1 font-hatke-title leading-snug">
          {product.name}
        </h3>

        {/* Row 2: Price + MRP + % OFF */}
        <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums leading-none">
          <span className="text-sm sm:text-base font-black text-[#1A1410]">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] sm:text-xs line-through text-[#1A1410]/50 font-semibold">
              {formatINR(product.originalPrice)}
            </span>
          )}
          {discountPct > 0 && (
            <span className="text-[11px] sm:text-xs font-black text-[#1F5C3A]">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Row 3: Rating pill + count + delivery cue */}
        <div className="flex items-center gap-1.5 text-[11px] leading-none whitespace-nowrap overflow-hidden">
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#1F5C3A] text-[#FFFFFF] text-[10px] font-black tabular-nums shrink-0">
            <span>{product.rating.toFixed(1)}</span>
            <Star className="w-2.5 h-2.5 fill-[#F4A62A] text-[#F4A62A]" />
          </span>
          <span className="font-semibold text-[#1A1410]/60 tabular-nums shrink-0">
            ({product.reviewCount})
          </span>
          <span className="font-bold text-[#1A1410]/80 truncate">
            {product.price >= FREE_SHIPPING_THRESHOLD_INR ? (
              'Free delivery'
            ) : (
              <>
                <span className="sm:hidden">Fast ship</span>
                <span className="hidden sm:inline">Kerala dispatch</span>
              </>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
