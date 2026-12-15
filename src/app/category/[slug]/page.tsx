'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BazaarTileStrip from '@/components/BazaarTileStrip';
import ProductDetailModal from '@/components/ProductDetailModal';
import CartDrawer from '@/components/CartDrawer';
import WishlistDrawer from '@/components/WishlistDrawer';
import CheckoutModal from '@/components/CheckoutModal';
import { Product, CategoryFolder, CartItem, Order } from '@/lib/types';
import { initialCategories, initialProducts } from '@/lib/seed-data';
import {
  SlidersHorizontal,
  X,
  Search,
  Heart,
  Plus,
  Check,
  Star,
  ChevronRight,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';
type PriceRangeOption = 'all' | 'under-999' | '1000-2999' | '3000-plus';

function matchesCategorySlug(prod: Product, slug: string): boolean {
  if (!slug || slug === 'all') return true;
  if (prod.categorySlug === slug) return true;
  const catLower = prod.category.toLowerCase();
  if (slug === 'kitchen') {
    return (
      prod.categorySlug === 'kitchen-cookware' ||
      catLower.includes('kitchen') ||
      catLower.includes('cookware')
    );
  }
  if (slug === 'tech') {
    return (
      prod.categorySlug === 'cyber-audio' ||
      prod.categorySlug === 'computing-workspace' ||
      prod.categorySlug === 'smart-mobility' ||
      catLower.includes('tech') ||
      catLower.includes('gadget') ||
      catLower.includes('audio')
    );
  }
  if (slug === 'kids') {
    return (
      prod.categorySlug === 'kids-nursery' ||
      catLower.includes('kids') ||
      catLower.includes('toy')
    );
  }
  if (slug === 'home') {
    return (
      prod.categorySlug === 'home-appliances' ||
      prod.categorySlug === 'ambient-living' ||
      prod.categorySlug === 'modern-sanitation' ||
      catLower.includes('home') ||
      catLower.includes('appliance')
    );
  }
  if (slug === 'stationery') {
    return catLower.includes('stationery') || catLower.includes('desk') || catLower.includes('craft');
  }
  if (slug === 'personal-care') {
    return catLower.includes('personal') || catLower.includes('care') || catLower.includes('beauty');
  }
  return prod.categorySlug.includes(slug) || catLower.includes(slug);
}

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const slug = (params?.slug || 'all').toString();

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<CategoryFolder[]>(initialCategories);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [lang, setLang] = useState<'en' | 'ml'>('en');

  // Filter & Sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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
      } catch {
        // fallback to bundled seed data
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
  }, []);

  const updateCartState = (newCart: CartItem[]) => {
    setCart(newCart);
    try {
      localStorage.setItem('hatke_cart', JSON.stringify(newCart));
    } catch {
      // ignore
    }
  };

  const handleAddToCart = (product: Product, quantity: number = 1) => {
    const existing = cart.find((item) => item.product.id === product.id);
    const updated = existing
      ? cart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      : [...cart, { product, quantity }];
    updateCartState(updated);
  };

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    handleAddToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1400);
  };

  const handleToggleWishlist = (productId: string) => {
    const updated = wishlist.includes(productId)
      ? wishlist.filter((w) => w !== productId)
      : [...wishlist, productId];
    setWishlist(updated);
    try {
      localStorage.setItem('hatke_wishlist', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === slug),
    [categories, slug]
  );

  const sixMoods = categories.slice(0, 6);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (!matchesCategorySlug(p, slug)) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const hit =
            p.name.toLowerCase().includes(q) ||
            (p.nameMl && p.nameMl.toLowerCase().includes(q)) ||
            p.description.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q));
          if (!hit) return false;
        }

        if (priceRange === 'under-999' && p.price >= 1000) return false;
        if (priceRange === '1000-2999' && (p.price < 1000 || p.price > 2999)) return false;
        if (priceRange === '3000-plus' && p.price < 3000) return false;

        if (minRating > 0 && p.rating < minRating) return false;
        if (onlyOnSale && !p.discountPercent && !p.originalPrice) return false;
        if (onlyInStock && p.stock <= 0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [products, slug, searchQuery, priceRange, minRating, onlyOnSale, onlyInStock, sortBy]);

  const activeFilterCount =
    (priceRange !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (onlyOnSale ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery('');
    setPriceRange('all');
    setMinRating(0);
    setOnlyOnSale(false);
    setOnlyInStock(false);
    setSortBy('featured');
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const FilterControls = (
    <div className="space-y-6">
      {/* Search within category */}
      <div>
        <label className="text-[11px] font-black uppercase tracking-[0.18em] text-[#1F5C3A] block mb-2">
          Search Aisle
        </label>
        <div className="relative flex items-center bg-[#F6F2E9] border border-[#1A1410]/15 rounded-xl px-3 py-2 focus-within:border-[#1F5C3A]">
          <Search className="w-3.5 h-3.5 text-[#1F5C3A] mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeCategory?.name || 'finds'}...`}
            className="bg-transparent text-xs font-medium text-[#1A1410] placeholder:text-[#1A1410]/45 focus:outline-none w-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#1A1410]/50 hover:text-[#1A1410] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <span className="text-[11px] font-black uppercase tracking-[0.18em] text-[#1F5C3A] block mb-2.5">
          Price Range
        </span>
        <div className="space-y-1.5">
          {[
            { id: 'all', label: 'All Prices' },
            { id: 'under-999', label: 'Under ₹999' },
            { id: '1000-2999', label: '₹1,000 – ₹2,999' },
            { id: '3000-plus', label: '₹3,000 & Above' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPriceRange(opt.id as PriceRangeOption)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                priceRange === opt.id
                  ? 'bg-[#1F5C3A] text-[#F6F2E9]'
                  : 'bg-[#F6F2E9]/70 text-[#1A1410] hover:bg-[#F4A62A]/25'
              }`}
            >
              <span>{opt.label}</span>
              {priceRange === opt.id && <Check className="w-3.5 h-3.5 text-[#F4A62A]" />}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Rating */}
      <div>
        <span className="text-[11px] font-black uppercase tracking-[0.18em] text-[#1F5C3A] block mb-2.5">
          Minimum Rating
        </span>
        <div className="flex flex-wrap gap-2">
          {[
            { val: 0, label: 'Any' },
            { val: 4, label: '4★ & up' },
            { val: 4.5, label: '4.5★ & up' },
          ].map((r) => (
            <button
              key={r.val}
              type="button"
              onClick={() => setMinRating(r.val)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                minRating === r.val
                  ? 'bg-[#F4A62A] text-[#1A1410] border-[#1A1410]/20'
                  : 'bg-white text-[#1A1410]/80 border-[#1A1410]/15 hover:border-[#1F5C3A]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-[#1A1410]/10">
        <label className="flex items-center justify-between cursor-pointer py-1">
          <span className="text-xs font-bold text-[#1A1410]">Thoda Sale (On Offer)</span>
          <input
            type="checkbox"
            checked={onlyOnSale}
            onChange={(e) => setOnlyOnSale(e.target.checked)}
            className="w-4 h-4 accent-[#1F5C3A] rounded cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer py-1">
          <span className="text-xs font-bold text-[#1A1410]">In Stock Only</span>
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="w-4 h-4 accent-[#1F5C3A] rounded cursor-pointer"
          />
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2.5 rounded-xl border border-[#1A1410]/20 bg-[#F6F2E9] hover:bg-[#F4A62A] text-[#1A1410] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Filters ({activeFilterCount})</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] flex flex-col font-hatke-body">
      <Navbar
        cart={cart}
        wishlist={wishlist}
        products={products}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onSearch={(q) => setSearchQuery(q)}
        lang={lang}
        onToggleLang={() => setLang(lang === 'en' ? 'ml' : 'en')}
        initialVisible={true}
      />

      {/* Category Hero Header (Hatke Brand Guidelines Ed02) */}
      <section className="pt-20 sm:pt-24 bg-[#1F5C3A] text-[#F6F2E9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#D5E6B5] mb-4">
            <Link href="/" className="hover:text-[#F4A62A] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>Six Moods</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#F4A62A]">
              {activeCategory ? (lang === 'ml' ? activeCategory.nameMl : activeCategory.name) : 'All Finds'}
            </span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#F4A62A] text-[#1A1410] text-[10px] font-black uppercase tracking-wider -rotate-3 mb-3">
                {activeCategory?.badge || 'Hatke Aisle'}
              </span>
              <h1 className="text-3xl sm:text-5xl font-black font-['Bricolage_Grotesque'] tracking-tight text-[#F6F2E9]">
                {activeCategory
                  ? lang === 'ml'
                    ? activeCategory.nameMl
                    : activeCategory.name
                  : 'All Hatke Finds'}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-[#F6F2E9]/85 max-w-xl leading-relaxed">
                {activeCategory?.description ||
                  'Everyday finds. A little different — curated for modern Indian homes.'}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded-2xl bg-[#153E27] border border-white/15 text-right">
                <span className="text-[10px] uppercase tracking-wider text-[#D5E6B5] block font-bold">
                  Available Now
                </span>
                <span className="text-lg font-black text-[#F4A62A]">
                  {filteredProducts.length} Finds
                </span>
              </div>
            </div>
          </div>
        </div>

        <BazaarTileStrip />
      </section>

      {/* Six Moods Quick Switcher Strip */}
      <div className="bg-white border-b border-[#1A1410]/10 sticky top-[58px] sm:top-[64px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Link
            href="/category/all"
            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              slug === 'all'
                ? 'bg-[#1F5C3A] text-[#F6F2E9]'
                : 'bg-[#F6F2E9] text-[#1A1410] hover:bg-[#F4A62A]/30'
            }`}
          >
            All Moods
          </Link>
          {sixMoods.map((cat) => {
            const isActive = cat.slug === slug;
            return (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#1F5C3A] text-[#F6F2E9]'
                    : 'bg-[#F6F2E9] text-[#1A1410] hover:bg-[#F4A62A]/30'
                }`}
              >
                {lang === 'ml' ? cat.nameMl : cat.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main E-Commerce Layout: Filter Sidebar + Product Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-36 bg-white rounded-2xl border border-[#1A1410]/12 p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1A1410]/10">
                <h2 className="text-sm font-black uppercase tracking-wider text-[#1A1410] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#1F5C3A]" />
                  Filters
                </h2>
                {activeFilterCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#F4A62A] text-[#1A1410] text-[10px] font-black">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              {FilterControls}
            </div>
          </aside>

          {/* Right Product Grid Column */}
          <div className="lg:col-span-9">
            {/* Top Sort & Mobile Filter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 bg-white px-4 py-3 rounded-2xl border border-[#1A1410]/10">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F6F2E9] border border-[#1A1410]/15 text-xs font-black text-[#1A1410] cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#1F5C3A]" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#F4A62A] text-[10px]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <span className="text-xs font-bold text-[#1A1410]/70">
                  Showing <strong className="text-[#1A1410]">{filteredProducts.length}</strong>{' '}
                  {filteredProducts.length === 1 ? 'product' : 'products'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#1F5C3A]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-[#F6F2E9] border border-[#1A1410]/15 rounded-xl px-3 py-1.5 text-xs font-bold text-[#1A1410] focus:outline-none focus:border-[#1F5C3A] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Product Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#1A1410]/12 p-12 text-center">
                <p className="text-lg font-bold text-[#1A1410] mb-1">No matching finds here</p>
                <p className="text-xs text-[#1A1410]/65 mb-5">
                  Try clearing a filter or explore another mood above.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-full bg-[#F4A62A] text-[#1A1410] text-xs font-black hover:bg-[#1F5C3A] hover:text-[#F6F2E9] transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                {filteredProducts.map((p) => {
                  const isWish = wishlist.includes(p.id);
                  const isAdded = addedId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProduct(p)}
                      className="group bg-white rounded-2xl border border-[#1A1410]/10 hover:border-[#1F5C3A]/50 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
                    >
                      {/* One product. One colour. Clean tile */}
                      <div className="relative aspect-[4/5] bg-[#F6F2E9]/50 p-4 flex items-center justify-center overflow-hidden">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />

                        {p.discountPercent ? (
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#F4A62A] text-[#1A1410] text-[10px] font-black -rotate-6">
                            -{p.discountPercent}%
                          </span>
                        ) : (
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#1F5C3A] text-[#F6F2E9] text-[10px] font-bold -rotate-6">
                            {p.badge || 'Desi find'}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleWishlist(p.id);
                          }}
                          className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                            isWish
                              ? 'bg-[#1F5C3A] text-[#F4A62A] border-[#1F5C3A]'
                              : 'bg-white/95 text-[#1A1410] border-[#1A1410]/15 hover:bg-[#F4A62A]'
                          }`}
                          aria-label="Toggle wishlist"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isWish ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#1F5C3A] block mb-0.5">
                            {p.category}
                          </span>
                          <h3 className="text-xs sm:text-sm font-bold text-[#1A1410] line-clamp-2 leading-snug group-hover:text-[#1F5C3A] transition-colors">
                            {lang === 'ml' && p.nameMl ? p.nameMl : p.name}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <div>
                            <span className="text-sm sm:text-base font-black text-[#1A1410]">
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                            {p.originalPrice && (
                              <span className="text-[11px] text-[#1A1410]/45 line-through ml-1.5">
                                ₹{p.originalPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#1A1410]/65 flex items-center gap-0.5 font-bold">
                            <Star className="w-3 h-3 fill-[#F4A62A] text-[#F4A62A]" />
                            {p.rating}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, p)}
                          className="w-full py-2 rounded-xl bg-[#1A1410] hover:bg-[#1F5C3A] text-[#F6F2E9] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#F4A62A]" />
                              <span>Added!</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5 text-[#F4A62A]" />
                              <span>Add to Potli</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filters Slide-over Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1A1410]/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1A1410]/10">
              <h2 className="text-sm font-black uppercase tracking-wider text-[#1A1410]">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F6F2E9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}

      <Footer lang={lang} />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, q) => handleAddToCart(p, q)}
        onBuyNow={(p, q) => {
          handleAddToCart(p, q || 1);
          setSelectedProduct(null);
          setIsCheckoutOpen(true);
        }}
        lang={lang}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={(productId, qty) => {
          const updated =
            qty <= 0
              ? cart.filter((item) => item.product.id !== productId)
              : cart.map((item) =>
                  item.product.id === productId ? { ...item, quantity: qty } : item
                );
          updateCartState(updated);
        }}
        onRemoveItem={(productId) => {
          updateCartState(cart.filter((item) => item.product.id !== productId));
        }}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        appliedDiscount={appliedDiscount}
        onApplyPromo={(code) => {
          if (code.toUpperCase() === 'HATKE10') {
            setAppliedDiscount(Math.round(cartTotal * 0.1));
            return { success: true, discount: Math.round(cartTotal * 0.1), message: '10% Hatke discount applied!' };
          }
          if (code.toUpperCase() === 'VISHU15') {
            setAppliedDiscount(Math.round(cartTotal * 0.15));
            return { success: true, discount: Math.round(cartTotal * 0.15), message: '15% Vishu discount applied!' };
          }
          return { success: false, discount: 0, message: 'Invalid promo code' };
        }}
        lang={lang}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        products={products}
        onRemoveWishlist={(id) => handleToggleWishlist(id)}
        onAddToCart={(p) => handleAddToCart(p, 1)}
        onSelectProduct={(p) => setSelectedProduct(p)}
        lang={lang}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        appliedDiscount={appliedDiscount}
        onOrderSuccess={async (order: Order) => {
          try {
            await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(order),
            });
          } catch {
            // ignore
          }
          updateCartState([]);
        }}
        lang={lang}
      />
    </div>
  );
}
