'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import CategoryStrip from '@/components/CategoryStrip';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { markHatkeEntered } from '@/lib/hatke-client-store';
import { Product } from '@/lib/types';
import { ArrowRight, Sparkles, Eye } from 'lucide-react';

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

  const comboProducts = products.slice(0, 4);
  const trendingProducts = products.slice(4);

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar products={products} initialVisible={true} />

      <CategoryStrip />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6">
        {/* Clean Single Hero Banner (Leaf Green Primary CTA) */}
        <section className="rounded-3xl bg-[#FFFFFF] border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4A62A] border border-[#111827] text-[11px] font-black uppercase tracking-wider text-[#1A1410]">
              <Sparkles className="w-3.5 h-3.5" />
              Har cheez, thoda hatke
            </span>
            <h1 className="text-2xl sm:text-4xl font-black font-hatke-title text-[#1A1410] leading-tight">
              Everyday Indian Finds, Honest Prices
            </h1>
            <p className="text-xs sm:text-sm font-medium text-[#1A1410]/80 max-w-prose">
              Save an instant ₹50 on every Prepaid UPI order. Live pincode delivery dates shown before you pay.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/categories"
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-xs sm:text-sm font-black inline-flex items-center gap-2 hover:bg-[#14462B]"
              >
                Explore Categories
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/?replay=1"
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#F6F2E9] text-[#1A1410] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-xs sm:text-sm font-black inline-flex items-center gap-2 hover:bg-[#FCE3B0]"
              >
                <Eye className="w-4 h-4 text-[#1F5C3A]" />
                Step Inside Hatke Bazaar 3D
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {products.slice(0, 2).map((feat) => (
              <div
                key={feat.id}
                className="rounded-2xl bg-[#FAF8F0] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-2.5"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#111827] bg-white mb-2">
                  <img src={feat.image} alt={feat.name} className="w-full h-full object-cover" />
                </div>
                <div className="text-xs font-black truncate">{feat.name}</div>
                <div className="text-xs font-black text-[#1F5C3A]">
                  ₹{feat.price.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Thin Trust Strip */}
        <div className="rounded-2xl bg-[#1F5C3A] text-[#F6F2E9] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] px-4 py-2.5 text-center text-xs sm:text-sm font-bold">
          UPI &amp; COD • Free Delivery ₹999+ • 7-Day Returns
        </div>

        {/* Section 1: Best-Selling Combos */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-2xl font-black font-hatke-title text-[#1A1410]">
              Best-Selling Combos
            </h2>
            <Link
              href="/category/combos"
              className="min-h-[44px] inline-flex items-center gap-1 text-xs font-black text-[#1F5C3A] hover:underline"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {comboProducts.map((product) => (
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
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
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
