import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Carousel } from '@astryxdesign/core/Carousel';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { MediaTheme } from '@astryxdesign/core/theme';
import { PauseIcon, PlayIcon, ArrowUpRightIcon, AcademicCapIcon, BoltIcon } from '@heroicons/react/24/solid';
import { Icon } from '@astryxdesign/core/Icon';
import { Prose, renderHtml } from '../components/Prose';
import { SiteDiagram } from '../components/SiteDiagram';
import { motionAllowed, useMotionAllowed } from '../components/motion';
import { content, href } from '../content';

const home = content.home;
/** Stack props are typed without href; links pass it through untyped. */
const linkTo = (to: string) => ({ href: to }) as object;
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]+)"`).exec(html)?.[1] ?? '';
const stripTags = (html: string) => html.replace(/<[^>]+>/g, '');
/** Labels already drawn in the site illustration, reused as hero chrome. */
const sceneLabels = [...home.sceneSvg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]);
const sceneLabel = (start: string) => sceneLabels.find(l => l.startsWith(start)) ?? '';
/** Chapter banners reused as photo tiles and the summary collage. */
const banner = (view: 'pathways' | 'assessment' | 'context') => content.views[view].banner!;

/* ------------------------------------------------------------------ */
/* Shared frames                                                       */
/* ------------------------------------------------------------------ */

/** A full-width band; `tone="ink"` is a dark cinematic band. */
function Band({
  children,
  tone = 'paper',
  id,
  className = '',
}: {
  children: ReactNode;
  tone?: 'paper' | 'ink' | 'muted';
  id?: string;
  className?: string;
}) {
  const inner = (
    <VStack gap={10} className="band-inner">
      {children}
    </VStack>
  );
  return (
    <VStack as="section" gap={0} id={id} className={`band band-${tone} ${className}`}>
      {tone === 'ink' ? <MediaTheme mode="dark">{inner}</MediaTheme> : inner}
    </VStack>
  );
}

/** Oversized section title with a chapter-style index number. */
function BandTitle({ id, index, title, sub }: { id?: string; index: string; title: string; sub?: string }) {
  return (
    <HStack gap={6} vAlign="end" wrap="wrap" hAlign="between" className="band-title" data-reveal>
      <VStack gap={3} className="band-title-text">
        <Text type="label" color="accent" className="band-index" aria-hidden>
          {index}
        </Text>
        <Heading level={2} id={id} className="report-heading display-heading">
          {title}
        </Heading>
      </VStack>
      {sub && (
        <Text as="p" type="large" color="secondary" display="block" textWrap="pretty" className="band-sub">
          {sub}
        </Text>
      )}
    </HStack>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Cinematic hero                                                   */
/* ------------------------------------------------------------------ */

function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isMotionOk = useMotionAllowed();
  const [isPlaying, setIsPlaying] = useState(false);
  const src = attr(home.summaryVideo, 'src');
  const poster = attr(home.summaryVideo, 'poster');

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (isMotionOk) {
      v.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      v.pause();
      setIsPlaying(false);
    }
  }, [isMotionOk]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().then(() => setIsPlaying(true)).catch(() => undefined);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  return (
    <VStack as="section" gap={0} className="hero" aria-labelledby="hero-title">
      <VStack gap={0} className="hero-shell">
      <VStack as="figure" gap={0} className="hero-media" aria-hidden>
        <video
          ref={videoRef}
          className="hero-video"
          data-parallax="0.18"
          muted
          loop
          playsInline
          preload={isMotionOk ? 'auto' : 'none'}
          poster={poster}
          tabIndex={-1}>
          <source src={src} type="video/mp4" />
        </video>
      </VStack>
      <MediaTheme mode="dark">
        <VStack gap={0} className="hero-frame">
          <VStack gap={8} className="hero-copy">
            <HStack gap={3} wrap="wrap" vAlign="center" className="hero-kicker hero-rise" style={{ '--i': 0 } as CSSProperties}>
              {home.kicker.map(k => (
                <Text key={k} type="label" weight="semibold" className="kicker-chip">
                  {k}
                </Text>
              ))}
            </HStack>
            <Heading level={1} id="hero-title" textWrap="balance" className="hero-title hero-rise" style={{ '--i': 1 } as CSSProperties}>
              {home.h1}
            </Heading>
            <HStack gap={8} wrap="wrap" vAlign="end" hAlign="between" className="hero-foot hero-rise" style={{ '--i': 2 } as CSSProperties}>
              <Text as="p" type="large" display="block" textWrap="pretty" className="hero-lede">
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
                    className={`magnetic ${i === 0 ? 'cta-primary' : 'cta-secondary'}`}
                    endContent={i === 0 ? <Icon icon={ArrowUpRightIcon} size="sm" /> : undefined}
                  />
                ))}
              </HStack>
            </HStack>
          </VStack>
          <HStack gap={4} vAlign="center" hAlign="between" className="hero-bottom">
            <Text as="p" type="supporting" display="block" className="hero-credit credit">
              {renderHtml(home.summaryVideoCaption)}
            </Text>
            <Text type="label" className="scroll-cue" aria-hidden>
              Scroll
            </Text>
            <Button
              label={isPlaying ? 'Pause' : 'Play'}
              isIconOnly
              variant="secondary"
              size="lg"
              icon={<Icon icon={isPlaying ? PauseIcon : PlayIcon} size="md" />}
              onClick={toggle}
              className="hero-toggle"
            />
          </HStack>
        </VStack>
        <HeroCards />
      </MediaTheme>
      </VStack>
    </VStack>
  );
}

