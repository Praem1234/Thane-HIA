import parse from 'html-react-parser';
import { Popover } from '@astryxdesign/core/Popover';
import { Text } from '@astryxdesign/core/Text';
import { REFERENCES } from '../content';

/** A citation number; clicking it shows that reference from the list. */
export function Cite({ n }: { n: string }) {
  return (
    <Popover
      label={`Reference ${n}`}
      placement="above"
      alignment="center"
      width={380}
      padding={4}
      content={
        <Text as="p" type="supporting" display="block">
          <Text weight="bold" color="accent">
            {n}
          </Text>{' '}
          {parse(REFERENCES[n] ?? '')}
        </Text>
      }>
      <button type="button" className="cite" aria-label={`Reference ${n}`}>
        {n}
      </button>
    </Popover>
  );
}
