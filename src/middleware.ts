import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (pathname === '/') {
    const wantsReplay =
      searchParams.get('replay') === '1' || searchParams.get('replay3d') === '1';
    const wantsStore = searchParams.get('view') === 'store';
    const enteredCookie = req.cookies.get('hatke_entered')?.value === '1';

    if ((enteredCookie && !wantsReplay) || wantsStore) {
      const url = req.nextUrl.clone();
      url.pathname = '/shop';
      url.search = '';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
