'use client';

import React, { Suspense, use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import CategoryStrip from '@/components/CategoryStrip';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { markHatkeEntered } from '@/lib/hatke-client-store';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';

const TITLES: Record<string, string> = {
  kitchen: 'Kitchen & Cookware',
  home: 'Home & Decor',
  gadgets: 'Everyday Gadgets',
  storage: 'Smart Storage & Organizers',
  combos: 'Best-Selling Combos',
  'under-499': 'Steal Finds Under ₹499',
  '3d-ready': '360° Interactive Finds',
};

function CategoryListingInner({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [under499Only, setUnder499Only] = useState(slug === 'under-499');

  useEffect(() => {
    markHatkeEntered();
  }, []);

  const items = useMemo(() => {
    let list = initialProducts;
    if (slug === 'kitchen') list = initialProducts.filter((p) => p.categorySlug === 'kitchen');
    else if (slug === 'home') list = initialProducts.filter((p) => p.categorySlug === 'home');
    else if (slug === 'storage') {
      list = initialProducts.filter((p) =>
        `${p.name} ${p.description} ${(p.tags || []).join(' ')}`.toLowerCase().match(/jar|basket|rack|caddy|dabba/)
      );
    } else if (slug === 'gadgets') {
      list = initialProducts.filter((p) =>
        `${p.name} ${p.description}`.toLowerCase().match(/flask|caddy|rack|hook/)
      );
    } else if (slug === '3d-ready') {
      list = initialProducts.filter((p) => p.is3dAvailable);
    }

    if (under499Only) {
      list = list.filter((p) => p.price <= 499);
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [slug, sortBy, under499Only]);

  const title = TITLES[slug] || 'Curated Finds';

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar initialVisible={true} />
      <CategoryStrip activeSlug={slug} />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4">
        {/* Sticky Sort & Filter Bar */}
        <div className="sticky top-[100px] md:top-[68px] z-20 bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/shop"
              className="w-9 h-9 rounded-xl bg-[#F6F2E9] border border-[#111827] flex items-center justify-center shrink-0"
              aria-label="Back to Shop"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-black font-hatke-title truncate">{title}</h1>
              <p className="text-[11px] font-bold text-[#1A1410]/65">{items.length} products</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUnder499Only((v) => !v)}
              className={`min-h-[40px] px-3 rounded-full border-2 border-[#111827] text-xs font-black cursor-pointer ${
                under499Only ? 'bg-[#F4A62A] text-[#1A1410]' : 'bg-[#F6F2E9] text-[#1A1410]'
              }`}
            >
              Under ₹499
            </button>
            <label className="inline-flex items-center gap-1.5 bg-[#F6F2E9] border-2 border-[#111827] rounded-full px-3 min-h-[40px] text-xs font-black">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#1F5C3A]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent font-black focus:outline-none cursor-pointer"
              >
                <option value="featured">Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
          </div>
        </div>

        {/* Uniform Product Grid */}
        {items.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border-2 border-[#111827] p-8 text-center space-y-3">
            <p className="text-sm font-black">No items match this filter.</p>
            <button
              type="button"
              onClick={() => setUnder499Only(false)}
              className="min-h-[44px] px-5 rounded-full bg-[#1F5C3A] text-white border-2 border-[#111827] text-xs font-black"
            >
              Show All in {title}
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function CategoryListingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F2E9] p-8 text-center font-black text-sm">Loading category...</div>}>
      <CategoryListingInner params={params} />
    </Suspense>
  );
}
