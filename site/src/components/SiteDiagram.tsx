import { useId } from 'react';
import { content } from '../content';
import { useMQ } from './motion';

/**
 * Site schematic for the executive summary: a flat plan of the Phase 1 plot,
 * its generator stacks, the receptor band where the two schools stand, the
 * adjacent homes and the grid connection. The title and the five labels are
 * the assessment's own words, read from its original illustration, so the
 * drawing changes and the text does not.
 *
 * Wide screens get a left-to-right plan; narrow screens a top-to-bottom one,
 * so the labels stay readable at phone width.
 */
const svg = content.home.sceneSvg;
const title = /<title[^>]*>([^<]+)<\/title>/.exec(svg)?.[1] ?? '';
const labels = [...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1]);
const label = (start: string) => labels.find(l => l.startsWith(start)) ?? '';

const L = {
  schools: label('Schools'),
  homes: label('Homes'),
  centre: label('Data centre'),
  stacks: label('Diesel'),
  grid: label('Grid'),
};

/** Small square footprints in a grid, used for generators and homes. */
function Blocks({ x, y, cols, rows, size, gap, className }: { x: number; y: number; cols: number; rows: number; size: number; gap: number; className: string }) {
  const out = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push(<rect key={`${r}-${c}`} x={x + c * (size + gap)} y={y + r * (size + gap)} width={size} height={size} rx={2} className={className} />);
  return <>{out}</>;
}

/** Transformer symbol (two overlapping circles): the substation. */
function Substation({ x, y }: { x: number; y: number }) {
  return (
    <g className="sd-grid-sym">
      <circle cx={x - 7} cy={y} r={12} />
      <circle cx={x + 7} cy={y} r={12} />
    </g>
  );
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <radialGradient id={`${id}-plume`}>
        <stop offset="0" className="sd-plume-0" />
        <stop offset="0.55" className="sd-plume-1" />
        <stop offset="1" className="sd-plume-2" />
      </radialGradient>
      <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M1 1 L8 5 L1 9" className="sd-arrowhead" />
      </marker>
    </defs>
  );
}

/** Wide plan, left to right: receptors, source, grid. 1.15 units = 1 m around the stacks. */
function Wide({ id }: { id: string }) {
  const S = { x: 524, y: 216 };
  const r176 = 202;
  const r204 = 235;
  return (
    <svg className="sd sd-wide" viewBox="214 34 746 382" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>{title}</title>
      <Defs id={id} />
      {/* Dispersion: soft plume and distance rings around the stacks */}
      <circle cx={S.x} cy={S.y} r={r204 + 40} fill={`url(#${id}-plume)`} />
      <circle cx={S.x} cy={S.y} r={115} className="sd-ring" />
      <path
        d={`M ${S.x - r204} ${S.y} a ${r204} ${r204} 0 1 0 ${2 * r204} 0 a ${r204} ${r204} 0 1 0 ${-2 * r204} 0 Z M ${S.x - r176} ${S.y} a ${r176} ${r176} 0 1 1 ${2 * r176} 0 a ${r176} ${r176} 0 1 1 ${-2 * r176} 0 Z`}
        className="sd-band"
        fillRule="evenodd"
      />
      {/* Data centre plot, two buildings, generator stacks on the west side */}
      <rect x={494} y={96} width={300} height={240} rx={10} className="sd-plot" />
      <rect x={566} y={122} width={96} height={188} rx={4} className="sd-bldg" />
      <rect x={680} y={122} width={92} height={188} rx={4} className="sd-bldg" />
      <path d="M582 146 h64 M582 170 h64 M696 146 h60 M696 170 h60" className="sd-roof" />
      <Blocks x={510} y={176} cols={2} rows={5} size={11} gap={5} className="sd-stack" />
      {/* Grid connection */}
      <path d={`M 794 ${S.y} H 852`} className="sd-line" />
      <Substation x={872} y={S.y} />
      <path d={`M 892 ${S.y} H 944`} className="sd-line" markerEnd={`url(#${id}-arrow)`} />
      {/* Receptors: two schools in the 176–204 m band, homes beside the plot */}
      <rect x={300} y={136} width={60} height={40} rx={4} className="sd-school" />
      <rect x={264} y={252} width={60} height={40} rx={4} className="sd-school" />
      <Blocks x={412} y={322} cols={4} rows={2} size={15} gap={6} className="sd-home" />
      {/* Distance: stacks to the receptor band */}
      <path d={`M ${S.x - 20} ${S.y} H ${S.x - r204}`} className="sd-dim" />
      <path d={`M ${S.x - r204} ${S.y} H ${S.x - r176}`} className="sd-dim-range" />
      <path d={`M ${S.x - 20} ${S.y - 9} v 18 M ${S.x - r176} ${S.y - 9} v 18 M ${S.x - r204} ${S.y - 9} v 18`} className="sd-tick" />
      {/* Leaders */}
      <path d="M 524 172 V 70" className="sd-leader" />
      {/* Labels */}
      <g className="sd-labels" fontSize={15}>
        <text x={S.x - (r176 + r204) / 2 + 30} y={S.y - 16} textAnchor="middle" className="sd-label-receptor">{L.schools}</text>
        <text x={445} y={396} textAnchor="middle">{L.homes}</text>
        <text x={644} y={364} textAnchor="middle">{L.centre}</text>
        <text x={524} y={60} textAnchor="middle" className="sd-label-source">{L.stacks}</text>
        <text x={898} y={S.y + 44} textAnchor="middle">{L.grid}</text>
      </g>
    </svg>
  );
}

