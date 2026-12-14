import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['ru', 'kk', 'en'],
  defaultLocale: 'ru',
  // The middleware would add an hreflang "Link" header for every locale to every
  // URL, including articles that exist in one language only. Pages declare their
  // real alternates in their metadata (and in the sitemap) instead.
  alternateLinks: false,
});

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
