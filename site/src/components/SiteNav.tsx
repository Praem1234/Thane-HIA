import { TopNav, TopNavHeading, TopNavItem, TopNavMenu } from '@astryxdesign/core/TopNav';
import { SideNav, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { Icon } from '@astryxdesign/core/Icon';
import {
  ChartBarIcon,
  ClipboardDocumentCheckIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  ArrowsRightLeftIcon,
} from '@heroicons/react/24/outline';
import { content, href, STEPS, type ViewId } from '../content';
import type { Route } from '../router';

const STEP_IDS = STEPS.map(s => s.id);
const STEP_ICONS = [MagnifyingGlassIcon, MapPinIcon, ArrowsRightLeftIcon, ChartBarIcon, ClipboardDocumentCheckIcon];

/** Sticky site bar: name, Home, the five steps, Recommendations, appendices. */
export function SiteTopNav({ route }: { route: Route }) {
  // Below the shell's lg point the links move into the menu drawer.
  const isCompact = useMediaQuery('(max-width: 1023.98px)');
  return (
    <TopNav
      label="Site"
      heading={<TopNavHeading heading={content.brand} headingHref={href('home')} />}
      endContent={
        isCompact ? undefined : <>
          {content.topLinks.slice(0, 1).map(l => (
            <TopNavItem key={l.id} label={l.label} href={href(l.id)} isSelected={route.view === l.id} />
          ))}
          <TopNavMenu
            label={content.assessmentMenuLabel}
            items={content.stepsMenu.map((s, i) => ({
              title: s.label,
              description: content.home.readIndex.find(r => r.view === s.id)?.desc,
              icon: <Icon icon={STEP_ICONS[i]} size="md" color="accent" />,
              href: href(s.id),
            }))}
          />
          {content.topLinks.slice(1).map(l => (
            <TopNavItem key={l.id} label={l.label} href={href(l.id)} isSelected={route.view === l.id} />
          ))}
        </>
      }
    />
  );
}

/**
 * Step navigation: the five HIA steps, then the two appendices. Also the
 * phone and tablet menu, where it leads with Home.
 */
export function ReportSideNav({ route, hasHome = false }: { route: Route; hasHome?: boolean }) {
  const appendices: { id: ViewId; label: string }[] = [
    { id: 'methods', label: content.home.readIndex.find(r => r.view === 'methods')!.title },
    { id: 'references', label: content.views.references.title },
  ];
  return (
    <SideNav>
      {hasHome && (
        <SideNavSection title={content.topLinks[0].label} isHeaderHidden>
          <SideNavItem label={content.topLinks[0].label} href={href('home')} isSelected={route.view === 'home'} />
        </SideNavSection>
      )}
      <SideNavSection title={content.assessmentMenuLabel}>
        {STEPS.map((s, i) => (
          <SideNavItem
            key={s.id}
            label={`${i + 1}. ${s.short}`}
            href={href(s.id)}
            isSelected={route.view === s.id}
          />
        ))}
      </SideNavSection>
      <SideNavSection title={content.topLinks.find(l => l.id === 'methods')!.label.split(':')[0]}>
        {appendices.map(a => (
          <SideNavItem key={a.id} label={a.label} href={href(a.id)} isSelected={route.view === a.id} />
        ))}
      </SideNavSection>
    </SideNav>
  );
}

export const isStep = (v: ViewId) => STEP_IDS.includes(v);
