import { NextResponse, type NextRequest } from 'next/server';

const COOKIE_NAME = 'hatke_admin';

// Admin-only API routes: every method is protected.
const ADMIN_API = ['/api/orders', '/api/customers', '/api/accounts', '/api/analytics', '/api/marketing'];
// Routes the storefront needs publicly, protected for writes only.
const PUBLIC_READ = ['/api/products', '/api/categories'];

function matches(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(prefix + '/');
}

async function sessionIsValid(token: string | undefined, secret: string): Promise<boolean> {
  if (!token) return false;
  const dot = token.indexOf('.');
  if (dot < 1) return false;
  const exp = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expMs = Number(exp);
  if (!Number.isFinite(expMs) || Date.now() > expMs) return false;
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const raw = atob(sig.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
    return await crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(exp));
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAdminPage = matches(pathname, '/admin');
  const isAdminApi = ADMIN_API.some((p) => matches(pathname, p));
  const isProtectedWrite = PUBLIC_READ.some((p) => matches(pathname, p)) && req.method !== 'GET';

  // Customers must be able to place an order without a session.
  if (pathname === '/api/orders' && req.method === 'POST') return NextResponse.next();

  if (!isAdminPage && !isAdminApi && !isProtectedWrite) return NextResponse.next();
  if (pathname === '/admin/login') return NextResponse.next();

  // Fail closed: with no configured password nothing is reachable. The signing key is
  // ADMIN_SESSION_SECRET when set, otherwise derived from the password, so only one value
  // has to be configured and transported.
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return new NextResponse(null, { status: 404 });
  const secret = process.env.ADMIN_SESSION_SECRET || `hatke-admin-session:${password}`;

  const authorised = await sessionIsValid(req.cookies.get(COOKIE_NAME)?.value, secret);

  if (isAdminApi || isProtectedWrite) {
    if (!authorised) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    return NextResponse.next();
  }

  if (!authorised) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = '/admin/login';
    loginUrl.search = '';
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
