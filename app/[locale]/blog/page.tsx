import { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link, routing } from '@/i18n/routing';
import { getAllArticles, getArticles } from '@/utils/articles';

const baseUrl = 'https://space.kenzcore.com';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Locales that have at least one article get an indexable blog page.
const localesWithArticles = () =>
  routing.locales.filter((l) => getArticles(l).length > 0);

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Blog' });
  const title = `${t('index_meta_title')} | Kenzcore Space`;
  const description = t('index_meta_description');
  const hasOwn = getArticles(locale).length > 0;

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/blog`,
      languages: Object.fromEntries(localesWithArticles().map((l) => [l, `/${l}/blog`])),
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}/blog`,
      siteName: 'Kenzcore Space',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
      type: 'website',
    },
    // A blog page without articles in its own language stays out of search.
    robots: hasOwn ? undefined : { index: false, follow: true },
  };
}

export default async function BlogIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Blog' });
  const own = getArticles(locale);
  const others = getAllArticles().filter((a) => a.locale !== locale);

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">{t('breadcrumb_home')}</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-700">{t('breadcrumb_blog')}</span>
      </nav>
      <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">{t('index_title')}</h1>
      <p className="text-lg text-gray-600 mb-10">{t('index_intro')}</p>

      {own.length > 0 ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {own.map((a) => (
            <li key={a.slug} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
              <Link href={`/blog/${a.slug}`} className="block">
                <h2 className="text-xl font-bold text-gray-900 mb-2 hover:text-emerald-600">{a.h1}</h2>
                <p className="text-gray-600 text-sm mb-4">{a.description}</p>
                <span className="text-emerald-600 text-sm font-semibold">{t('read_more')} →</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-600 mb-6">{t('no_articles')}</p>
      )}

      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-bold text-gray-900 mb-4">{t('other_languages')}</h2>
          <ul className="space-y-2">
            {others.map((a) => (
              <li key={`${a.locale}-${a.slug}`}>
                <Link href={`/blog/${a.slug}`} locale={a.locale as (typeof routing.locales)[number]} className="text-emerald-600 hover:underline">
                  {a.h1}
                </Link>
                <span className="ml-2 text-xs text-gray-400 uppercase">{a.locale}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
