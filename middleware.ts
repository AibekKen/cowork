import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
 
export default createMiddleware(routing);
 
export const config = {
  // Match all pathnames except API, Next.js internals and files with an extension
  // (sitemap.xml, robots.txt, images). Unprefixed URLs like /coworkings/city-hub
  // now redirect to /ru/... instead of returning 404.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
