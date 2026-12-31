import React from 'react';
import LegalPageLayout from '@/components/LegalPageLayout';
import { MessageCircle, Mail, MapPin, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Contact Us & Grievance Officer | Hatke',
  description: 'Reach Hatke support on WhatsApp or email, and view our Consumer Protection E-Commerce Rules Grievance Officer details.',
};

export default function ContactPage() {
  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919847000000';
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@hatke.in';

  return (
    <LegalPageLayout
      title="Contact Us & Support"
      subtitle="Real humans in Kochi, Kerala — fast WhatsApp help for orders, tracking, and returns."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a
          href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Hi Hatke! I need help with an order.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p-5 rounded-2xl bg-[#1F5C3A] text-white border-2 border-[#111827] shadow-[3px_3px_0px_#111827] flex items-start gap-3 hover:bg-[#14462B] transition-colors"
        >
          <MessageCircle className="w-6 h-6 text-[#F4A62A] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-black text-base text-[#F4A62A]">WhatsApp Support (Fastest)</h2>
            <p className="text-xs text-white/90 mt-1">+{waNumber} • Mon–Sat, 9:30 AM – 7:00 PM IST</p>
            <span className="inline-block mt-2 text-xs font-black underline">Chat on WhatsApp →</span>
          </div>
        </a>

        <a
          href={`mailto:${email}`}
          className="p-5 rounded-2xl bg-[#FAF9F6] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] flex items-start gap-3 hover:bg-[#FEF08A] transition-colors"
        >
          <Mail className="w-6 h-6 text-[#1F5C3A] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-black text-base text-[#111827]">Email Support</h2>
            <p className="text-xs text-[#111827]/80 mt-1">{email}</p>
            <p className="text-xs text-[#1F5C3A] font-bold mt-2">Replies within 24 hours</p>
          </div>
        </a>
      </div>

      <div className="p-5 rounded-2xl bg-[#FAF9F6] border-2 border-[#111827] space-y-2">
        <div className="flex items-center gap-2 font-black text-[#111827]">
          <MapPin className="w-4 h-4 text-[#1F5C3A]" />
          <h2>Registered Business Address</h2>
        </div>
        <p className="text-sm text-[#1A1410]/85">
          <strong>Hatke Bazaar Crafts</strong>
          <br />
          Door No. 42/1890, MG Road, Ernakulam, Kochi, Kerala — 682016, India
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-[#FEF08A] border-2 border-[#111827] space-y-2">
        <div className="flex items-center gap-2 font-black text-[#111827]">
          <ShieldCheck className="w-4 h-4 text-[#1F5C3A]" />
          <h2>Grievance Officer (Consumer Protection E-Commerce Rules, 2020)</h2>
        </div>
        <p className="text-xs sm:text-sm text-[#111827]/90">
          <strong>Name:</strong> Grievance Officer — Hatke Bazaar Crafts
          <br />
          <strong>Email:</strong> {email} | <strong>Phone/WhatsApp:</strong> +{waNumber}
          <br />
          <strong>SLA:</strong> All customer complaints are acknowledged within <strong>48 hours</strong> and resolved within <strong>1 month</strong> from receipt.
        </p>
      </div>
    </LegalPageLayout>
  );
}
