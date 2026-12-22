'use client';

import React, { useState } from 'react';
import { CategoryFolder, Product } from '@/lib/types';
import AthangudiTileBanner from '@/components/AthangudiTileBanner';

interface FolderCategoryNavProps {
  categories: CategoryFolder[];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onFilterCatalog?: (slug: string) => void;
  lang: 'en' | 'ml';
}

const cardImageTints = ['#FCE39D', '#D3E8C8', '#FCE39D'];

const badgeCycle = [
  { label: 'Popular', bg: '#1F5C3A', text: '#FFFFFF' },
  { label: 'Hot', bg: '#F5B731', text: '#111827' },
  { label: 'New', bg: '#1F5C3A', text: '#FFFFFF' },
];

export default function FolderCategoryNav({
  products,
  onSelectProduct,
  onFilterCatalog,
}: FolderCategoryNavProps) {
  const [activeTab, setActiveTab] = useState<'shop' | 'discovery'>('shop');

  // Shop tab: first 9 products; Discovery tab: 3D/featured or reversed slice of 9 products
  const shopProducts = products.slice(0, 9);
  const discoverySource = products.filter((p) => p.is3dAvailable || p.rating >= 4.7);
  const discoveryProducts = (discoverySource.length >= 6 ? discoverySource : [...products].reverse()).slice(0, 9);
  const displayedProducts = activeTab === 'shop' ? shopProducts : discoveryProducts;

  return (
    <section
      id="categories"
      className="relative py-10 sm:py-16 bg-[#FAF8F0] text-[#111827] border-b-2 border-[#111827] scroll-mt-24 select-none"
    >
      {/* Athangudi Indian Heritage Ribbon across top */}
      <div className="absolute top-0 left-0 right-0">
        <AthangudiTileBanner height={22} />
      </div>

      <div className="max-w-4xl mx-auto px-3 sm:px-6 pt-5 font-hatke-body">
        {/* Top Brand Intro matching Reference */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-3 mb-3">
            <img
              src="/hatke-wordmark.png"
              alt="Hatke"
              className="h-10 sm:h-14 w-auto object-contain"
            />
            <span className="inline-block -rotate-6 px-2.5 py-1 rounded-xl bg-[#FFFFFF] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-[11px] sm:text-xs font-black leading-none text-[#1F5C3A]">
              thoda
              <span className="block text-[#F59E0B]">hatke</span>
            </span>
          </div>

          <p className="text-xs sm:text-sm font-medium text-[#111827]/85 max-w-md leading-relaxed mb-4">
            Everyday Indian home &amp; living finds, thoughtfully curated for modern spaces, made to celebrate daily domestic rituals.
          </p>

          {/* 3 Feature Pill Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (onFilterCatalog) onFilterCatalog('all');
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3 py-1 rounded-full bg-[#1F5C3A] text-white border-2 border-[#111827] text-[10px] sm:text-xs font-black uppercase tracking-wide cursor-pointer"
            >
              INDIAN CRAFT
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className="px-3 py-1 rounded-full bg-[#F5B731] text-[#111827] border-2 border-[#111827] text-[10px] sm:text-xs font-black uppercase tracking-wide cursor-pointer"
            >
              EVERYDAY FINDS
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('discovery')}
              className="px-3 py-1 rounded-full bg-[#FFFFFF] text-[#1F5C3A] border-2 border-[#1F5C3A] text-[10px] sm:text-xs font-black uppercase tracking-wide cursor-pointer"
            >
              BUILT TO LAST
            </button>
          </div>
        </div>

        {/* Folder-Tabbed Showcase Card */}
        <div className="relative">
          {/* Top-Left Folder Tabs + Top-Right Scalloped Sticker */}
          <div className="flex items-end justify-between pr-2">
            <div className="flex items-end gap-1.5 pl-1">
              <button
                type="button"
                onClick={() => setActiveTab('shop')}
                className={`px-5 sm:px-7 py-2 rounded-t-xl border-2 border-b-0 border-[#111827] text-xs sm:text-sm font-black transition-colors cursor-pointer relative z-10 ${
                  activeTab === 'shop'
                    ? 'bg-[#FFFFFF] text-[#111827] -mb-[2px] pb-2.5'
                    : 'bg-[#F5B731] text-[#111827] hover:bg-[#FACC15]'
                }`}
              >
                Shop
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('discovery')}
                className={`px-5 sm:px-7 py-2 rounded-t-xl border-2 border-b-0 border-[#111827] text-xs sm:text-sm font-black transition-colors cursor-pointer relative z-10 ${
                  activeTab === 'discovery'
                    ? 'bg-[#FFFFFF] text-[#111827] -mb-[2px] pb-2.5'
                    : 'bg-[#F5B731] text-[#111827] hover:bg-[#FACC15]'
                }`}
              >
                Discovery
              </button>
            </div>

            {/* Fresh Finds Sticker Badge */}
            <div className="-mb-4 mr-1 sm:mr-3 z-20 rotate-6">
              <div className="w-13 h-13 sm:w-16 sm:h-16 rounded-full bg-[#1F5C3A] border-2 border-[#F5B731] shadow-[2px_2px_0px_#111827] flex flex-col items-center justify-center text-center leading-tight">
                <span className="text-[10px] sm:text-xs font-black text-[#FFFFFF]">fresh</span>
                <span className="text-[10px] sm:text-xs font-black text-[#F5B731]">finds</span>
              </div>
            </div>
          </div>

          {/* Main White Folder Container */}
          <div className="rounded-2xl rounded-tl-none border-2 border-[#111827] bg-[#FFFFFF] shadow-[5px_5px_0px_#111827] p-2.5 sm:p-5 relative z-0">
            <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
              {displayedProducts.map((prod, idx) => {
                const bgTint = cardImageTints[idx % cardImageTints.length];
                const badge = badgeCycle[idx % badgeCycle.length];
                const tags = (prod.tags && prod.tags.length > 0 ? prod.tags : [prod.category]).slice(0, 3);

                return (
                  <div
                    key={prod.id}
                    onClick={() => onSelectProduct(prod)}
                    className="group rounded-xl border border-[#111827] bg-[#FFFFFF] p-1.5 sm:p-2.5 cursor-pointer hover:shadow-[3px_3px_0px_#111827] hover:-translate-y-0.5 transition-all flex flex-col"
                  >
                    {/* Product Image Box */}
                    <div className="relative w-full aspect-[4/3] rounded-lg border border-[#111827]/20 overflow-hidden bg-[#FAF8F0] mb-1.5">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>

                    {/* Title & Price */}
                    <h3 className="text-[10px] sm:text-xs font-black text-[#111827] truncate leading-tight">
                      {prod.name}
                    </h3>
                    <p className="text-[10px] sm:text-xs font-black text-[#111827] mt-0.5 font-mono">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </p>

                    {/* Tiny Tag Pills */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded-full border border-[#111827]/60 text-[7px] sm:text-[9px] font-bold text-[#111827]/80 leading-none truncate max-w-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
