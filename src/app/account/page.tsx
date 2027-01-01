'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { markHatkeEntered } from '@/lib/hatke-client-store';
import {
  User,
  Package,
  Heart,
  Tag,
  MessageCircle,
  ChevronRight,
  MapPin,
  Truck,
  RotateCcw,
  ShieldCheck,
  FileText,
  PhoneCall,
} from 'lucide-react';

const SETTINGS_LINKS = [
  { href: '/checkout', label: 'Saved Addresses', icon: MapPin },
  { href: '/track-order', label: 'Track Order', icon: Truck },
  { href: '/return-policy', label: 'Returns & Refund Policy', icon: RotateCcw },
  { href: '/shipping-policy', label: 'Shipping Policy', icon: Package },
  { href: '/privacy-policy', label: 'Privacy Policy', icon: ShieldCheck },
  { href: '/terms', label: 'Terms & Conditions', icon: FileText },
  { href: '/contact', label: 'Contact & Grievance Officer', icon: PhoneCall },
];

export default function AccountHubPage() {
  useEffect(() => {
    markHatkeEntered();
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar initialVisible={true} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Top Profile / Greeting Strip */}
        <section className="bg-white rounded-3xl border-2 border-[#111827] shadow-[4px_4px_0px_#111827] p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#F4A62A] border-2 border-[#111827] flex items-center justify-center text-[#111827] shrink-0">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black font-hatke-title">
                Namaskaram, Shokh Shopper!
              </h1>
              <p className="text-xs font-semibold text-[#1A1410]/70">
                Express Guest Checkout &amp; Order Tracking
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1F5C3A] text-white border-2 border-[#111827] text-xs font-black inline-flex items-center shrink-0"
          >
            Sign In
          </Link>
        </section>

        {/* 2x2 Quick Action Grid */}
        <section className="grid grid-cols-2 gap-3">
          <Link
            href="/orders"
            className="min-h-[68px] bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4 flex items-center gap-3 hover:bg-[#FAF8F0]"
          >
            <Package className="w-5 h-5 text-[#1F5C3A] shrink-0" />
            <span className="text-sm font-black">Orders</span>
          </Link>
          <Link
            href="/wishlist"
            className="min-h-[68px] bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4 flex items-center gap-3 hover:bg-[#FAF8F0]"
          >
            <Heart className="w-5 h-5 text-[#1F5C3A] shrink-0" />
            <span className="text-sm font-black">Wishlist</span>
          </Link>
          <Link
            href="/category/under-499"
            className="min-h-[68px] bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4 flex items-center gap-3 hover:bg-[#FAF8F0]"
          >
            <Tag className="w-5 h-5 text-[#F4A62A] shrink-0" />
            <span className="text-sm font-black">Coupons &amp; Deals</span>
          </Link>
          <a
            href="https://wa.me/919876543210?text=Hi%20Hatke%20Support!"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[68px] bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4 flex items-center gap-3 hover:bg-[#FAF8F0]"
          >
            <MessageCircle className="w-5 h-5 text-[#1F5C3A] shrink-0" />
            <span className="text-sm font-black">Help / WhatsApp</span>
          </a>
        </section>

        {/* Grouped Vertical Settings List with Chevrons */}
        <section className="bg-white rounded-3xl border-2 border-[#111827] shadow-[4px_4px_0px_#111827] divide-y divide-[#111827]/15 overflow-hidden">
          {SETTINGS_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="min-h-[54px] px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF8F0] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                  <span className="text-sm font-black">{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#1A1410]/50" />
              </Link>
            );
          })}
        </section>
      </main>

      <Footer />
    </div>
  );
}
