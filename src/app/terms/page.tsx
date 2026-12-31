import React from 'react';
import LegalPageLayout from '@/components/LegalPageLayout';

export const metadata = {
  title: 'Terms & Conditions | Hatke',
  description: 'Terms governing purchases, pricing, COD verification, and Indian consumer jurisdiction on Hatke.',
};

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms & Conditions"
      subtitle="Clear, fair terms for shopping on Hatke Bazaar Crafts."
    >
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">1. Orders &amp; Pricing</h2>
        <p>
          All prices listed on Hatke are in Indian Rupees (INR) and are inclusive of applicable GST. Orders above ₹999 qualify for free shipping; orders below ₹999 carry a flat ₹99 shipping charge.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">2. Payment Modes &amp; COD Verification</h2>
        <p>
          We accept Prepaid UPI (with an instant ₹50 prepaid discount), Cards, NetBanking, and Cash on Delivery (COD). COD orders carry a ₹49 COD handling fee and require WhatsApp confirmation before dispatch to prevent fake/accidental bookings.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">3. Cancellations</h2>
        <p>
          You can cancel your order anytime before dispatch by messaging us on WhatsApp or emailing support with your Order ID. Once dispatched, cancellations are handled via our 7-Day Return Policy.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">4. Governing Law</h2>
        <p>
          These terms are governed by the laws of India, with exclusive jurisdiction of courts in Ernakulam, Kochi, Kerala.
        </p>
      </section>
    </LegalPageLayout>
  );
}
