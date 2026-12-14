export type ArticleLocale = 'ru' | 'kk' | 'en';

// Which coworkings a table in an article shows. Tables are built from
// data/coworkings.json when the page renders, so prices and addresses in
// articles always match the catalog.
export interface CoworkingFilter {
  // Matches the Russian name of an amenity, e.g. 'Доступ 24/7'.
  amenity?: string;
  // Only coworkings with a known day price at or below this value.
  maxDayPrice?: number;
  // Coworkings that list a meeting room or have a meeting room price.
  meetingRoom?: boolean;
  // Russian district name, e.g. 'Алмалинский район'.
  district?: string;
  // true: only free places (city libraries); false: only paid coworkings.
  free?: boolean;
}

export type ArticleBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  // Text may hold links as [text](/path) and bold as **text**.
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'coworkings'; filter?: CoworkingFilter; sort?: 'day' | 'meeting' }
  | { type: 'cta'; text: string; label: string; href: string };

export interface Article {
  slug: string;
  locale: ArticleLocale;
  // <title> without the site name suffix.
  title: string;
  description: string;
  h1: string;
  lead: string;
  datePublished: string;
  dateModified: string;
  blocks: ArticleBlock[];
}
