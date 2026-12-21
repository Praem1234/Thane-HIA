import parse, {
  domToReact,
  Element,
  Text as DomText,
  type DOMNode,
  type HTMLReactParserOptions,
} from 'html-react-parser';
import type { JSX, ReactNode } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from '@astryxdesign/core/Table';
import { Cite } from './Cite';

const BADGE_VARIANT = { hi: 'red', md: 'orange', lo: 'green' } as const;

const kids = (el: Element, options: HTMLReactParserOptions) =>
  domToReact(el.children as DOMNode[], options);

/** Turns one parsed <table> into an Astryx Table, cell content kept as is. */
function toTable(el: Element, options: HTMLReactParserOptions): JSX.Element {
  const sections = el.children.filter((c): c is Element => c instanceof Element);
  const rows = (sec: Element) =>
    sec.children.filter((c): c is Element => c instanceof Element && c.name === 'tr');
  const cells = (tr: Element) =>
    tr.children.filter((c): c is Element => c instanceof Element && (c.name === 'td' || c.name === 'th'));
  const kind = el.attribs.class ?? '';
  return (
    <VStack gap={0} className={`report-table report-table-${kind || 'plain'}`}>
      <Table density="balanced" dividers="rows" verticalAlign="top">
        {sections.map((sec, si) =>
          sec.name === 'thead' ? (
            <TableHeader key={si}>
              {rows(sec).map((tr, ri) => (
                <TableRow key={ri} isHeaderRow>
                  {cells(tr).map((c, ci) => (
                    <TableHeaderCell key={ci} scope="col">
                      {kids(c, options)}
                    </TableHeaderCell>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
          ) : (
            <TableBody key={si}>
              {rows(sec).map((tr, ri) => (
                <TableRow key={ri}>
                  {cells(tr).map((c, ci) => (
                    <TableCell key={ci}>
                      {c.attribs.class === 'num' ? (
                        <Text display="block" justify="end" hasTabularNumbers type="inherit">
                          {kids(c, options)}
                        </Text>
                      ) : (
                        kids(c, options)
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          ),
        )}
      </Table>
    </VStack>
  );
}

export const proseOptions: HTMLReactParserOptions = {
  replace(node) {
    // Pathway diagram: the leading pathway number becomes a small marker; same text.
    if (node instanceof DomText) {
      const parent = node.parent as Element | null;
      const m = /^(\d+)\s+/.exec(node.data);
      if (m && parent?.attribs?.class === 'pw-box') {
        return (
          <>
            <Text type="inherit" hasTabularNumbers className="pw-n">
              {m[1]}
            </Text>{' '}
            {node.data.slice(m[0].length)}
          </>
        );
      }
      return undefined;
    }
    if (!(node instanceof Element)) return undefined;
    const cls = node.attribs.class ?? '';
    const options = proseOptions;
    if (node.name === 'button' && cls.includes('cite')) {
      return <Cite n={node.attribs['data-r']} />;
    }
    if (node.name === 'div' && cls === 'scroll') {
      return <>{kids(node, options)}</>;
    }
    if (node.name === 'table') return toTable(node, options);
    if (node.name === 'span' && cls.startsWith('badge')) {
      const tone = cls.split(' ')[1] as keyof typeof BADGE_VARIANT;
      const label = (node.children[0] as unknown as { data: string }).data;
      return <Badge label={label} variant={BADGE_VARIANT[tone] ?? 'neutral'} />;
    }
    if (node.name === 'h2' || node.name === 'h3') {
      return (
        <Heading level={node.name === 'h2' ? 2 : 3} id={node.attribs.id} className="report-heading">
          {kids(node, options)}
        </Heading>
      );
    }
    if (node.name === 'a' && !cls.includes('figlink')) {
      const { href, target, rel } = node.attribs;
      return (
        <Link href={href} target={target} rel={rel} type="inherit">
          {kids(node, options)}
        </Link>
      );
    }
    return undefined;
  },
};

export function renderHtml(html: string): ReactNode {
  return parse(html, proseOptions);
}

/** The report body: verbatim HTML from the assessment, set in Astryx type. */
export function Prose({ html, className }: { html: string; className?: string }) {
  return (
    <VStack as="article" gap={0} className={`prose ${className ?? ''}`}>
      {renderHtml(html)}
    </VStack>
  );
}
