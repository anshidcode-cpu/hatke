import React from 'react';
import LegalPageLayout from '@/components/LegalPageLayout';

export const metadata = {
  title: 'Shipping Policy | Hatke',
  description: 'Dispatch timelines, ₹99 shipping below ₹999, free delivery on ₹999+, and Kerala/India delivery ETAs.',
};

export default function ShippingPolicyPage() {
  return (
    <LegalPageLayout
      title="Shipping Policy"
      subtitle="Honest dispatch timelines and upfront shipping fees before you pay."
    >
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">1. Shipping Charges</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Orders ₹999 and above:</strong> 100% FREE Delivery across India.</li>
          <li><strong>Orders below ₹999:</strong> Flat ₹99 postal/courier shipping fee.</li>
          <li><strong>Cash on Delivery (COD):</strong> Optional ₹49 COD handling fee applies. Choosing Prepaid UPI gives you an instant ₹50 OFF.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">2. Dispatch &amp; Delivery Timelines</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Order Processing:</strong> Dispatched within 24–48 business hours (after WhatsApp confirmation for COD orders).</li>
          <li><strong>Kerala Pincodes (67xxxx–69xxxx):</strong> 2–3 working days.</li>
          <li><strong>South India:</strong> 3–5 working days.</li>
          <li><strong>Rest of India:</strong> 4–7 working days via India Post / Shiprocket courier partners.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">3. Live Tracking</h2>
        <p>
          Once shipped, you receive your tracking AWB link via WhatsApp/SMS and can track your parcel anytime on our <strong>/track-order</strong> page.
        </p>
      </section>
    </LegalPageLayout>
  );
}
