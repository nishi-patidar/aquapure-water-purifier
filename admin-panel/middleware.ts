import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const authCookie = request.cookies.get('auth-token');
  const { pathname } = request.nextUrl;

  const isAdminRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/dealers') ||
    pathname.startsWith('/service') ||
    pathname.startsWith('/products') ||
    pathname.startsWith('/customers');

  if (isAdminRoute && !authCookie) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === '/login' && authCookie) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/orders/:path*',
    '/dealers/:path*',
    '/service/:path*',
    '/products/:path*',
    '/customers/:path*',
    '/login',
  ],
};
