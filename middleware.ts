import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const handleI18n = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const response = handleI18n(request);

  // next-intl sends unprefixed URLs ("/", "/coworkings/city-hub", ...) to the
  // visitor's locale with a temporary 307. Google then keeps the unprefixed URL
  // as the canonical and reports the /ru page (the one in the sitemap, with its
  // own canonical) as a duplicate. When the redirect goes to the default locale
  // (crawlers send no Accept-Language, so they always land here), answer with a
  // permanent 308 instead. Visitors whose browser prefers kk or en still get the
  // temporary redirect to their own language.
  if (response.status === 307) {
    const location = response.headers.get('location');
    const { pathname } = request.nextUrl;
    const target = `/${routing.defaultLocale}${pathname === '/' ? '' : pathname}`;
    if (location && new URL(location, request.url).pathname === target) {
      return new NextResponse(null, { status: 308, headers: response.headers });
    }
  }

  return response;
}

export const config = {
  // Match all pathnames except API, Next.js internals and files with an extension
  // (sitemap.xml, robots.txt, images). Unprefixed URLs like /coworkings/city-hub
  // now redirect to /ru/... instead of returning 404.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
