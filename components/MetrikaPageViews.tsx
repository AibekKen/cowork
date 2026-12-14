'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { METRIKA_ID } from '@/utils/analytics';

// Previous counted page. Kept outside the component because switching the
// language remounts the whole layout.
let previousUrl: string | null = null;

// The Metrika init script counts the first page load only. The site is a
// single-page app, so every later URL change has to be reported by hand.
export default function MetrikaPageViews() {
  const pathname = usePathname();

  useEffect(() => {
    const url = window.location.href;
    if (previousUrl !== null && previousUrl !== url) {
      window.ym?.(METRIKA_ID, 'hit', url, { referer: previousUrl, title: document.title });
    }
    previousUrl = url;
  }, [pathname]);

  return null;
}
