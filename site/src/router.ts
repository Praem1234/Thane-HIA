import { useEffect, useState } from 'react';
import { SECTION_TO_VIEW, VIEW_IDS, type ViewId } from './content';

export interface Route {
  view: ViewId;
  sub: string | null;
}

/**
 * Hash routes: #/view and #/view/section. Old links from the single-page
 * version (#assessment, #home) and bare section ids (#noise-size, which the
 * Outline writes) resolve to the same page and section.
 */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [first, second] = parts;
  if (!first) return { view: 'home', sub: null };
  if ((VIEW_IDS as string[]).includes(first)) {
    return { view: first as ViewId, sub: second ?? null };
  }
  if (first.startsWith('ref-')) return { view: 'references', sub: first };
  if (SECTION_TO_VIEW[first]) return { view: SECTION_TO_VIEW[first], sub: first };
  return { view: 'home', sub: null };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);
  return route;
}
