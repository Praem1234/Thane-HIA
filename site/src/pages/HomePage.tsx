import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Divider } from '@astryxdesign/core/Divider';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Section } from '@astryxdesign/core/Section';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { Prose, renderHtml } from '../components/Prose';
import { content, href } from '../content';

const home = content.home;

// One centred column for every band, as wide as the documentation template.
const band: CSSProperties = { marginInline: 'auto', width: '100%' };
// Thin rules between the meta items, one line of text tall.
const separator: CSSProperties = { height: '1em' };
const heroImage: CSSProperties = { width: '100%', height: '100%', objectFit: 'cover' };

function Band({
  children,
  variant = 'transparent',
}: {
  children: ReactNode;
  variant?: 'transparent' | 'muted';
}) {
  const isPhone = useMediaQuery('(max-width: 640px)');
  return (
    <Section variant={variant} paddingBlock={isPhone ? 8 : 10} paddingInline={isPhone ? 4 : 8} dividers={variant === 'muted' ? ['top', 'bottom'] : undefined}>
      <VStack gap={8} maxWidth={1200} style={band}>
        {children}
      </VStack>
    </Section>
  );
}

function BandHeading({ id, title, sub }: { id: string; title: string; sub?: string }) {
  return (
    <VStack gap={2} maxWidth={760}>
      <Heading level={2} id={id} className="report-heading">
        {title}
      </Heading>
      {sub && (
        <Text as="p" type="body" color="secondary" display="block" textWrap="pretty">
          {sub}
        </Text>
      )}
    </VStack>
  );
}

