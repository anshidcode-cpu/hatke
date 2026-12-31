'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { initialProducts } from '@/lib/seed-data';
import { getProductSlug } from '@/lib/catalog';
import {
  formatINR,
  estimateDeliveryByPincode,
  FREE_SHIPPING_THRESHOLD_INR,
  STANDARD_SHIPPING_FEE_INR,
} from '@/lib/pricing';
import {
  addItemToCart,
  getCart,
  getSavedForLater,
  markHatkeEntered,
  saveCart,
  saveSavedForLater,
} from '@/lib/hatke-client-store';
import { CartItem, Product } from '@/lib/types';
import {
  MapPin,
  Minus,
  Plus,
  Trash2,
  Bookmark,
  ShieldCheck,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedForLater, setSavedForLater] = useState<Product[]>([]);
  const [pincode, setPincode] = useState('682016');
  const [editingPin, setEditingPin] = useState(false);
  const [now, setNow] = useState<Date | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    markHatkeEntered();
    setNow(new Date());
    const sync = () => {
      setCart(getCart());
      setSavedForLater(getSavedForLater());
    };
    sync();
    setLoaded(true);
    window.addEventListener('hatke-store-sync', sync);
    return () => window.removeEventListener('hatke-store-sync', sync);
  }, []);

  const eta = useMemo(() => estimateDeliveryByPincode(pincode, now), [pincode, now]);

  const subtotal = useMemo(
    () => cart.reduce((s, i) => s + i.product.price * i.quantity, 0),
    [cart]
  );
  const mrpTotal = useMemo(
    () => cart.reduce((s, i) => s + (i.product.originalPrice || i.product.price) * i.quantity, 0),
    [cart]
  );
  const mrpSavings = Math.max(0, mrpTotal - subtotal);
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD_INR ? 0 : STANDARD_SHIPPING_FEE_INR;
  const totalAmount = subtotal + shippingFee;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_INR - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD_INR) * 100));

  const upsells = useMemo(() => {
    const inCartIds = new Set(cart.map((c) => c.product.id.split('::pack-')[0]));
    return initialProducts
      .filter((p) => !inCartIds.has(p.id) && p.price <= 599)
      .slice(0, 2);
  }, [cart]);

  const updateQty = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      const next = cart.filter((i) => i.product.id !== productId);
      setCart(next);
      saveCart(next);
      return;
    }
    const next = cart.map((i) =>
      i.product.id === productId ? { ...i, quantity: nextQty } : i
    );
    setCart(next);
    saveCart(next);
  };

  const handleSaveForLater = (item: CartItem) => {
    const nextCart = cart.filter((i) => i.product.id !== item.product.id);
    const nextSaved = [
      item.product,
      ...savedForLater.filter((p) => p.id !== item.product.id),
    ];
    setCart(nextCart);
    setSavedForLater(nextSaved);
    saveCart(nextCart);
    saveSavedForLater(nextSaved);
  };

  const handleMoveToCart = (prod: Product) => {
    const nextSaved = savedForLater.filter((p) => p.id !== prod.id);
    setSavedForLater(nextSaved);
    saveSavedForLater(nextSaved);
    const nextCart = addItemToCart(prod, 1);
    setCart(nextCart);
  };

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-24 md:pb-0">
      <Navbar initialVisible={true} />

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 space-y-5">
        {/* Delivery Pincode Strip */}
        <div className="bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            <MapPin className="w-4 h-4 text-[#1F5C3A] shrink-0" />
            <span>
              Deliver to: <strong>{pincode || '682016'}</strong>
            </span>
            {eta.serviceable && (
              <span className="text-[#1F5C3A] font-black">• {eta.etaText}</span>
            )}
          </div>
          {editingPin ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-28 min-h-[38px] px-2.5 rounded-xl border-2 border-[#111827] text-xs font-black"
              />
              <button
                type="button"
                onClick={() => setEditingPin(false)}
                className="min-h-[38px] px-3 rounded-xl bg-[#1F5C3A] text-white text-xs font-black cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditingPin(true)}
              className="min-h-[38px] px-3 rounded-xl bg-[#F6F2E9] border border-[#111827] text-xs font-black text-[#1F5C3A] cursor-pointer"
            >
              Change PIN
            </button>
          )}
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="bg-[#FEF08A] rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-black">
            <span>
              {remainingForFree === 0
                ? '100% FREE delivery unlocked on this order!'
                : `Don't pay ₹99 shipping — add ${formatINR(remainingForFree)} more to unlock FREE delivery`}
            </span>
            <span className="font-mono text-[11px] bg-[#111827] text-[#F4A62A] px-2 py-0.5 rounded-full shrink-0">
              ₹999 Free
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white border border-[#111827] overflow-hidden">
            <div
              className="h-full bg-[#1F5C3A] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {loaded && cart.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-8 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 mx-auto text-[#1F5C3A]" />
            <h1 className="text-xl sm:text-2xl font-black font-hatke-title">
              Your Hatke Cart is Empty
            </h1>
            <p className="text-xs sm:text-sm text-[#1A1410]/70">
              Add everyday kitchen, brass, or storage finds to unlock ₹50 off on Prepaid UPI.
            </p>
            <Link
              href="/shop"
              className="inline-flex min-h-[48px] items-center px-6 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-sm font-black"
            >
              Shop Now →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Cart Items + Bridge Upsells */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4 space-y-3"
                >
                  <div className="flex gap-3.5">
                    <Link
                      href={`/product/${getProductSlug(item.product)}`}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border-2 border-[#111827] bg-[#FAF8F0] overflow-hidden shrink-0"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-1">
                      <Link
                        href={`/product/${getProductSlug(item.product)}`}
                        className="text-sm sm:text-base font-black hover:text-[#1F5C3A] line-clamp-2"
                      >
                        {item.product.name}
                      </Link>
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span className="text-base sm:text-lg font-black text-[#111827]">
                          {formatINR(item.product.price * item.quantity)}
                        </span>
                        {item.product.originalPrice &&
                          item.product.originalPrice > item.product.price && (
                            <span className="text-xs line-through text-[#111827]/50">
                              {formatINR(item.product.originalPrice * item.quantity)}
                            </span>
                          )}
                      </div>
                      <p className="text-[11px] font-bold text-[#1F5C3A]">
                        {eta.serviceable ? `Arrives ${eta.etaText}` : 'Dispatched from Kochi'}
                      </p>
                    </div>
                  </div>

                  {/* Qty Stepper + Save for Later + Remove */}
                  <div className="pt-2 border-t border-[#111827]/15 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-xl border-2 border-[#111827] bg-[#F6F2E9] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateQty(item.product.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-10 h-10 flex items-center justify-center hover:bg-[#F4A62A] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-black tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.product.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-10 h-10 flex items-center justify-center hover:bg-[#F4A62A] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveForLater(item)}
                        className="min-h-[40px] px-3 rounded-xl bg-[#F6F2E9] border border-[#111827] text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-[#1F5C3A]" />
                        Save for later
                      </button>
                      <button
                        type="button"
                        onClick={() => updateQty(item.product.id, 0)}
                        className="min-h-[40px] px-3 rounded-xl bg-white border border-[#111827] text-xs font-black text-[#991B1B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Compact 2-Item Bridge Upsell Row */}
              {upsells.length > 0 && (
                <div className="bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4 space-y-3">
                  <h2 className="text-sm font-black font-hatke-title">
                    Quick Add-Ons Under ₹599
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {upsells.map((up) => (
                      <div
                        key={up.id}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAF8F0] border border-[#111827]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={up.image}
                            alt={up.name}
                            className="w-12 h-12 rounded-lg border border-[#111827] object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-black truncate">{up.name}</div>
                            <div className="text-xs font-black text-[#1F5C3A]">
                              {formatINR(up.price)}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCart(addItemToCart(up, 1))}
                          className="shrink-0 min-h-[38px] px-3 rounded-full bg-[#F4A62A] border border-[#111827] text-xs font-black cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right 4 Cols: Flipkart-Style Price Details Card */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-5 space-y-4">
              <h2 className="text-sm font-black uppercase tracking-wider text-[#1A1410]/70 border-b border-[#111827]/15 pb-3">
                Price Details
              </h2>

              <div className="space-y-2.5 text-xs sm:text-sm font-bold tabular-nums">
                <div className="flex justify-between">
                  {(() => {
                    const totalQty = cart.reduce((s, i) => s + i.quantity, 0);
                    return (
                      <span>
                        Price ({totalQty} {totalQty === 1 ? 'item' : 'items'})
                      </span>
                    );
                  })()}
                  <span>{formatINR(mrpTotal)}</span>
                </div>
                <div className="flex justify-between text-[#1F5C3A]">
                  <span>Discount</span>
                  <span>-{formatINR(mrpSavings)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span className={shippingFee === 0 ? 'text-[#1F5C3A]' : ''}>
                    {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="pt-3 border-t-2 border-dashed border-[#111827]/25 flex justify-between text-base font-black">
                  <span>Total Amount</span>
                  <span>{formatINR(totalAmount)}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#DCFCE7] border border-[#1F5C3A]/30 text-xs font-black text-[#1F5C3A]">
                You will save {formatINR(mrpSavings)} on this order (+₹50 more on UPI!)
              </div>

              <button
                type="button"
                onClick={() => router.push('/checkout')}
                className="hidden md:flex w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[4px_4px_0px_#111827] font-black text-base items-center justify-center gap-2 hover:bg-[#14462B] cursor-pointer"
              >
                <span>Place Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] font-semibold text-[#1A1410]/70 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                Safe &amp; Secure Payments • 7-Day Easy Returns
              </p>
            </aside>
          </div>
        )}

        {/* Saved for Later Section */}
        {savedForLater.length > 0 && (
          <section className="bg-white rounded-2xl border-2 border-[#111827] shadow-[3px_3px_0px_#111827] p-4 space-y-3">
            <h2 className="text-sm font-black font-hatke-title">
              Saved For Later ({savedForLater.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedForLater.map((prod) => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAF8F0] border border-[#111827]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-12 h-12 rounded-lg border border-[#111827] object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">{prod.name}</div>
                      <div className="text-xs font-black text-[#1F5C3A]">
                        {formatINR(prod.price)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleMoveToCart(prod)}
                    className="shrink-0 min-h-[38px] px-3 rounded-xl bg-[#1F5C3A] text-white text-xs font-black cursor-pointer"
                  >
                    Move to Cart
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Sticky Bottom Bar (Left Total + Right Leaf Green Place Order) */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white border-t-2 border-[#111827] px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-[0_-4px_12px_rgba(0,0,0,0.1)]">
          <div>
            <div className="text-lg font-black text-[#111827] tabular-nums">
              {formatINR(totalAmount)}
            </div>
            <div className="text-[10px] font-bold text-[#1F5C3A]">
              {shippingFee === 0 ? 'FREE Delivery' : '+₹99 Delivery'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push('/checkout')}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[2px_2px_0px_#111827] font-black text-sm inline-flex items-center gap-1.5"
          >
            Place Order →
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}
