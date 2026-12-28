'use client';

import React, { useState, useEffect, useRef } from 'react';
import { CategoryFolder, Product } from '@/lib/types';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';

interface FolderCategoryNavProps {
  categories: CategoryFolder[];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onFilterCatalog?: (slug: string) => void;
  lang: 'en' | 'ml';
}

const cardImageTints = ['#D3E8C8', '#FAF8F0', '#FCE39D'];

const badgeCycle = [
  { label: 'Popular', bg: '#1F5C3A', text: '#F6F2E9' },
  { label: 'Hot', bg: '#F6F2E9', text: '#1A1410' },
  { label: 'New', bg: '#1F5C3A', text: '#F6F2E9' },
];

const posterSlides = [
  {
    id: 'slide-1',
    badge: 'GRAND DESI SALE',
    title: 'Everyday Indian Craft',
    subtitle: 'Masala Dabbas, Chai Flasks & Ceramic Mugs — Built to last.',
    cta: 'Shop Kitchen',
    bg: 'linear-gradient(135deg, #1F5C3A 0%, #143D26 100%)',
    accent: '#F4A62A',
    textColor: '#F6F2E9',
    image: '/products/masala-dabba.jpg',
    secondaryImage: '/products/chai-flask.jpg',
    targetTab: 'shop' as const,
  },
  {
    id: 'slide-2',
    badge: 'ARTISAN HERITAGE',
    title: 'Brass & Teak Classics',
    subtitle: 'Hand-cast Brass Diyas, Wall Hooks & Solid Teak Desk Caddies.',
    cta: 'Explore Craft',
    bg: 'linear-gradient(135deg, #F6F2E9 0%, #FCE3B0 100%)',
    accent: '#1F5C3A',
    textColor: '#1A1410',
    image: '/products/brass-diya.jpg',
    secondaryImage: '/products/desk-caddy.jpg',
    targetTab: 'discovery' as const,
  },
  {
    id: 'slide-3',
    badge: 'FRESH FINDS',
    title: 'Smart Home Organizers',
    subtitle: 'Folding Steel Racks, Airtight Spice Jars & Woven Jute Baskets.',
    cta: 'View All Finds',
    bg: 'linear-gradient(135deg, #F6F2E9 0%, #D5E6B5 100%)',
    accent: '#1F5C3A',
    textColor: '#1A1410',
    image: '/products/kitchen-rack.jpg',
    secondaryImage: '/products/woven-basket.jpg',
    targetTab: 'shop' as const,
  },
];

const quickCategories = [
  { id: 'kitchen-appliances', label: 'Kitchen & Appliances', image: '/categories/cat-appliances.jpg', bg: '#D3E8C8', tab: 'shop' as const, filter: 'kitchen' },
  { id: 'fashion', label: 'Dress & Fashion', image: '/categories/cat-fashion.jpg', bg: '#FAF8F0', tab: 'discovery' as const, filter: 'all' },
  { id: 'study', label: 'Desk & Study', image: '/categories/cat-study.jpg', bg: '#FCE39D', tab: 'discovery' as const, filter: 'home' },
  { id: 'toys', label: 'Toys', image: '/categories/cat-toys.jpg', bg: '#D3E8C8', tab: 'discovery' as const, filter: 'all' },
  { id: 'electronics', label: 'Electronics', image: '/categories/cat-electronics.jpg', bg: '#FAF8F0', tab: 'discovery' as const, filter: 'all' },
  { id: 'decor', label: 'Home & Decor', image: '/categories/cat-decor.jpg', bg: '#FCE39D', tab: 'shop' as const, filter: 'home' },
  { id: 'storage', label: 'Storage', image: '/categories/cat-storage.jpg', bg: '#D3E8C8', tab: 'shop' as const, filter: 'home' },
  { id: 'travel', label: 'Travel Essentials', image: '/categories/smart-mobility.jpg', bg: '#FAF8F0', tab: 'discovery' as const, filter: 'all' },
  { id: 'jewellery', label: 'Jewellery', image: '/categories/cat-jewellery.jpg', bg: '#FCE39D', tab: 'discovery' as const, filter: 'all' },
  { id: 'beauty', label: 'Health & Beauty', image: '/categories/cat-health-beauty.jpg', bg: '#D3E8C8', tab: 'shop' as const, filter: 'all' },
  { id: 'gathering', label: 'Gathering', image: '/categories/ambient-living.jpg', bg: '#FAF8F0', tab: 'shop' as const, filter: 'home' },
  { id: 'craft', label: 'Craft & Dining', image: '/categories/cat-kitchen.jpg', bg: '#FCE39D', tab: 'shop' as const, filter: 'kitchen' },
];

