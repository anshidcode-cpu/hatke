import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { initialOrders } from '@/lib/seed-data';

export async function GET(req: NextRequest) {
  const orderNumber = (req.nextUrl.searchParams.get('orderNumber') || '').trim().toUpperCase();
  const phone = (req.nextUrl.searchParams.get('phone') || '').replace(/\D/g, '').slice(-10);

  if (!orderNumber || !/^[6-9]\d{9}$/.test(phone)) {
    return NextResponse.json(
      { error: 'Enter a valid Order ID (e.g. HTK-1042) and 10-digit Mobile Number.' },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('order_number, status, payment_method, payment_status, total_inr, estimated_delivery, tracking_number, tracking_url, created_at, order_items(*)')
      .eq('order_number', orderNumber)
      .eq('customer_phone', phone)
      .maybeSingle();

    if (!error && data) {
      return NextResponse.json({ order: data });
    }
  }

  // Fallback match against sample seed orders for demo testing
  const seedMatch = initialOrders.find(
    (o) =>
      o.orderNumber.toUpperCase() === orderNumber &&
      o.customerPhone.replace(/\D/g, '').slice(-10) === phone
  );

  if (seedMatch) {
    return NextResponse.json({
      order: {
        order_number: seedMatch.orderNumber,
        status: seedMatch.status.toLowerCase(),
        payment_method: seedMatch.paymentMethod,
        payment_status: seedMatch.paymentStatus.toLowerCase(),
        total_inr: seedMatch.total,
        estimated_delivery: '2–4 Working Days',
        tracking_number: seedMatch.trackingNumber || null,
        tracking_url: seedMatch.trackingNumber
          ? `https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx`
          : null,
        created_at: seedMatch.createdAt,
        order_items: seedMatch.items.map((it) => ({
          product_name: it.productName,
          quantity: it.quantity,
          unit_price_inr: it.price,
          image_url: it.image,
        })),
      },
    });
  }

  return NextResponse.json(
    { error: 'No matching order found. Please check your Order ID and 10-digit phone number.' },
    { status: 404 }
  );
}
