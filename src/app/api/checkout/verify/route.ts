import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const { orderNumber, razorpayPaymentId, razorpaySignature } = (await req.json()) as {
      orderNumber: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    };

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: 'Payment secret is not configured.' }, { status: 500 });
    }
    if (!orderNumber || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: 'Missing payment verification fields.' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ error: 'Database not configured.' }, { status: 500 });
    }

    // Look up authoritative server-stored razorpay_order_id (never trust client order_id)
    const { data: order, error } = await supabase
      .from('orders')
      .select('id, razorpay_order_id, payment_status')
      .eq('order_number', orderNumber)
      .single();

    if (error || !order?.razorpay_order_id) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${order.razorpay_order_id}|${razorpayPaymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpaySignature, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid payment signature.' }, { status: 400 });
    }

    if (order.payment_status !== 'paid') {
      await supabase
        .from('orders')
        .update({
          payment_status: 'paid',
          status: 'confirmed',
          razorpay_payment_id: razorpayPaymentId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', order.id);
    }

    return NextResponse.json({ verified: true, orderNumber, status: 'confirmed' });
  } catch (err) {
    console.error('Payment verify error:', err);
    return NextResponse.json({ error: 'Payment verification failed.' }, { status: 500 });
  }
}
