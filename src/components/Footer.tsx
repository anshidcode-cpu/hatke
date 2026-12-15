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
import HatkeLogo from '@/components/HatkeLogo';
import BazaarTileStrip from '@/components/BazaarTileStrip';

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
    <footer className="relative w-full bg-[#153E27] text-[#F6F2E9] overflow-hidden select-none">
      {/* 1. Top Editorial Trust Strip */}
      <div className="border-b border-white/10 bg-[#1F5C3A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {trustPillars.map((pillar) => {
            const IconComp = pillar.Icon;
            return (
              <div key={pillar.title} className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-2xl bg-[#153E27] border border-[#F4A62A]/40 flex items-center justify-center shrink-0 group-hover:border-[#F4A62A] group-hover:scale-105 transition-all">
                  <IconComp className="w-5 h-5 text-[#F4A62A]" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#F6F2E9] leading-tight">{pillar.title}</h4>
                  <p className="text-[11px] text-[#D5E6B5]/85 mt-0.5">{pillar.sub}</p>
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
            <div className="flex items-center gap-3">
              <HatkeLogo variant="full" theme="dark" size="lg" />
              <span className="px-2.5 py-0.5 rounded-full bg-[#F4A62A] text-[#1A1410] text-[10px] font-black uppercase tracking-wider">
                Desi Mart
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#F6F2E9]/75 max-w-xs leading-relaxed">
              {lang === 'ml'
                ? 'ദൈനംദിന ഇന്ത്യൻ വീടുകൾക്കായുള്ള ഹട്കെ കണ്ടെത്തലുകൾ. കേരളത്തിൽ നിന്ന് ആരംഭിക്കുന്നു.'
                : 'Everyday finds. A little different. Crafted for Indian homes with honest prices and real delivery dates.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#D5E6B5]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                <MapPin className="w-3 h-3 text-[#F4A62A]" />
                Cochin Central Hub, Kerala
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                <Mail className="w-3 h-3 text-[#F4A62A]" />
                hello@hatke.store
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
            <div className="p-5 sm:p-6 rounded-3xl bg-[#1F5C3A] border border-white/15 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#F4A62A]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Stay Updated
                </span>
                <span className="text-[10px] font-bold text-[#D5E6B5] bg-[#153E27] px-2 py-0.5 rounded-full">
                  Vishu Club
                </span>
              </div>

              <p className="text-xs text-[#F6F2E9]/85 leading-relaxed">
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
                  className="flex-1 min-w-0 bg-[#153E27] border border-white/20 focus:border-[#F4A62A] rounded-full px-4 py-2.5 text-xs text-[#F6F2E9] placeholder:text-[#F6F2E9]/45 focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-[#F4A62A] hover:bg-[#F6F2E9] text-[#1A1410] text-xs font-black transition-all cursor-pointer shrink-0 flex items-center gap-1 shadow-sm"
                >
                  <span>{subscribed ? 'Joined!' : 'Join'}</span>
                  {!subscribed && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </form>

              {subscribed && (
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4A62A] animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Welcome to the Hatke Bazaar Club!</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Page 25 Brand Guidelines Showcase: Giant Coconut "Hatke" + Mango Tagline + Bazaar Tile Strip */}
      <div className="w-full bg-[#1F5C3A] border-t border-white/10 pt-10 sm:pt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="font-['Bricolage_Grotesque'] font-black tracking-tight text-[72px] sm:text-[128px] lg:text-[168px] leading-[0.88] text-[#F6F2E9] select-none">
            Hat<span className="inline-block -rotate-9 mx-[1px]">k</span>e
          </div>
          <p className="mt-4 sm:mt-6 text-lg sm:text-2xl font-['Bricolage_Grotesque'] font-extrabold text-[#F4A62A] tracking-tight">
            Everyday finds, a little different.
          </p>
          <p className="mt-1 text-xs sm:text-sm font-bold text-[#F4A62A]/90 tracking-wide">
            Har cheez, thoda hatke.
          </p>
        </div>

        {/* Bottom Bazaar Tile Pattern Strip (Page 25 / Page 17) */}
        <BazaarTileStrip className="mt-8 sm:mt-10" />
      </div>

      {/* 4. Bottom Legal & Back-to-Top Bar */}
      <div className="border-t border-white/10 bg-[#153E27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#F6F2E9]/75">
          <span>
            © 2026 Hatke • Everyday finds, a little different. • Crafted in Kerala
          </span>

          <button
            type="button"
            onClick={handleScrollTop}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-[#F4A62A] text-[#F6F2E9] hover:text-[#1A1410] border border-white/15 font-bold transition-all cursor-pointer"
          >
            <span>{lang === 'ml' ? 'മുകളിലേക്ക്' : 'Back to top'}</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
