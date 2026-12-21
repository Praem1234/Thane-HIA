import type { CSSProperties } from 'react';
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { Layout, LayoutContent, LayoutPanel } from '@astryxdesign/core/Layout';
import { Outline, type OutlineItem } from '@astryxdesign/core/Outline';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Step, Stepper } from '@astryxdesign/core/Stepper';
import { Text } from '@astryxdesign/core/Text';
import { MediaTheme } from '@astryxdesign/core/theme';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import { Prose, renderHtml } from '../components/Prose';
import { ReportSideNav } from '../components/SiteNav';
import { useMQ } from '../components/motion';
import { content, href, STEPS, type PageContent, type ViewId } from '../content';
import { parseHash, type Route } from '../router';

// Rails stay in view under the sticky top bar while the article scrolls.
const stickyPanel: CSSProperties = {
  position: 'sticky',
  top: 'calc(var(--bar-h, var(--size-element-lg)) + var(--spacing-6))',
  alignSelf: 'start',
  paddingBlockStart: 'var(--spacing-10)',
};

/** Stack props are typed without href; links pass it through untyped. */
const linkTo = (to: string) => ({ href: to }) as object;
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]+)"`).exec(html)?.[1] ?? '';

/** "03" for step pages, "M" for Methods, nothing for References. */
function chapterNumber(id: ViewId): string | null {
  const r = content.home.readIndex.find(x => x.view === id);
  if (!r) return null;
  return r.num === 'M' ? 'M' : `0${r.num}`;
}

function ChapterHeader({ page, stepIndex }: { page: PageContent; stepIndex: number }) {
  const num = chapterNumber(page.id);
  const banner = page.banner;
  const meta = (
    <VStack gap={6} className="chapter-head-copy">
      <VStack gap={0} className="chapter-crumbs">
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href={href('home')}>{page.crumbHome}</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{page.crumb}</BreadcrumbItem>
        </Breadcrumbs>
      </VStack>
      <HStack gap={8} vAlign="end" wrap="wrap" className="chapter-head-main">
        {num && (
          <Text type="inherit" className="chapter-head-num hero-rise" aria-hidden style={{ '--i': 0 } as CSSProperties}>
            {num}
          </Text>
        )}
        <StackItem size="fill" className="chapter-head-titles">
          <VStack gap={4} className="hero-rise" style={{ '--i': 1 } as CSSProperties}>
            <Heading level={1} textWrap="balance" className="chapter-head-title">
              {page.title}
            </Heading>
            <Text as="p" type="large" display="block" textWrap="pretty" className="chapter-head-sub">
              {renderHtml(page.sub)}
            </Text>
            {page.readtime && (
              <Text type="label" weight="semibold" className="chapter-head-time">
                {page.readtime}
              </Text>
            )}
          </VStack>
        </StackItem>
      </HStack>
      {stepIndex >= 0 && (
        <VStack gap={0} className="chapter-head-stepper">
          <Stepper
            activeStep={stepIndex}
            density="compact"
            onStepClick={i => {
              window.location.hash = href(STEPS[i].id);
            }}
            horizontalOptions={{ minimumStepWidth: 112, collapsedVariant: 'withLabel' }}>
            {STEPS.map((s, i) => (
              <Step key={s.id} step={i} label={s.short} indicator="number" />
            ))}
          </Stepper>
        </VStack>
      )}
    </VStack>
  );

  if (!banner) {
    return (
      <VStack as="header" gap={0} className="chapter-head chapter-head-plain">
        {meta}
      </VStack>
    );
  }
  return (
    <VStack as="header" gap={0} className="chapter-head chapter-head-media">
      <VStack as="figure" gap={0} className="chapter-head-figure">
        <VStack gap={0} className="chapter-head-img" data-parallax="0.2">
          {renderHtml(banner.img.replace(' loading="lazy"', ' fetchpriority="high"'))}
        </VStack>
        <MediaTheme mode="dark">
          <Text as="p" type="supporting" display="block" className="chapter-head-credit credit">
            {renderHtml(banner.caption)}
          </Text>
        </MediaTheme>
      </VStack>
      <MediaTheme mode="dark">{meta}</MediaTheme>
    </VStack>
  );
}

