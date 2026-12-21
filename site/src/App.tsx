import { useEffect, useState } from 'react';
import { AppShell } from '@astryxdesign/core/AppShell';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { content } from './content';
import { useHashRoute } from './router';
import { ReportSideNav, SiteTopNav } from './components/SiteNav';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import { ReportPage } from './pages/ReportPage';

export default function App() {
  const route = useHashRoute();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // The step navigation is a left rail on report pages; below the shell's lg
  // point it becomes the menu drawer on every page, home included.
  const isCompact = useMediaQuery('(max-width: 1023.98px)');

  // New page: start at its top, or at the section the link names.
  useEffect(() => {
    setIsMenuOpen(false);
    const target = route.sub ? document.getElementById(route.sub) : null;
    if (target) {
      target.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [route.view, route.sub]);

  useEffect(() => {
    const title = route.view === 'home' ? null : content.views[route.view].title;
    document.title = title ? `${title} | HIA: Amazon data centre, Thane` : 'HIA: Amazon data centre, Thane';
  }, [route.view]);

  return (
    <AppShell
      height="auto"
      variant="section"
      contentPadding={0}
      topNav={<SiteTopNav route={route} />}
      sideNav={route.view === 'home' && !isCompact ? undefined : <ReportSideNav route={route} hasHome={isCompact} />}
      mobileNav={{
        breakpoint: 'lg',
        isOpen: isMenuOpen,
        onOpenChange: setIsMenuOpen,
      }}>
      {route.view === 'home' ? (
        <HomePage />
      ) : (
        <ReportPage key={route.view} page={content.views[route.view]} />
      )}
      <SiteFooter />
    </AppShell>
  );
}
