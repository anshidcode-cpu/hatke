import { Product } from './types';
import { initialProducts } from './seed-data';

export interface PackVariant {
  id: string;
  label: string;
  badge?: string;
  packSize: number;
  price: number;
  originalPrice: number;
  savingsText?: string;
}

export interface ProductEnriched extends Product {
  slug: string;
  benefitHeadline: string;
  benefits: string[];
  netQuantity: string;
  countryOfOrigin: string;
  manufacturerDetails: string;
  variants: PackVariant[];
  faqs: { q: string; a: string }[];
}

export function getProductSlug(product: Pick<Product, 'id' | 'name'>): string {
  return product.id.replace(/^prod-/, '') || product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function getPackVariants(product: Product): PackVariant[] {
  const base = product.price;
  const baseMrp = product.originalPrice || Math.round(base * 1.25);
  return [
    {
      id: `${product.id}-pack-1`,
      label: '1 Unit',
      packSize: 1,
      price: base,
      originalPrice: baseMrp,
    },
    {
      id: `${product.id}-pack-2`,
      label: 'Pack of 2',
      badge: 'Most Popular',
      packSize: 2,
      price: Math.round(base * 2 * 0.92),
      originalPrice: baseMrp * 2,
      savingsText: 'Save 8%',
    },
    {
      id: `${product.id}-pack-3`,
      label: 'Pack of 3',
      badge: 'Best Value',
      packSize: 3,
      price: Math.round(base * 3 * 0.86),
      originalPrice: baseMrp * 3,
      savingsText: 'Save 14%',
    },
  ];
}

export function enrichProduct(product: Product): ProductEnriched {
  const slug = getProductSlug(product);
  const netQty =
    product.specs?.['Set'] ||
    product.specs?.['Pieces'] ||
    product.specs?.['Quantity'] ||
    product.specs?.['Capacity'] ||
    '1 Unit';

  return {
    ...product,
    slug,
    benefitHeadline: product.description,
    benefits: product.features?.length
      ? product.features.slice(0, 5)
      : [
          'Built for daily Indian kitchen & home use',
          'Quality-checked in Kochi before dispatch',
          '7-day easy replacement on damaged or wrong items',
        ],
    netQuantity: netQty,
    countryOfOrigin: 'India',
    manufacturerDetails: 'Shokh Bazaar Crafts, MG Road, Kochi, Kerala 682016',
    variants: getPackVariants(product),
    faqs: [
      {
        q: 'How fast is delivery to my pincode?',
        a: 'Kerala pincodes deliver in 2–3 working days. South India takes 3–5 days, and rest of India takes 4–7 days via India Post / Shiprocket.',
      },
      {
        q: 'Is Cash on Delivery (COD) available?',
        a: 'Yes! COD is available across India with a ₹49 handling fee and a quick WhatsApp order confirmation. Choosing Prepaid UPI saves you an instant ₹50.',
      },
      {
        q: 'What if the product arrives damaged or different?',
        a: 'Share an unboxing photo on WhatsApp within 7 days of delivery for a free, zero-questions replacement or full refund.',
      },
      {
        q: 'Are taxes included in the price?',
        a: 'Yes, all listed prices are inclusive of applicable GST. Orders ₹999 and above ship completely free.',
      },
    ],
  };
}

export function findProductBySlug(slug: string): ProductEnriched | null {
  const clean = slug.toLowerCase().trim();
  const match = initialProducts.find(
    (p) => getProductSlug(p) === clean || p.id.toLowerCase() === clean
  );
  return match ? enrichProduct(match) : null;
}

export function getAllEnrichedProducts(): ProductEnriched[] {
  return initialProducts.map(enrichProduct);
}
