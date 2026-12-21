import raw from './content.json';

export type ViewId =
  | 'home'
  | 'scoping'
  | 'context'
  | 'pathways'
  | 'assessment'
  | 'recommendations'
  | 'methods'
  | 'references';

export interface PageContent {
  id: Exclude<ViewId, 'home'>;
  crumb: string;
  crumbHome: string;
  title: string;
  sub: string;
  readtime: string | null;
  banner: { img: string; caption: string } | null;
  body: string;
  pager: { href: string; small: string; label: string }[];
  tocLabel: string | null;
  toc: { id: string; label: string }[];
}

export const content = raw as unknown as {
  brand: string;
  assessmentMenuLabel: string;
  stepsMenu: { id: ViewId; label: string }[];
  topLinks: { id: ViewId; label: string }[];
  footer: string;
  views: Record<Exclude<ViewId, 'home'>, PageContent>;
  home: {
    h1: string;
    lede: string;
    actions: { view: ViewId; sub: string; label: string }[];
    kicker: string[];
    heroImg: string;
    heroCaption: string;
    groupCells: string[];
    groupLabel: string;
    groupNames: string;
    figsNote: string;
    figures: { view: ViewId; sub: string; priority: 'high' | 'low'; value: string; label: string }[];
    readHeading: string;
    readSub: string;
    readIndex: { view: ViewId; num: string; title: string; desc: string }[];
    pitchHeading: string;
    pitchCaption: string;
    pitchVideo: string;
    summaryHeading: string;
    sceneSvg: string;
    summary: string;
    summaryVideo: string;
    summaryVideoCaption: string;
    recommend: string;
    modHeading: string;
    modSub: string;
    modules: { href: string; lecture: string; desc: string }[];
  };
};

export const VIEW_IDS: ViewId[] = [
  'home', 'scoping', 'context', 'pathways', 'assessment', 'recommendations', 'methods', 'references',
];

/** The five HIA steps, in order, with their short (breadcrumb) names. */
export const STEPS = content.stepsMenu.map(s => ({
  id: s.id,
  label: s.label,
  short: content.views[s.id as Exclude<ViewId, 'home'>].crumb,
}));

export const APPENDICES: Exclude<ViewId, 'home'>[] = ['methods', 'references'];

/** Every section id on every page, so a bare #section-id still finds its page. */
export const SECTION_TO_VIEW: Record<string, ViewId> = (() => {
  const map: Record<string, ViewId> = {};
  for (const id of ['read', 'pitch', 'summary', 'modtopics']) map[id] = 'home';
  for (const v of Object.values(content.views)) {
    for (const m of v.body.matchAll(/\sid="([\w-]+)"/g)) map[m[1]] = v.id;
  }
  return map;
})();

/** Reference list items keyed by number, for citation popovers. */
export const REFERENCES: Record<string, string> = (() => {
  const refs: Record<string, string> = {};
  for (const m of content.views.references.body.matchAll(/<li id="ref-(\d+)">(.*?)<\/li>/gs)) {
    refs[m[1]] = m[2];
  }
  return refs;
})();

export const href = (view: ViewId, sub?: string) =>
  `#/${view === 'home' && !sub ? '' : view}${sub ? `/${sub}` : ''}`;
