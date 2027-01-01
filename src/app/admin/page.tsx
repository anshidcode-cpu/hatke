'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { getSupabasePublic } from '@/lib/supabase';
import { formatINR } from '@/lib/pricing';
import {
  ShieldCheck,
  RefreshCw,
  MessageCircle,
  LogOut,
  ArrowLeft,
  Save,
  Lock,
} from 'lucide-react';

interface AdminOrderItem {
  id: string;
  product_name: string;
  variant_label?: string;
  quantity: number;
  unit_price_inr: number;
}

interface AdminOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  pincode: string;
  city: string;
  state: string;
  payment_method: 'UPI' | 'COD';
  payment_status: string;
  status: string;
  total_inr: number;
  tracking_number: string | null;
  tracking_url: string | null;
  created_at: string;
  order_items?: AdminOrderItem[];
}

const FILTER_TABS = [
  { id: 'all', label: 'All Orders' },
  { id: 'pending_confirmation', label: 'Pending COD Confirm' },
  { id: 'prepaid', label: 'Prepaid UPI' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'rto', label: 'RTO' },
];

export default function AdminDashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [filter, setFilter] = useState('all');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [reconcileMsg, setReconcileMsg] = useState<string | null>(null);

  const [draftEdits, setDraftEdits] = useState<
    Record<string, { status: string; trackingNumber: string; trackingUrl: string }>
  >({});

  const fetchOrders = useCallback(
    async (accessToken: string, activeFilter: string) => {
      setLoadingOrders(true);
      try {
        const res = await fetch(`/api/admin/orders?filter=${encodeURIComponent(activeFilter)}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const data = await res.json();
        if (res.ok) {
          setOrders(data.orders || []);
        } else {
          setAuthError(data.error || 'Unauthorized');
        }
      } catch {
        setAuthError('Failed to fetch orders.');
      } finally {
        setLoadingOrders(false);
      }
    },
    []
  );

  useEffect(() => {
    const supabase = getSupabasePublic();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      const accessToken = data.session?.access_token || null;
      setToken(accessToken);
      setAuthLoading(false);
      if (accessToken) {
        fetchOrders(accessToken, filter);
      }
    });
  }, [fetchOrders, filter]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const supabase = getSupabasePublic();
    if (!supabase) {
      setAuthError('Supabase env vars are not configured on this deployment.');
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session?.access_token) {
      setAuthError(error?.message || 'Invalid credentials.');
      return;
    }
    setToken(data.session.access_token);
    fetchOrders(data.session.access_token, filter);
  };

  const handleLogout = async () => {
    const supabase = getSupabasePublic();
    if (supabase) await supabase.auth.signOut();
    setToken(null);
    setOrders([]);
  };

  const handleReconcile = async () => {
    if (!token) return;
    setReconcileMsg('Checking Razorpay for captured payments...');
    try {
      const res = await fetch('/api/admin/reconcile', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setReconcileMsg(
        res.ok
          ? `Reconciled ${data.reconciled || 0} pending order(s).`
          : data.error || 'Reconcile failed.'
      );
      if (res.ok) fetchOrders(token, filter);
    } catch {
      setReconcileMsg('Network error during reconciliation.');
    }
  };

  const handleSaveOrder = async (order: AdminOrder) => {
    if (!token) return;
    const draft = draftEdits[order.id];
    if (!draft) return;
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        orderId: order.id,
        status: draft.status,
        trackingNumber: draft.trackingNumber,
        trackingUrl: draft.trackingUrl,
      }),
    });
    if (res.ok) {
      fetchOrders(token, filter);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F6F2E9] flex items-center justify-center font-black text-sm">
        Checking admin session...
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white rounded-3xl border-2 border-[#1A1410] shadow-[6px_6px_0px_#1A1410] p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2 text-[#1F5C3A]">
            <Lock className="w-5 h-5" />
            <h1 className="text-xl font-black font-hatke-title">Shokh Ops Admin</h1>
          </div>
          <p className="text-xs font-semibold text-[#1A1410]/70">
            Protected by Supabase Auth + Server Role Verification.
          </p>

          {authError && (
            <div className="p-3 rounded-xl bg-[#FEE2E2] border border-[#DC2626] text-xs font-bold text-[#991B1B]">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs font-black mb-1">Admin Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border-2 border-[#1A1410] text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-black mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border-2 border-[#1A1410] text-sm font-bold"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] font-black text-sm cursor-pointer"
          >
            Sign In to Admin
          </button>

          <Link href="/shop" className="block text-center text-xs font-black text-[#1F5C3A] underline pt-1">
            ← Back to Storefront
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="bg-white rounded-3xl border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#1F5C3A]" />
            <div>
              <h1 className="text-xl font-black font-hatke-title">Shokh Operations Dashboard</h1>
              <p className="text-xs font-semibold text-[#1A1410]/70">
                Manage Prepaid &amp; COD orders, AWB tracking, and Razorpay reconciliation.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReconcile}
              className="min-h-[44px] px-4 rounded-xl bg-[#F4A62A] border-2 border-[#1A1410] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reconcile Razorpay
            </button>
            <Link
              href="/shop"
              className="min-h-[44px] px-4 rounded-xl bg-[#F6F2E9] border-2 border-[#1A1410] text-xs font-black inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Store
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] px-4 rounded-xl bg-white border-2 border-[#1A1410] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </header>

        {reconcileMsg && (
          <div className="p-3 rounded-2xl bg-[#DCFCE7] border-2 border-[#1F5C3A] text-xs font-black text-[#1F5C3A]">
            {reconcileMsg}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[44px] px-4 rounded-full border-2 border-[#1A1410] text-xs font-black cursor-pointer ${
                filter === tab.id ? 'bg-[#1F5C3A] text-white' : 'bg-white text-[#1A1410]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {loadingOrders ? (
          <div className="p-8 text-center font-black text-sm">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-[#1A1410] p-8 text-center text-sm font-bold">
            No orders found for this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const draft = draftEdits[order.id] || {
                status: order.status,
                trackingNumber: order.tracking_number || '',
                trackingUrl: order.tracking_url || '',
              };
              const waMsg = `Namaskaram ${order.customer_name}! Confirming your Shokh COD order ${order.order_number} (${formatINR(
                order.total_inr
              )}) to ${order.city}, PIN ${order.pincode}. Reply YES to dispatch today.`;
              const waUrl = `https://wa.me/91${order.customer_phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                waMsg
              )}`;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-black text-sm">{order.order_number}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F4A62A] border border-[#1A1410] text-[10px] font-black">
                          {order.payment_method} ({order.payment_status})
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F6F2E9] border border-[#1A1410] text-[10px] font-black uppercase">
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs font-bold mt-1">
                        {order.customer_name} • +91 {order.customer_phone} • {order.city}, {order.state} ({order.pincode})
                      </p>
                      <p className="text-xs text-[#1A1410]/70 mt-0.5">
                        {(order.order_items || [])
                          .map((i) => `${i.quantity}× ${i.product_name}`)
                          .join(', ')}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black">{formatINR(order.total_inr)}</div>
                      {order.payment_method === 'COD' && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#DCFCE7] text-[#1F5C3A] border border-[#1F5C3A] text-[11px] font-black"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Confirm COD on WhatsApp
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Status & AWB Editor */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-[#1A1410]/10">
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, status: e.target.value },
                        }))
                      }
                      className="min-h-[40px] px-3 rounded-xl border-2 border-[#1A1410] text-xs font-bold bg-[#FAF8F0]"
                    >
                      <option value="pending">pending</option>
                      <option value="pending_confirmation">pending_confirmation</option>
                      <option value="confirmed">confirmed</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="rto">rto</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                    <input
                      type="text"
                      placeholder="AWB / Tracking No"
                      value={draft.trackingNumber}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, trackingNumber: e.target.value },
                        }))
                      }
                      className="min-h-[40px] px-3 rounded-xl border-2 border-[#1A1410] text-xs font-bold"
                    />
                    <input
                      type="url"
                      placeholder="Courier Tracking URL"
                      value={draft.trackingUrl}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, trackingUrl: e.target.value },
                        }))
                      }
                      className="min-h-[40px] px-3 rounded-xl border-2 border-[#1A1410] text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveOrder(order)}
                      className="min-h-[40px] px-4 rounded-xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
