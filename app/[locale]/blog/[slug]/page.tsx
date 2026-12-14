import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import ArticleBody from '@/components/ArticleBody';
import { getAllArticles, getArticle, getArticles } from '@/utils/articles';

const baseUrl = 'https://space.kenzcore.com';

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ locale: a.locale, slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = getArticle(slug);
  if (!article || article.locale !== locale) {
    return { title: 'Not Found | Kenzcore Space' };
  }
  const title = `${article.title} | Kenzcore Space`;
  const url = `${baseUrl}/${article.locale}/blog/${article.slug}`;

  return {
    title,
    description: article.description,
    alternates: { canonical: `/${article.locale}/blog/${article.slug}` },
    openGraph: {
      title,
      description: article.description,
      url,
      siteName: 'Kenzcore Space',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
      locale: article.locale === 'en' ? 'en_US' : article.locale === 'kk' ? 'kk_KZ' : 'ru_KZ',
      type: 'article',
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const article = getArticle(slug);
  if (!article) {
    notFound();
  }
  // The language switcher keeps the path, so /kk/blog/<ru article> lands here:
  // send the reader to the blog list in the language they picked.
  if (article.locale !== locale) {
    redirect(`/${locale}/blog`);
  }
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Blog' });
  const url = `${baseUrl}/${locale}/blog/${slug}`;
  const related = getArticles(locale).filter((a) => a.slug !== slug).slice(0, 3);
  const dateLocale = locale === 'en' ? 'en-GB' : locale === 'kk' ? 'kk-KZ' : 'ru-RU';
  const updated = new Date(article.dateModified).toLocaleDateString(dateLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.h1,
      description: article.description,
      inLanguage: locale,
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      mainEntityOfPage: url,
      image: `${baseUrl}/og-image.jpg`,
      author: { '@type': 'Organization', name: 'Kenzcore Space', url: baseUrl },
      publisher: { '@type': 'Organization', name: 'Kenzcore Space', url: baseUrl },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t('breadcrumb_home'), item: `${baseUrl}/${locale}` },
        { '@type': 'ListItem', position: 2, name: t('breadcrumb_blog'), item: `${baseUrl}/${locale}/blog` },
        { '@type': 'ListItem', position: 3, name: article.h1, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="container mx-auto px-4 py-12 max-w-3xl">
        <nav className="text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-emerald-600">{t('breadcrumb_home')}</Link>
          <span className="mx-2">›</span>
          <Link href="/blog" className="hover:text-emerald-600">{t('breadcrumb_blog')}</Link>
        </nav>
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3 tracking-tight">{article.h1}</h1>
        <p className="text-sm text-gray-400 mb-6">
          {t('updated')}: <time dateTime={article.dateModified}>{updated}</time>
        </p>
        <p className="text-lg text-gray-600 mb-8">{article.lead}</p>
        <ArticleBody blocks={article.blocks} locale={locale} />

        {related.length > 0 && (
          <section className="mt-14 border-t border-gray-100 pt-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{t('related')}</h2>
            <ul className="space-y-3">
              {related.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="text-emerald-600 font-medium hover:underline">
                    {a.h1}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
}
