import { useEffect, useState } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { VStack } from '@astryxdesign/core/Stack';
import { content } from './content';
import { useHashRoute } from './router';
import { ReportSideNav, SiteTopNav } from './components/SiteNav';
import { SiteFooter } from './components/SiteFooter';
import { useMQ, useMagnetic, useParallax, useScrollReveal, useScrolledPast } from './components/motion';
import { HomePage } from './pages/HomePage';
import { ReportPage } from './pages/ReportPage';

export default function App() {
  const route = useHashRoute();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Below the shell's lg point the step navigation is the menu drawer on
  // every page; above it, step pages carry their own sticky step rail.
  const isCompact = useMQ('(max-width: 1023.98px)');
  const routeKey = `${route.view}`;
  const hasMediaHeader = route.view === 'home' ? true : !!content.views[route.view].banner;
  const isPastMedia = useScrolledPast(48);

  // New page: start at its top, or at the section the link names.
  useEffect(() => {
    setIsMenuOpen(false);
    const target = route.sub ? document.getElementById(route.sub) : null;
    if (target) {
      target.scrollIntoView({ block: 'start' });
      // Fonts (Lato arrives from Google Fonts with display=swap) and media can
      // still settle the layout: land again, unless the reader has moved.
      // (Scroll anchoring can move scrollY on its own, so "moved" means input.)
      let isLive = true;
      const stop = () => {
        isLive = false;
      };
      const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
      inputs.forEach(e => window.addEventListener(e, stop, { once: true, passive: true }));
      const land = () => {
        if (isLive) target.scrollIntoView({ block: 'start' });
      };
      const timers = [350, 1200].map(ms => window.setTimeout(land, ms));
      document.fonts?.ready.then(() => requestAnimationFrame(land));
      return () => {
        stop();
        timers.forEach(t => window.clearTimeout(t));
        inputs.forEach(e => window.removeEventListener(e, stop));
      };
    } else {
      window.scrollTo(0, 0);
    }
  }, [route.view, route.sub]);

  useEffect(() => {
    const title = route.view === 'home' ? null : content.views[route.view].title;
    document.title = title ? `${title} | HIA: Amazon data centre, Thane` : 'HIA: Amazon data centre, Thane';
  }, [route.view]);

  // The bar sits transparent over the cinematic header, solid once scrolled.
  useEffect(() => {
    const root = document.documentElement;
    const isOver = hasMediaHeader && !isPastMedia && !isMenuOpen;
    root.dataset.nav = isOver ? 'over' : 'solid';
    // Over the dark media the bar takes the theme's on-dark tokens.
    const bar = document.querySelector('.astryx-app-shell-header');
    if (isOver) bar?.setAttribute('data-astryx-media', 'dark');
    else bar?.removeAttribute('data-astryx-media');
  }, [hasMediaHeader, isPastMedia, isMenuOpen]);

  // The cinematic headers slide up under the bar: publish its height.
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.astryx-app-shell-header');
    if (!bar) return;
    const set = () => document.documentElement.style.setProperty('--bar-h', `${bar.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  useScrollReveal(routeKey);
  useParallax(routeKey);
  useMagnetic(routeKey);

  return (
    <AppShell
      height="auto"
      variant="section"
      contentPadding={0}
      topNav={<SiteTopNav route={route} />}
      sideNav={isCompact ? <ReportSideNav route={route} hasHome /> : undefined}
      mobileNav={{
        breakpoint: 'lg',
        isOpen: isMenuOpen,
        onOpenChange: setIsMenuOpen,
      }}>
      <VStack gap={0} key={routeKey} className="page-transition">
        {route.view === 'home' ? (
          <HomePage />
        ) : (
          <ReportPage page={content.views[route.view]} hasStepRail={!isCompact} route={route} />
        )}
      </VStack>
      <SiteFooter />
    </AppShell>
  );
}