/** Tall plan for phones, top to bottom: grid, source, receptors. 1 unit = 1 m around the stacks. */
function Tall({ id }: { id: string }) {
  const S = { x: 200, y: 300 };
  const r176 = 176;
  const r204 = 204;
  return (
    <svg className="sd sd-tall" viewBox="-20 0 440 556" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>{title}</title>
      <Defs id={id} />
      <circle cx={S.x} cy={S.y} r={r204 + 16} fill={`url(#${id}-plume)`} />
      <circle cx={S.x} cy={S.y} r={100} className="sd-ring" />
      <path
        d={`M ${S.x - r204} ${S.y} a ${r204} ${r204} 0 1 0 ${2 * r204} 0 a ${r204} ${r204} 0 1 0 ${-2 * r204} 0 Z M ${S.x - r176} ${S.y} a ${r176} ${r176} 0 1 1 ${2 * r176} 0 a ${r176} ${r176} 0 1 1 ${-2 * r176} 0 Z`}
        className="sd-band"
        fillRule="evenodd"
      />
      {/* Grid connection at the top */}
      <path d="M 300 106 V 74" className="sd-line" />
      <Substation x={300} y={56} />
      <path d="M 320 56 H 384" className="sd-line" markerEnd={`url(#${id}-arrow)`} />
      {/* Plot, buildings, stacks along the south side */}
      <rect x={64} y={106} width={272} height={208} rx={10} className="sd-plot" />
      <rect x={88} y={126} width={224} height={62} rx={4} className="sd-bldg" />
      <rect x={88} y={200} width={224} height={62} rx={4} className="sd-bldg" />
      <path d="M 108 142 v 30 M 132 142 v 30 M 108 216 v 30 M 132 216 v 30" className="sd-roof" />
      <Blocks x={146} y={284} cols={7} rows={2} size={9} gap={6} className="sd-stack" />
      {/* Receptors */}
      <rect x={104} y={448} width={52} height={36} rx={4} className="sd-school" />
      <rect x={248} y={470} width={52} height={36} rx={4} className="sd-school" />
      <Blocks x={18} y={330} cols={2} rows={3} size={13} gap={5} className="sd-home" />
      {/* Distance */}
      <path d={`M ${S.x} ${S.y + 14} V ${S.y + r204}`} className="sd-dim" />
      <path d={`M ${S.x} ${S.y + r176} V ${S.y + r204}`} className="sd-dim-range" />
      <path d={`M ${S.x - 9} ${S.y + 14} h 18 M ${S.x - 9} ${S.y + r176} h 18 M ${S.x - 9} ${S.y + r204} h 18`} className="sd-tick" />
      <path d="M 251 297 H 330 V 338" className="sd-leader" />
      <g className="sd-labels" fontSize={19}>
        <text x={S.x} y={S.y + r204 + 34} textAnchor="middle" className="sd-label-receptor">{L.schools}</text>
        <text x={18} y={410} textAnchor="start">{L.homes}</text>
        <text x={64} y={92} textAnchor="start">{L.centre}</text>
        <text x={384} y={360} textAnchor="end" className="sd-label-source">{L.stacks}</text>
        <text x={276} y={62} textAnchor="end">{L.grid}</text>
      </g>
    </svg>
  );
}

export function SiteDiagram() {
  const id = useId().replace(/:/g, '');
  const isNarrow = useMQ('(max-width: 47.99rem)');
  return isNarrow ? <Tall id={id} /> : <Wide id={id} />;
}
