import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = getSupabaseAdmin();
  const rzpKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const rzpSecret = process.env.RAZORPAY_KEY_SECRET;
  if (!supabase || !rzpKeyId || !rzpSecret) {
    return NextResponse.json(
      { error: 'Supabase and Razorpay credentials are required for reconciliation.' },
      { status: 400 }
    );
  }

  const { data: pendingOrders, error } = await supabase
    .from('orders')
    .select('id, order_number, razorpay_order_id')
    .eq('payment_method', 'UPI')
    .eq('payment_status', 'pending')
    .not('razorpay_order_id', 'is', null)
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const basicAuth = Buffer.from(`${rzpKeyId}:${rzpSecret}`).toString('base64');
  let reconciled = 0;

  for (const ord of pendingOrders || []) {
    try {
      const res = await fetch(
        `https://api.razorpay.com/v1/orders/${ord.razorpay_order_id}/payments`,
        { headers: { Authorization: `Basic ${basicAuth}` } }
      );
      if (!res.ok) continue;
      const json = await res.json();
      const captured = (json.items || []).find((p: { status: string }) => p.status === 'captured');
      if (captured) {
        await supabase
          .from('orders')
          .update({
            payment_status: 'paid',
            status: 'confirmed',
            razorpay_payment_id: captured.id,
            updated_at: new Date().toISOString(),
          })
          .eq('id', ord.id);
        reconciled++;
      }
    } catch {
      // continue checking remaining orders
    }
  }

  return NextResponse.json({
    checked: (pendingOrders || []).length,
    reconciled,
  });
}
