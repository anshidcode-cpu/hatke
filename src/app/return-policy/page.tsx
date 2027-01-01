import React from 'react';
import LegalPageLayout from '@/components/LegalPageLayout';

export const metadata = {
  title: 'Return & Refund Policy | Shokh',
  description: '7-day easy replacement or refund policy for damaged, defective, or mismatched items.',
};

export default function ReturnPolicyPage() {
  return (
    <LegalPageLayout
      title="Return & Refund Policy"
      subtitle="7-day easy replacement or refund — zero runaround."
    >
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">1. 7-Day Easy Returns</h2>
        <p>
          If your item arrives damaged, defective, incomplete, or different from what you ordered, contact us within <strong>7 days of delivery</strong> on WhatsApp or email with a quick photo/unboxing clip.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">2. Reverse Pickup &amp; Refunds</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>We arrange a free reverse pickup from your address (or reimburse return postage if pickup is unavailable at your pincode).</li>
          <li><strong>Prepaid UPI / Card orders:</strong> Full refund is credited back to your original UPI ID / bank account within 3–5 working days after quality check.</li>
          <li><strong>COD orders:</strong> Instant refund via UPI transfer to your preferred UPI ID once pickup is completed.</li>
        </ul>
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-black text-[#111827]">3. Non-Returnable Cases</h2>
        <p>
          Items damaged due to misuse after delivery, or returned without original packaging/accessories, cannot be accepted.
        </p>
      </section>
    </LegalPageLayout>
  );
}
