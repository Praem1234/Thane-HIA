import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { MediaTheme } from '@astryxdesign/core/theme';
import { content, href } from '../content';
import { Prose } from './Prose';

/** Dark footer: nav, the report's footer text, and the oversized wordmark. */
export function SiteFooter() {
  return (
    <VStack as="footer" gap={0} className="site-footer">
      <MediaTheme mode="dark">
        <VStack gap={10} className="site-footer-inner">
          <HStack gap={10} wrap="wrap" vAlign="start" hAlign="between">
            <Prose html={content.footer} className="prose-footer" />
            <VStack as="nav" gap={3} aria-label={content.brand} className="footer-nav">
              {content.topLinks.map(l => (
                <Link key={l.id} href={href(l.id)} type="large" className="footer-link">
                  {l.label}
                </Link>
              ))}
            </VStack>
          </HStack>
          <Text type="inherit" display="block" className="wordmark" aria-hidden>
            {content.brand}
          </Text>
        </VStack>
      </MediaTheme>
    </VStack>
  );
}
