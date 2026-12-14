import { articles } from '@/data/articles';
import coworkingsData from '@/data/coworkings.json';
import { Article, ArticleBlock, CoworkingFilter } from '@/types/article';
import { Coworking } from '@/types/coworking';

const coworkings = coworkingsData as Coworking[];

export function getArticles(locale: string): Article[] {
  return articles
    .filter((a) => a.locale === locale)
    .sort((a, b) => b.dateModified.localeCompare(a.dateModified));
}

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getAllArticles(): Article[] {
  return articles;
}

const hasMeetingRoom = (c: Coworking) =>
  c.priceMeetingRoom > 0 || c.amenities.some((a) => a.ru === 'Переговорная');

export function filterCoworkings(filter?: CoworkingFilter, sort?: 'day' | 'meeting'): Coworking[] {
  let list = coworkings.filter((c) => {
    if (!filter) return true;
    if (filter.amenity && !c.amenities.some((a) => a.ru === filter.amenity)) return false;
    if (filter.maxDayPrice !== undefined && !(c.priceFrom > 0 && c.priceFrom <= filter.maxDayPrice)) return false;
    if (filter.meetingRoom && !hasMeetingRoom(c)) return false;
    if (filter.district && c.district.ru !== filter.district) return false;
    if (filter.free !== undefined && Boolean(c.isFree) !== filter.free) return false;
    return true;
  });

  if (sort) {
    const key = sort === 'day' ? 'priceFrom' : 'priceMeetingRoom';
    // Known prices first, cheapest first; "on request" (0) goes last.
    list = [...list].sort((a, b) => {
      const pa = a[key] > 0 ? a[key] : Number.MAX_SAFE_INTEGER;
      const pb = b[key] > 0 ? b[key] : Number.MAX_SAFE_INTEGER;
      return pa - pb;
    });
  }
  return list;
}

// Articles of a locale whose tables include this coworking.
export function getArticlesForCoworking(slug: string, locale: string): Article[] {
  return getArticles(locale).filter((a) =>
    a.blocks.some(
      (b: ArticleBlock) =>
        b.type === 'coworkings' && filterCoworkings(b.filter).some((c) => c.slug === slug)
    )
  );
}