export default function FolderCategoryNav({
  products,
  onSelectProduct,
  onFilterCatalog,
}: FolderCategoryNavProps) {
  const [activeTab, setActiveTab] = useState<'shop' | 'discovery'>('shop');
  const [activeCatId, setActiveCatId] = useState<string>('kitchen');
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const catScrollRef = useRef<HTMLDivElement>(null);
  const isDraggingCatRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);
  const didDragCatRef = useRef(false);

  // Auto-slide poster carousel every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % posterSlides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (diff > 40) {
      setActiveSlide((prev) => (prev + 1) % posterSlides.length);
    } else if (diff < -40) {
      setActiveSlide((prev) => (prev - 1 + posterSlides.length) % posterSlides.length);
    }
    touchStartXRef.current = null;
  };

  // Shop tab: first 9 products; Discovery tab: 3D/featured or reversed slice of 9 products
  const shopProducts = products.slice(0, 9);
  const discoverySource = products.filter((p) => p.is3dAvailable || p.rating >= 4.7);
  const discoveryProducts = (discoverySource.length >= 6 ? discoverySource : [...products].reverse()).slice(0, 9);
  const displayedProducts = activeTab === 'shop' ? shopProducts : discoveryProducts;

  return (
    <section
      id="categories"
      className="relative py-10 sm:py-16 bg-[#FAF8F0] text-[#1A1410] border-b-2 border-[#1A1410] scroll-mt-24 select-none"
    >
      {/* Kada awning, built to the Ed03 p32 construction spec: U = 48 px, stripes always 1U wide,
          hem a half circle of 1/2U, stripes vertical. Kada = Leaf + Coconut, everyday default.
          Ink rail on top as the book's samples show. */}
      <div aria-hidden="true" className="w-full h-12 flex overflow-hidden bg-[#F6F2E9] border-y-2 border-[#1A1410]">
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="shrink-0 w-12 h-12 rounded-b-full"
            style={{ backgroundColor: i % 2 === 0 ? '#1F5C3A' : '#F6F2E9' }}
          />
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-3 sm:px-6 pt-5 font-hatke-body">
        {/* Amazon/Flipkart-style Curved Auto-Sliding Poster Carousel */}
        <div
          className="relative mb-7 sm:mb-9 rounded-2xl sm:rounded-3xl border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] overflow-hidden bg-[#F6F2E9]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex transition-transform duration-700 ease-out"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {posterSlides.map((slide) => (
              <div
                key={slide.id}
                className="w-full shrink-0 px-4 py-5 sm:px-14 sm:py-7 flex items-center justify-between gap-3 sm:gap-6 relative"
                style={{ background: slide.bg, color: slide.textColor }}
              >
                {/* Left Copy */}
                <div className="flex-1 min-w-0 z-10">
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] sm:text-[11px] font-black uppercase tracking-wider border border-[#1A1410] mb-2"
                    style={{
                      backgroundColor: slide.accent,
                      color: slide.accent === '#F4A62A' ? '#1A1410' : '#F6F2E9',
                    }}
                  >
                    <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                    {slide.badge}
                  </span>

                  <h2 className="text-lg sm:text-3xl font-black font-hatke-title leading-tight tracking-tight">
                    {slide.title}
                  </h2>

                  <p className="text-[11px] sm:text-sm opacity-90 font-medium mt-1 line-clamp-2 max-w-md">
                    {slide.subtitle}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab(slide.targetTab);
                      if (onFilterCatalog) onFilterCatalog('all');
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F6F2E9] text-[#1A1410] border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] text-[10px] sm:text-xs font-black hover:bg-[#F4A62A] transition-colors cursor-pointer"
                  >
                    <span>{slide.cta}</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>

                {/* Right Overlapping Product Poster Cards (4:3 aspect so no edge clipping) */}
                <div className="relative flex items-center shrink-0 pr-1 sm:pr-2">
                  <div className="w-24 aspect-[4/3] sm:w-36 rounded-xl sm:rounded-2xl border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] overflow-hidden bg-[#FAF8F0] -rotate-3 z-10">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="hidden sm:block w-24 aspect-[4/3] rounded-xl border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] overflow-hidden bg-[#FAF8F0] rotate-6 -ml-5 mt-5 opacity-95">
                    <img
                      src={slide.secondaryImage}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Left / Right Arrows (visible on sm+) */}
          <button
            type="button"
            aria-label="Previous Poster"
            onClick={() =>
              setActiveSlide((prev) => (prev - 1 + posterSlides.length) % posterSlides.length)
            }
            className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F6F2E9]/90 hover:bg-[#F4A62A] border-2 border-[#1A1410] items-center justify-center text-[#1A1410] shadow-sm cursor-pointer z-20"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>
          <button
            type="button"
            aria-label="Next Poster"
            onClick={() => setActiveSlide((prev) => (prev + 1) % posterSlides.length)}
            className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#F6F2E9]/90 hover:bg-[#F4A62A] border-2 border-[#1A1410] items-center justify-center text-[#1A1410] shadow-sm cursor-pointer z-20"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* Bottom Dot Indicators */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 bg-[#1A1410]/25 backdrop-blur-xs px-2 py-1 rounded-full">
            {posterSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Go to poster ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeSlide === idx ? 'w-5 bg-[#F4A62A]' : 'w-1.5 bg-[#F6F2E9]/75'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 4x3 Category Grid (4 per row x 3 rows = 12 categories) */}
        <div className="mb-7 sm:mb-9">
          <div className="flex items-center justify-between mb-3 px-0.5">
            <h3 className="text-sm sm:text-base font-black text-[#1A1410] font-hatke-title tracking-tight">
              Shop by Category
            </h3>
            <button
              type="button"
              onClick={() => {
                setActiveCatId('kitchen');
                if (onFilterCatalog) onFilterCatalog('all');
                document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-[11px] sm:text-xs font-black text-[#1F5C3A] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>See All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
            {quickCategories.map((cat) => {
              const isSelected = activeCatId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCatId(cat.id);
                    setActiveTab(cat.tab);
                    if (onFilterCatalog) onFilterCatalog(cat.filter);
                  }}
                  className="flex flex-col items-center gap-1.5 group cursor-pointer"
                >
                  <div
                    className={`w-full aspect-square rounded-xl sm:rounded-2xl border-2 overflow-hidden transition-all flex items-center justify-center ${
                      isSelected
                        ? 'border-[#1F5C3A] ring-2 ring-[#F4A62A] shadow-[3px_3px_0px_#1A1410] -translate-y-0.5'
                        : 'border-[#1A1410] shadow-[2px_2px_0px_#1A1410] group-hover:-translate-y-0.5'
                    }`}
                    style={{ backgroundColor: cat.bg }}
                  >
                    <img
                      src={cat.image}
                      alt={cat.label}
                      draggable={false}
                      className="w-full h-full object-cover mix-blend-multiply brightness-105 contrast-105 group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                  <span
                    className={`text-[10px] sm:text-xs font-black text-center leading-tight w-full line-clamp-2 ${
                      isSelected ? 'text-[#1F5C3A]' : 'text-[#1A1410]'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Folder-Tabbed Showcase Card */}
        <div className="relative">
          {/* Top-Left Folder Tabs + Top-Right Scalloped Sticker */}
          <div className="flex items-end justify-between pr-2">
            <div className="flex items-end gap-1.5 pl-1">
              <button
                type="button"
                onClick={() => setActiveTab('shop')}
                className={`px-5 sm:px-7 py-2 rounded-t-xl border-2 border-b-0 border-[#1A1410] text-xs sm:text-sm font-black transition-colors cursor-pointer relative z-10 ${
                  activeTab === 'shop'
                    ? 'bg-[#F6F2E9] text-[#1A1410] -mb-[2px] pb-2.5'
                    : 'bg-[#F5B731] text-[#1A1410] hover:bg-[#F4A62A]'
                }`}
              >
                Shop
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('discovery')}
                className={`px-5 sm:px-7 py-2 rounded-t-xl border-2 border-b-0 border-[#1A1410] text-xs sm:text-sm font-black transition-colors cursor-pointer relative z-10 ${
                  activeTab === 'discovery'
                    ? 'bg-[#F6F2E9] text-[#1A1410] -mb-[2px] pb-2.5'
                    : 'bg-[#F5B731] text-[#1A1410] hover:bg-[#F4A62A]'
                }`}
              >
                Discovery
              </button>
            </div>

            {/* Official Edition 03 Scalloped Seal Badge */}
            <div className="-mb-5 mr-1 sm:mr-3 z-20 rotate-6">
              <img
                src="/brand/hatke-seal-mango.png"
                alt="Har cheez, thoda hatke"
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-sm"
              />
            </div>
          </div>

          {/* Main White Folder Container */}
          <div className="rounded-2xl rounded-tl-none border-2 border-[#1A1410] bg-[#F6F2E9] shadow-[5px_5px_0px_#1A1410] p-2.5 sm:p-5 relative z-0">
            <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
              {displayedProducts.map((prod, idx) => {
                const bgTint =
                  prod.tileColor && prod.tileColor.startsWith('#')
                    ? prod.tileColor
                    : cardImageTints[idx % cardImageTints.length];
                const tags = (prod.tags && prod.tags.length > 0 ? prod.tags : [prod.category]).slice(0, 3);

                return (
                  <div
                    key={prod.id}
                    onClick={() => onSelectProduct(prod)}
                    className="group rounded-xl border border-[#1A1410] bg-[#F6F2E9] p-1.5 sm:p-2.5 cursor-pointer hover:shadow-[3px_3px_0px_#1A1410] hover:-translate-y-0.5 transition-all flex flex-col"
                  >
                    {/* Product Image Box */}
                    <div
                      className="relative w-full aspect-[4/3] rounded-lg border border-[#1A1410]/20 overflow-hidden mb-1.5 flex items-center justify-center"
                      style={{ backgroundColor: bgTint }}
                    >
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>

                    {/* Title & Price */}
                    <h3 className="text-[10px] sm:text-xs font-black text-[#1A1410] truncate leading-tight">
                      {prod.name}
                    </h3>
                    <p className="text-[10px] sm:text-xs font-black text-[#1A1410] mt-0.5 font-mono">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </p>

                    {/* Tiny Tag Pills */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 rounded-full border border-[#1A1410]/60 text-[7px] sm:text-[9px] font-bold text-[#1A1410]/80 leading-none truncate max-w-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
