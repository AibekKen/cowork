'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// Previous counted page. Kept outside the component because switching the
// language remounts the whole footer, and the referrer has to survive that.
let previousUrl: string | null = null;

export default function LiveInternetCounter() {
  const pathname = usePathname();
  const imgRef = useRef<HTMLImageElement>(null);

  // The site is a single-page app: a counter that runs once per full page load
  // misses client-side navigation and stays blank after the footer remounts.
  // Loading the image again on every path change counts each page view.
  useEffect(() => {
    if (!imgRef.current) return;
    const s = window.screen;
    const referrer = previousUrl ?? document.referrer;
    previousUrl = document.URL;
    // escape() is deprecated, but it is the encoding LiveInternet expects.
    imgRef.current.src =
      'https://counter.yadro.ru/hit?t14.15;r' + escape(referrer) +
      ';s' + s.width + '*' + s.height + '*' + (s.colorDepth || s.pixelDepth) +
      ';u' + escape(document.URL) +
      ';h' + escape(document.title.substring(0, 150)) +
      ';' + Math.random();
  }, [pathname]);

  return (
    <a href="https://www.liveinternet.ru/click" target="_blank" rel="noopener noreferrer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} width="88" height="31" style={{ border: 0 }} title="LiveInternet: показано число просмотров за 24 часа, посетителей за 24 часа и за сегодня" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAEALAAAAAABAAEAAAIBTAA7" alt="" />
    </a>
  );
}
