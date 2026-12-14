import { MetadataRoute } from 'next';
import coworkingsData from '@/data/coworkings.json';
import { routing } from '@/i18n/routing';

const baseUrl = 'https://space.kenzcore.com';

// Every URL is listed with its locale prefix (/ru, /kk, /en), the same form as
// the canonical link on each page, plus hreflang alternates for all languages.
function languages(path: string) {
  return Object.fromEntries(
    routing.locales.map((locale) => [locale, `${baseUrl}/${locale}${path}`])
  );
}

export default function sitemap(): MetadataRoute.Sitemap {
  const sitemapUrls: MetadataRoute.Sitemap = [];

  routing.locales.forEach((locale) => {
    sitemapUrls.push({
      url: `${baseUrl}/${locale}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: locale === routing.defaultLocale ? 1 : 0.9,
      alternates: { languages: languages('') },
    });

    coworkingsData.forEach((coworking) => {
      const path = `/coworkings/${coworking.slug}`;
      sitemapUrls.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates: { languages: languages(path) },
      });
    });
  });

  return sitemapUrls;
}
