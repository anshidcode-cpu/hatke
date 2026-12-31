'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Store, LayoutGrid, User, ShoppingCart } from 'lucide-react';
import { getCart } from '@/lib/hatke-client-store';

export default function MobileBottomNav() {
  const pathname = usePathname() || '';
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const sync = () => {
      const items = getCart();
      setCartCount(items.reduce((sum, i) => sum + i.quantity, 0));
    };
    sync();
    window.addEventListener('hatke-store-sync', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('hatke-store-sync', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Hide on /, PDP, Cart, and Checkout so their dedicated sticky bottom CTA bars own the thumb zone
  if (
    pathname === '/' ||
    pathname.startsWith('/product/') ||
    pathname === '/cart' ||
    pathname === '/checkout'
  ) {
    return null;
  }

  const tabs = [
    { href: '/shop', label: 'Shop', icon: Store, match: pathname === '/shop' },
    {
      href: '/categories',
      label: 'Categories',
      icon: LayoutGrid,
      match: pathname === '/categories' || pathname.startsWith('/category/'),
    },
    {
      href: '/account',
      label: 'Account',
      icon: User,
      match: pathname === '/account' || pathname === '/orders' || pathname === '/track-order',
    },
    { href: '/cart', label: 'Cart', icon: ShoppingCart, match: pathname === '/cart', badge: cartCount },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#FFFFFF] border-t-2 border-[#111827] shadow-[0_-3px_0_rgba(17,24,39,0.08)] pb-[env(safe-area-inset-bottom)] font-hatke-body"
    >
      <div className="grid grid-cols-4 h-[60px]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                tab.match ? 'text-[#1F5C3A] font-black' : 'text-[#111827]/70 font-bold'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${tab.match ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F4A62A] text-[#111827] border border-[#111827] text-[9px] font-black flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] leading-none tracking-tight">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
