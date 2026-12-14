'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUp, CheckCircle2, Sparkles } from 'lucide-react';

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

  const bottomVisualStrip = [
    { label: 'Kitchen Craft', image: '/categories/kitchen-cookware.jpg', slug: 'kitchen' },
    { label: 'Cyber & Tech', image: '/categories/cyber-audio.jpg', slug: 'tech' },
    { label: 'Kids Corner', image: '/categories/kids-nursery.jpg', slug: 'kids' },
    { label: 'Home Living', image: '/categories/home-appliances.jpg', slug: 'home' },
    { label: 'Desi Finds', image: '/products/cookware.jpg', slug: 'all' },
  ];

  return (
    <footer className="relative w-full bg-[#FFFFFF] border-t-2 border-[#111827]/15 pt-16 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Interactive Footer Grid (Matches 00:34 - 00:36) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12">
          {/* Left: Giant Editorial Brand Identity */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-['Bricolage_Grotesque'] text-5xl sm:text-6xl font-black tracking-tight text-[#1F5C3A]">
                Hat
                <span className="inline-block transform rotate-[9deg] text-[#FACC15]">k</span>
                e
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#111827] text-[10px] font-black uppercase border border-[#111827]">
                Desi Mart
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#111827]/70 max-w-xs leading-relaxed font-medium">
              {lang === 'ml'
                ? 'ദൈനംദിന ഇന്ത്യൻ വീടുകൾക്കായുള്ള ഹട്കെ കണ്ടെത്തലുകൾ. കേരളത്തിൽ നിന്ന് ആരംഭിക്കുന്നു.'
                : 'Everyday finds, a little different. Crafted for Indian homes, launching first in Kerala.'}
            </p>
            <button
              type="button"
              onClick={handleScrollTop}
              className="inline-flex items-center gap-1.5 text-xs font-black text-[#1F5C3A] hover:text-[#111827] transition-colors cursor-pointer pt-1"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>{lang === 'ml' ? 'മുകളിലേക്ക്' : 'Back to top'}</span>
            </button>
          </div>

          {/* Center: Clean 3-Column Navigation Links */}
          <div className="lg:col-span-5 grid grid-cols-3 gap-6 text-xs">
            <div className="space-y-2.5">
              <h4 className="font-black uppercase tracking-wider text-[#111827] text-[11px]">
                Shop
              </h4>
              <ul className="space-y-2 text-[#111827]/70 font-medium">
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('all')}
                    className="hover:text-[#1F5C3A] hover:underline cursor-pointer"
                  >
                    All Products
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('kitchen')}
                    className="hover:text-[#1F5C3A] hover:underline cursor-pointer"
                  >
                    Kitchen &amp; Brass
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('tech')}
                    className="hover:text-[#1F5C3A] hover:underline cursor-pointer"
                  >
                    Tech &amp; Audio
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('kids')}
                    className="hover:text-[#1F5C3A] hover:underline cursor-pointer"
                  >
                    Kids &amp; Play
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-black uppercase tracking-wider text-[#111827] text-[11px]">
                Policies
              </h4>
              <ul className="space-y-2 text-[#111827]/70 font-medium">
                <li>
                  <a href="#story" className="hover:text-[#1F5C3A] hover:underline">
                    Our Story
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-[#1F5C3A] hover:underline">
                    7-Day Returns
                  </a>
                </li>
                <li>
                  <a href="#products" className="hover:text-[#1F5C3A] hover:underline">
                    Kerala Express SLA
                  </a>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-[#1F5C3A] hover:underline">
                    Admin Hub
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-black uppercase tracking-wider text-[#111827] text-[11px]">
                Support
              </h4>
              <ul className="space-y-2 text-[#111827]/70 font-medium">
                <li>Cochin Central Hub</li>
                <li>Ernakulam, Kerala</li>
                <li>care@hatke.store</li>
                <li className="text-[#1F5C3A] font-bold">WhatsApp Support</li>
              </ul>
            </div>
          </div>

          {/* Right: "Stay updated" Subscription Box */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1F5C3A]" />
              <h4 className="font-bold text-sm text-[#111827]">Stay updated</h4>
            </div>
            <p className="text-xs text-[#111827]/65">
              Get early access to Vishu drops, new finds, and exclusive Kerala bazaar perks.
            </p>

            <form onSubmit={handleSubscribe} className="flex items-center gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 min-w-0 bg-[#FAF9F6] border border-[#111827]/20 focus:border-[#1F5C3A] rounded-full px-4 py-2 text-xs text-[#111827] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#111827] hover:bg-[#1F5C3A] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1"
              >
                <span>{subscribed ? 'Joined!' : 'Subscribe'}</span>
                {!subscribed && <ArrowRight className="w-3 h-3 text-[#FACC15]" />}
              </button>
            </form>

            {subscribed && (
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F5C3A] animate-fadeIn">
                <CheckCircle2 className="w-4 h-4" />
                <span>Welcome to the Hatke Bazaar Club!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Interactive Curved Editorial Card Strip (Signature Visual from 00:35) */}
      <div className="w-full px-3 sm:px-6 pt-2 pb-0">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 items-end">
          {bottomVisualStrip.map((card, idx) => (
            <button
              key={card.label}
              type="button"
              onClick={() => handleCategoryClick(card.slug)}
              className={`group relative rounded-t-3xl overflow-hidden border-2 border-b-0 border-[#111827]/15 hover:border-[#1F5C3A] bg-[#FAF9F6] cursor-pointer transition-all duration-500 ease-out hover:-translate-y-2 shadow-sm hover:shadow-xl ${
                idx === 4 ? 'hidden sm:block' : ''
              } ${idx % 2 === 0 ? 'h-28 sm:h-36' : 'h-24 sm:h-32'}`}
            >
              <img
                src={card.image}
                alt={card.label}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E2E1D]/85 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                <span className="text-[11px] font-bold tracking-wide">{card.label}</span>
                <ArrowRight className="w-3 h-3 text-[#FACC15] opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Subtle Bottom Copyright Bar */}
      <div className="w-full bg-[#0E2E1D] text-[#FAF9F6]/80 py-2.5 px-4 text-center text-[11px] font-medium">
        © 2026 Hatke Haat • Thoda sale, poora hatke! • Made with love in Kerala
      </div>
    </footer>
  );
}
