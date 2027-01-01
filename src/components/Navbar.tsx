'use client';

import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Search,
  X,
  User,
  Heart,
  MapPin,
} from 'lucide-react';
import { CartItem, Product } from '@/lib/types';
import { initialProducts } from '@/lib/seed-data';
import { getProductSlug } from '@/lib/catalog';
import { getCart, getWishlist } from '@/lib/hatke-client-store';
import MobileBottomNav from '@/components/MobileBottomNav';

interface NavbarProps {
  cart?: CartItem[];
  wishlist?: string[];
  products?: Product[];
  onOpenCart?: () => void;
  onOpenWishlist?: () => void;
  onSelectProduct?: (product: Product) => void;
  onSearch?: (query: string) => void;
  lang?: 'en' | 'ml';
  onToggleLang?: () => void;
  initialVisible?: boolean;
}

const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar(
  {
    cart: propCart,
    wishlist: propWishlist,
    products = initialProducts,
    onSearch,
    lang = 'en',
    initialVisible = true,
  },
  ref
) {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [syncedCartCount, setSyncedCartCount] = useState(0);
  const [syncedWishlistCount, setSyncedWishlistCount] = useState(0);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useImperativeHandle(ref, () => headerRef.current as HTMLElement);

  useEffect(() => {
    const sync = () => {
      const items = propCart ?? getCart();
      setSyncedCartCount(items.reduce((acc, item) => acc + item.quantity, 0));
      const wl = propWishlist ?? getWishlist();
      setSyncedWishlistCount(wl.length);
    };
    sync();
    window.addEventListener('hatke-store-sync', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('hatke-store-sync', sync);
      window.removeEventListener('storage', sync);
    };
  }, [propCart, propWishlist]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchValue(val);
    if (onSearch) onSearch(val);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchFocused(false);
    const q = searchValue.trim();
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/search');
    }
  };

  const matchedProducts = searchValue.trim()
    ? products
        .filter((p) => {
          const q = searchValue.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
          );
        })
        .slice(0, 5)
    : [];

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 w-full bg-[#FFFFFF]/95 backdrop-blur-md border-b-2 border-[#111827] shadow-[0_3px_0_rgba(17,24,39,0.08)] select-none transition-opacity duration-300 ${
          initialVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Mobile Row 1 (52px) & Desktop Single Row (68px) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[52px] md:h-[68px] flex items-center justify-between gap-3 lg:gap-6">
          {/* Left: Official Shokh Logo -> /shop */}
          <Link
            href="/shop"
            className="flex items-center gap-2 group cursor-pointer shrink-0 min-w-0"
          >
            <img
              src="/brand/k-symbol-mango.png"
              alt="Shokh"
              className="w-8 h-8 md:w-10 md:h-10 object-contain shrink-0 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-hatke-title font-extrabold text-[22px] md:text-[26px] leading-none tracking-[-0.02em] text-[#1F5C3A]">
                Shokh
              </span>
              <span className="hidden md:block text-[10px] text-[#1A1410]/75 font-bold tracking-tight truncate">
                {lang === 'ml' ? 'ഓരോന്നും, ഇത്തിരി ഷോഖ്.' : 'Har cheez, thoda shokh.'}
              </span>
            </div>
          </Link>

          {/* Desktop Center: Wide Pill Search Bar */}
          <div
            ref={searchContainerRef}
            className="relative flex-1 max-w-2xl hidden md:block"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center bg-[#F6F2E9] border-2 border-[#111827] rounded-full shadow-[2.5px_2.5px_0px_#111827] px-4 py-1.5 focus-within:bg-[#FFFFFF] focus-within:shadow-[3.5px_3.5px_0px_#111827] transition-all"
            >
              <Search className="w-4 h-4 text-[#1F5C3A] mr-2.5 shrink-0" />
              <input
                type="text"
                placeholder="Search for kitchen, brass, storage, combos..."
                value={searchValue}
                onChange={handleSearchChange}
                onFocus={() => setIsSearchFocused(true)}
                className="bg-transparent border-none text-sm text-[#111827] font-bold focus:outline-none w-full placeholder:text-[#111827]/50 placeholder:font-medium"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchValue('');
                    if (onSearch) onSearch('');
                  }}
                  className="text-[#111827]/50 hover:text-[#111827] p-1 cursor-pointer mr-1"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="submit"
                className="px-3.5 py-1 rounded-full bg-[#F4A62A] hover:bg-[#E09214] text-[#111827] border border-[#111827] text-xs font-black shadow-[1px_1px_0px_#111827] shrink-0 cursor-pointer"
              >
                Search
              </button>
            </form>

            {isSearchFocused && matchedProducts.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#FFFFFF] border-2 border-[#111827] rounded-2xl shadow-[5px_5px_0px_#111827] p-2 z-50">
                {matchedProducts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${getProductSlug(p)}`}
                    onClick={() => setIsSearchFocused(false)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F6F2E9] transition-colors"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-10 h-10 rounded-lg border border-[#111827] object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black text-[#111827] truncate">{p.name}</div>
                      <div className="text-[11px] font-bold text-[#1F5C3A]">
                        ₹{p.price.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Row 1 Right: Location Pill + Wishlist Heart */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <Link
              href="/account"
              className="inline-flex items-center gap-1 px-3 min-h-[44px] rounded-full bg-[#F6F2E9] border-2 border-[#1A1410] text-xs font-black text-[#1A1410]"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <MapPin className="w-3.5 h-3.5 text-[#1F5C3A]" />
              <span>Kochi</span>
            </Link>
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative w-11 h-11 rounded-xl bg-[#F6F2E9] border-2 border-[#1A1410] flex items-center justify-center text-[#1A1410]"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <Heart
                className={`w-4 h-4 ${syncedWishlistCount > 0 ? 'fill-[#1F5C3A] text-[#1F5C3A]' : ''}`}
              />
              {syncedWishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F4A62A] text-[#1A1410] border-2 border-[#1A1410] text-[10px] font-black flex items-center justify-center">
                  {syncedWishlistCount}
                </span>
              )}
            </Link>
          </div>

          {/* Desktop Right: Account, Wishlist, Cart (Full-page links, crisp Cart badge) */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0 font-hatke-body">
            <Link
              href="/account"
              className="flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl hover:bg-[#F6F2E9] border-2 border-transparent hover:border-[#111827] transition-all text-xs font-black text-[#111827]"
            >
              <User className="w-4 h-4 text-[#1F5C3A]" />
              <span>Account</span>
            </Link>

            <Link
              href="/wishlist"
              className="relative flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl hover:bg-[#F6F2E9] border-2 border-transparent hover:border-[#111827] transition-all text-xs font-black text-[#111827]"
            >
              <Heart
                className={`w-4 h-4 ${syncedWishlistCount > 0 ? 'fill-[#1F5C3A] text-[#1F5C3A]' : 'text-[#111827]'}`}
              />
              <span>Wishlist</span>
              {syncedWishlistCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#1F5C3A] text-white text-[10px] font-black leading-none">
                  {syncedWishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-[#F4A62A] hover:bg-[#E09214] border-2 border-[#111827] shadow-[2.5px_2.5px_0px_#111827] transition-all text-xs font-black text-[#111827]"
            >
              <ShoppingCart className="w-4 h-4 stroke-[2.2]" />
              <span>Cart</span>
              {syncedCartCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#1F5C3A] text-white border border-[#111827] text-[10px] font-black leading-none">
                  {syncedCartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Row 2 (48px): Full-Width Rounded Search Bar */}
        <div className="md:hidden px-4 h-[48px] flex items-center border-t border-[#111827]/10 bg-[#FFFFFF]">
          <form
            onSubmit={handleSearchSubmit}
            className="w-full flex items-center bg-[#F6F2E9] border-2 border-[#111827] rounded-full px-3.5 py-1.5 shadow-[1.5px_1.5px_0px_#111827]"
          >
            <Search className="w-4 h-4 text-[#1F5C3A] mr-2 shrink-0" />
            <input
              type="text"
              placeholder="Search for kitchen, brass, gadgets..."
              value={searchValue}
              onChange={handleSearchChange}
              className="bg-transparent border-none text-xs text-[#111827] font-bold focus:outline-none w-full placeholder:text-[#111827]/50"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => {
                  setSearchValue('');
                  if (onSearch) onSearch('');
                }}
                className="text-[#111827]/50 p-0.5"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>
      </header>

      <MobileBottomNav />
    </>
  );
});

export default Navbar;
