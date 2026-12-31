'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { getProductSlug } from '@/lib/catalog';
import { formatINR } from '@/lib/pricing';
import { Star, Eye, Plus, Check, Sparkles } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  lang: 'en' | 'ml';
}

export default function ProductCard({ product, onSelect, onAddToCart, lang }: ProductCardProps) {
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div
      onClick={() => onSelect(product)}
      className="group relative rounded-2xl bg-[#FFFFFF] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] hover:shadow-[5px_5px_0px_#111827] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Top Header Pills + Framed Media Area */}
      <div className="bg-[#FAF8F0] border-b-2 border-[#111827] p-3 flex flex-col gap-2.5">
        {/* Top Pill Row: 360 VIEW & Discount */}
        <div className="flex items-center justify-between gap-2 min-h-[22px]">
          {product.is3dAvailable ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(product);
              }}
              className="px-2.5 py-0.5 rounded-full bg-[#1F5C3A] text-white border-2 border-[#111827] text-[10px] font-black tracking-wider flex items-center gap-1 shadow-[1.5px_1.5px_0px_#111827] cursor-pointer hover:bg-[#14462B] active:translate-y-[1px]"
              title="Inspect in 360° View"
            >
              <Eye className="w-3 h-3 text-[#FACC15]" />
              <span>360° VIEW</span>
            </button>
          ) : (
            <span />
          )}

          {product.discountPercent ? (
            <div className="px-2.5 py-0.5 rounded-full bg-[#FACC15] border-2 border-[#111827] font-black text-[#111827] text-[10px] shadow-[2px_2px_0px_#111827] hatke-badge-tilt font-hatke-body">
              -{product.discountPercent}% OFF
            </div>
          ) : null}
        </div>

        {/* Framed Product Photo with Hard Drop Shadow */}
        <div className="relative aspect-[4/3] w-full rounded-xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] overflow-hidden bg-[#FFFFFF]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>

        {/* Everyday Finds / Traditional Tag Pill */}
        {product.traditionalArtTag && (
          <div className="flex items-center">
            <div className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#111827] border-2 border-[#111827] text-[10px] font-black shadow-[1.5px_1.5px_0px_#111827] inline-flex items-center gap-1 font-hatke-body">
              <Sparkles className="w-2.5 h-2.5 text-[#1F5C3A]" />
              <span>{product.traditionalArtTag}</span>
            </div>
          </div>
        )}
      </div>

      {/* Details Container */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between font-hatke-body bg-[#FFFFFF]">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[9px] sm:text-[10px] uppercase font-black tracking-wider text-[#1F5C3A] truncate">
              {product.category}
            </span>
            <div className="flex items-center gap-0.5 sm:gap-1 text-[#FACC15] text-[10px] sm:text-xs font-black shrink-0">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#FACC15] text-[#111827]" />
              <span className="text-[#111827] font-bold">{product.rating}</span>
              <span className="hidden sm:inline text-[#111827]/50 font-mono font-normal">({product.reviewCount})</span>
            </div>
          </div>

          {/* Product Title */}
          <Link
            href={`/product/${getProductSlug(product)}`}
            onClick={(e) => e.stopPropagation()}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A] rounded"
          >
            <h3 className="text-xs sm:text-base font-black text-[#111827] group-hover:text-[#1F5C3A] transition-colors line-clamp-1 mb-1 font-hatke-title">
              {lang === 'ml' && product.nameMl ? product.nameMl : product.name}
            </h3>
          </Link>

          <p className="hidden sm:line-clamp-2 text-xs text-[#111827]/75 leading-relaxed font-medium">
            {lang === 'ml' && product.descriptionMl ? product.descriptionMl : product.description}
          </p>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-[#111827]/15 flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1 flex-wrap">
              <span className="text-sm sm:text-lg font-black text-[#111827] font-hatke-title">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-[10px] sm:text-xs text-[#111827]/50 line-through font-mono">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>
            <span className="hidden sm:block text-[10px] text-[#1F5C3A] font-bold">
              ETA at checkout
            </span>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`shrink-0 whitespace-nowrap min-h-[38px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full font-black text-[11px] sm:text-xs border-2 border-[#111827] transition-all flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A] ${
              added
                ? 'bg-[#1F5C3A] text-white shadow-[1px_1px_0px_#111827]'
                : 'bg-[#FACC15] text-[#111827] shadow-[2px_2px_0px_#111827] hover:bg-[#EAB308] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[0.5px_0.5px_0px_#111827]'
            }`}
            title="Add to Cart"
          >
            {added ? (
              <>
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                <span>{lang === 'ml' ? 'ചേർത്തു' : 'Added'}</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
                <span className="sm:hidden">{lang === 'ml' ? 'ചേർക്കുക' : 'Add'}</span>
                <span className="hidden sm:inline">{lang === 'ml' ? 'സഞ്ചിയിൽ' : 'Add to cart'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
