import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ orders: [] });
  }

  const filter = req.nextUrl.searchParams.get('filter') || 'all';
  let query = supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (filter === 'pending_confirmation') query = query.eq('status', 'pending_confirmation');
  else if (filter === 'prepaid') query = query.eq('payment_method', 'UPI').eq('payment_status', 'paid');
  else if (filter === 'shipped') query = query.eq('status', 'shipped');
  else if (filter === 'delivered') query = query.eq('status', 'delivered');
  else if (filter === 'rto') query = query.eq('status', 'rto');

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: data || [] });
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured.' }, { status: 500 });
  }

  const { orderId, status, trackingNumber, trackingUrl } = await req.json();
  if (!orderId) {
    return NextResponse.json({ error: 'orderId is required.' }, { status: 400 });
  }

  const patch: Record<string, string | null> = {
    updated_at: new Date().toISOString(),
  };
  if (status) patch.status = status;
  if (trackingNumber !== undefined) patch.tracking_number = trackingNumber || null;
  if (trackingUrl !== undefined) patch.tracking_url = trackingUrl || null;

  const { data, error } = await supabase
    .from('orders')
    .update(patch)
    .eq('id', orderId)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ order: data });
}
