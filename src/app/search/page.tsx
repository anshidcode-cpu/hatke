'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { markHatkeEntered } from '@/lib/hatke-client-store';
import { Search } from 'lucide-react';

function SearchResultsInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);

  useEffect(() => {
    markHatkeEntered();
    setQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialProducts;
    return initialProducts.filter((p) => {
      const hay = `${p.name} ${p.category} ${p.description} ${(p.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar onSearch={setQuery} initialVisible={true} />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4">
          <div className="flex items-center gap-2.5">
            <Search className="w-5 h-5 text-[#1F5C3A]" />
            <div>
              <h1 className="text-base sm:text-xl font-black font-hatke-title">
                {query.trim() ? `Results for "${query.trim()}"` : 'Search All Shokh Finds'}
              </h1>
              <p className="text-xs font-bold text-[#1A1410]/70">{results.length} matching products</p>
            </div>
          </div>
          <Link href="/shop" className="text-xs font-black text-[#1F5C3A] hover:underline">
            ← Back to Shop
          </Link>
        </div>

        {results.length > 0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border-2 border-[#111827] p-8 text-center space-y-3">
            <p className="text-base font-black">No products matched &ldquo;{query}&rdquo;</p>
            <p className="text-xs text-[#1A1410]/70">
              Try searching for Masala Dabba, Chai Flask, Brass Diya, or Spice Jars.
            </p>
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center px-5 rounded-full bg-[#1F5C3A] text-white border-2 border-[#111827] text-xs font-black"
            >
              Browse All Finds
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F2E9] p-8 text-center font-black text-sm">Loading search...</div>}>
      <SearchResultsInner />
    </Suspense>
  );
}
