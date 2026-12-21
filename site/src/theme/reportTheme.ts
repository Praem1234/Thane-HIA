import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// Calm, credible report theme: the neutral theme's quiet greys with a deep
// policy-blue accent for links, actions and the current page.
export const reportTheme = defineTheme({
  name: 'report',
  extends: neutralTheme,
  tokens: {
    '--color-accent': ['#1d4f91', '#8fb6ec'],
    '--color-text-accent': ['#1d4f91', '#9cc0f0'],
    '--color-icon-accent': ['#1d4f91', '#9cc0f0'],
    '--color-accent-muted': ['#e8eff9', '#1c2a3d'],
    '--color-on-accent': ['#ffffff', '#0d1726'],
  },
});