/** Floating fact cards over the hero media: copies of the site's own figures and labels. */
function HeroCards() {
  const lead = home.figures[0];
  return (
    <VStack gap={3} className="hero-cards" aria-hidden>
      <VStack gap={2} className="hero-card hero-card-figure" style={{ '--i': 0 } as CSSProperties}>
        <Text type="label" weight="semibold" className="pill-badge pill-badge-accent">
          {lead.priority === 'high' ? 'High priority' : 'Low priority'}
        </Text>
        <Text type="inherit" className="hero-card-value">
          {lead.value}
        </Text>
        <Text type="supporting" color="secondary" textWrap="pretty" className="hero-card-label">
          {lead.label}
        </Text>
      </VStack>
      <HStack gap={3} vAlign="center" className="hero-card hero-card-chip" style={{ '--i': 1 } as CSSProperties}>
        <Icon icon={AcademicCapIcon} size="md" className="hero-card-icon" />
        <Text type="body" weight="semibold">
          {sceneLabel('Schools')}
        </Text>
      </HStack>
      <HStack gap={3} vAlign="center" className="hero-card hero-card-chip" style={{ '--i': 2 } as CSSProperties}>
        <Icon icon={BoltIcon} size="md" className="hero-card-icon" />
        <Text type="body" weight="semibold">
          {sceneLabel('Grid')}
        </Text>
      </HStack>
    </VStack>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Group byline                                                     */
/* ------------------------------------------------------------------ */

function Byline() {
  return (
    <VStack as="section" gap={0} className="byline" aria-label={home.groupLabel}>
      <HStack gap={8} wrap="wrap" vAlign="start" hAlign="between" className="byline-inner" data-reveal>
        <HStack gap={2} wrap="wrap" className="byline-cells">
          {home.groupCells.map(c => (
            <Text key={c} type="supporting" weight="semibold" color="secondary" className="byline-cell">
              {c}
            </Text>
          ))}
        </HStack>
        <Text as="p" type="body" display="block" textWrap="pretty" className="byline-names">
          <Text weight="semibold">{home.groupLabel}</Text> {home.groupNames}
        </Text>
      </HStack>
    </VStack>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Key figures                                                      */
/* ------------------------------------------------------------------ */

/** The figure counts up once when it scrolls in; the exact text is always in the DOM. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionAllowed() || !('IntersectionObserver' in window)) return;
    const parts = value.split(/(\d+(?:\.\d+)?)/);
    const nums = parts.map((p, i) => (i % 2 ? Number(p) : null));
    const decimals = parts.map((p, i) => (i % 2 ? (p.split('.')[1] ?? '').length : 0));
    const frame = (t: number) =>
      parts.map((p, i) => (i % 2 ? (nums[i]! * t).toFixed(decimals[i]) : p)).join('');
    const top = el.getBoundingClientRect().top;
    if (top < window.innerHeight) return; // already on screen: leave it be
    setShown(frame(0));
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1400;
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(t < 1 ? frame(eased) : value);
          if (t < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      setShown(value);
    };
  }, [value]);
  return (
    <Text ref={ref} type="inherit" className="figure-count">
      <Text type="inherit" className="visually-hidden">
        {value}
      </Text>
      <Text type="inherit" aria-hidden>
        {shown}
      </Text>
    </Text>
  );
}

/** Photo behind a figure tile: the chapter banner the figure links into. */
const FIGURE_PHOTOS: Record<number, 'pathways' | 'assessment'> = { 0: 'pathways', 2: 'assessment' };

function Figures() {
  return (
    <Band tone="ink" className="figures-band">
      <HStack gap={6} vAlign="end" hAlign="between" wrap="wrap" className="figures-head" data-reveal>
        <Text type="label" color="accent" className="band-index" aria-hidden>
          {'01'}
        </Text>
        <Text as="p" type="large" color="secondary" display="block" className="figures-note">
          {home.figsNote}
        </Text>
      </HStack>
      <Grid columns={4} gap={4} className="figures-bento">
        {home.figures.map((f, i) => {
          const photo = FIGURE_PHOTOS[i] ? banner(FIGURE_PHOTOS[i]) : null;
          return (
            <VStack
              as="a"
              key={f.value}
              {...linkTo(href(f.view, f.sub))}
              gap={4}
              className={`figure-tile bento-tile bento-${i} priority-${f.priority} ${photo ? 'has-photo' : ''}`}
              data-reveal
              style={{ '--i': i, '--len': f.value.length } as CSSProperties}>
              {photo && (
                <VStack as="figure" gap={0} className="bento-photo" aria-hidden>
                  <img src={attr(photo.img, 'src')} alt="" width={1400} height={530} loading="lazy" />
                </VStack>
              )}
              <HStack gap={3} vAlign="center" hAlign="between" className="bento-meta">
                <Text type="label" weight="semibold" className={`figure-priority pill-badge ${f.priority === 'high' ? 'pill-badge-accent' : ''}`}>
                  {f.priority === 'high' ? 'High priority' : 'Low priority'}
                </Text>
                <Icon icon={ArrowUpRightIcon} size="md" className="figure-arrow" />
              </HStack>
              <Text type="inherit" className="figure-value">
                <CountUp value={f.value} />
              </Text>
              <Text as="p" type="large" color="secondary" display="block" textWrap="pretty" className="figure-label">
                {f.label}
              </Text>
              {photo && (
                <Text as="p" type="supporting" display="block" className="bento-credit credit" aria-hidden>
                  {stripTags(photo.caption)}
                </Text>
              )}
            </VStack>
          );
        })}
      </Grid>
    </Band>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Chapter index                                                    */
/* ------------------------------------------------------------------ */

function ChapterIndex() {
  return (
    <Band tone="paper" id="read-band">
      <BandTitle id="read" index="02" title={home.readHeading} sub={home.readSub} />
      <VStack as="ol" gap={0} className="chapter-list">
        {home.readIndex.map((r, i) => {
          const page = content.views[r.view as Exclude<typeof r.view, 'home'>];
          const banner = page?.banner;
          return (
            <VStack as="li" gap={0} key={r.view} className="chapter-item" data-reveal style={{ '--i': i } as CSSProperties}>
              <HStack as="a" {...linkTo(href(r.view))} gap={6} vAlign="center" className="chapter-row">
                <Text type="inherit" className="chapter-num" aria-hidden>
                  {r.num === 'M' ? 'M' : `0${r.num}`}
                </Text>
                <StackItem size="fill" className="chapter-copy">
                  <VStack gap={2}>
                    <Text type="inherit" className="chapter-title" textWrap="balance">
                      {r.title}
                    </Text>
                    <Text type="body" color="secondary" textWrap="pretty" className="chapter-desc">
                      {r.desc}
                    </Text>
                  </VStack>
                </StackItem>
                <Icon icon={ArrowUpRightIcon} size="lg" className="chapter-arrow" />
                {banner && (
                  <VStack as="figure" gap={1} className="chapter-peek" aria-hidden>
                    <img src={attr(banner.img, 'src')} alt="" width={1400} height={530} loading="lazy" />
                    <Text type="supporting" className="chapter-peek-credit">
                      {stripTags(banner.caption)}
                    </Text>
                  </VStack>
                )}
              </HStack>
            </VStack>
          );
        })}
      </VStack>
    </Band>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Pitch showcase                                                   */
/* ------------------------------------------------------------------ */

function Pitch() {
  const ref = useRef<HTMLElement>(null);
  const [isStarted, setIsStarted] = useState(false);
  useEffect(() => {
    const v = ref.current?.querySelector('video');
    if (!v) return;
    // Native controls come back once the reader starts the video.
    v.controls = false;
    const onPlay = () => {
      v.controls = true;
      setIsStarted(true);
    };
    v.addEventListener('play', onPlay);
    return () => v.removeEventListener('play', onPlay);
  }, []);
  const start = () => {
    const v = ref.current?.querySelector('video');
    if (!v) return;
    v.controls = true;
    setIsStarted(true);
    v.play().catch(() => undefined);
    v.focus();
  };
  return (
    <Band tone="ink" className="pitch-band">
      <BandTitle id="pitch" index="03" title={home.pitchHeading} />
      <VStack as="figure" gap={4} className="pitch-figure" data-reveal>
        <VStack ref={ref} gap={0} className={`pitch-frame ${isStarted ? 'is-started' : ''}`}>
          {renderHtml(home.pitchVideo)}
          {!isStarted && (
            <Button
              label="Play"
              variant="primary"
              size="lg"
              icon={<Icon icon={PlayIcon} size="lg" />}
              onClick={start}
              className="pitch-play magnetic"
            />
          )}
        </VStack>
        <Text as="p" type="body" color="secondary" display="block" className="pitch-caption">
          {home.pitchCaption}
        </Text>
      </VStack>
    </Band>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Summary, photo                                                   */
/* ------------------------------------------------------------------ */

function Summary() {
  return (
    <Band tone="paper" className="summary-band">
      <BandTitle id="summary" index="04" title={home.summaryHeading} />
      <VStack gap={0} className="scene-card" data-reveal>
        <SiteDiagram />
      </VStack>
      <Grid columns={{ minWidth: 340, max: 2 }} gap={10} className="summary-grid">
        <Prose html={home.summary} className="prose-summary" />
        <VStack gap={3} as="figure" className="summary-photo collage" data-reveal>
          <VStack gap={0} className="collage-stage">
            <VStack gap={0} className="summary-photo-frame collage-main">
              <img src={attr(home.heroImg, 'src')} alt="" width={1600} height={1200} loading="lazy" data-parallax="0.08" />
            </VStack>
            <VStack gap={0} className="collage-inset">
              <img src={attr(banner('context').img, 'src')} alt="" width={1400} height={530} loading="lazy" />
            </VStack>
            <Text type="inherit" className="collage-num" aria-hidden>
              {'04.'}
            </Text>
          </VStack>
          <VStack gap={1} className="collage-credits">
            <Text as="p" type="supporting" color="secondary" display="block" className="credit">
              {renderHtml(home.heroCaption)}
            </Text>
            <Text as="p" type="supporting" color="secondary" display="block" className="credit">
              {renderHtml(banner('context').caption)}
            </Text>
          </VStack>
        </VStack>
      </Grid>
    </Band>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Video rail                                                       */
/* ------------------------------------------------------------------ */

const clipStrip = /<section class="clip-strip" aria-label="([^"]+)">([\s\S]*?)<\/section>/.exec(
  content.views.context.body,
);
const clips = clipStrip ? [...clipStrip[2].matchAll(/<figure class="clip">[\s\S]*?<\/figure>/g)].map(m => m[0]) : [];

function RailCard({ html, index }: { html: string; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const play = () => {
    const v = ref.current?.querySelector('video');
    if (v && motionAllowed() && v.paused) v.play().catch(() => undefined);
  };
  const stop = () => {
    const v = ref.current?.querySelector('video');
    if (v && !v.controls) v.pause();
  };
  useEffect(() => {
    // Hover previews play silently; controls stay for the reader.
    const v = ref.current?.querySelector('video');
    if (v) v.muted = true;
  }, []);
  return (
    <VStack
      ref={ref}
      gap={0}
      className="rail-card"
      onMouseEnter={play}
      onMouseLeave={stop}
      onFocus={play}
      style={{ '--i': index } as CSSProperties}>
      <Text type="label" className="rail-num" aria-hidden>
        {`0${index + 1}`}
      </Text>
      {renderHtml(html)}
    </VStack>
  );
}

function VideoRail() {
  if (!clips.length) return null;
  return (
    <VStack as="section" gap={0} className="rail-band" aria-label={clipStrip![1]}>
      <MediaTheme mode="dark">
        <VStack gap={0} className="rail-inner" data-reveal>
          <Carousel label={clipStrip![1]} gap={4} hasSnap padding={8} className="rail">
            {clips.map((c, i) => (
              <RailCard key={i} html={c} index={i} />
            ))}
          </Carousel>
        </VStack>
      </MediaTheme>
    </VStack>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Recommendation statement, 9. module topics                       */
/* ------------------------------------------------------------------ */

function Recommend() {
  return (
    <VStack as="section" gap={0} className="statement-band">
      <Text as="p" type="inherit" display="block" textWrap="pretty" className="statement recommend" data-reveal>
        {renderHtml(home.recommend)}
      </Text>
    </VStack>
  );
}

function Modules() {
  return (
    <Band tone="muted" className="modules-band">
      <BandTitle id="modtopics" index="05" title={home.modHeading} sub={home.modSub} />
      <Grid columns={{ minWidth: 200, max: 5 }} gap={0} className="module-grid">
        {home.modules.map((m, i) => (
          <VStack as="a" key={m.lecture} {...linkTo(m.href)} gap={6} className="module-tile" data-reveal style={{ '--i': i } as CSSProperties}>
            <HStack hAlign="between" vAlign="center">
              <Text type="label" color="accent" weight="semibold">
                {m.lecture}
              </Text>
              <Icon icon={ArrowUpRightIcon} size="sm" className="module-arrow" />
            </HStack>
            <Text type="large" textWrap="pretty" className="module-desc">
              {m.desc}
            </Text>
          </VStack>
        ))}
      </Grid>
    </Band>
  );
}

export function HomePage() {
  return (
    <VStack gap={0} className="home">
      <Hero />
      <Byline />
      <Figures />
      <ChapterIndex />
      <Pitch />
      <Summary />
      <VideoRail />
      <Recommend />
      <Modules />
    </VStack>
  );
}
