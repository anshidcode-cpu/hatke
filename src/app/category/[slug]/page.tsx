'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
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
    return (
      prod.categorySlug === 'stationery' ||
      catLower.includes('stationery') ||
      catLower.includes('desk') ||
      catLower.includes('craft')
    );
  }
  if (slug === 'dress' || slug === 'dresses' || slug === 'fashion') {
    return (
      prod.categorySlug === 'dress' ||
      catLower.includes('dress') ||
      catLower.includes('apparel') ||
      catLower.includes('fashion') ||
      catLower.includes('wear')
    );
  }
  if (slug === 'personal-care') {
    return catLower.includes('personal') || catLower.includes('care') || catLower.includes('beauty');
  }
  return prod.categorySlug.includes(slug) || catLower.includes(slug);
}

interface StitchCategoryTheme {
  eyebrowMl: string;
  highlightPill: string;
  headline: string;
  description: string;
  skuCount: string;
  ratingLabel: string;
  reviewsLabel: string;
  bannerImage: string;
  subPills: { label: string; query: string }[];
}

const STITCH_CATEGORY_THEMES: Record<string, StitchCategoryTheme> = {
  kitchen: {
    eyebrowMl: 'അടുക്കള സ്പെഷ്യൽ • Kitchen & Cookware',
    highlightPill: 'Vishu Kitchen Fest • Up to 50% Off',
    headline: 'Crafted for the Modern Kerala Kitchen',
    description:
      'From viral 4-in-1 prep choppers to heirloom hammered brass masala boxes and pre-seasoned cast iron kadais. Every piece is tested for daily Indian cooking.',
    skuCount: '124',
    ratingLabel: '4.8 ★',
    reviewsLabel: '2,410+ Reviews',
    bannerImage: '/categories/kitchen-cookware.jpg',
    subPills: [
      { label: 'Prep & Choppers', query: 'chopper' },
      { label: 'Cast Iron & Brass', query: 'brass' },
      { label: 'Chai & Serveware', query: 'chai' },
    ],
  },
  tech: {
    eyebrowMl: 'ടെക് & ഗാഡ്‌ജെറ്റുകൾ • Smart Tech & Electronics',
    highlightPill: '1-Year Kerala Hub Warranty',
    headline: 'Smart Tech, Everyday Useful',
    description:
      'Cordless mini printers, ANC headphones, MagSafe power banks, and compact desk tech engineered with one clever twist.',
    skuCount: '88',
    ratingLabel: '4.7 ★',
    reviewsLabel: '1,540+ Reviews',
    bannerImage: '/categories/cyber-audio.jpg',
    subPills: [
      { label: 'Audio & ANC', query: 'audio' },
      { label: 'Charging & Power', query: 'power' },
      { label: 'Desk & Keyboards', query: 'keyboard' },
    ],
  },
  kids: {
    eyebrowMl: 'കുട്ടികളുടെ കളിപ്പാട്ടങ്ങൾ • Kids & Toys',
    highlightPill: 'Non-Toxic & BIS Certified',
    headline: 'Screen-Free Play, Built to Last',
    description:
      'Handcrafted Channapatna wooden trains, solar STEM kits, and organic cotton companions made for curious minds and joyful gifting.',
    skuCount: '62',
    ratingLabel: '4.9 ★',
    reviewsLabel: '960+ Reviews',
    bannerImage: '/categories/kids-nursery.jpg',
    subPills: [
      { label: 'Wooden Classics', query: 'wooden' },
      { label: 'STEM & Learning', query: 'kit' },
      { label: 'Nursery & Plush', query: 'plush' },
    ],
  },
  home: {
    eyebrowMl: 'വീടും അലങ്കാരവും • Home Appliances & Decor',
    highlightPill: '24h Cochin Express Dispatch',
    headline: 'Warm Spaces & Clever Appliances',
    description:
      'Whistling pressure cookers, oil-free air fryers, terracotta ambient lamps, and brass accents designed for Indian homes.',
    skuCount: '94',
    ratingLabel: '4.8 ★',
    reviewsLabel: '1,820+ Reviews',
    bannerImage: '/categories/home-appliances.jpg',
    subPills: [
      { label: 'Kitchen Appliances', query: 'air' },
      { label: 'Ambient Lighting', query: 'lamp' },
      { label: 'Terracotta & Brass', query: 'brass' },
    ],
  },
  stationery: {
    eyebrowMl: 'സ്റ്റേഷനറി & ക്രാഫ്റ്റ് • Stationery & Desk',
    highlightPill: 'Handmade Paper & Brass',
    headline: 'Paper, Ink & Little Desk Joys',
    description:
      'Deckle-edge cotton journals, solid brass dip pens, and collectible Kerala postal craft stamps for everyday makers.',
    skuCount: '48',
    ratingLabel: '4.9 ★',
    reviewsLabel: '620+ Reviews',
    bannerImage: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    subPills: [
      { label: 'Journals', query: 'journal' },
      { label: 'Brass Pens', query: 'pen' },
      { label: 'Craft Stamps', query: 'stamp' },
    ],
  },
  dress: {
    eyebrowMl: 'വസ്ത്രങ്ങൾ & കൈത്തറി • Dress & Desi Wear',
    highlightPill: 'Authentic Kerala Handloom',
    headline: 'Handloom Kasavu & Everyday Wear',
    description:
      'Breathable cotton kurtas, Chettinad indigo block prints, and festive Kerala kasavu weaves tailored for comfort.',
    skuCount: '76',
    ratingLabel: '4.8 ★',
    reviewsLabel: '1,190+ Reviews',
    bannerImage: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    subPills: [
      { label: 'Kasavu & Festive', query: 'kasavu' },
      { label: 'Block Prints', query: 'indigo' },
      { label: 'Everyday Cotton', query: 'cotton' },
    ],
  },
  all: {
    eyebrowMl: 'ഹട്കെ ബസാർ • All Categories',
    highlightPill: 'Everyday Finds • Thoda Hatke',
    headline: 'Every Aisle in One Place',
    description:
      'Explore all curated finds across Kitchen, Tech, Kids, Home Appliances, Stationery, and Dress — shipped from our Kochi hub.',
    skuCount: '490+',
    ratingLabel: '4.8 ★',
    reviewsLabel: '8,500+ Reviews',
    bannerImage: '/categories/kitchen-cookware.jpg',
    subPills: [
      { label: 'New Finds', query: 'new' },
      { label: 'Brass & Craft', query: 'brass' },
      { label: 'Gift Ready', query: 'gift' },
    ],
  },
};