/** Previous as a quiet link; Next as a big photo card (the "next project" pattern). */
function Pager({ page }: { page: PageContent }) {
  const [prev, next] = page.pager;
  const nextView = parseHash(next.href).view;
  const nextPage = nextView === 'home' ? null : content.views[nextView];
  const nextImg = nextPage?.banner ? attr(nextPage.banner.img, 'src') : null;
  const nextNum = chapterNumber(nextView);
  return (
    <VStack as="nav" gap={0} className="pager" aria-label={`${prev.small} / ${next.small}`}>
      <HStack as="a" {...linkTo(prev.href)} gap={3} vAlign="center" className="pager-prev">
        <Icon icon={ArrowLeftIcon} size="sm" />
        <Text type="supporting" color="secondary">
          {prev.small}
        </Text>
        <Text type="body" weight="semibold">
          {prev.label}
        </Text>
      </HStack>
      <VStack as="a" {...linkTo(next.href)} gap={0} className={`pager-next ${nextImg ? 'has-img' : ''}`} data-reveal>
        {nextImg && <img src={nextImg} alt="" width={1400} height={530} loading="lazy" className="pager-next-img" />}
        <MediaTheme mode="dark">
          <HStack gap={6} vAlign="end" hAlign="between" wrap="wrap" className="pager-next-copy">
            <VStack gap={2}>
              <Text type="label" weight="semibold" className="pager-next-small">
                {next.small}
              </Text>
              <HStack gap={5} vAlign="end" wrap="wrap">
                {nextNum && (
                  <Text type="inherit" className="pager-next-num" aria-hidden>
                    {nextNum}
                  </Text>
                )}
                <Text type="inherit" className="pager-next-label">
                  {next.label}
                </Text>
              </HStack>
            </VStack>
            <Icon icon={ArrowRightIcon} size="lg" className="pager-next-arrow" />
          </HStack>
        </MediaTheme>
      </VStack>
    </VStack>
  );
}

export function ReportPage({ page, hasStepRail, route }: { page: PageContent; hasStepRail: boolean; route: Route }) {
  const hasRail = useMQ('(min-width: 1280px)');
  const isPhone = useMQ('(max-width: 640px)');
  const stepIndex = STEPS.findIndex(s => s.id === page.id);
  const outlineItems: OutlineItem[] = page.toc.map(t => ({ id: t.id, label: t.label, level: 2 }));
  const hasOutline = outlineItems.length > 0;

  const outline = (
    <VStack gap={3}>
      <Text type="label" color="secondary">
        {page.tocLabel}
      </Text>
      <Outline items={outlineItems} label={page.tocLabel ?? undefined} density="compact" offset={96} />
    </VStack>
  );

  return (
    <VStack gap={0} className="report">
      <ChapterHeader page={page} stepIndex={stepIndex} />
      <Layout
        height="auto"
        contentWidth={hasOutline ? 1360 : 1200}
        start={
          hasStepRail ? (
            <LayoutPanel isScrollable={false} role="navigation" label={content.assessmentMenuLabel} width={248} style={stickyPanel} className="step-rail">
              <ReportSideNav route={route} />
            </LayoutPanel>
          ) : undefined
        }
        end={
          hasOutline && hasRail ? (
            <LayoutPanel isScrollable={false} role="complementary" label={page.tocLabel ?? undefined} width={232} style={stickyPanel}>
              {outline}
            </LayoutPanel>
          ) : undefined
        }
        content={
          <LayoutContent isScrollable={false} padding={isPhone ? 4 : 8}>
            <VStack gap={8} className="report-page">
              {hasOutline && !hasRail && (
                <VStack gap={0} className="inline-outline">
                  {outline}
                </VStack>
              )}
              <Prose html={page.body} className={`prose-${page.id}`} />
            </VStack>
          </LayoutContent>
        }
      />
      <Grid columns={1} gap={0} className="pager-wrap">
        <Pager page={page} />
      </Grid>
    </VStack>
  );
}
