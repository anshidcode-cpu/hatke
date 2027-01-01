'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUp, Truck, ShieldCheck, Package } from 'lucide-react';

interface FooterProps {
  lang?: 'en' | 'ml';
  onSelectCategory?: (slug: string) => void;
}

export default function Footer({ lang, onSelectCategory }: FooterProps) {
  const handleScrollTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const quickLinks = [
    { label: lang === 'ml' ? 'അടുക്കള' : 'Kitchen', slug: 'kitchen', href: '/category/kitchen' },
    { label: lang === 'ml' ? 'ഹോം & ഡെക്കർ' : 'Home & Decor', slug: 'home', href: '/category/home' },
    { label: lang === 'ml' ? 'ഗാഡ്ജറ്റുകൾ' : 'Gadgets', slug: 'gadgets', href: '/category/gadgets' },
    { label: lang === 'ml' ? 'സ്റ്റോറേജ്' : 'Storage', slug: 'storage', href: '/category/storage' },
    { label: lang === 'ml' ? 'കോംബോസ്' : 'Combos', slug: 'combos', href: '/category/combos' },
  ];

  const policyLinks = [
    { label: 'Track Order', href: '/track-order' },
    { label: 'Shipping Policy', href: '/shipping-policy' },
    { label: 'Return & Refund Policy', href: '/return-policy' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Contact & Grievance Officer', href: '/contact' },
  ];

  return (
    <footer className="w-full bg-[#1F5C3A] text-[#F6F2E9] border-t-4 border-[#111827] select-none overflow-hidden pb-20 md:pb-0">
      {/* Edition 03 Coconut & Mango Scalloped Awning Trim */}
      <div className="w-full h-5 flex overflow-hidden border-b-2 border-[#111827]">
        {Array.from({ length: 48 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 min-w-[24px] h-full rounded-b-full"
            style={{ backgroundColor: i % 2 === 0 ? '#F4A62A' : '#F6F2E9' }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-hatke-body">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
          {/* Brand Column: Official Wordmark & Seal */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-4">
              <span className="font-hatke-title font-extrabold text-3xl sm:text-4xl leading-none tracking-[-0.02em] text-[#F4A62A]">
                Shokh
              </span>
              <img
                src="/brand/hatke-seal-mango.png"
                alt="Har cheez, thoda shokh"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0"
              />
            </div>
            <p className="text-sm font-bold text-[#FCE3B0] max-w-prose">
              {lang === 'ml'
                ? 'ഓരോന്നും, ഇത്തിരി ഷോഖ്.'
                : 'Har cheez, thoda shokh. Useful everyday Indian finds, picked with a smile.'}
            </p>
          </div>

          {/* Categories Column */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#F4A62A] mb-3">
              {lang === 'ml' ? 'വിഭാഗങ്ങൾ' : 'Shop Categories'}
            </h4>
            <div className="grid grid-cols-1 gap-1.5">
              {quickLinks.map((lnk) =>
                onSelectCategory ? (
                  <button
                    key={lnk.slug}
                    type="button"
                    onClick={() => onSelectCategory(lnk.slug)}
                    className="text-left text-xs font-bold text-[#F6F2E9]/90 hover:text-[#F4A62A] transition-colors py-1 cursor-pointer"
                  >
                    {lnk.label}
                  </button>
                ) : (
                  <Link
                    key={lnk.slug}
                    href={lnk.href}
                    className="text-left text-xs font-bold text-[#F6F2E9]/90 hover:text-[#F4A62A] transition-colors py-1"
                  >
                    {lnk.label}
                  </Link>
                )
              )}
            </div>
          </div>

          {/* Mandatory Indian Compliance & Support Links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#F4A62A] mb-3">
              Help &amp; Policies
            </h4>
            <div className="grid grid-cols-1 gap-1.5">
              {policyLinks.map((lnk) => (
                <Link
                  key={lnk.href}
                  href={lnk.href}
                  className="text-left text-xs font-bold text-[#F6F2E9]/90 hover:text-[#F4A62A] transition-colors py-1"
                >
                  {lnk.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Actions & Top Jump */}
          <div className="md:col-span-2 flex flex-col md:items-end justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <Link
                href="/shop"
                className="px-4 py-2 rounded-full bg-[#F6F2E9] text-[#1A1410] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-xs font-black hover:bg-[#F4A62A] transition-colors"
              >
                Shop All
              </Link>
              <button
                type="button"
                onClick={handleScrollTop}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4A62A] text-[#1A1410] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-xs font-black hover:bg-[#E09214] transition-colors cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{lang === 'ml' ? 'മുകളിലേക്ക്' : 'Top'}</span>
              </button>
            </div>
            <p className="text-[11px] text-[#F6F2E9]/80 lg:text-right">
              © 2026 Shokh Bazaar Crafts • Kochi, Kerala.
            </p>
          </div>
        </div>

        {/* Aligned Single-Row Trust Pills Bar */}
        <div className="mt-8 pt-6 border-t border-[#F4A62A]/25 flex flex-wrap lg:flex-nowrap items-center justify-center lg:justify-between gap-3 text-xs font-bold">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14462B] border border-[#F4A62A]/50 text-[#F6F2E9]">
            <Truck className="w-4 h-4 text-[#F4A62A]" />
            <span>UPI ₹50 OFF • Free Delivery ₹999+</span>
          </span>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14462B] border border-[#F4A62A]/50 text-[#F6F2E9]">
            <ShieldCheck className="w-4 h-4 text-[#F4A62A]" />
            <span>7-Day Easy Returns</span>
          </span>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14462B] border border-[#F4A62A]/50 text-[#F6F2E9]">
            <Package className="w-4 h-4 text-[#F4A62A]" />
            <span>Kochi, Kerala Dispatch</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
