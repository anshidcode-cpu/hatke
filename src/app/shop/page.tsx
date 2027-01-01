'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import CategoryStrip from '@/components/CategoryStrip';
import AthangudiTileBanner from '@/components/AthangudiTileBanner';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { markHatkeEntered } from '@/lib/hatke-client-store';
import { Product } from '@/lib/types';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  useEffect(() => {
    markHatkeEntered();
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products?.length) setProducts(data.products);
      })
      .catch(() => {});
  }, []);

  const featuredProducts = products.slice(0, 2);
  const popularProducts = products.slice(0, 4);
  const trendingProducts = products.slice(4, 8);

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar products={products} initialVisible={true} />

      <CategoryStrip />

      {/* Open Coconut Hero Zone (2-col split on desktop, left-aligned stack on mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col items-start">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4A62A] border border-[#1A1410] text-xs font-hatke-label font-bold uppercase tracking-wider text-[#1A1410] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              HAR CHEEZ, THODA SHOKH
            </span>
            <h1 className="text-[28px] lg:text-[40px] font-black font-hatke-title text-[#1A1410] leading-[1.1] tracking-[-0.02em]">
              Everyday Indian Finds, Honest Prices
            </h1>
            <p className="mt-3 text-sm sm:text-[15px] font-medium text-[#1A1410]/85 leading-[1.5] max-w-[42ch]">
              Save an instant ₹50 on every Prepaid UPI order. Live pincode delivery dates shown before you pay.
            </p>
            <div className="mt-4 w-full lg:w-auto">
              <Link
                href="/?replay=1"
                style={{
                  WebkitTapHighlightColor: 'transparent',
                  boxShadow: '3px 3px 0px #F3C878, 4px 4px 0px #1A1410',
                }}
                className="w-full lg:w-auto inline-flex flex-col items-center justify-center gap-1 rounded-3xl bg-[#F4A62A] text-[#1F5C3A] border border-[#1A1410] px-8 py-3.5 min-h-[56px] hover:bg-[#f7b74c] active:translate-x-[2px] active:translate-y-[2px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A]"
              >
                <span className="text-[25px] sm:text-[27px] font-hatke-utsav-fill font-normal leading-none text-[#1F5C3A]">
                  Unfold the story
                </span>
                <span className="text-xs font-hatke-label font-bold uppercase tracking-wider text-[#1A1410] leading-none">
                  INTERACTIVE 3D
                </span>
              </Link>
            </div>
          </div>

          <div className="hidden lg:grid lg:col-span-5 lg:grid-cols-2 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Full-Width Real Kasavu Pattern Divider */}
      <AthangudiTileBanner height={28} className="my-4 sm:my-6" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 space-y-6">
        {/* Mobile Hero Product Row (pure Coconut background, no wrapper tray) */}
        <section className="grid grid-cols-2 gap-3 lg:hidden">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>

        {/* Thin Trust Strip */}
        <div className="rounded-2xl bg-[#1F5C3A] text-[#F6F2E9] border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] px-4 py-2.5 text-center text-xs sm:text-sm font-bold">
          UPI &amp; COD • Free Delivery ₹999+ • 7-Day Returns
        </div>

        {/* Section 1: Most Popular Finds */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-2xl font-black font-hatke-title text-[#1A1410]">
              Most Popular Finds
            </h2>
            <Link
              href="/category/kitchen"
              className="min-h-[44px] inline-flex items-center gap-1 text-xs font-black text-[#1F5C3A] hover:underline"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {popularProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* Section 2: Trending Everyday Finds */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-2xl font-black font-hatke-title text-[#1A1410]">
              Trending Everyday Finds
            </h2>
            <Link
              href="/categories"
              className="min-h-[44px] inline-flex items-center gap-1 text-xs font-black text-[#1F5C3A] hover:underline"
            >
              All Categories
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
            {trendingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
