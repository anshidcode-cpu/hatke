'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import { formatINR } from '@/lib/pricing';
import { Search, Package, Truck, CheckCircle2, ArrowLeft, ExternalLink } from 'lucide-react';

interface TrackedOrder {
  order_number: string;
  status: string;
  payment_method: string;
  payment_status: string;
  total_inr: number;
  estimated_delivery?: string;
  tracking_number?: string | null;
  tracking_url?: string | null;
  created_at: string;
  order_items?: {
    product_name: string;
    variant_label?: string;
    quantity: number;
    unit_price_inr: number;
    image_url?: string;
  }[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/track-order?orderNumber=${encodeURIComponent(orderNumber.trim())}&phone=${encodeURIComponent(phone.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Unable to check order right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] flex flex-col font-hatke-body">
      <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b-2 border-[#111827] px-4 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <Link href="/shop" className="flex items-center gap-2">
            <img src="/brand/k-symbol-mango.png" alt="Shokh" className="w-8 h-8 object-contain" />
            <span className="font-hatke-title font-extrabold text-2xl leading-none tracking-[-0.02em] text-[#1F5C3A]">Shokh</span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#F4A62A] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-xs font-black text-[#111827]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Shop</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="rounded-3xl bg-[#FFFFFF] border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-[#1F5C3A] text-white text-[11px] font-black uppercase tracking-wider">
              Live Parcel Lookup
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-hatke-title text-[#111827]">
            Track Your Shokh Order
          </h1>
          <p className="text-xs sm:text-sm text-[#111827]/75 font-medium mt-1 mb-6">
            Enter your Order ID (e.g. HTK-1042) and the 10-digit mobile number used at checkout.
          </p>

          <form onSubmit={handleTrack} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs font-black text-[#111827] mb-1">Order ID</label>
              <input
                type="text"
                required
                placeholder="e.g. HTK-1042"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF9F6] border-2 border-[#111827] text-sm font-bold font-mono focus:outline-none focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-[#111827] mb-1">10-Digit Mobile</label>
              <input
                type="tel"
                inputMode="numeric"
                required
                maxLength={10}
                placeholder="9847000000"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF9F6] border-2 border-[#111827] text-sm font-bold font-mono focus:outline-none focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="sm:col-span-2 min-h-[48px] rounded-full bg-[#F4A62A] hover:bg-[#E09214] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-sm font-black text-[#111827] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Checking...' : 'Track Order'}</span>
            </button>
          </form>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border-2 border-red-700 text-red-900 text-xs font-bold">
              {error}
            </div>
          )}

          {order && (
            <div className="mt-6 pt-6 border-t-2 border-[#111827]/15 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#111827]/60">ORDER</span>
                  <h2 className="text-lg font-black font-hatke-title">{order.order_number}</h2>
                </div>
                <span className="px-3.5 py-1 rounded-full bg-[#1F5C3A] text-white text-xs font-black uppercase">
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#111827]/20">
                  <div className="flex items-center gap-1.5 font-black text-[#1F5C3A] mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Payment</span>
                  </div>
                  <p className="font-bold">
                    {order.payment_method} ({order.payment_status}) • {formatINR(order.total_inr)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#111827]/20">
                  <div className="flex items-center gap-1.5 font-black text-[#1F5C3A] mb-0.5">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Estimated Delivery</span>
                  </div>
                  <p className="font-bold">{order.estimated_delivery || '3–5 Working Days'}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#111827]/20">
                  <div className="flex items-center gap-1.5 font-black text-[#1F5C3A] mb-0.5">
                    <Package className="w-3.5 h-3.5" />
                    <span>AWB / Courier</span>
                  </div>
                  {order.tracking_url ? (
                    <a
                      href={order.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-black text-[#1F5C3A] underline"
                    >
                      <span>{order.tracking_number || 'Track Parcel'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <p className="font-bold">{order.tracking_number || 'Preparing for dispatch'}</p>
                  )}
                </div>
              </div>

              {order.order_items && order.order_items.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#111827]/70">
                    Items in Parcel
                  </h3>
                  {order.order_items.map((it, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#111827]/15 text-xs"
                    >
                      <span className="font-bold">
                        {it.product_name} {it.variant_label ? `(${it.variant_label})` : ''} × {it.quantity}
                      </span>
                      <span className="font-black">{formatINR(it.unit_price_inr * it.quantity)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