export function HomePage() {
  const heroImgSrc = /src="([^"]+)"/.exec(home.heroImg)![1];
  return (
    <VStack gap={0}>
      {/* Hero (centered-hero template, split to put the Thane photo beside the headline) */}
      <Band>
        <Grid columns={{ minWidth: 360, max: 2 }} gap={10} align="center">
          <VStack gap={6}>
            <HStack gap={3} wrap="wrap" vAlign="center">
              {home.kicker.map((k, i) => (
                <Fragment key={k}>
                  {i > 0 && <StackItem style={separator}><Divider orientation="vertical" /></StackItem>}
                  <Text type="label" color="accent" weight="semibold">
                    {k}
                  </Text>
                </Fragment>
              ))}
            </HStack>
            <Heading level={1} type="display-1" textWrap="balance">
              {home.h1}
            </Heading>
            <Text as="p" type="large" color="secondary" display="block" textWrap="pretty">
              {home.lede}
            </Text>
            <HStack gap={3} wrap="wrap">
              {home.actions.map((a, i) => (
                <Button
                  key={a.label}
                  label={a.label}
                  size="lg"
                  variant={i === 0 ? 'primary' : 'secondary'}
                  href={href(a.view, a.sub || undefined)}
                />
              ))}
            </HStack>
          </VStack>
          <VStack gap={2} as="figure" className="hero-figure">
            <AspectRatio ratio={4 / 3}>
              <img src={heroImgSrc} alt="" width={1600} height={1200} fetchPriority="high" style={heroImage} />
            </AspectRatio>
            <Text as="p" type="supporting" color="secondary" display="block" className="credit">
              {renderHtml(home.heroCaption)}
            </Text>
          </VStack>
        </Grid>
        <Card variant="muted" padding={5}>
          <VStack gap={2}>
            <HStack gap={3} wrap="wrap" vAlign="center">
              {home.groupCells.map((c, i) => (
                <Fragment key={c}>
                  {i > 0 && <StackItem style={separator}><Divider orientation="vertical" /></StackItem>}
                  <Text type="supporting" weight="semibold" color="secondary">
                    {c}
                  </Text>
                </Fragment>
              ))}
            </HStack>
            <Text as="p" type="body" display="block">
              <Text weight="semibold">{home.groupLabel}</Text> {home.groupNames}
            </Text>
          </VStack>
        </Card>
      </Band>

      {/* Key figures (dashboard-scorecard tiles) */}
      <Band variant="muted">
        <Text as="p" type="body" color="secondary" display="block">
          {home.figsNote}
        </Text>
        <Grid columns={{ minWidth: 200, max: 4 }} gap={4}>
          {home.figures.map(f => (
            <ClickableCard key={f.value} label={`${f.value}: ${f.label}`} href={href(f.view, f.sub)} padding={5} elevation="low">
              <VStack gap={3}>
                <HStack>
                  <Badge
                    label={f.priority === 'high' ? 'High priority' : 'Low priority'}
                    variant={f.priority === 'high' ? 'red' : 'neutral'}
                  />
                </HStack>
                <Heading level={3} type="display-2" className="figure-value">
                  {f.value}
                </Heading>
                <Text type="body" color="secondary" textWrap="pretty">
                  {f.label}
                </Text>
              </VStack>
            </ClickableCard>
          ))}
        </Grid>
      </Band>

      {/* Read the assessment (documentation catalog cards) */}
      <Band>
        <BandHeading id="read" title={home.readHeading} sub={home.readSub} />
        <Grid columns={{ minWidth: 300, max: 3 }} gap={4}>
          {home.readIndex.map(r => (
            <ClickableCard key={r.view} label={r.title} href={href(r.view)} padding={5}>
              <HStack gap={4} vAlign="start">
                <Text type="large" weight="bold" color="accent" className="step-num">
                  {r.num}
                </Text>
                <StackItem size="fill">
                  <VStack gap={1}>
                    <Text type="large" weight="semibold" textWrap="pretty">
                      {r.title}
                    </Text>
                    <Text type="body" color="secondary" textWrap="pretty">
                      {r.desc}
                    </Text>
                  </VStack>
                </StackItem>
              </HStack>
            </ClickableCard>
          ))}
        </Grid>
      </Band>

      {/* One-minute pitch */}
      <Band variant="muted">
        <BandHeading id="pitch" title={home.pitchHeading} />
        <VStack gap={3} as="figure" maxWidth={960} className="pitch-figure">
          <Card padding={0} elevation="med" className="video-card">
            {renderHtml(home.pitchVideo)}
          </Card>
          <Text as="p" type="supporting" color="secondary" display="block">
            {home.pitchCaption}
          </Text>
        </VStack>
      </Band>

      {/* Executive summary */}
      <Band>
        <BandHeading id="summary" title={home.summaryHeading} />
        <Card padding={0} className="scene-card">
          {renderHtml(home.sceneSvg)}
        </Card>
        <Grid columns={{ minWidth: 340, max: 2 }} gap={10}>
          <Prose html={home.summary} className="prose-summary" />
          <VStack gap={2} as="figure" className="summary-video">
            <Card padding={0} className="video-card">
              {renderHtml(home.summaryVideo)}
            </Card>
            <Text as="p" type="supporting" color="secondary" display="block" className="credit">
              {renderHtml(home.summaryVideoCaption)}
            </Text>
          </VStack>
        </Grid>
      </Band>

      {/* What we recommend */}
      <Band variant="muted">
        <Card padding={8} className="recommend-card">
          <Text as="p" type="large" display="block" textWrap="pretty" className="recommend">
            {renderHtml(home.recommend)}
          </Text>
        </Card>
      </Band>

      {/* Module topics */}
      <Band>
        <BandHeading id="modtopics" title={home.modHeading} sub={home.modSub} />
        <Grid columns={{ minWidth: 200, max: 5 }} gap={4}>
          {home.modules.map(m => (
            <ClickableCard key={m.lecture} label={m.lecture} href={m.href} padding={4}>
              <VStack gap={2}>
                <Text type="label" color="accent">
                  {m.lecture}
                </Text>
                <Text type="body" textWrap="pretty">
                  {m.desc}
                </Text>
              </VStack>
            </ClickableCard>
          ))}
        </Grid>
      </Band>
    </VStack>
  );
}
