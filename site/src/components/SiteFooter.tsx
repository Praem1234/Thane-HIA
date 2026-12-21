import { Section } from '@astryxdesign/core/Section';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import { content, href } from '../content';
import { Prose } from './Prose';

export function SiteFooter() {
  const isPhone = useMediaQuery('(max-width: 640px)');
  return (
    <Section variant="muted" dividers={['top']} paddingBlock={10} paddingInline={isPhone ? 4 : 8}>
      <VStack gap={6} maxWidth={1200} style={{ marginInline: 'auto', width: '100%' }}>
        <HStack gap={6} wrap="wrap" vAlign="center" hAlign="between">
          <Text type="large" weight="semibold">
            {content.brand}
          </Text>
          <HStack gap={5} wrap="wrap">
            {content.topLinks.map(l => (
              <Link key={l.id} href={href(l.id)} color="secondary" type="supporting">
                {l.label}
              </Link>
            ))}
          </HStack>
        </HStack>
        <Prose html={content.footer} className="prose-footer" />
      </VStack>
    </Section>
  );
}
