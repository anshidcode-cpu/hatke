'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { markHatkeEntered } from '@/lib/hatke-client-store';
import { Package, Search, MessageCircle, ArrowLeft } from 'lucide-react';

export default function OrdersPage() {
  useEffect(() => {
    markHatkeEntered();
  }, []);

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-20 md:pb-0">
      <Navbar initialVisible={true} />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Package className="w-6 h-6 text-[#1F5C3A]" />
            <h1 className="text-2xl sm:text-3xl font-black font-hatke-title">My Orders</h1>
          </div>
          <Link href="/account" className="text-xs font-black text-[#1F5C3A] inline-flex items-center gap-1 min-h-[44px]">
            <ArrowLeft className="w-4 h-4" />
            Account
          </Link>
        </div>

        <div className="bg-white rounded-3xl border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-black font-hatke-title">Track Any Order With Order ID + Mobile</h2>
          <p className="text-xs sm:text-sm font-medium text-[#1A1410]/75">
            Placed a guest order via UPI or COD? Enter your Order Number (e.g. HTK-12345678) and 10-digit mobile number to view live dispatch status and AWB tracking.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/track-order"
              className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-sm font-black inline-flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              Open Order Tracker →
            </Link>
            <a
              href="https://wa.me/919876543210?text=Hi%20Hatke!%20I%20want%20an%20update%20on%20my%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-[#F4A62A] text-[#1A1410] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-sm font-black inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Order Support
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
