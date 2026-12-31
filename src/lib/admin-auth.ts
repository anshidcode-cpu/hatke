import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from './supabase';

export async function verifyAdminRequest(req: NextRequest): Promise<{
  ok: boolean;
  status: number;
  email?: string;
  error?: string;
}> {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const adminEmails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      ok: false,
      status: 401,
      error: 'Admin API requires Supabase Auth configuration (NEXT_PUBLIC_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY).',
    };
  }

  if (!token) {
    return { ok: false, status: 401, error: 'Missing Bearer authentication token.' };
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user?.email) {
    return { ok: false, status: 401, error: 'Invalid or expired admin session.' };
  }

  const userEmail = data.user.email.toLowerCase();
  if (adminEmails.length > 0 && !adminEmails.includes(userEmail)) {
    return { ok: false, status: 403, error: 'Forbidden: account is not an authorized admin.' };
  }

  return { ok: true, status: 200, email: userEmail };
}
