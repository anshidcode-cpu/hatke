import React from 'react';
import LegalPageLayout from '@/components/LegalPageLayout';

export const metadata = {
  title: 'Privacy Policy | Shokh',
  description: 'How Shokh collects, uses, and protects your order, phone, and payment information.',
};

export default function PrivacyPolicyPage() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@hatke.in';
  return (
    <LegalPageLayout
      title="Privacy Policy"
      subtitle="Transparent data handling for orders, courier delivery, and secure UPI/COD checkout."
    >
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">1. Information We Collect</h2>
        <p>
          When you place an order or check delivery availability on Shokh, we collect only what is needed to fulfill your parcel: your Name, 10-digit Mobile Number, Delivery Address, PIN Code, and optional Email address.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">2. Payment Security</h2>
        <p>
          All online UPI, Card, and NetBanking payments are processed via PCI-DSS compliant Indian payment gateways (Razorpay). Shokh never stores your UPI PIN, card numbers, or banking credentials on our servers.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">3. Sharing &amp; Logistics</h2>
        <p>
          Your delivery address and phone number are shared strictly with our courier partners (India Post, Shiprocket, Delhivery) to deliver your order and send SMS/WhatsApp tracking updates. We never sell customer lists to third parties.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">4. Cookies &amp; Analytics</h2>
        <p>
          We use essential session storage for your cart/checkout progress and conversion analytics (Meta Pixel/CAPI and Google Analytics 4) to measure ad performance. You may request data deletion anytime by emailing <strong>{email}</strong>.
        </p>
      </section>
    </LegalPageLayout>
  );
}
