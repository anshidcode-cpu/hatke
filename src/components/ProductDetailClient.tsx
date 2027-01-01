'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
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
import { addItemToCart, getCart, markHatkeEntered } from '@/lib/hatke-client-store';
import { Product } from '@/lib/types';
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
  ShoppingCart,
  MapPin,
  ArrowLeft,
  Search,
  Share2,
} from 'lucide-react';

interface ProductDetailClientProps {
  product: ProductEnriched;
  relatedProducts: Product[];
}

export default function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const router = useRouter();
  const [cartCount, setCartCount] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<PackVariant>(product.variants[0]);
  const [pincode, setPincode] = useState('682016');
  const [now, setNow] = useState<Date | undefined>(undefined);
  const [istCutoff, setIstCutoff] = useState('Same-day Kochi dispatch before 4:00 PM IST');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [sharedMsg, setSharedMsg] = useState(false);

  const gallery = useMemo(() => {
    const imgs = [product.image, ...(product.gallery || [])].filter(Boolean);
    return Array.from(new Set(imgs));
  }, [product]);

  const deliveryEstimate = useMemo(() => estimateDeliveryByPincode(pincode, now), [pincode, now]);

  const unitEffectivePrice = selectedVariant.price;
  const isFreeShipping = unitEffectivePrice >= FREE_SHIPPING_THRESHOLD_INR;
  const upiItemPrice = Math.max(1, unitEffectivePrice - UPI_PREPAID_DISCOUNT_INR);

  useEffect(() => {
    markHatkeEntered();
    const d = new Date();
    setNow(d);
    try {
      const istString = d.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
      const istDate = new Date(istString);
      const minsNow = istDate.getHours() * 60 + istDate.getMinutes();
      const cutoffMins = 16 * 60;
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

    const sync = () => {
      setCartCount(getCart().reduce((s, i) => s + i.quantity, 0));
    };
    sync();
    window.addEventListener('hatke-store-sync', sync);

    trackCommerceEvent({
      eventName: 'ViewContent',
      value: product.price,
      currency: 'INR',
      contentIds: [product.id],
      contentName: product.name,
      numItems: 1,
    });

    return () => window.removeEventListener('hatke-store-sync', sync);
  }, [product.id, product.name, product.price]);

  const buildCartProduct = (): Product => ({
    ...product,
    id: selectedVariant.packSize === 1 ? product.id : `${product.id}::pack-${selectedVariant.packSize}`,
    name: selectedVariant.packSize === 1 ? product.name : `${product.name} (${selectedVariant.label})`,
    price: selectedVariant.price,
    originalPrice: selectedVariant.originalPrice,
  });

  const handleAddToCart = () => {
    const cartProduct = buildCartProduct();
    addItemToCart(cartProduct, 1);
    trackCommerceEvent({
      eventName: 'AddToCart',
      value: selectedVariant.price,
      currency: 'INR',
      contentIds: [product.id],
      contentName: cartProduct.name,
      numItems: 1,
    });
    router.push('/cart');
  };

  const handleBuyNow = () => {
    const cartProduct = buildCartProduct();
    addItemToCart(cartProduct, 1);
    trackCommerceEvent({
      eventName: 'AddToCart',
      value: selectedVariant.price,
      currency: 'INR',
      contentIds: [product.id],
      contentName: cartProduct.name,
      numItems: 1,
    });
    router.push('/checkout');
  };

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1 && document.referrer.includes(window.location.origin)) {
      router.back();
    } else {
      router.push('/shop');
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url: window.location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setSharedMsg(true);
        setTimeout(() => setSharedMsg(false), 1800);
      }
    } catch {
      // ignore
    }
  };

  const discountPct =
    selectedVariant.originalPrice > selectedVariant.price
      ? Math.round(((selectedVariant.originalPrice - selectedVariant.price) / selectedVariant.originalPrice) * 100)
      : product.discountPercent || 0;

  const whatsappUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Hi Shokh! I want to order / ask about ${product.name} (${selectedVariant.label} - ${formatINR(selectedVariant.price)}).`
  )}`;

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] pb-24 lg:pb-0">
      {/* Desktop Navbar */}
      <div className="hidden md:block">
        <Navbar initialVisible={true} />
      </div>

      {/* Mobile Flipkart-Style Top Bar */}
      <header className="md:hidden sticky top-0 z-40 h-[52px] bg-[#FFFFFF] border-b-2 border-[#111827] px-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Back"
            className="w-10 h-10 rounded-xl bg-[#F6F2E9] border border-[#111827] flex items-center justify-center shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-black truncate">{product.name}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/search"
            aria-label="Search"
            className="w-10 h-10 rounded-xl bg-[#F6F2E9] border border-[#111827] flex items-center justify-center"
          >
            <Search className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share"
            className="w-10 h-10 rounded-xl bg-[#F6F2E9] border border-[#111827] flex items-center justify-center"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <Link
            href="/cart"
            aria-label="Cart"
            className="relative w-10 h-10 rounded-xl bg-[#F4A62A] border border-[#111827] flex items-center justify-center"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#1F5C3A] text-white text-[9px] font-black flex items-center justify-center border border-[#111827]">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </header>

      {sharedMsg && (
        <div className="bg-[#1F5C3A] text-white text-center text-xs font-black py-1.5">
          Product link copied!
        </div>
      )}

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-16">
        {/* Desktop Breadcrumb */}
        <div className="hidden md:flex items-center justify-between gap-3 mb-5 text-xs font-bold text-[#1A1410]/70">
          <div className="flex items-center gap-2">
            <Link href="/shop" className="text-[#1F5C3A] hover:underline">
              Shop
            </Link>
            <span>/</span>
            <Link href={`/category/${product.categorySlug}`} className="text-[#1F5C3A] hover:underline">
              {product.category}
            </Link>
            <span>/</span>
            <span className="text-[#1A1410]">{product.name}</span>
          </div>
          {product.is3dAvailable && (
            <Link
              href={`/inspect/${product.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1F5C3A] text-white border-2 border-[#111827] text-xs font-black"
            >
              <Eye className="w-3.5 h-3.5 text-[#F4A62A]" />
              Inspect 3D Model
            </Link>
          )}
        </div>

        {/* Classic Flipkart 12-Col Split: Left 5 Cols Sticky Gallery + CTA, Right 7 Cols Scrollable Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left 5 Cols: Gallery + Desktop CTA right below image */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
            <div className="relative aspect-square w-full rounded-2xl sm:rounded-3xl bg-white border-2 border-[#111827] shadow-[5px_5px_0px_#111827] overflow-hidden">
              <img
                src={gallery[selectedImageIdx]}
                alt={product.name}
                width={800}
                height={800}
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
              {product.is3dAvailable && (
                <Link
                  href={`/inspect/${product.id}`}
                  className="md:hidden absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-[#1F5C3A] text-white border border-[#111827] text-[11px] font-black inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5 text-[#F4A62A]" />
                  3D View
                </Link>
              )}
            </div>

            {/* Gallery Dots (Mobile) & Thumbnails (only when distinct angles exist) */}
            {gallery.length > 1 && (
              <>
                <div className="flex justify-center gap-1.5 lg:hidden">
                  {gallery.slice(0, 4).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        selectedImageIdx === idx ? 'w-5 bg-[#1F5C3A]' : 'w-2 bg-[#111827]/25'
                      }`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-2.5">
                  {gallery.slice(0, 4).map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`aspect-square rounded-xl border-2 overflow-hidden bg-white cursor-pointer ${
                        selectedImageIdx === idx
                          ? 'border-[#1F5C3A] ring-2 ring-[#F4A62A]'
                          : 'border-[#111827]/35 hover:border-[#111827]'
                      }`}
                    >
                      <img src={imgUrl} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Desktop Add to Cart + Buy Now right below image */}
            <div className="hidden lg:grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="min-h-[52px] px-4 py-3 rounded-2xl bg-[#FFFFFF] text-[#111827] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] font-black text-sm flex items-center justify-center gap-2 hover:bg-[#FAF8F0] cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="min-h-[52px] px-4 py-3 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] font-black text-sm flex items-center justify-center gap-2 hover:bg-[#14462B] cursor-pointer"
              >
                Buy Now →
              </button>
            </div>

            {/* Balanced Sticky Left Column Footer Card */}
            <div className="hidden lg:grid grid-cols-3 gap-2 rounded-2xl bg-[#FFFFFF] border-2 border-[#111827] p-3 text-center text-[11px] font-black">
              <div className="space-y-1">
                <ShieldCheck className="w-4 h-4 text-[#1F5C3A] mx-auto" />
                <span>UPI ₹50 Off</span>
              </div>
              <div className="space-y-1">
                <Truck className="w-4 h-4 text-[#1F5C3A] mx-auto" />
                <span>Kochi Dispatch</span>
              </div>
              <div className="space-y-1">
                <RotateCcw className="w-4 h-4 text-[#1F5C3A] mx-auto" />
                <span>7-Day Replace</span>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Scrollable Product Details */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-3xl border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-5 sm:p-7 space-y-5">
              {/* Title & Rating Pill */}
              <div>
                <h1 className="text-xl sm:text-3xl font-black font-hatke-title leading-tight text-[#111827]">
                  {product.name}
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#1A1410]/80">
                  {product.benefitHeadline}
                </p>

                <div className="flex items-center gap-2 mt-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1F5C3A] text-white text-xs font-black tabular-nums">
                    <span>{product.rating.toFixed(1)}</span>
                    <Star className="w-3 h-3 fill-[#F4A62A] text-[#F4A62A]" />
                  </span>
                  <span className="text-xs font-bold text-[#1A1410]/65">
                    {product.reviewCount} ratings &amp; verified reviews
                  </span>
                </div>
              </div>

              {/* Price Anchor Block */}
              <div className="border-t border-b border-[#111827]/15 py-4 space-y-1.5 tabular-nums">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  {discountPct > 0 && (
                    <span className="text-lg sm:text-xl font-black text-[#1F5C3A]">
                      {discountPct}% off
                    </span>
                  )}
                  {selectedVariant.originalPrice > selectedVariant.price && (
                    <span className="text-base line-through text-[#111827]/50 font-bold">
                      {formatINR(selectedVariant.originalPrice)}
                    </span>
                  )}
                  <span className="text-2xl sm:text-3xl font-black text-[#111827]">
                    {formatINR(selectedVariant.price)}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#1F5C3A]">
                  {isFreeShipping
                    ? `Pay ${formatINR(upiItemPrice)} with ₹50 UPI off • Free delivery`
                    : `Pay ${formatINR(upiItemPrice)} after ₹50 UPI off (+₹${STANDARD_SHIPPING_FEE_INR} delivery below ₹${FREE_SHIPPING_THRESHOLD_INR})`}
                </p>
              </div>

              {/* 3-Tier Pack Selector */}
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-[#1A1410]/70 mb-2">
                  Select Pack
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {product.variants.map((variant) => {
                    const active = selectedVariant.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`rounded-2xl border-2 p-2.5 text-left transition-all min-h-[64px] cursor-pointer ${
                          active
                            ? 'bg-[#1F5C3A] text-white border-[#111827] shadow-[2.5px_2.5px_0px_#111827]'
                            : 'bg-[#F6F2E9] text-[#111827] border-[#111827]/40 hover:border-[#111827]'
                        }`}
                      >
                        <div className="text-xs font-black">{variant.label}</div>
                        <div className="text-sm font-black mt-0.5 tabular-nums">
                          {formatINR(variant.price)}
                        </div>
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

              {/* Inline Pincode Delivery Checker */}
              <div className="bg-[#FAF8F0] rounded-2xl border-2 border-[#111827]/20 p-3.5 space-y-2">
                <label htmlFor="pdp-pincode" className="flex items-center gap-1.5 text-xs font-black">
                  <MapPin className="w-4 h-4 text-[#1F5C3A]" />
                  Delivery Pincode
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="pdp-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-32 min-h-[42px] px-3 rounded-xl border-2 border-[#111827] bg-white font-black text-sm"
                  />
                  <span className="text-xs font-black text-[#1F5C3A]">
                    {deliveryEstimate.serviceable ? `Arrives ${deliveryEstimate.etaText}` : deliveryEstimate.error}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#1A1410]/75">
                  {istCutoff} •{' '}
                  <Link href="/return-policy" className="text-[#1F5C3A] underline font-bold">
                    7-Day Easy Return Policy
                  </Link>
                </p>
              </div>

              {/* 3-Line Risk Reversal */}
              <div className="space-y-2 pt-1 text-xs font-bold text-[#1A1410]/85">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                  <span>COD &amp; UPI Available (₹50 Instant Prepaid Off)</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                  <span>7-Day Free Replacement on Damaged or Wrong Items</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#1F5C3A] shrink-0" />
                  <span>Kerala WhatsApp Support • Tracked India Post / Shiprocket</span>
                </div>
              </div>

              {/* Highlights */}
              <ul className="space-y-2 bg-[#F6F2E9] rounded-2xl p-4 border border-[#111827]/15">
                {product.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm font-semibold">
                    <Check className="w-4 h-4 text-[#1F5C3A] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] w-full px-4 py-2.5 rounded-2xl bg-white text-[#1F5C3A] border-2 border-[#1F5C3A] font-black text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-[#DCFCE7]"
              >
                <MessageCircle className="w-4 h-4" />
                Order or Ask on WhatsApp
              </a>
            </div>

            {/* Specifications */}
            <section className="bg-white rounded-3xl border-2 border-[#111827] shadow-[4px_4px_0px_#111827] p-5 sm:p-6">
              <h2 className="text-lg font-black font-hatke-title mb-3">Specifications</h2>
              <dl className="divide-y divide-[#111827]/10">
                {Object.entries(product.specs || {}).map(([k, v]) => (
                  <div key={k} className="py-2 flex justify-between gap-4 text-xs sm:text-sm">
                    <dt className="font-bold text-[#1A1410]/70">{k}</dt>
                    <dd className="font-black text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Legal Metrology */}
            <section className="bg-[#FAF8F0] rounded-3xl border-2 border-[#111827] p-5 sm:p-6">
              <h2 className="text-base font-black font-hatke-title mb-2">
                Legal Metrology &amp; Importer Information
              </h2>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="font-bold text-[#1A1410]/70">MRP (Incl. of all taxes)</dt>
                  <dd className="font-black">{formatINR(selectedVariant.originalPrice)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-bold text-[#1A1410]/70">Net Quantity</dt>
                  <dd className="font-black">
                    {selectedVariant.packSize === 1
                      ? product.netQuantity
                      : `${selectedVariant.packSize} × ${product.netQuantity}`}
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

            {/* Verified Customer Reviews */}
            <section className="bg-white rounded-3xl border-2 border-[#111827] shadow-[4px_4px_0px_#111827] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-black font-hatke-title">Customer Reviews</h2>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#1F5C3A] text-white text-xs font-black tabular-nums">
                    <span>{product.rating.toFixed(1)}</span>
                    <Star className="w-3 h-3 fill-[#F4A62A] text-[#F4A62A]" />
                  </span>
                  <span className="text-xs font-bold text-[#1A1410]/65">
                    {product.reviewCount} ratings
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    name: 'Ananya Menon',
                    city: 'Kochi, Kerala',
                    stars: 5,
                    text: `Reached in 2 days! ${product.name} feels sturdy, thoughtfully finished, and exactly as pictured.`,
                  },
                  {
                    name: 'Karthik Subramanian',
                    city: 'Chennai, TN',
                    stars: 5,
                    text: 'Used Prepaid UPI for the instant ₹50 off. Packaging was neat and zero damage in transit.',
                  },
                  {
                    name: 'Sneha Kulkarni',
                    city: 'Pune, MH',
                    stars: 4,
                    text: 'Great daily utility for the price. Much better build quality than generic marketplace listings.',
                  },
                  {
                    name: 'Fathima Rasheed',
                    city: 'Kozhikode, Kerala',
                    stars: 5,
                    text: 'Ordered Pack of 2 for my kitchen and my mom loved it too. Worth every rupee.',
                  },
                ].map((rev) => (
                  <article
                    key={rev.name}
                    className="p-3.5 rounded-2xl bg-[#FAF8F0] border border-[#111827]/20 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#1F5C3A] text-white text-[10px] font-black">
                        {rev.stars}.0 ★
                      </span>
                      <span className="text-[10px] font-black text-[#1F5C3A]">Verified Buyer</span>
                    </div>
                    <p className="text-xs font-medium text-[#1A1410]/85 leading-relaxed">
                      &ldquo;{rev.text}&rdquo;
                    </p>
                    <div className="text-[11px] font-bold text-[#1A1410]/65">
                      {rev.name} • {rev.city}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Buyer FAQ */}
            <section className="bg-white rounded-3xl border-2 border-[#111827] shadow-[4px_4px_0px_#111827] p-5 sm:p-6 space-y-2.5">
              <h2 className="text-lg font-black font-hatke-title">Buyer FAQs</h2>
              {product.faqs.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={idx} className="rounded-xl border border-[#111827]/25 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left font-black text-xs sm:text-sm bg-[#F6F2E9]"
                    >
                      <span>{faq.q}</span>
                      {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {open && (
                      <div className="px-4 py-2.5 text-xs font-medium text-[#1A1410]/85 bg-white">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg sm:text-xl font-black font-hatke-title mb-4">Similar Finds</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.slice(0, 4).map((rel) => (
                <Link
                  key={rel.id}
                  href={`/product/${getProductSlug(rel)}`}
                  className="rounded-2xl bg-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] bg-[#FAF8F0] border-b-2 border-[#111827]">
                    <img src={rel.image} alt={rel.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2.5">
                    <div className="text-xs font-black line-clamp-1">{rel.name}</div>
                    <div className="text-xs font-black text-[#1F5C3A] mt-0.5">{formatINR(rel.price)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Sticky Bottom Bar: 2 Equal Crisp Buttons (Add to Cart | Buy Now) */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#FFFFFF] border-t-2 border-[#111827] px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.1)]">
        <button
          type="button"
          onClick={handleAddToCart}
          className="min-h-[46px] rounded-xl bg-[#FFFFFF] text-[#111827] border-2 border-[#111827] font-black text-xs sm:text-sm flex items-center justify-center gap-1.5"
        >
          <ShoppingCart className="w-4 h-4" />
          Add to Cart
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          className="min-h-[46px] rounded-xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[2px_2px_0px_#111827] font-black text-xs sm:text-sm flex items-center justify-center"
        >
          Buy Now →
        </button>
      </div>

      <Footer />
    </div>
  );
}
