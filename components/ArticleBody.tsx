import { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link, routing } from '@/i18n/routing';
import { ArticleBlock } from '@/types/article';
import { LocalizedString } from '@/types/coworking';
import { filterCoworkings } from '@/utils/articles';

type AppLocale = (typeof routing.locales)[number];

const getLocalized = (str: LocalizedString, locale: string) =>
  (str as unknown as Record<string, string>)[locale] || str.ru;

// Turns [text](/path) into links and **text** into bold. Paths starting with
// "/" are site pages and get the article's locale prefix.
function renderInline(text: string, locale: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    if (match[1] !== undefined) {
      const href = match[2];
      nodes.push(
        href.startsWith('/') ? (
          <Link key={i++} href={href} locale={locale as AppLocale} className="text-emerald-600 font-medium hover:underline">
            {match[1]}
          </Link>
        ) : (
          <a key={i++} href={href} target="_blank" rel="noopener noreferrer" className="text-emerald-600 font-medium hover:underline">
            {match[1]}
          </a>
        )
      );
    } else {
      nodes.push(
        <strong key={i++} className="font-semibold text-gray-900">
          {match[3]}
        </strong>
      );
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

async function CoworkingTable({
  block,
  locale,
}: {
  block: Extract<ArticleBlock, { type: 'coworkings' }>;
  locale: string;
}) {
  const t = await getTranslations({ locale, namespace: 'Blog' });
  const list = filterCoworkings(block.filter, block.sort);
  if (list.length === 0) {
    return <p className="text-gray-500 italic mb-6">{t('table_empty')}</p>;
  }
  const price = (value: number, suffix: string) =>
    value > 0 ? `${value.toLocaleString('ru-RU')} ${suffix}` : t('on_request');

  return (
    <div className="overflow-x-auto mb-6 rounded-xl border border-gray-200">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-700">
          <tr>
            <th className="px-4 py-3 font-semibold">{t('col_name')}</th>
            <th className="px-4 py-3 font-semibold">{t('col_location')}</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap">{t('col_day')}</th>
            <th className="px-4 py-3 font-semibold whitespace-nowrap">{t('col_meeting')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {list.map((c) => (
            <tr key={c.slug} className="bg-white">
              <td className="px-4 py-3">
                <Link href={`/coworkings/${c.slug}`} locale={locale as AppLocale} className="text-emerald-600 font-semibold hover:underline">
                  {c.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-gray-600">
                {getLocalized(c.address, locale)}
                <span className="block text-xs text-gray-400">{getLocalized(c.district, locale)}</span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">{c.isFree ? t('free') : price(c.priceFrom, '₸')}</td>
              <td className="px-4 py-3 whitespace-nowrap font-medium text-gray-900">{c.isFree ? '—' : price(c.priceMeetingRoom, t('per_hour'))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ArticleBody({ blocks, locale }: { blocks: ArticleBlock[]; locale: string }) {
  return (
    <div className="text-gray-700 leading-relaxed">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'h2':
            return (
              <h2 key={index} className="text-2xl font-bold text-gray-900 mt-10 mb-4">
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={index} className="text-xl font-bold text-gray-900 mt-6 mb-3">
                {block.text}
              </h3>
            );
          case 'p':
            return (
              <p key={index} className="mb-4">
                {renderInline(block.text, locale)}
              </p>
            );
          case 'ul':
            return (
              <ul key={index} className="list-disc pl-5 mb-6 space-y-2">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, locale)}</li>
                ))}
              </ul>
            );
          case 'coworkings':
            return <CoworkingTable key={index} block={block} locale={locale as AppLocale} />;
          case 'cta':
            return (
              <div key={index} className="mt-10 bg-emerald-50 border border-emerald-100 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                <p className="text-gray-800 font-medium">{block.text}</p>
                <Link
                  href={block.href}
                  locale={locale as AppLocale}
                  className="shrink-0 inline-flex items-center justify-center bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl px-5 py-3 transition-colors"
                >
                  {block.label}
                </Link>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
