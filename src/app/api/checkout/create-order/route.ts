import { NextRequest, NextResponse } from 'next/server';
import { initialProducts } from '@/lib/seed-data';
import { getPackVariants } from '@/lib/catalog';
import { calculateOrderTotals, estimateDeliveryByPincode } from '@/lib/pricing';
import { getSupabaseAdmin } from '@/lib/supabase';

interface CheckoutItemInput {
  productId: string;
  packSize?: number;
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      address,
      city,
      state,
      pincode,
      paymentMethod,
      couponCode,
      items,
    } = body as {
      customerName: string;
      customerPhone: string;
      customerEmail?: string;
      address: string;
      city: string;
      state: string;
      pincode: string;
      paymentMethod: 'UPI' | 'COD';
      couponCode?: string;
      items: CheckoutItemInput[];
    };

    const cleanPhone = String(customerPhone || '').replace(/\D/g, '').slice(-10);
    const cleanPin = String(pincode || '').replace(/\D/g, '').slice(0, 6);

    if (!customerName || customerName.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit Indian mobile number.' }, { status: 400 });
    }
    if (!/^\d{6}$/.test(cleanPin)) {
      return NextResponse.json({ error: 'Please enter a valid 6-digit PIN code.' }, { status: 400 });
    }
    if (!address || address.trim().length < 5 || !city || !state) {
      return NextResponse.json({ error: 'Please enter your complete street address, city, and state.' }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Your Desi Potli is empty.' }, { status: 400 });
    }

    const eta = estimateDeliveryByPincode(cleanPin);
    if (!eta.serviceable) {
      return NextResponse.json({ error: eta.error || 'Pincode not serviceable.' }, { status: 400 });
    }

    // Authoritative server-side price lookup
    let subtotal = 0;
    const resolvedItems: {
      productId: string;
      productName: string;
      variantLabel: string;
      unitPrice: number;
      quantity: number;
      image: string;
    }[] = [];

    for (const item of items) {
      const prod = initialProducts.find((p) => p.id === item.productId);
      if (!prod) {
        return NextResponse.json({ error: `Unknown product: ${item.productId}` }, { status: 400 });
      }
      const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      const packSize = Number(item.packSize) || 1;
      const variants = getPackVariants(prod);
      const variant = variants.find((v) => v.packSize === packSize) || variants[0];

      subtotal += variant.price * qty;
      resolvedItems.push({
        productId: prod.id,
        productName: prod.name,
        variantLabel: variant.label,
        unitPrice: variant.price,
        quantity: qty,
        image: prod.image,
      });
    }

    const method: 'UPI' | 'COD' = paymentMethod === 'COD' ? 'COD' : 'UPI';
    const pricing = calculateOrderTotals({
      subtotal,
      couponCode,
      paymentMethod: method,
    });

    const orderNumber = `HTK-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
    const initialStatus = method === 'COD' ? 'pending_confirmation' : 'pending';

    let razorpayOrderId: string | null = null;
    const rzpKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const rzpSecret = process.env.RAZORPAY_KEY_SECRET;

    if (method === 'UPI' && rzpKeyId && rzpSecret) {
      const auth = Buffer.from(`${rzpKeyId}:${rzpSecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify({
          amount: pricing.totalPaise,
          currency: 'INR',
          receipt: orderNumber,
          notes: {
            order_number: orderNumber,
            phone: cleanPhone,
            pincode: cleanPin,
          },
        }),
      });
      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        console.error('Razorpay create order error:', errText);
        return NextResponse.json({ error: 'Unable to initialize UPI payment gateway.' }, { status: 502 });
      }
      const rzpData = await rzpRes.json();
      razorpayOrderId = rzpData.id;
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data: insertedOrder, error: orderErr } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumber,
          customer_name: customerName.trim(),
          customer_phone: cleanPhone,
          customer_email: customerEmail?.trim() || null,
          shipping_address: {
            street: address.trim(),
            city: city.trim(),
            state: state.trim(),
            pincode: cleanPin,
          },
          pincode: cleanPin,
          payment_method: method,
          payment_status: 'pending',
          status: initialStatus,
          subtotal_inr: pricing.subtotal,
          discount_inr: pricing.couponDiscount,
          upi_discount_inr: pricing.upiDiscount,
          shipping_fee_inr: pricing.shippingFee,
          cod_fee_inr: pricing.codFee,
          total_inr: pricing.total,
          coupon_code: couponCode?.trim().toUpperCase() || null,
          razorpay_order_id: razorpayOrderId,
          estimated_delivery: eta.etaText,
        })
        .select('id')
        .single();

      if (orderErr) {
        console.error('Supabase insert order failed:', orderErr.message);
      } else if (insertedOrder?.id) {
        await supabase.from('order_items').insert(
          resolvedItems.map((it) => ({
            order_id: insertedOrder.id,
            product_id: it.productId,
            product_name: it.productName,
            variant_label: it.variantLabel,
            unit_price_inr: it.unitPrice,
            quantity: it.quantity,
            image_url: it.image,
          }))
        );
      }
    }

    return NextResponse.json({
      success: true,
      orderNumber,
      status: initialStatus,
      paymentMethod: method,
      pricing,
      estimatedDelivery: eta.etaText,
      razorpayOrderId,
      razorpayKeyId: rzpKeyId || null,
      items: resolvedItems,
    });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json({ error: 'Failed to create checkout order.' }, { status: 500 });
  }
}
