import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const BUILDER_ONLY_PREFIXES = [
  '/dashboard',
  '/wizard',
  '/composer',
  '/calendar',
  '/settings',
  '/login',
  '/signup',
  '/preview',
];

function isStorefrontMode(): boolean {
  return process.env.NEXT_PUBLIC_APP_MODE === 'storefront';
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isStorefrontMode()) {
    if (BUILDER_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    if (pathname === '/products') {
      return NextResponse.redirect(new URL('/shop', request.url));
    }
    return NextResponse.next();
  }

  // Builder mode: storefront-only marketing paths redirect to preview/dashboard
  if (pathname === '/shop' || pathname === '/contact') {
    return NextResponse.redirect(new URL('/preview', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};