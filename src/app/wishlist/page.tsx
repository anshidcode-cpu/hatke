'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { getProductSlug } from '@/lib/catalog';
import { formatINR } from '@/lib/pricing';
import {
  addItemToCart,
  getWishlist,
  markHatkeEntered,
  toggleWishlistId,
} from '@/lib/hatke-client-store';
import { Heart, ShoppingCart, Trash2, ArrowLeft } from 'lucide-react';

export default function WishlistPage() {
  const router = useRouter();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    markHatkeEntered();
    const sync = () => setWishlistIds(getWishlist());
    sync();
    window.addEventListener('hatke-store-sync', sync);
    return () => window.removeEventListener('hatke-store-sync', sync);
  }, []);

  const savedProducts = initialProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar initialVisible={true} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-6 h-6 text-[#1F5C3A] fill-[#1F5C3A]" />
            <h1 className="text-xl sm:text-3xl font-black font-hatke-title">
              My Wishlist ({savedProducts.length})
            </h1>
          </div>
          <Link href="/shop" className="text-xs font-black text-[#1F5C3A] inline-flex items-center gap-1 min-h-[44px]">
            <ArrowLeft className="w-4 h-4" />
            Shop
          </Link>
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-8 text-center space-y-4">
            <h2 className="text-lg font-black">Your Wishlist is Empty</h2>
            <p className="text-xs sm:text-sm text-[#1A1410]/70">
              Tap the heart icon on any find to save it here for later.
            </p>
            <Link
              href="/shop"
              className="inline-flex min-h-[44px] items-center px-6 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#111827] text-xs font-black"
            >
              Explore Hatke Finds →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] overflow-hidden flex flex-col"
              >
                <Link href={`/product/${getProductSlug(p)}`} className="aspect-[4/3] bg-[#FAF8F0] border-b-2 border-[#111827]">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                </Link>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <Link href={`/product/${getProductSlug(p)}`} className="text-sm font-black hover:text-[#1F5C3A] line-clamp-2">
                      {p.name}
                    </Link>
                    <div className="text-base font-black text-[#1F5C3A] mt-1">{formatINR(p.price)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        addItemToCart(p, 1);
                        router.push('/cart');
                      }}
                      className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#1F5C3A] text-white border-2 border-[#111827] text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlistId(p.id)}
                      aria-label="Remove from wishlist"
                      className="w-11 h-11 rounded-xl bg-[#F6F2E9] border-2 border-[#111827] flex items-center justify-center text-[#111827] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
