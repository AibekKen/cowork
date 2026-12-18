import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const handleI18n = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const response = handleI18n(request);

  // next-intl sends "/" to the visitor's locale with a temporary 307. Google then
  // keeps "/" as the canonical of the Russian home page, so "/ru" is reported as
  // a duplicate and stays out of the index. When "/" resolves to the default
  // locale (crawlers send no Accept-Language, so they always land here), answer
  // with a permanent 308 instead. Visitors whose browser prefers kk or en still
  // get the temporary redirect to their own language.
  if (request.nextUrl.pathname === '/' && response.status === 307) {
    const location = response.headers.get('location');
    if (
      location &&
      new URL(location, request.url).pathname === `/${routing.defaultLocale}`
    ) {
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