function CategoryPageContent() {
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
  const stitchTheme = STITCH_CATEGORY_THEMES[slug] || {
    eyebrowMl: `${activeCategory?.nameMl || 'ഹട്കെ'} • ${activeCategory?.name || 'Bazaar'}`,
    highlightPill: activeCategory?.badge || 'Hatke Curated Aisle',
    headline: activeCategory?.name || 'Hatke Finds',
    description:
      activeCategory?.description ||
      'Everyday finds. A little different — curated for modern Indian homes.',
    skuCount: String(activeCategory?.itemCount || 24),
    ratingLabel: '4.8 ★',
    reviewsLabel: '500+ Reviews',
    bannerImage: activeCategory?.bannerImage || '/categories/kitchen-cookware.jpg',
    subPills: [],
  };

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

      {/* Stitch Category Hero Banner & Navigation */}
      <section className="pt-16 sm:pt-20 bg-[#F6F2E9]">
        {/* Top Announcement Strip */}
        <div className="bg-[#1F5C3A] text-[#F6F2E9] px-4 sm:px-6 lg:px-8 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
            <span>Vishu Kaineettam Sale • Free Kerala Express 24h Delivery above ₹499</span>
            <span className="text-[#F4A62A]">Kochi Fulfillment Hub • 7-Day Easy Returns</span>
          </div>
        </div>

        {/* Six Moods Quick Switcher Strip (Stitch Style) */}
        <div className="bg-white border-b border-[#1A1410]/10 sticky top-[58px] sm:top-[64px] z-30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#1A1410]/50 pr-1 hidden sm:inline">
                Categories
              </span>
              <Link
                href="/category/all"
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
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
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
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
            <a
              href="#catalog-grid"
              className="text-xs font-bold text-[#1F5C3A] hover:underline whitespace-nowrap shrink-0 hidden md:inline-flex items-center gap-1"
            >
              Jump to Catalog ↓
            </a>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-[#1A1410]/60 mb-5">
            <Link href="/" className="hover:text-[#1F5C3A] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>Categories</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#1A1410] font-bold">
              {activeCategory ? (lang === 'ml' ? activeCategory.nameMl : activeCategory.name) : 'All Finds'}
            </span>
          </nav>

          {/* Stitch Category Hero Card */}
          <div className="bg-white border border-[#1A1410]/12 rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center shadow-xs">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#F6F2E9] border border-[#1A1410]/12 font-['Baloo_Chettan_2'] text-xs font-bold text-[#835400]">
                  {stitchTheme.eyebrowMl}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#1F5C3A]/10 text-[#1F5C3A] text-xs font-bold">
                  {stitchTheme.highlightPill}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black font-['Bricolage_Grotesque'] tracking-tight text-[#1A1410] leading-tight">
                {stitchTheme.headline}
              </h1>

              <p className="text-xs sm:text-sm text-[#1A1410]/70 max-w-xl leading-relaxed">
                {stitchTheme.description}
              </p>

              {/* 3 Stitch Quick Stats */}
              <div className="grid grid-cols-3 gap-3 pt-1 max-w-lg">
                <div className="bg-[#F6F2E9] border border-[#1A1410]/10 rounded-2xl p-3.5">
                  <p className="font-['Bricolage_Grotesque'] text-lg sm:text-xl font-black text-[#1F5C3A] tabular-nums">
                    {filteredProducts.length || stitchTheme.skuCount}
                  </p>
                  <p className="text-[11px] font-bold text-[#1A1410]/65">Curated SKUs</p>
                </div>
                <div className="bg-[#F6F2E9] border border-[#1A1410]/10 rounded-2xl p-3.5">
                  <p className="font-['Bricolage_Grotesque'] text-lg sm:text-xl font-black text-[#1A1410] tabular-nums">
                    {stitchTheme.ratingLabel}
                  </p>
                  <p className="text-[11px] font-bold text-[#1A1410]/65">{stitchTheme.reviewsLabel}</p>
                </div>
                <div className="bg-[#F6F2E9] border border-[#1A1410]/10 rounded-2xl p-3.5">
                  <p className="font-['Bricolage_Grotesque'] text-lg sm:text-xl font-black text-[#C4532D] tabular-nums">
                    24h
                  </p>
                  <p className="text-[11px] font-bold text-[#1A1410]/65">Kerala Express</p>
                </div>
              </div>

              {/* Subcategory Jump Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href="#catalog-grid"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-full bg-[#1F5C3A] hover:bg-[#153E27] text-[#F6F2E9] text-xs font-bold transition-colors"
                >
                  Explore All →
                </a>
                {stitchTheme.subPills.map((pill) => (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={() => {
                      setSearchQuery(pill.query);
                      document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-full bg-[#F6F2E9] hover:bg-[#F4A62A] text-[#1A1410] border border-[#1A1410]/12 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#1A1410]/12 shadow-md bg-[#F6F2E9] aspect-[4/3]">
                <img
                  src={stitchTheme.bannerImage}
                  alt={stitchTheme.headline}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <BazaarTileStrip />
      </section>

      {/* Main E-Commerce Layout: Filter Sidebar + Product Grid */}
      <main id="catalog-grid" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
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
        allProducts={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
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
            return true;
          }
          if (code.toUpperCase() === 'VISHU15') {
            setAppliedDiscount(Math.round(cartTotal * 0.15));
            return true;
          }
          return false;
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

export default function CategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F2E9] flex items-center justify-center text-[#1F5C3A] font-bold text-sm">
          Loading Hatke Bazaar...
        </div>
      }
    >
      <CategoryPageContent />
    </Suspense>
  );
}
