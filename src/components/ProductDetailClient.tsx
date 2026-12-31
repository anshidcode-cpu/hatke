'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import Footer from '@/components/Footer';
import { ProductEnriched, PackVariant, getProductSlug } from '@/lib/catalog';
import {
  formatINR,
  estimateDeliveryByPincode,
  FREE_SHIPPING_THRESHOLD_INR,
  STANDARD_SHIPPING_FEE_INR,
  UPI_PREPAID_DISCOUNT_INR,
} from '@/lib/pricing';
import { trackCommerceEvent } from '@/lib/tracking';
import { CartItem, Product } from '@/lib/types';
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Eye,
  ShoppingBag,
  Sparkles,
  MapPin,
  ArrowLeft,
} from 'lucide-react';

interface ProductDetailClientProps {
  product: ProductEnriched;
  relatedProducts: Product[];
}

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<PackVariant>(product.variants[0]);
  const [pincode, setPincode] = useState('682016');
  const [now, setNow] = useState<Date | undefined>(undefined);
  const [istCutoff, setIstCutoff] = useState('Same-day Kochi dispatch before 4:00 PM IST');
  const [showStickyAtc, setShowStickyAtc] = useState(false);
  const inlineAtcRef = useRef<HTMLDivElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const gallery = useMemo(() => {
    const imgs = [product.image, ...(product.gallery || [])].filter(Boolean);
    const unique = Array.from(new Set(imgs));
    while (unique.length < 3) {
      unique.push(product.image);
    }
    return unique;
  }, [product]);

  const deliveryEstimate = useMemo(() => estimateDeliveryByPincode(pincode, now), [pincode, now]);

  const unitEffectivePrice = selectedVariant.price;
  const shippingPreview = unitEffectivePrice >= FREE_SHIPPING_THRESHOLD_INR ? 0 : STANDARD_SHIPPING_FEE_INR;
  const upiTotalPreview = Math.max(1, unitEffectivePrice + shippingPreview - UPI_PREPAID_DISCOUNT_INR);

  useEffect(() => {
    const d = new Date();
    setNow(d);
    try {
      const istString = d.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
      const istDate = new Date(istString);
      const minsNow = istDate.getHours() * 60 + istDate.getMinutes();
      const cutoffMins = 16 * 60; // 4:00 PM IST
      if (minsNow < cutoffMins) {
        const diff = cutoffMins - minsNow;
        const hrs = Math.floor(diff / 60);
        const mins = diff % 60;
        setIstCutoff(`Order within ${hrs}h ${mins}m for today's Kochi dispatch`);
      } else {
        setIstCutoff('Ships tomorrow morning from Kochi (IST)');
      }
    } catch {
      // ignore
    }

    try {
      sessionStorage.setItem('hatke_entered', '1');
      document.cookie = 'hatke_entered=1; max-age=604800; path=/';
      const saved = localStorage.getItem('hatke_cart');
      if (saved) setCart(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }

    const el = inlineAtcRef.current;
    let obs: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      obs = new IntersectionObserver(
        ([entry]) => setShowStickyAtc(!entry.isIntersecting),
        { threshold: 0.1 }
      );
      obs.observe(el);
    }

    trackCommerceEvent({
      eventName: 'ViewContent',
      value: product.price,
      currency: 'INR',
      contentIds: [product.id],
      contentName: product.name,
      numItems: 1,
    });

    return () => {
      if (obs) obs.disconnect();
    };
  }, [product.id, product.name, product.price]);

  const syncCart = (next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem('hatke_cart', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddToCart = (openDrawer = true) => {
    const cartProduct: Product = {
      ...product,
      id: selectedVariant.packSize === 1 ? product.id : `${product.id}::pack-${selectedVariant.packSize}`,
      name: selectedVariant.packSize === 1 ? product.name : `${product.name} (${selectedVariant.label})`,
      price: selectedVariant.price,
      originalPrice: selectedVariant.originalPrice,
    };

    const existing = cart.find((item) => item.product.id === cartProduct.id);
    const nextCart = existing
      ? cart.map((item) =>
          item.product.id === cartProduct.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      : [...cart, { product: cartProduct, quantity: 1 }];

    syncCart(nextCart);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);

    trackCommerceEvent({
      eventName: 'AddToCart',
      value: selectedVariant.price,
      currency: 'INR',
      contentIds: [product.id],
      contentName: cartProduct.name,
      numItems: 1,
    });

    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const handleBuyNow = () => {
    handleAddToCart(false);
    router.push('/checkout');
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      syncCart(cart.filter((i) => i.product.id !== productId));
      return;
    }
    syncCart(cart.map((i) => (i.product.id === productId ? { ...i, quantity } : i)));
  };

  const handleApplyPromo = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'HATKE15') {
      setAppliedDiscount(15);
      return true;
    }
    if (normalized === 'KERALA10') {
      setAppliedDiscount(10);
      return true;
    }
    return false;
  };

  const discountPct =
    selectedVariant.originalPrice > selectedVariant.price
      ? Math.round(((selectedVariant.originalPrice - selectedVariant.price) / selectedVariant.originalPrice) * 100)
      : product.discountPercent || 0;

  const whatsappUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Hi Hatke! I want to order / ask about ${product.name} (${selectedVariant.label} - ${formatINR(selectedVariant.price)}).`
  )}`;

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-24 md:pb-0">
      <Navbar
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => router.push('/shop')}
        onSearch={(q) => router.push(`/shop?q=${encodeURIComponent(q)}`)}
        lang="en"
        onToggleLang={() => {}}
        initialVisible={true}
      />

      {/* Above-the-fold Trust Strip */}
      <div className="bg-[#1F5C3A] text-[#F6F2E9] border-b-2 border-[#1A1410] px-4 py-2 text-center text-xs sm:text-sm font-bold tracking-wide">
        UPI &amp; COD Available • Free Delivery ₹999+ (₹99 under ₹999) • 7-Day Easy Returns
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between gap-3 mb-5 text-xs font-bold text-[#1A1410]/70">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href="/shop" className="inline-flex items-center gap-1 text-[#1F5C3A] hover:underline min-h-[44px]">
              <ArrowLeft className="w-4 h-4" />
              Back to Shop
            </Link>
            <span>/</span>
            <span>{product.category}</span>
            <span>/</span>
            <span className="text-[#1A1410] truncate max-w-[180px] sm:max-w-none">{product.name}</span>
          </div>
          {product.is3dAvailable && (
            <Link
              href={`/inspect/${product.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#1F5C3A] text-white border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] text-xs font-black hover:bg-[#14462B] min-h-[44px]"
            >
              <Eye className="w-3.5 h-3.5 text-[#F4A62A]" />
              Inspect 3D Model
            </Link>
          )}
        </div>

        {/* 12-Column Sticky Split on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 Cols: Sticky Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-3">
            <div className="relative aspect-square w-full rounded-3xl bg-white border-2 border-[#1A1410] shadow-[6px_6px_0px_#1A1410] overflow-hidden">
              <img
                src={gallery[selectedImageIdx]}
                alt={product.name}
                width={800}
                height={800}
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
              {discountPct > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#F4A62A] text-[#1A1410] border-2 border-[#1A1410] font-black text-xs shadow-[2px_2px_0px_#1A1410]">
                  -{discountPct}% OFF
                </span>
              )}
              {product.badge && (
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#1F5C3A] text-white border-2 border-[#1A1410] font-black text-xs shadow-[2px_2px_0px_#1A1410]">
                  {product.badge}
                </span>
              )}
            </div>

            <div className="grid grid-cols-4 gap-3">
              {gallery.slice(0, 4).map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-square rounded-2xl border-2 overflow-hidden bg-white transition-all min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C3A] ${
                    selectedImageIdx === idx
                      ? 'border-[#1F5C3A] ring-2 ring-[#F4A62A] shadow-[3px_3px_0px_#1A1410]'
                      : 'border-[#1A1410]/40 hover:border-[#1A1410]'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    width={240}
                    height={240}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Buy Box */}
          <div className="lg:col-span-5 bg-white rounded-3xl border-2 border-[#1A1410] shadow-[6px_6px_0px_#1A1410] p-5 sm:p-7 space-y-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F6F2E9] border border-[#1A1410]/30 text-[11px] font-black uppercase tracking-wider text-[#1F5C3A]">
                  <Sparkles className="w-3 h-3 text-[#F4A62A]" />
                  {product.category}
                </span>
                <div className="flex items-center gap-1.5 text-sm font-black">
                  <Star className="w-4 h-4 fill-[#F4A62A] text-[#F4A62A]" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-[#1A1410]/60 font-semibold">({product.reviewCount} reviews)</span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black font-hatke-title leading-tight text-[#1A1410]">
                {product.name}
              </h1>
              <p className="mt-2 text-sm sm:text-base font-medium text-[#1A1410]/80 leading-relaxed">
                {product.benefitHeadline}
              </p>
            </div>

            {/* Scannable Benefit Bullets */}
            <ul className="space-y-2 bg-[#F6F2E9] rounded-2xl p-4 border border-[#1A1410]/20">
              {product.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm font-semibold text-[#1A1410]">
                  <Check className="w-4 h-4 text-[#1F5C3A] shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {/* Visible Tappable Pack Variants */}
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-[#1A1410]/70 mb-2">
                Choose Pack Size
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {product.variants.map((variant) => {
                  const active = selectedVariant.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`relative rounded-2xl border-2 p-2.5 text-left transition-all min-h-[68px] ${
                        active
                          ? 'bg-[#1F5C3A] text-white border-[#1A1410] shadow-[3px_3px_0px_#1A1410]'
                          : 'bg-[#F6F2E9] text-[#1A1410] border-[#1A1410]/40 hover:border-[#1A1410]'
                      }`}
                    >
                      {variant.badge && (
                        <span className="inline-block mb-1 px-1.5 py-0.5 rounded bg-[#F4A62A] text-[#1A1410] text-[9px] font-black uppercase">
                          {variant.badge}
                        </span>
                      )}
                      <div className="text-xs font-black">{variant.label}</div>
                      <div className="text-sm font-black mt-0.5">{formatINR(variant.price)}</div>
                      {variant.savingsText && (
                        <div className={`text-[10px] font-bold ${active ? 'text-[#F4A62A]' : 'text-[#1F5C3A]'}`}>
                          {variant.savingsText}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price + Total + Return Link */}
            <div className="border-t-2 border-b-2 border-[#1A1410]/15 py-4 space-y-1.5">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl font-black text-[#1A1410]">{formatINR(selectedVariant.price)}</span>
                {selectedVariant.originalPrice > selectedVariant.price && (
                  <span className="text-base line-through text-[#1A1410]/50 font-bold">
                    {formatINR(selectedVariant.originalPrice)}
                  </span>
                )}
                <span className="text-xs font-black text-[#1F5C3A] bg-[#DCFCE7] px-2.5 py-1 rounded-full border border-[#1F5C3A]/30">
                  Pay {formatINR(upiTotalPreview)} with ₹50 UPI Prepaid Off
                </span>
              </div>
              <p className="text-xs font-semibold text-[#1A1410]/75">
                MRP inclusive of all taxes •{' '}
                {shippingPreview === 0
                  ? 'Qualifies for FREE delivery'
                  : `+ ${formatINR(shippingPreview)} delivery (Free on ₹999+)`}{' '}
                •{' '}
                <Link href="/return-policy" className="text-[#1F5C3A] underline font-bold">
                  7-Day Easy Return Policy
                </Link>
              </p>
            </div>

            {/* 6-digit Indian Pincode ETA Check */}
            <div className="bg-[#FAF8F0] rounded-2xl border-2 border-[#1A1410]/20 p-3.5 space-y-2">
              <label htmlFor="pdp-pincode" className="flex items-center gap-1.5 text-xs font-black text-[#1A1410]">
                <MapPin className="w-4 h-4 text-[#1F5C3A]" />
                Check Delivery Date to Your Pincode
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="pdp-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit PIN"
                  className="flex-1 min-h-[44px] px-3 rounded-xl border-2 border-[#1A1410] bg-white font-bold text-sm"
                />
                <span className="text-xs font-black text-[#1F5C3A] px-2">
                  {deliveryEstimate.serviceable ? deliveryEstimate.etaText : 'Enter 6-digit PIN'}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#1A1410]/75">
                {deliveryEstimate.serviceable
                  ? `${deliveryEstimate.region} • ${istCutoff}`
                  : deliveryEstimate.error}
              </p>
            </div>

            {/* Primary CTAs */}
            <div ref={inlineAtcRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] font-black text-base flex items-center justify-center gap-2 hover:bg-[#14462B] active:translate-y-[2px] cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                {addedFeedback ? 'Added to Potli!' : 'ADD TO CART'}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-[#F4A62A] text-[#1A1410] border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] font-black text-base flex items-center justify-center gap-2 hover:bg-[#eab308] active:translate-y-[2px] cursor-pointer"
              >
                Buy Now (UPI / COD) →
              </button>
            </div>

            {/* WhatsApp Order CTA */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] w-full px-4 py-2.5 rounded-2xl bg-[#FFFFFF] text-[#1F5C3A] border-2 border-[#1F5C3A] font-black text-sm flex items-center justify-center gap-2 hover:bg-[#DCFCE7] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order or Ask on WhatsApp
            </a>

            {/* 3-Line Risk Reversal Block */}
            <div className="space-y-2 pt-2 border-t border-[#1A1410]/15 text-xs font-bold text-[#1A1410]/85">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                <span>100% Secure Razorpay UPI &amp; Cards (₹50 Instant Prepaid Off)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                <span>Tracked India Post / Shiprocket Dispatch from Kochi, Kerala</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                <span>7-Day Easy Replacement or Refund on Damaged / Wrong Items</span>
              </div>
            </div>
          </div>
        </div>

        {/* Vertical Scannable Sections (NO horizontal tabs) */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Specifications */}
            <section className="bg-white rounded-3xl border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] p-6">
              <h2 className="text-xl font-black font-hatke-title mb-4">Product Specifications</h2>
              <dl className="divide-y divide-[#1A1410]/10">
                {Object.entries(product.specs || {}).map(([key, val]) => (
                  <div key={key} className="py-2.5 flex justify-between gap-4 text-sm">
                    <dt className="font-bold text-[#1A1410]/70">{key}</dt>
                    <dd className="font-black text-[#1A1410] text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Legal Metrology Block (Mandatory India E-Commerce Compliance) */}
            <section className="bg-[#FAF8F0] rounded-3xl border-2 border-[#1A1410] p-6">
              <h2 className="text-lg font-black font-hatke-title mb-3">
                Legal Metrology &amp; Importer Information
              </h2>
              <dl className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="font-bold text-[#1A1410]/70">MRP (Inclusive of all taxes)</dt>
                  <dd className="font-black">{formatINR(selectedVariant.originalPrice)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-bold text-[#1A1410]/70">Net Quantity</dt>
                  <dd className="font-black">
                    {selectedVariant.packSize} × {product.netQuantity}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-bold text-[#1A1410]/70">Country of Origin</dt>
                  <dd className="font-black">{product.countryOfOrigin}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-bold text-[#1A1410]/70">Packer / Marketer</dt>
                  <dd className="font-bold text-right">{product.manufacturerDetails}</dd>
                </div>
              </dl>
            </section>

            {/* Customer Photo Reviews */}
            <section className="bg-white rounded-3xl border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black font-hatke-title">Verified Customer Reviews</h2>
                <span className="text-sm font-black text-[#1F5C3A]">★ {product.rating.toFixed(1)} / 5</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <article className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#1A1410]/20 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>Ananya M. • Kochi</span>
                    <span className="text-[#1F5C3A]">Verified Buyer</span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#1A1410]/85">
                    “Reached in 2 days! Finish is super sturdy and looks way better than the usual generic plastic stuff.”
                  </p>
                </article>
                <article className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#1A1410]/20 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span>Rahul K. • Bengaluru</span>
                    <span className="text-[#1F5C3A]">Verified Buyer</span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#1A1410]/85">
                    “Paid via UPI for the ₹50 off. Packaging was neat and exact size as shown in photos.”
                  </p>
                </article>
              </div>
            </section>
          </div>

          {/* 4-Question Buyer FAQ Accordion */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-white rounded-3xl border-2 border-[#1A1410] shadow-[4px_4px_0px_#1A1410] p-6">
              <h2 className="text-xl font-black font-hatke-title mb-4">Common Buyer Questions</h2>
              <div className="space-y-3">
                {product.faqs.map((faq, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={idx} className="rounded-2xl border-2 border-[#1A1410]/20 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left font-black text-sm bg-[#F6F2E9]"
                      >
                        <span>{faq.q}</span>
                        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                      </button>
                      {open && (
                        <div className="px-4 py-3 text-xs sm:text-sm font-medium text-[#1A1410]/85 bg-white">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-black font-hatke-title mb-4">Pair It With These Finds</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedProducts.slice(0, 4).map((rel) => (
                <Link
                  key={rel.id}
                  href={`/product/${getProductSlug(rel)}`}
                  className="group rounded-2xl bg-white border-2 border-[#1A1410] shadow-[3px_3px_0px_#1A1410] overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform"
                >
                  <div className="aspect-[4/3] bg-[#FAF8F0] overflow-hidden border-b-2 border-[#1A1410]">
                    <img src={rel.image} alt={rel.name} width={320} height={240} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3">
                    <div className="text-xs sm:text-sm font-black line-clamp-1">{rel.name}</div>
                    <div className="text-sm font-black text-[#1F5C3A] mt-1">{formatINR(rel.price)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Smart Sticky Mobile Add-to-Cart Bar (visible once scrolled past inline ATC, hidden on lg+) */}
      {showStickyAtc && (
        <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#FFFFFF] border-t-2 border-[#1A1410] px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-[0_-4px_12px_rgba(0,0,0,0.1)]">
          <div className="min-w-0">
            <div className="text-xs font-black truncate">{product.name}</div>
            <div className="text-sm font-black text-[#1F5C3A]">
              {formatINR(selectedVariant.price)}{' '}
              <span className="text-[10px] font-bold text-[#1A1410]/60">({selectedVariant.label})</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleAddToCart(true)}
            className="shrink-0 min-h-[44px] px-4 py-2 rounded-xl bg-[#1F5C3A] text-white border-2 border-[#1A1410] shadow-[2px_2px_0px_#1A1410] font-black text-xs flex items-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            ADD TO CART
          </button>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={(id) => syncCart(cart.filter((i) => i.product.id !== id))}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          router.push('/checkout');
        }}
        appliedDiscount={appliedDiscount}
        onApplyPromo={handleApplyPromo}
        lang="en"
      />

      <Footer />
    </div>
  );
}
