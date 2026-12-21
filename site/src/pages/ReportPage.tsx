import type { CSSProperties } from 'react';
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Layout, LayoutContent, LayoutPanel } from '@astryxdesign/core/Layout';
import { Outline, type OutlineItem } from '@astryxdesign/core/Outline';
import { VStack } from '@astryxdesign/core/Stack';
import { Step, Stepper } from '@astryxdesign/core/Stepper';
import { Text } from '@astryxdesign/core/Text';
import { Divider } from '@astryxdesign/core/Divider';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { Prose, renderHtml } from '../components/Prose';
import { href, STEPS, type PageContent } from '../content';

// The outline rail stays in view under the sticky top bar while the article
// scrolls (frame from the documentation-technical template).
const outlinePanel: CSSProperties = {
  position: 'sticky',
  top: 'calc(var(--size-element-lg) + var(--spacing-10))',
  alignSelf: 'start',
  paddingBlockStart: 'var(--spacing-8)',
};

export function ReportPage({ page }: { page: PageContent }) {
  const hasRail = useMediaQuery('(min-width: 1200px)');
  const isPhone = useMediaQuery('(max-width: 640px)');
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
    <Layout
      height="auto"
      contentWidth={hasOutline ? 1120 : 960}
      end={
        hasOutline && hasRail ? (
          <LayoutPanel isScrollable={false} role="complementary" label={page.tocLabel ?? undefined} width={248} style={outlinePanel}>
            {outline}
          </LayoutPanel>
        ) : undefined
      }
      content={
        <LayoutContent isScrollable={false} padding={isPhone ? 4 : 8}>
          <VStack gap={8} className="report-page">
            <VStack gap={6}>
              <Breadcrumbs variant="supporting">
                <BreadcrumbItem href={href('home')}>{page.crumbHome}</BreadcrumbItem>
                <BreadcrumbItem isCurrent>{page.crumb}</BreadcrumbItem>
              </Breadcrumbs>
              {stepIndex >= 0 && (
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
              )}
              <VStack gap={3}>
                <Heading level={1} type="display-3" textWrap="balance">
                  {page.title}
                </Heading>
                <Text as="p" type="large" color="secondary" display="block" textWrap="pretty">
                  {renderHtml(page.sub)}
                </Text>
                {page.readtime && (
                  <Text type="supporting" color="secondary">
                    {page.readtime}
                  </Text>
                )}
              </VStack>
            </VStack>

            {page.banner && (
              <Prose
                className="prose-banner"
                html={`<figure class="page-banner">${page.banner.img}<figcaption>${page.banner.caption}</figcaption></figure>`}
              />
            )}

            {hasOutline && !hasRail && (
              <VStack gap={0} className="inline-outline">
                {outline}
              </VStack>
            )}

            <Prose html={page.body} className={`prose-${page.id}`} />

            <VStack gap={6}>
              <Divider />
              <Grid columns={{ minWidth: 220, max: 2 }} gap={4}>
                {page.pager.map((p, i) => (
                  <ClickableCard key={p.href} label={`${p.small} ${p.label}`} href={p.href} padding={5}>
                    <VStack gap={1} hAlign={i === 1 ? 'end' : 'start'}>
                      <Text type="supporting" color="secondary">
                        {p.small}
                      </Text>
                      <Text type="large" weight="semibold" color="accent">
                        {p.label}
                      </Text>
                    </VStack>
                  </ClickableCard>
                ))}
              </Grid>
            </VStack>
          </VStack>
        </LayoutContent>
      }
    />
  );
}
