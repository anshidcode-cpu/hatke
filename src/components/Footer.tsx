'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  CreditCard,
  Mail,
  MapPin,
} from 'lucide-react';

interface FooterProps {
  lang?: 'en' | 'ml';
  onSelectCategory?: (slug: string) => void;
}

export default function Footer({ lang = 'en', onSelectCategory }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleScrollTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCategoryClick = (slug: string) => {
    if (onSelectCategory) {
      onSelectCategory(slug);
    }
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 3500);
  };

  const trustPillars = [
    {
      Icon: ShieldCheck,
      title: lang === 'ml' ? '100% ഒറിജിനൽ ഉൽപ്പന്നങ്ങൾ' : '100% Genuine Craft',
      sub: lang === 'ml' ? 'കൈകൊണ്ട് തിരഞ്ഞെടുത്തവ' : 'Handpicked Desi Quality',
    },
    {
      Icon: Truck,
      title: lang === 'ml' ? 'കേരള എക്സ്പ്രസ് ഡെലിവറി' : 'Kerala Express SLA',
      sub: lang === 'ml' ? '24–48 മണിക്കൂറിനുള്ളിൽ' : '24–48 Hr Hub Dispatch',
    },
    {
      Icon: RotateCcw,
      title: lang === 'ml' ? '7 ദിവസത്തെ ഈസി റിട്ടേൺ' : '7-Day Easy Returns',
      sub: lang === 'ml' ? 'ലളിതമായ മാറ്റിയെടുക്കൽ' : 'No-Hassle Exchange',
    },
    {
      Icon: CreditCard,
      title: lang === 'ml' ? 'സുരക്ഷിത UPI & COD' : 'Secure UPI & COD',
      sub: lang === 'ml' ? 'വിശ്വസ്ത പേയ്‌മെന്റുകൾ' : 'Razorpay & Cash Ready',
    },
  ];

  return (
    <footer className="relative w-full bg-[#0E2E1D] text-[#FAF9F6] overflow-hidden select-none">
      {/* 1. Top Editorial Trust Strip */}
      <div className="border-b border-white/10 bg-[#143D28]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {trustPillars.map((pillar) => {
            const IconComp = pillar.Icon;
            return (
              <div key={pillar.title} className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-2xl bg-[#0E2E1D] border border-[#FACC15]/30 flex items-center justify-center shrink-0 group-hover:border-[#FACC15] group-hover:scale-105 transition-all">
                  <IconComp className="w-5 h-5 text-[#FACC15]" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white leading-tight">{pillar.title}</h4>
                  <p className="text-[11px] text-[#94d2a7]/80 mt-0.5">{pillar.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Main Professional Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left: Brand Identity */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="font-['Bricolage_Grotesque'] text-4xl sm:text-5xl font-black tracking-tight text-white">
                Hat
                <span className="inline-block transform rotate-[9deg] text-[#FACC15]">k</span>
                e
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#111827] text-[10px] font-black uppercase tracking-wider">
                Desi Mart
              </span>
            </div>

            <p className="text-xs sm:text-sm text-white/75 max-w-xs leading-relaxed">
              {lang === 'ml'
                ? 'ദൈനംദിന ഇന്ത്യൻ വീടുകൾക്കായുള്ള ഹട്കെ കണ്ടെത്തലുകൾ. കേരളത്തിൽ നിന്ന് ആരംഭിക്കുന്നു.'
                : 'Everyday finds, a little different. Crafted for Indian homes with honest prices and real delivery dates.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#94d2a7]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                <MapPin className="w-3 h-3 text-[#FACC15]" />
                Cochin Central Hub, Kerala
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                <Mail className="w-3 h-3 text-[#FACC15]" />
                care@hatke.store
              </span>
            </div>
          </div>

          {/* Center: 3 Structured Navigation Columns */}
          <div className="lg:col-span-4 grid grid-cols-3 gap-6 text-xs">
            <div className="space-y-3">
              <h4 className="font-black uppercase tracking-[0.16em] text-[#FACC15] text-[10px]">
                Shop
              </h4>
              <ul className="space-y-2.5 text-white/75 font-medium">
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('all')}
                    className="hover:text-[#FACC15] transition-colors cursor-pointer"
                  >
                    All Finds
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('kitchen')}
                    className="hover:text-[#FACC15] transition-colors cursor-pointer"
                  >
                    Kitchen &amp; Brass
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('tech')}
                    className="hover:text-[#FACC15] transition-colors cursor-pointer"
                  >
                    Tech &amp; Audio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('kids')}
                    className="hover:text-[#FACC15] transition-colors cursor-pointer"
                  >
                    Kids &amp; Play
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('home')}
                    className="hover:text-[#FACC15] transition-colors cursor-pointer"
                  >
                    Home Living
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-black uppercase tracking-[0.16em] text-[#FACC15] text-[10px]">
                Discover
              </h4>
              <ul className="space-y-2.5 text-white/75 font-medium">
                <li>
                  <a href="#story" className="hover:text-[#FACC15] transition-colors">
                    Our Story
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-[#FACC15] transition-colors">
                    New Arrivals
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-[#FACC15] transition-colors">
                    Signature Edit
                  </a>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-[#FACC15] transition-colors">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-black uppercase tracking-[0.16em] text-[#FACC15] text-[10px]">
                Policies
              </h4>
              <ul className="space-y-2.5 text-white/75 font-medium">
                <li>
                  <a href="#products" className="hover:text-[#FACC15] transition-colors">
                    7-Day Returns
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-[#FACC15] transition-colors">
                    Shipping SLA
                  </a>
                </li>
                <li>
                  <a href="#story" className="hover:text-[#FACC15] transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#story" className="hover:text-[#FACC15] transition-colors">
                    Terms of Use
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Right: VIP Bazaar Club Subscription Card */}
          <div className="lg:col-span-4">
            <div className="p-5 sm:p-6 rounded-3xl bg-[#143D28] border border-white/15 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#FACC15]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Stay Updated
                </span>
                <span className="text-[10px] font-bold text-[#94d2a7] bg-[#0E2E1D] px-2 py-0.5 rounded-full">
                  Vishu Club
                </span>
              </div>

              <p className="text-xs text-white/80 leading-relaxed">
                {lang === 'ml'
                  ? 'പുതിയ ഉൽപ്പന്നങ്ങളും വിഷു/ഓണം ഓഫറുകളും ആദ്യം അറിയാൻ ചേരൂ.'
                  : 'Get early access to limited Kerala drops, festive perks, and weekly hatke finds.'}
              </p>

              <form onSubmit={handleSubscribe} className="flex items-center gap-2 pt-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 bg-[#0E2E1D] border border-white/20 focus:border-[#FACC15] rounded-full px-4 py-2.5 text-xs text-white placeholder:text-white/45 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#FACC15] hover:bg-white text-[#111827] text-xs font-black transition-all cursor-pointer shrink-0 flex items-center gap-1 shadow-sm"
                >
                  <span>{subscribed ? 'Joined!' : 'Join'}</span>
                  {!subscribed && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </form>

              {subscribed && (
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#FACC15] animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Welcome to the Hatke Bazaar Club!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Architectural Subtle Brand Watermark Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden pointer-events-none">
        <div className="text-center font-['Bricolage_Grotesque'] font-black tracking-tighter text-[76px] sm:text-[130px] lg:text-[175px] leading-[0.78] text-white/[0.04] select-none translate-y-3">
          HAT<span className="inline-block rotate-[9deg] text-[#FACC15]/10">K</span>E HAAT
        </div>
      </div>

      {/* 4. Bottom Legal & Back-to-Top Bar */}
      <div className="border-t border-white/10 bg-[#081D12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/65">
          <span>
            © 2026 Hatke Haat • Thoda sale, poora hatke! • Crafted with love in Kerala
          </span>

          <button
            type="button"
            onClick={handleScrollTop}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-[#FACC15] text-white hover:text-[#111827] border border-white/15 font-bold transition-all cursor-pointer"
          >
            <span>{lang === 'ml' ? 'മുകളിലേക്ക്' : 'Back to top'}</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
