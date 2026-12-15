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
        <div className="mt-8 sm:mt-10 w-full overflow-hidden border-t border-[#1A1410]/20">
          <div className="flex items-stretch justify-center min-w-max mx-auto">
            {/* Tile 1: Mango on Coconut */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <ellipse cx="20" cy="23" rx="9" ry="11" fill="#F4A62A" />
                <path d="M20 12 L26 6 L28 10 Z" fill="#1F5C3A" />
                <ellipse cx="17" cy="19" rx="2" ry="3.5" fill="#F6F2E9" />
              </svg>
            </div>
            {/* Tile 2: Plug on Vazhayila */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <rect x="16" y="7" width="2.5" height="6" rx="1" fill="#F6F2E9" />
                <rect x="21.5" y="7" width="2.5" height="6" rx="1" fill="#F6F2E9" />
                <rect x="13" y="13" width="14" height="9" rx="4" fill="#F6F2E9" />
                <circle cx="17.5" cy="17.5" r="1.3" fill="#F4A62A" />
                <circle cx="22.5" cy="17.5" r="1.3" fill="#F4A62A" />
                <path d="M20 22 L15 26 L25 30 L16 34 L21 37" stroke="#F4A62A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </svg>
            </div>
            {/* Tile 3: Coconut with Mango Dot */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F4A62A]" />
            </div>
            {/* Tile 4: Vazhayila with Mango Dot */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F4A62A]" />
            </div>
            {/* Tile 5: Tiffin on Coconut */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <path d="M13 15 V10 C13 7 27 7 27 10 V15" stroke="#C4532D" strokeWidth="2.4" fill="none" />
                <rect x="13" y="14" width="14" height="19" rx="2" fill="#F4A62A" />
                <rect x="15" y="16" width="10" height="4" fill="#F6F2E9" />
                <rect x="15" y="21.5" width="10" height="4" fill="#F6F2E9" />
                <rect x="15" y="27" width="10" height="4" fill="#F6F2E9" />
              </svg>
            </div>
            {/* Tile 6: Auto on Vazhayila */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <path d="M11 16 C11 10 29 10 29 16 V28 H11 Z" fill="#F4A62A" />
                <rect x="13" y="16" width="14" height="6" rx="1.5" fill="#1F5C3A" />
                <circle cx="20" cy="24" r="2.2" fill="#F6F2E9" />
                <circle cx="14" cy="30" r="2.5" fill="#1A1410" />
                <circle cx="26" cy="30" r="2.5" fill="#1A1410" />
              </svg>
            </div>
            {/* Tile 7: Car on Coconut */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <path d="M12 20 L15 13 H25 L28 20 Z" fill="#F4A62A" />
                <rect x="8" y="19" width="24" height="8" rx="3" fill="#F4A62A" />
                <circle cx="14" cy="28" r="3" fill="#1A1410" />
                <circle cx="26" cy="28" r="3" fill="#1A1410" />
              </svg>
            </div>
            {/* Tile 8: Cooker on Vazhayila */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <rect x="11" y="18" width="16" height="12" rx="3" fill="#F4A62A" />
                <rect x="27" y="19" width="6" height="2.5" rx="1" fill="#F6F2E9" />
                <rect x="17" y="13" width="4" height="4" rx="1" fill="#F6F2E9" />
                <circle cx="19" cy="9" r="1.2" fill="#F6F2E9" />
                <circle cx="15" cy="10" r="1" fill="#F6F2E9" />
                <circle cx="23" cy="10" r="1" fill="#F6F2E9" />
              </svg>
            </div>
            {/* Tile 9: Beauty on Coconut */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <circle cx="15" cy="16" r="6" fill="#E6337A" />
                <circle cx="15" cy="16" r="4" fill="#F4A62A" />
                <rect x="14" y="22" width="2" height="10" fill="#F4A62A" />
                <rect x="24" y="19" width="6" height="13" rx="1" fill="#1F5C3A" />
                <path d="M25 19 V12 L29 14 V19 Z" fill="#F4A62A" />
              </svg>
            </div>
            {/* Tile 10: Monsoon Umbrella on Vazhayila */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <path d="M9 21 A11 11 0 0 1 31 21 Z" fill="#F4A62A" />
                <path d="M15 21 A5 11 0 0 1 25 21 Z" fill="#F6F2E9" />
                <path d="M20 21 V30 C20 32.5 16 32.5 16 30" stroke="#F6F2E9" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </svg>
            </div>
            {/* Tile 11: Cutting Chai on Coconut */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <path d="M14 14 H26 L24 32 H16 Z" fill="#F4A62A" />
                <line x1="17" y1="18" x2="17.5" y2="28" stroke="#F6F2E9" strokeWidth="1.2" />
                <line x1="20" y1="18" x2="20" y2="28" stroke="#F6F2E9" strokeWidth="1.2" />
                <line x1="23" y1="18" x2="22.5" y2="28" stroke="#F6F2E9" strokeWidth="1.2" />
                <path d="M15 10 Q18 8 20 10 T25 10" stroke="#1F5C3A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              </svg>
            </div>
            {/* Tile 12: Hatke Parcel on Vazhayila */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#1F5C3A] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <rect x="11" y="11" width="18" height="18" rx="1.5" fill="#F4A62A" transform="rotate(-9 20 20)" />
                <line x1="11" y1="20" x2="29" y2="20" stroke="#1F5C3A" strokeWidth="2.4" transform="rotate(-9 20 20)" />
                <line x1="20" y1="11" x2="20" y2="29" stroke="#1F5C3A" strokeWidth="2.4" transform="rotate(-9 20 20)" />
              </svg>
            </div>
            {/* Tile 13: Spray Bottle on Coconut */}
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#F6F2E9] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 40 40" className="w-9 h-9">
                <rect x="14" y="16" width="11" height="16" rx="3" fill="#1F5C3A" />
                <path d="M16 16 V12 H24 L26 14 H19" stroke="#1F5C3A" strokeWidth="2.5" fill="none" />
                <circle cx="28" cy="11" r="1.2" fill="#E6337A" />
                <circle cx="31" cy="13" r="1.2" fill="#E6337A" />
                <circle cx="29" cy="15" r="1.2" fill="#E6337A" />
              </svg>
            </div>
          </div>
        </div>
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
