import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';
    const eventId = req.headers.get('x-razorpay-event-id') || '';
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return NextResponse.json({ error: 'Webhook secret not configured.' }, { status: 500 });
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const eventType: string = payload?.event || '';
    const paymentEntity = payload?.payload?.payment?.entity;
    const razorpayOrderId: string | undefined = paymentEntity?.order_id;
    const razorpayPaymentId: string | undefined = paymentEntity?.id;

    const supabase = getSupabaseAdmin();
    if (supabase) {
      // Idempotency check on x-razorpay-event-id
      if (eventId) {
        const { data: existing } = await supabase
          .from('webhook_events')
          .select('event_id')
          .eq('event_id', eventId)
          .maybeSingle();

        if (existing) {
          return NextResponse.json({ received: true, duplicate: true });
        }

        await supabase.from('webhook_events').insert({
          event_id: eventId,
          event_type: eventType,
          payload,
        });
      }

      if ((eventType === 'payment.captured' || eventType === 'order.paid') && razorpayOrderId) {
        const { data: order } = await supabase
          .from('orders')
          .select('id, payment_status')
          .eq('razorpay_order_id', razorpayOrderId)
          .maybeSingle();

        if (order && order.payment_status !== 'paid') {
          await supabase
            .from('orders')
            .update({
              payment_status: 'paid',
              status: 'confirmed',
              razorpay_payment_id: razorpayPaymentId || null,
              updated_at: new Date().toISOString(),
            })
            .eq('id', order.id);

          // Atomic stock decrement for any mapped variant_ids
          const { data: items } = await supabase
            .from('order_items')
            .select('variant_id, quantity')
            .eq('order_id', order.id);

          if (items) {
            for (const it of items) {
              if (it.variant_id) {
                await supabase.rpc('decrement_stock', {
                  p_variant_id: it.variant_id,
                  p_qty: it.quantity,
                });
              }
            }
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Razorpay webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 });
  }
}
