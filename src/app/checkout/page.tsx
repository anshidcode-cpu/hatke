'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CartItem } from '@/lib/types';
import {
  formatINR,
  calculateOrderTotals,
  estimateDeliveryByPincode,
  IS_KERALA_ONLY,
  UPI_PREPAID_DISCOUNT_INR,
  COD_HANDLING_FEE_INR,
} from '@/lib/pricing';
import { trackCommerceEvent } from '@/lib/tracking';
import {
  ShieldCheck,
  Truck,
  Tag,
  CheckCircle2,
  MessageCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Lock,
} from 'lucide-react';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const INDIAN_STATES = [
  'Kerala',
  'Tamil Nadu',
  'Karnataka',
  'Maharashtra',
  'Delhi',
  'Telangana',
  'Andhra Pradesh',
  'Gujarat',
  'West Bengal',
  'Rajasthan',
  'Uttar Pradesh',
  'Other Indian State',
];

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState<Date | undefined>(undefined);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [pincode, setPincode] = useState('682016');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Kochi');
  const [state, setState] = useState('Kerala');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD'>('UPI');
  const [paymentOption, setPaymentOption] = useState<'upi-intent' | 'upi-qr' | 'card' | 'cod'>('upi-intent');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const [showCoupon, setShowCoupon] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    total: number;
    paymentMethod: 'UPI' | 'COD';
    estimatedDelivery: string;
  } | null>(null);

  useEffect(() => {
    setNow(new Date());
    try {
      sessionStorage.setItem('hatke_entered', '1');
      const savedCart = localStorage.getItem('hatke_cart');
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedForm = sessionStorage.getItem('hatke_checkout_form');
      if (savedForm) {
        const parsed = JSON.parse(savedForm);
        if (parsed.customerName) setCustomerName(parsed.customerName);
        if (parsed.customerPhone) setCustomerPhone(parsed.customerPhone);
        if (parsed.customerEmail) setCustomerEmail(parsed.customerEmail);
        if (parsed.pincode) setPincode(parsed.pincode);
        if (parsed.address) setAddress(parsed.address);
        if (parsed.city) setCity(parsed.city);
        if (parsed.state && !IS_KERALA_ONLY) setState(parsed.state);
      }
    } catch {
      // ignore storage errors
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      sessionStorage.setItem(
        'hatke_checkout_form',
        JSON.stringify({ customerName, customerPhone, customerEmail, pincode, address, city, state })
      );
    } catch {
      // ignore
    }
  }, [loaded, customerName, customerPhone, customerEmail, pincode, address, city, state]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const pricing = useMemo(
    () => calculateOrderTotals({ subtotal, couponCode: appliedCoupon, paymentMethod }),
    [subtotal, appliedCoupon, paymentMethod]
  );

  const eta = useMemo(() => estimateDeliveryByPincode(pincode, now), [pincode, now]);

  useEffect(() => {
    if (loaded && cart.length > 0) {
      trackCommerceEvent({
        eventName: 'InitiateCheckout',
        value: pricing.total,
        currency: 'INR',
        contentIds: cart.map((c) => c.product.id.split('::pack-')[0]),
        numItems: cart.reduce((s, i) => s + i.quantity, 0),
      });
    }
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const norm = couponInput.trim().toUpperCase();
    if (['SHOKH15', 'HATKE15', 'KERALA10', 'FIRST100'].includes(norm)) {
      setAppliedCoupon(norm);
      setCouponMsg(`Code ${norm} applied!`);
    } else {
      setCouponMsg('Invalid code. Try SHOKH15 or KERALA10.');
    }
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const finalizeSuccess = (orderNumber: string, total: number, method: 'UPI' | 'COD', est: string) => {
    setConfirmedOrder({
      orderNumber,
      total,
      paymentMethod: method,
      estimatedDelivery: est,
    });
    trackCommerceEvent({
      eventName: 'Purchase',
      eventId: orderNumber,
      value: total,
      currency: 'INR',
      contentIds: cart.map((c) => c.product.id.split('::pack-')[0]),
      numItems: cart.reduce((s, i) => s + i.quantity, 0),
      user: {
        email: customerEmail || undefined,
        phone: customerPhone,
        firstName: customerName.split(' ')[0],
        city,
        state,
        zip: pincode,
      },
    });
    setCart([]);
    try {
      localStorage.removeItem('hatke_cart');
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const itemsPayload = cart.map((item) => {
        const [baseId, packTag] = item.product.id.split('::pack-');
        return {
          productId: baseId,
          packSize: packTag ? Number(packTag) : 1,
          quantity: item.quantity,
        };
      });

      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail || undefined,
          address,
          city,
          state,
          pincode,
          paymentMethod,
          couponCode: appliedCoupon || undefined,
          items: itemsPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not place order. Please check your details.');
        setSubmitting(false);
        return;
      }

      if (paymentMethod === 'UPI' && data.razorpayOrderId && data.razorpayKeyId) {
        const ok = await loadRazorpayScript();
        if (ok && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: data.razorpayKeyId,
            amount: data.pricing.total * 100,
            currency: 'INR',
            name: 'Shokh Bazaar',
            description: `Order ${data.orderNumber}`,
            order_id: data.razorpayOrderId,
            prefill: {
              name: customerName,
              contact: customerPhone.replace(/\D/g, '').slice(-10),
              email: customerEmail || undefined,
            },
            theme: { color: '#1F5C3A' },
            handler: async (response: {
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              const verifyRes = await fetch('/api/checkout/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderNumber: data.orderNumber,
                  razorpayOrderId: data.razorpayOrderId,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              if (verifyRes.ok) {
                finalizeSuccess(data.orderNumber, data.pricing.total, 'UPI', data.estimatedDelivery);
              } else {
                setErrorMsg('Payment verification pending. Please check Track Order with your Order ID.');
              }
              setSubmitting(false);
            },
            modal: {
              ondismiss: () => setSubmitting(false),
            },
          });
          rzp.open();
          return;
        }
      }

      finalizeSuccess(data.orderNumber, data.pricing.total, paymentMethod, data.estimatedDelivery);
    } catch {
      setErrorMsg('Network error while creating order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410]">
      <Navbar
        cart={cart}
        onOpenCart={() => {}}
        onSearch={() => {}}
        lang="en"
        onToggleLang={() => {}}
        initialVisible={true}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {confirmedOrder ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl border-2 border-[#1A1410] shadow-[6px_6px_0px_#1A1410] p-6 sm:p-8 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#DCFCE7] border-2 border-[#1A1410] flex items-center justify-center text-[#1F5C3A]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#F4A62A] border border-[#1A1410] text-xs font-black">
                {confirmedOrder.paymentMethod === 'COD' ? 'COD ORDER RECEIVED' : 'PREPAID UPI CONFIRMED'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black font-hatke-title mt-3">
                Thank you, {customerName || 'Friend'}!
              </h1>
              <p className="text-sm font-semibold text-[#1A1410]/75 mt-1">
                Order ID: <span className="font-mono font-black text-[#1A1410]">{confirmedOrder.orderNumber}</span>
              </p>
            </div>

            <div className="bg-[#F6F2E9] rounded-2xl border border-[#1A1410]/20 p-4 text-left text-sm space-y-1.5">
              <div className="flex justify-between font-bold">
                <span>Amount {confirmedOrder.paymentMethod === 'COD' ? 'Payable on Delivery' : 'Paid'}</span>
                <span className="font-black">{formatINR(confirmedOrder.total)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#1F5C3A]">
                <span>Estimated Delivery</span>
                <span className="font-black">{confirmedOrder.estimatedDelivery}</span>
              </div>
            </div>

            {confirmedOrder.paymentMethod === 'COD' && (
              <a
                href={`https://wa.me/919876543210?text=${encodeURIComponent(
                  `Hi Shokh! Confirming my COD order ${confirmedOrder.orderNumber} for ${formatINR(confirmedOrder.total)} to PIN ${pincode}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] w-full px-4 py-3 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] font-black text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Confirm COD Order on WhatsApp (Fast Dispatch)
              </a>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/track-order"
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F4A62A] border-2 border-[#1A1410] font-black text-sm flex items-center justify-center"
              >
                Track Order
              </Link>
              <Link
                href="/shop"
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F6F2E9] border-2 border-[#1A1410] font-black text-sm flex items-center justify-center"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : loaded && cart.length === 0 ? (
          <div className="max-w-lg mx-auto bg-white rounded-3xl border-2 border-[#1A1410] shadow-[5px_5px_0px_#1A1410] p-8 text-center space-y-4">
            <h1 className="text-2xl font-black font-hatke-title">Your Desi Potli is Empty</h1>
            <p className="text-sm font-medium text-[#1A1410]/75">
              Add a clever everyday find before heading to checkout.
            </p>
            <Link
              href="/shop"
              className="inline-flex min-h-[48px] items-center justify-center px-6 py-3 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] font-black text-sm"
            >
              Browse Shokh Finds →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Mobile Collapsible Order Summary at Top */}
            <div className="lg:hidden bg-white rounded-2xl border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileSummaryOpen((prev) => !prev)}
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between text-xs font-black bg-[#FAF8F0]"
              >
                <span className="inline-flex items-center gap-1.5 text-[#1F5C3A]">
                  {mobileSummaryOpen ? 'Hide Order Summary' : `Show Order Summary (${cart.length} items)`}
                  {mobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
                <span className="text-sm font-black text-[#1A1410]">{formatINR(pricing.total)}</span>
              </button>
              {mobileSummaryOpen && (
                <div className="p-4 border-t border-[#1A1410]/15 space-y-2 text-xs">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex justify-between gap-2 font-bold">
                      <span className="truncate">{item.quantity}× {item.product.name}</span>
                      <span className="shrink-0">{formatINR(item.product.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#1A1410]/15 flex justify-between font-black text-[#1F5C3A]">
                    <span>ETA: {eta.serviceable ? eta.etaText : 'Enter PIN'}</span>
                    <span>Total: {formatINR(pricing.total)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 Cols: Guest Phone-First Checkout Form */}
              <form
                onSubmit={handleSubmit}
                className="lg:col-span-7 bg-white rounded-3xl border-2 border-[#1A1410] shadow-[5px_5px_0px_#1A1410] p-5 sm:p-7 space-y-5"
              >
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-black font-hatke-title">Express Checkout</h1>
                <Link href="/cart" className="text-xs font-black text-[#1F5C3A] inline-flex items-center gap-1 min-h-[44px]">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Cart
                </Link>
              </div>

              <div className="flex items-center gap-2 pb-2 border-b border-[#1A1410]/15">
                <span className="w-6 h-6 rounded-full bg-[#1F5C3A] text-white text-xs font-black flex items-center justify-center">
                  1
                </span>
                <h2 className="text-sm font-black uppercase tracking-wider text-[#1A1410]">
                  Delivery Address
                </h2>
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-[#FEE2E2] border-2 border-[#DC2626] text-xs sm:text-sm font-bold text-[#991B1B]">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Arjun Nair"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#1A1410] bg-[#FAF8F0] text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black mb-1">10-Digit Mobile (WhatsApp / SMS) *</label>
                  <div className="flex items-center rounded-xl border-2 border-[#1A1410] bg-[#FAF8F0] overflow-hidden focus-within:ring-2 focus-within:ring-[#1F5C3A]">
                    <span className="px-3 min-h-[44px] flex items-center bg-[#F6F2E9] border-r-2 border-[#1A1410] text-sm font-black text-[#1A1410] select-none shrink-0">
                      +91
                    </span>
                    <input
                      required
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      className="w-full min-h-[44px] px-3 bg-transparent text-sm font-bold focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black mb-1">Email (Optional — for invoice)</label>
                <input
                  type="email"
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#1A1410] bg-[#FAF8F0] text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-black mb-1">House / Flat, Street &amp; Landmark *</label>
                <input
                  required
                  type="text"
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House No, Street, Near Landmark"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#1A1410] bg-[#FAF8F0] text-sm font-bold"
                />
              </div>

              {/* Stacked on Mobile, Aligned 3-Col City / State / PIN Row on Desktop */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-black mb-1">City / Town *</label>
                  <input
                    required
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#1A1410] bg-[#FAF8F0] text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black mb-1">State *</label>
                  <select
                    value={IS_KERALA_ONLY ? 'Kerala' : state}
                    disabled={IS_KERALA_ONLY}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#1A1410] bg-[#FAF8F0] text-sm font-bold"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black mb-1">6-Digit PIN Code *</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="682016"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#1A1410] bg-[#FAF8F0] text-sm font-bold"
                  />
                  <span className="text-[11px] font-bold text-[#1F5C3A] mt-1 block">
                    {eta.serviceable ? `ETA: ${eta.etaText} (${eta.region})` : eta.error}
                  </span>
                </div>
              </div>

              {/* 2x2 Touch Payment Grid (UPI Intent / UPI QR / Card / COD) */}
              <div className="space-y-3 pt-3 border-t border-[#1A1410]/15">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#1F5C3A] text-white text-xs font-black flex items-center justify-center">
                    2
                  </span>
                  <h2 className="text-sm font-black uppercase tracking-wider text-[#1A1410]">
                    Payment Options
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      id: 'upi-intent' as const,
                      method: 'UPI' as const,
                      title: 'UPI Apps',
                      sub: `GPay / PhonePe • ${formatINR(UPI_PREPAID_DISCOUNT_INR)} OFF`,
                      badge: 'FASTEST',
                    },
                    {
                      id: 'upi-qr' as const,
                      method: 'UPI' as const,
                      title: 'UPI QR Scan',
                      sub: `Desktop QR • ${formatINR(UPI_PREPAID_DISCOUNT_INR)} OFF`,
                      badge: 'INSTANT',
                    },
                    {
                      id: 'card' as const,
                      method: 'UPI' as const,
                      title: 'Card / NetBank',
                      sub: `Prepaid • ${formatINR(UPI_PREPAID_DISCOUNT_INR)} OFF`,
                      badge: null,
                    },
                    {
                      id: 'cod' as const,
                      method: 'COD' as const,
                      title: 'Cash on Delivery',
                      sub: `+${formatINR(COD_HANDLING_FEE_INR)} COD fee`,
                      badge: null,
                    },
                  ].map((opt) => {
                    const active = paymentOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPaymentOption(opt.id);
                          setPaymentMethod(opt.method);
                        }}
                        className={`min-h-[76px] p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                          active
                            ? opt.method === 'COD'
                              ? 'bg-[#FEF08A] border-[#1A1410] shadow-[3px_3px_0px_#1A1410]'
                              : 'bg-[#DCFCE7] border-[#1F5C3A] shadow-[3px_3px_0px_#1A1410]'
                            : 'bg-[#FAF8F0] border-[#1A1410]/30 hover:border-[#1A1410]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs sm:text-sm font-black">{opt.title}</span>
                          {opt.badge && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#1F5C3A] text-white text-[9px] font-black">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-[#1A1410]/75 mt-1">{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || !eta.serviceable}
                className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] font-black text-base flex items-center justify-center gap-2 hover:bg-[#14462B] disabled:opacity-50 cursor-pointer"
              >
                <Lock className="w-4 h-4 text-[#F4A62A]" />
                {submitting
                  ? 'Processing Order...'
                  : paymentMethod === 'UPI'
                  ? `Pay ${formatINR(pricing.total)} via ${paymentOption === 'upi-qr' ? 'UPI QR' : paymentOption === 'card' ? 'Card' : 'UPI'}`
                  : `Place COD Order (${formatINR(pricing.total)})`}
              </button>

              <p className="text-[11px] font-semibold text-center text-[#1A1410]/70 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1F5C3A]" />
                256-bit Encrypted Checkout • 7-Day Easy Replacement
              </p>
            </form>

            {/* Right 5 Cols: Sticky Always-Visible Itemized Order Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-3xl border-2 border-[#1A1410] shadow-[5px_5px_0px_#1A1410] p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-black font-hatke-title border-b border-[#1A1410]/15 pb-3">
                Order Summary &amp; Price Details
              </h2>

              <div className="divide-y divide-[#1A1410]/10 max-h-64 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-12 h-12 rounded-xl border border-[#1A1410] object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate">{item.product.name}</div>
                        <div className="text-[11px] font-semibold text-[#1A1410]/65">Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <div className="text-xs font-black shrink-0">
                      {formatINR(item.product.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Collapsible Coupon Toggle */}
              <div className="border-t border-b border-[#1A1410]/15 py-3">
                <button
                  type="button"
                  onClick={() => setShowCoupon(!showCoupon)}
                  className="w-full min-h-[40px] flex items-center justify-between text-xs font-black text-[#1F5C3A]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    Have a coupon code? (Try SHOKH15)
                  </span>
                  {showCoupon ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showCoupon && (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="SHOKH15"
                      className="flex-1 min-h-[40px] px-3 rounded-xl border-2 border-[#1A1410] text-xs font-bold uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="min-h-[40px] px-4 rounded-xl bg-[#F4A62A] border-2 border-[#1A1410] text-xs font-black"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponMsg && <p className="text-[11px] font-bold text-[#1F5C3A] mt-1">{couponMsg}</p>}
              </div>

              <div className="space-y-2 text-xs sm:text-sm font-bold">
                <div className="flex justify-between">
                  <span className="text-[#1A1410]/70">Items Subtotal</span>
                  <span>{formatINR(pricing.subtotal)}</span>
                </div>
                {pricing.couponDiscount > 0 && (
                  <div className="flex justify-between text-[#1F5C3A]">
                    <span>Coupon ({appliedCoupon})</span>
                    <span>-{formatINR(pricing.couponDiscount)}</span>
                  </div>
                )}
                {pricing.upiDiscount > 0 && (
                  <div className="flex justify-between text-[#1F5C3A]">
                    <span>UPI Prepaid Discount</span>
                    <span>-{formatINR(pricing.upiDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#1A1410]/70">Delivery Fee</span>
                  <span>{pricing.shippingFee === 0 ? 'FREE' : formatINR(pricing.shippingFee)}</span>
                </div>
                {pricing.codFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#1A1410]/70">COD Handling Fee</span>
                    <span>{formatINR(pricing.codFee)}</span>
                  </div>
                )}
                <div className="pt-2 border-t-2 border-[#1A1410] flex justify-between text-base font-black">
                  <span>Total Payable</span>
                  <span>{formatINR(pricing.total)}</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#1A1410]/20 flex items-center gap-2.5 text-xs font-bold">
                <Truck className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                <span>
                  Estimated delivery to {pincode || 'your PIN'}: <strong>{eta.etaText}</strong>
                </span>
              </div>
            </aside>
          </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
