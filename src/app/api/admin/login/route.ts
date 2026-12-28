import { NextResponse } from 'next/server';

const COOKIE_NAME = 'hatke_admin';
const SESSION_SECONDS = 12 * 60 * 60;

function constantTimeEqual(a: string, b: string): boolean {
  const len = 64;
  const ea = new TextEncoder().encode(a.padEnd(len, '\u0000').slice(0, len));
  const eb = new TextEncoder().encode(b.padEnd(len, '\u0000').slice(0, len));
  let diff = 0;
  for (let i = 0; i < len; i++) diff |= ea[i] ^ eb[i];
  return diff === 0;
}

export async function POST(request: Request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return new NextResponse(null, { status: 404 });
  const secret = process.env.ADMIN_SESSION_SECRET || `hatke-admin-session:${password}`;

  const body = await request.json().catch(() => null);
  const submitted = typeof body?.password === 'string' ? body.password : '';
  if (!submitted || !constantTimeEqual(submitted, password)) {
    return NextResponse.json({ success: false, error: 'Invalid password' }, { status: 401 });
  }

  const exp = String(Date.now() + SESSION_SECONDS * 1000);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(exp));
  const token = `${exp}.${btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;

  const res = NextResponse.json({ success: true });
  res.cookies.set(COOKIE_NAME, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_SECONDS });
  return res;
}
