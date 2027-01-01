'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { getProductSlug } from '@/lib/catalog';
import { formatINR } from '@/lib/pricing';
import { markHatkeEntered } from '@/lib/hatke-client-store';
import {
  UtensilsCrossed,
  Home,
  Cpu,
  Archive,
  Layers,
  Tag,
  Eye,
  ArrowRight,
} from 'lucide-react';

const CATEGORY_LIST = [
  { slug: 'kitchen', label: 'Kitchen', desc: 'Masala dabbas, chai flasks & spice racks', icon: UtensilsCrossed, tint: '#D5E6B5' },
  { slug: 'home', label: 'Home & Decor', desc: 'Brass diyas, wall hooks & teak organizers', icon: Home, tint: '#FCE3B0' },
  { slug: 'gadgets', label: 'Gadgets', desc: 'Clever desk & daily utility tools', icon: Cpu, tint: '#CFE0F5' },
  { slug: 'storage', label: 'Storage', desc: 'Airtight jars, baskets & space savers', icon: Archive, tint: '#F6F2E9' },
  { slug: 'combos', label: 'Combos', desc: 'Curated value bundles & gift sets', icon: Layers, tint: '#F4A62A' },
  { slug: 'under-499', label: 'Under ₹499', desc: 'Pocket-friendly everyday picks', icon: Tag, tint: '#DCFCE7' },
  { slug: '3d-ready', label: '360° Ready', desc: 'Inspect in interactive 3D', icon: Eye, tint: '#FEF08A' },
  { slug: 'all', label: 'All Finds', desc: 'Browse the complete Shokh catalog', icon: Layers, tint: '#F6F2E9' },
];

function filterBySlug(slug: string) {
  if (slug === 'all') return initialProducts;
  if (slug === 'kitchen') return initialProducts.filter((p) => p.categorySlug === 'kitchen');
  if (slug === 'home') return initialProducts.filter((p) => p.categorySlug === 'home');
  if (slug === 'storage') {
    return initialProducts.filter((p) =>
      `${p.name} ${p.description} ${(p.tags || []).join(' ')}`.toLowerCase().match(/jar|basket|rack|caddy|dabba/)
    );
  }
  if (slug === 'gadgets') {
    return initialProducts.filter((p) =>
      `${p.name} ${p.description}`.toLowerCase().match(/flask|caddy|rack|hook/)
    );
  }
  if (slug === 'under-499') return initialProducts.filter((p) => p.price <= 499);
  if (slug === '3d-ready') return initialProducts.filter((p) => p.is3dAvailable);
  return initialProducts.slice(0, 6);
}

export default function CategoriesPage() {
  const [selectedSlug, setSelectedSlug] = useState('kitchen');

  useEffect(() => {
    markHatkeEntered();
  }, []);

  const activeCategory = CATEGORY_LIST.find((c) => c.slug === selectedSlug) || CATEGORY_LIST[0];
  const previewProducts = filterBySlug(selectedSlug);

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar initialVisible={true} />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-3xl font-black font-hatke-title">All Categories</h1>
          <Link href="/shop" className="text-xs font-black text-[#1F5C3A] hover:underline min-h-[44px] inline-flex items-center">
            ← Back to Shop
          </Link>
        </div>

        {/* Mobile Flipkart-Style 2-Pane Category Browser */}
        <div className="grid grid-cols-12 gap-3 md:hidden bg-white rounded-2xl border-2 border-[#111827] shadow-[4px_4px_0px_#111827] overflow-hidden min-h-[440px]">
          <div className="col-span-4 bg-[#FAF8F0] border-r-2 border-[#111827] divide-y divide-[#111827]/15">
            {CATEGORY_LIST.map((cat) => {
              const Icon = cat.icon;
              const active = selectedSlug === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedSlug(cat.slug)}
                  className={`w-full px-2 py-3.5 flex flex-col items-center gap-1.5 text-center transition-colors ${
                    active ? 'bg-white border-l-4 border-l-[#1F5C3A] text-[#1F5C3A] font-black' : 'font-bold text-[#1A1410]/80'
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl border border-[#111827] flex items-center justify-center"
                    style={{ backgroundColor: cat.tint }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] leading-tight">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="col-span-8 p-3 space-y-3">
            <div className="flex items-center justify-between border-b border-[#111827]/15 pb-2">
              <div>
                <h2 className="text-sm font-black">{activeCategory.label}</h2>
                <p className="text-[10px] text-[#1A1410]/70">{activeCategory.desc}</p>
              </div>
              <Link
                href={`/category/${activeCategory.slug}`}
                className="shrink-0 px-2.5 py-1 rounded-full bg-[#F4A62A] border border-[#111827] text-[10px] font-black"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {previewProducts.slice(0, 6).map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${getProductSlug(p)}`}
                  className="rounded-xl border border-[#111827] bg-[#FAF8F0] p-1.5 flex flex-col gap-1"
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-white border border-[#111827]/20">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-[10px] font-black line-clamp-1">{p.name}</div>
                  <div className="text-[10px] font-black text-[#1F5C3A]">{formatINR(p.price)}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Grid Category Directory */}
        <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 gap-5">
          {CATEGORY_LIST.map((cat) => {
            const Icon = cat.icon;
            const count = filterBySlug(cat.slug).length;
            return (
              <Link
                key={cat.slug}
                href={cat.slug === 'all' ? '/shop' : `/category/${cat.slug}`}
                className="group rounded-3xl bg-white border-2 border-[#111827] shadow-[4px_4px_0px_#111827] hover:shadow-[6px_6px_0px_#111827] hover:-translate-y-0.5 transition-all p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-12 h-12 rounded-2xl border-2 border-[#111827] flex items-center justify-center shadow-[2px_2px_0px_#111827]"
                    style={{ backgroundColor: cat.tint }}
                  >
                    <Icon className="w-6 h-6 text-[#1A1410]" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F6F2E9] border border-[#111827] text-[10px] font-black">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-black font-hatke-title group-hover:text-[#1F5C3A]">
                    {cat.label}
                  </h2>
                  <p className="text-xs font-medium text-[#1A1410]/70 mt-1">{cat.desc}</p>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-black text-[#1F5C3A]">
                  <span>Browse {cat.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
