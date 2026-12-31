'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import CategoryStrip from '@/components/CategoryStrip';
import ProductCard from '@/components/ProductCard';
import CartDrawer from '@/components/CartDrawer';
import WishlistDrawer from '@/components/WishlistDrawer';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { getProductSlug } from '@/lib/catalog';
import { CartItem, Product } from '@/lib/types';
import { Sparkles, ArrowRight, Eye } from 'lucide-react';

export default function ShopPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [onlyUnder499, setOnlyUnder499] = useState(false);
  const [only3D, setOnly3D] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState<'en' | 'ml'>('en');

  useEffect(() => {
    try {
      sessionStorage.setItem('hatke_entered', '1');
      document.cookie = 'hatke_entered=1; max-age=604800; path=/';
      const savedCart = localStorage.getItem('hatke_cart');
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWishlist = localStorage.getItem('hatke_wishlist');
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      if (q) setSearchQuery(q);
    } catch {
      // ignore storage errors
    }

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products?.length) setProducts(data.products);
      })
      .catch(() => {});
  }, []);

  const syncCart = (next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem('hatke_cart', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddToCart = (product: Product) => {
    const existing = cart.find((i) => i.product.id === product.id);
    const next = existing
      ? cart.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
      : [...cart, { product, quantity: 1 }];
    syncCart(next);
    setIsCartOpen(true);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) return false;
      if (onlyUnder499 && p.price > 499) return false;
      if (only3D && !p.is3dAvailable) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.name} ${p.description} ${p.category} ${(p.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, selectedCategory, onlyUnder499, only3D, searchQuery]);

  const handleApplyPromo = (code: string) => {
    const norm = code.trim().toUpperCase();
    if (norm === 'HATKE15') {
      setAppliedDiscount(15);
      return true;
    }
    if (norm === 'KERALA10') {
      setAppliedDiscount(10);
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410]">
      <Navbar
        cart={cart}
        wishlist={wishlist}
        products={products}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onSelectProduct={(p) => router.push(`/product/${getProductSlug(p)}`)}
        onSearch={setSearchQuery}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ml' : 'en'))}
        initialVisible={true}
      />

      {/* Above-the-fold Trust Strip */}
      <div className="bg-[#1F5C3A] text-[#F6F2E9] border-b-2 border-[#1A1410] px-4 py-2 text-center text-xs sm:text-sm font-bold">
        UPI &amp; COD Available • Free Delivery ₹999+ (₹99 under ₹999) • 7-Day Easy Returns
      </div>

      <CategoryStrip
        activeSlug={selectedCategory}
        onlyUnder499={onlyUnder499}
        only3D={only3D}
        lang={lang}
        onSelectCategory={(slug, opts) => {
          setSelectedCategory(slug);
          setOnlyUnder499(Boolean(opts?.under499));
          setOnly3D(Boolean(opts?.is3d));
        }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Compact Hero + Optional 3D Bazaar Banner */}
        <div className="rounded-3xl bg-[#FFFFFF] border-2 border-[#1A1410] shadow-[5px_5px_0px_#1A1410] p-5 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4A62A] border border-[#1A1410] text-[11px] font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Kerala-First Desi Bazaar
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-hatke-title text-[#1A1410]">
              Everyday Indian Finds, Built to Last
            </h1>
            <p className="text-xs sm:text-sm font-medium text-[#1A1410]/75 max-w-xl">
              Save an instant ₹50 on every Prepaid UPI order. Transparent pincode delivery dates shown before you pay.
            </p>
          </div>
          <Link
            href="/?replay3d=1"
            onClick={() => {
              try {
                sessionStorage.removeItem('hatke_entered');
              } catch {}
            }}
            className="shrink-0 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] text-xs sm:text-sm font-black inline-flex items-center gap-2 hover:bg-[#14462B]"
          >
            <Eye className="w-4 h-4 text-[#F4A62A]" />
            Step Inside Hatke Bazaar 3D
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Product Grid */}
        <section id="products">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-black font-hatke-title">
              {selectedCategory === 'all' && !onlyUnder499 && !only3D
                ? `All Curated Finds (${filteredProducts.length})`
                : `Filtered Finds (${filteredProducts.length})`}
            </h2>
            {(selectedCategory !== 'all' || onlyUnder499 || only3D || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setOnlyUnder499(false);
                  setOnly3D(false);
                  setSearchQuery('');
                }}
                className="min-h-[44px] px-3 text-xs font-black text-[#1F5C3A] underline"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(p) => router.push(`/product/${getProductSlug(p)}`)}
                onAddToCart={handleAddToCart}
                lang={lang}
              />
            ))}
          </div>
        </section>
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={(id, qty) => {
          if (qty <= 0) {
            syncCart(cart.filter((i) => i.product.id !== id));
          } else {
            syncCart(cart.map((i) => (i.product.id === id ? { ...i, quantity: qty } : i)));
          }
        }}
        onRemoveItem={(id) => syncCart(cart.filter((i) => i.product.id !== id))}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          router.push('/checkout');
        }}
        appliedDiscount={appliedDiscount}
        onApplyPromo={handleApplyPromo}
        lang={lang}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        products={products}
        wishlist={wishlist}
        onRemoveWishlist={(id) => {
          const next = wishlist.filter((x) => x !== id);
          setWishlist(next);
          try {
            localStorage.setItem('hatke_wishlist', JSON.stringify(next));
          } catch {}
        }}
        onSelectProduct={(p) => {
          setIsWishlistOpen(false);
          router.push(`/product/${getProductSlug(p)}`);
        }}
        onAddToCart={(p) => {
          handleAddToCart(p);
          setIsWishlistOpen(false);
        }}
        lang={lang}
      />

      <Footer />
    </div>
  );
}
