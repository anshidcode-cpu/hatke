export const FREE_SHIPPING_THRESHOLD_INR = 999;
export const STANDARD_SHIPPING_FEE_INR = 99;
export const UPI_PREPAID_DISCOUNT_INR = 50;
export const COD_HANDLING_FEE_INR = 49;

export const IS_KERALA_ONLY = process.env.NEXT_PUBLIC_KERALA_ONLY === 'true';

export function formatINR(amount: number): string {
  return `₹${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}

export interface OrderPricingInput {
  subtotal: number;
  couponCode?: string | null;
  paymentMethod: 'UPI' | 'COD';
}

export interface OrderPricingBreakdown {
  subtotal: number;
  couponDiscount: number;
  upiDiscount: number;
  shippingFee: number;
  codFee: number;
  total: number;
  totalPaise: number;
}

const VALID_COUPONS: Record<string, { percent: number; flat: number; minSubtotal: number }> = {
  HATKE15: { percent: 15, flat: 0, minSubtotal: 499 },
  KERALA10: { percent: 10, flat: 0, minSubtotal: 299 },
  FIRST100: { percent: 0, flat: 100, minSubtotal: 999 },
};

export function calculateOrderTotals({
  subtotal,
  couponCode,
  paymentMethod,
}: OrderPricingInput): OrderPricingBreakdown {
  const safeSubtotal = Math.max(0, Math.round(subtotal));
  const code = (couponCode || '').trim().toUpperCase();
  const coupon = VALID_COUPONS[code];

  let couponDiscount = 0;
  if (coupon && safeSubtotal >= coupon.minSubtotal) {
    couponDiscount =
      coupon.percent > 0
        ? Math.round((safeSubtotal * coupon.percent) / 100)
        : coupon.flat;
  }

  const afterCoupon = Math.max(0, safeSubtotal - couponDiscount);
  const upiDiscount =
    paymentMethod === 'UPI' && safeSubtotal > 0
      ? Math.min(UPI_PREPAID_DISCOUNT_INR, Math.max(0, afterCoupon - 1))
      : 0;
  const shippingFee =
    safeSubtotal === 0 || safeSubtotal >= FREE_SHIPPING_THRESHOLD_INR
      ? 0
      : STANDARD_SHIPPING_FEE_INR;
  const codFee = paymentMethod === 'COD' && safeSubtotal > 0 ? COD_HANDLING_FEE_INR : 0;

  const total = Math.max(1, afterCoupon - upiDiscount + shippingFee + codFee);
  return {
    subtotal: safeSubtotal,
    couponDiscount,
    upiDiscount,
    shippingFee,
    codFee,
    total,
    totalPaise: total * 100,
  };
}

export interface PincodeEstimate {
  serviceable: boolean;
  region: 'Kerala' | 'South India' | 'Rest of India';
  stateGuess: string;
  etaText: string;
  daysMin: number;
  daysMax: number;
  codAvailable: boolean;
  error?: string;
}

export function estimateDeliveryByPincode(rawPincode: string, baseDate?: Date): PincodeEstimate {
  const pin = rawPincode.replace(/\D/g, '').slice(0, 6);
  if (pin.length !== 6) {
    return {
      serviceable: false,
      region: 'Rest of India',
      stateGuess: '',
      etaText: '',
      daysMin: 0,
      daysMax: 0,
      codAvailable: false,
      error: 'Enter a valid 6-digit Indian PIN code',
    };
  }

  const prefix2 = Number(pin.slice(0, 2));
  const isKerala = prefix2 >= 67 && prefix2 <= 69;

  if (IS_KERALA_ONLY && !isKerala) {
    return {
      serviceable: false,
      region: 'Rest of India',
      stateGuess: 'Outside Kerala',
      etaText: '',
      daysMin: 0,
      daysMax: 0,
      codAvailable: false,
      error: 'Currently dispatching within Kerala only (PIN 67xxxx–69xxxx).',
    };
  }

  const addDaysLabel = (minD: number, maxD: number) => {
    if (!baseDate) return `${minD}–${maxD} working days`;
    const fmt = (d: number) => {
      const dt = new Date(baseDate.getTime());
      dt.setDate(dt.getDate() + d);
      return dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    };
    return `${fmt(minD)} – ${fmt(maxD)}`;
  };

  if (isKerala) {
    return {
      serviceable: true,
      region: 'Kerala',
      stateGuess: 'Kerala',
      daysMin: 2,
      daysMax: 3,
      etaText: addDaysLabel(2, 3),
      codAvailable: true,
    };
  }

  if (prefix2 >= 50 && prefix2 <= 64) {
    return {
      serviceable: true,
      region: 'South India',
      stateGuess: prefix2 >= 60 ? 'Tamil Nadu' : prefix2 >= 56 ? 'Karnataka' : 'Andhra / Telangana',
      daysMin: 3,
      daysMax: 5,
      etaText: addDaysLabel(3, 5),
      codAvailable: true,
    };
  }

  return {
    serviceable: true,
    region: 'Rest of India',
    stateGuess: 'India',
    daysMin: 4,
    daysMax: 7,
    etaText: addDaysLabel(4, 7),
    codAvailable: true,
  };
}
