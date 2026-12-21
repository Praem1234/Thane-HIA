import { useEffect, useState } from 'react';

const REDUCE = '(prefers-reduced-motion: reduce)';

export const motionAllowed = () =>
  typeof window !== 'undefined' && !window.matchMedia(REDUCE).matches;

/** True while the reader allows motion; follows the OS setting live. */
export function useMotionAllowed(): boolean {
  const [ok, setOk] = useState(motionAllowed);
  useEffect(() => {
    const mq = window.matchMedia(REDUCE);
    const on = () => setOk(!mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return ok;
}

/**
 * Scroll reveals: every [data-reveal] element fades and rises once as it
 * enters the viewport. Nothing is hidden until this runs and only when motion
 * is allowed (html.has-motion), so no-JS and reduced-motion readers see
 * everything at once.
 */
export function useScrollReveal(key: string) {
  useEffect(() => {
    const root = document.documentElement;
    if (!motionAllowed() || !('IntersectionObserver' in window)) {
      root.classList.remove('has-motion');
      return;
    }
    root.classList.add('has-motion');
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-revealed');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0 },
    );
    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach(el => {
        // Anything already above the fold (or jumped past) shows at once.
        if (el.getBoundingClientRect().top < vh * 0.9) el.classList.add('is-revealed');
        else io.observe(el);
      });
    };
    const raf = requestAnimationFrame(scan);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [key]);
}

/**
 * Parallax: elements with [data-parallax="0.2"] drift at that fraction of
 * the scroll, transform only, while on screen. Off under reduced motion.
 */
export function useParallax(key: string) {
  useEffect(() => {
    if (!motionAllowed()) return;
    let raf = 0;
    const els = () => Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of els()) {
        const host = el.parentElement!;
        const r = host.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const f = Number(el.dataset.parallax) || 0.2;
        el.style.setProperty('--parallax-y', `${(-r.top * f).toFixed(1)}px`);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [key]);
}

/** True once the page has scrolled past `offset` pixels. */
export function useScrolledPast(offset: number): boolean {
  const [past, setPast] = useState(() => typeof window !== 'undefined' && window.scrollY > offset);
  useEffect(() => {
    const on = () => setPast(window.scrollY > offset);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [offset]);
  return past;
}

/**
 * Magnetic buttons: a .magnetic control leans a little toward the pointer
 * (transform only, via --mx/--my). Mouse and trackpad only; off under
 * reduced motion.
 */
export function useMagnetic(key: string) {
  useEffect(() => {
    if (!motionAllowed() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('.magnetic'));
    const offs: (() => void)[] = [];
    for (const el of els) {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
        el.style.setProperty('--mx', `${x.toFixed(1)}px`);
        el.style.setProperty('--my', `${y.toFixed(1)}px`);
      };
      const leave = () => {
        el.style.removeProperty('--mx');
        el.style.removeProperty('--my');
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      offs.push(() => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      });
    }
    return () => offs.forEach(f => f());
  }, [key]);
}

/**
 * A media query read synchronously on first render, so a deep link's
 * first layout already has its rails and the jump lands where it should.
 */
export function useMQ(query: string): boolean {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return matches;
}
