'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import HeroSection, { HeroProgressInfo } from '@/components/HeroSection';
import EditorialMoodsSection from '@/components/EditorialMoodsSection';
import EditorialCollectionsSection from '@/components/EditorialCollectionsSection';
import ScrollReveal from '@/components/ScrollReveal';
import ProductCard from '@/components/ProductCard';
import ProductDetailModal from '@/components/ProductDetailModal';
import CartDrawer from '@/components/CartDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import Footer from '@/components/Footer';
import WishlistDrawer from '@/components/WishlistDrawer';
import { Product, CategoryFolder, CartItem, Order } from '@/lib/types';
import { initialCategories, initialProducts } from '@/lib/seed-data';
import { Sparkles, Eye, ShieldCheck, Grid, ShoppingBag, ArrowUp } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<CategoryFolder[]>(initialCategories);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('all');
  const [only3D, setOnly3D] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [lang, setLang] = useState<'en' | 'ml'>('en');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const navbarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch('/api/products').catch(() => null),
          fetch('/api/categories').catch(() => null),
        ]);
        if (prodRes?.ok) {
          const prodData = await prodRes.json();
          if (prodData.products) setProducts(prodData.products);
        }
        if (catRes?.ok) {
          const catData = await catRes.json();
          if (catData.categories) setCategories(catData.categories);
        }
      } catch (err) {
        console.warn('Operating with bundled seed data:', err);
      }
    }
    loadData();

    try {
      const savedCart = localStorage.getItem('hatke_cart');
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem('hatke_wishlist');
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // ignore
    }

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    if (typeof window !== 'undefined' && window.scrollY > window.innerHeight * 1.2) {
      if (navbarRef.current) {
        navbarRef.current.style.opacity = '1';
        navbarRef.current.style.pointerEvents = 'auto';
        navbarRef.current.style.transform = 'translateY(0px)';
      }
    }

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const updateCartState = (newCart: CartItem[]) => {
    setCart(newCart);
    try {
      localStorage.setItem('hatke_cart', JSON.stringify(newCart));
    } catch {
      // ignore
    }
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    let updated: CartItem[];
    if (existingIndex > -1) {
      updated = [...cart];
      updated[existingIndex].quantity += quantity;
    } else {
      updated = [...cart, { product, quantity }];
    }
    updateCartState(updated);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    const updated = cart.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    updateCartState(updated);
  };

  const handleRemoveItem = (productId: string) => {
    const updated = cart.filter((item) => item.product.id !== productId);
    updateCartState(updated);
  };

  const handleToggleWishlist = (productId: string) => {
    let next: string[];
    if (wishlist.includes(productId)) {
      next = wishlist.filter((id) => id !== productId);
    } else {
      next = [...wishlist, productId];
    }
    setWishlist(next);
    try {
      localStorage.setItem('hatke_wishlist', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleApplyPromo = (code: string) => {
    if (code.trim().toUpperCase() === 'HATKE15') {
      setAppliedDiscount(15);
      return true;
    }
    return false;
  };

  const handleBuyNow = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (_order: Order) => {
    updateCartState([]);
  };

  const handleHeroProgressUpdate = useCallback(
    ({ progress, isExited }: HeroProgressInfo) => {
      const exitStart = 0.75;
      const fade = progress > exitStart ? Math.min(1, (progress - exitStart) / (0.96 - exitStart)) : 0;
      const easeFade = fade < 0.5 ? 2 * fade * fade : 1 - Math.pow(-2 * fade + 2, 2) / 2;

      if (navbarRef.current) {
        if (isExited || progress >= 0.95) {
          navbarRef.current.style.opacity = '1';
          navbarRef.current.style.pointerEvents = 'auto';
          navbarRef.current.style.transform = 'translateY(0px)';
        } else {
          navbarRef.current.style.opacity = String(easeFade);
          navbarRef.current.style.pointerEvents = easeFade > 0.4 ? 'auto' : 'none';
          navbarRef.current.style.transform = `translateY(${(1 - easeFade) * -12}px)`;
        }
      }
    },
    []
  );

  const filteredProducts = products.filter((prod) => {
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.nameMl && prod.nameMl.toLowerCase().includes(searchQuery.toLowerCase())) ||
      prod.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedFilterCategory === 'all' ||
      prod.categorySlug === selectedFilterCategory ||
      (selectedFilterCategory === 'kitchen' && (prod.categorySlug === 'kitchen-cookware' || prod.category.toLowerCase().includes('cookware') || prod.category.toLowerCase().includes('kitchen'))) ||
      (selectedFilterCategory === 'tech' && (prod.categorySlug === 'cyber-audio' || prod.categorySlug === 'computing-workspace' || prod.categorySlug === 'smart-mobility' || prod.category.toLowerCase().includes('gadget') || prod.category.toLowerCase().includes('audio'))) ||
      (selectedFilterCategory === 'kids' && (prod.categorySlug === 'kids-nursery' || prod.category.toLowerCase().includes('kids') || prod.category.toLowerCase().includes('toy'))) ||
      (selectedFilterCategory === 'home' && (prod.categorySlug === 'home-appliances' || prod.categorySlug === 'ambient-living' || prod.categorySlug === 'modern-sanitation' || prod.category.toLowerCase().includes('home') || prod.category.toLowerCase().includes('appliances')));

    const matches3D = !only3D || prod.is3dAvailable;

    return matchesSearch && matchesCategory && matches3D;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
  });

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] flex flex-col font-hatke-body">
      {/* Top Navigation Bar */}
      <Navbar
        ref={navbarRef}
        cart={cart}
        wishlist={wishlist}
        products={products}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onSearch={setSearchQuery}
        lang={lang}
        onToggleLang={() => setLang(lang === 'en' ? 'ml' : 'en')}
        initialVisible={Boolean(selectedProduct)}
      />

      <main className="flex-1 relative">
        {/* 1. Fullscreen Hero Section */}
        <HeroSection lang={lang} onProgressUpdate={handleHeroProgressUpdate} />

        {/* 2. Store Content in Clean Editorial Theme */}
        <div id="store-content" className="relative z-10 bg-[#F6F2E9]">
          {/* Editorial Six Moods Archways + Fanned Tilted Cards */}
          <ScrollReveal>
            <EditorialMoodsSection
              categories={categories}
              products={products}
              onSelectCategory={(slug) => setSelectedFilterCategory(slug)}
              onSelectProduct={(p) => setSelectedProduct(p)}
              lang={lang}
            />
          </ScrollReveal>

          {/* Editorial New Arrivals, Best Sellers, Dark Signature Split & Change-Look Spotlight */}
          <div id="products" className="scroll-mt-20">
            <ScrollReveal delay={100}>
              <EditorialCollectionsSection
                products={products}
                wishlist={wishlist}
                onToggleWishlist={(id) => {
                  const updated = wishlist.includes(id)
                    ? wishlist.filter((w) => w !== id)
                    : [...wishlist, id];
                  setWishlist(updated);
                  try {
                    localStorage.setItem('hatke_wishlist', JSON.stringify(updated));
                  } catch {
                    // ignore
                  }
                }}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onAddToCart={(p, q) => handleAddToCart(p, q || 1)}
                onFilterCategory={(slug) => setSelectedFilterCategory(slug)}
                lang={lang}
              />
            </ScrollReveal>
          </div>

          {/* Footer */}
          <Footer
            lang={lang}
            onSelectCategory={(slug) => {
              setSelectedFilterCategory(slug);
              document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </div>
      </main>

      {/* Floating Back to Top Button */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-[#FACC15] text-[#111827] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] hover:bg-[#EAB308] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer flex items-center gap-1.5 text-xs font-black animate-fadeIn"
          title="Back to Top"
        >
          <ArrowUp className="w-4 h-4 stroke-[3]" />
          <span className="hidden sm:inline font-hatke-body">{lang === 'ml' ? 'മുകളിലേക്ക്' : 'Top'}</span>
        </button>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        allProducts={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, q) => handleAddToCart(p, q)}
        onBuyNow={(p, q) => handleBuyNow(p, q)}
        lang={lang}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        appliedDiscount={appliedDiscount}
        onApplyPromo={handleApplyPromo}
        lang={lang}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        products={products}
        onAddToCart={(p) => handleAddToCart(p, 1)}
        onRemoveWishlist={handleToggleWishlist}
        onSelectProduct={(p) => setSelectedProduct(p)}
        lang={lang}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        appliedDiscount={appliedDiscount}
        onOrderSuccess={handleOrderSuccess}
        lang={lang}
      />
    </div>
  );
}
