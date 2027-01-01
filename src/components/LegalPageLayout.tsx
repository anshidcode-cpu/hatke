import React from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import { ArrowLeft } from 'lucide-react';

export default function LegalPageLayout({
  title,
  subtitle,
  updatedAt = 'December 31, 2026',
  children,
}: {
  title: string;
  subtitle: string;
  updatedAt?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#1A1410] flex flex-col font-hatke-body">
      <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b-2 border-[#111827] px-4 sm:px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <Link href="/shop" className="flex items-center gap-2 group">
            <img src="/brand/k-symbol-mango.png" alt="Shokh" className="w-8 h-8 object-contain" />
            <span className="font-hatke-title font-extrabold text-2xl leading-none tracking-[-0.02em] text-[#1F5C3A]">Shokh</span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-[#F4A62A] border-2 border-[#111827] shadow-[2px_2px_0px_#111827] text-xs font-black text-[#111827] hover:bg-[#E09214]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shop</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="rounded-3xl bg-[#FFFFFF] border-2 border-[#111827] shadow-[5px_5px_0px_#111827] p-6 sm:p-10">
          <div className="mb-6 pb-5 border-b-2 border-[#111827]/15">
            <span className="inline-block px-3 py-1 rounded-full bg-[#1F5C3A] text-[#FFFFFF] text-[11px] font-black uppercase tracking-wider mb-2">
              Shokh Official Policy
            </span>
            <h1 className="text-2xl sm:text-4xl font-black font-hatke-title text-[#111827]">{title}</h1>
            <p className="text-sm text-[#111827]/75 font-medium mt-1">{subtitle}</p>
            <p className="text-xs text-[#111827]/55 font-mono mt-2">Last updated: {updatedAt}</p>
          </div>
          <div className="space-y-5 text-sm leading-relaxed text-[#1A1410]/90">{children}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
