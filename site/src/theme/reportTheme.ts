import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// Award-style report theme: near-black ink, warm paper, and one confident
// accent, a deep saffron that reads at 5:1 on paper and 9:1 on ink. The dark
// side is the cinematic bands (hero, figures, pitch, footer), which render
// through MediaTheme mode="dark" on the inverted ink surface.
export const reportTheme = defineTheme({
  name: 'report',
  extends: neutralTheme,
  tokens: {
    // Body text in Lato (Google Fonts, loaded in index.html); headings stay in Figtree.
    '--font-family-body':
      'Lato, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    '--color-accent': ['#a84a00', '#f5a524'],
    '--color-text-accent': ['#a84a00', '#f7b13c'],
    '--color-icon-accent': ['#a84a00', '#f7b13c'],
    '--color-accent-muted': ['#fdf1e4', '#2a1f10'],
    '--color-on-accent': ['#ffffff', '#0b0f14'],
    '--color-text-primary': ['#0b0f14', '#f4f2ee'],
    '--color-text-secondary': ['#454b54', '#a3a9b3'],
    '--color-background-body': ['#f6f4ef', '#0b0f14'],
    '--color-background-surface': ['#ffffff', '#121820'],
    '--color-background-card': ['#ffffff', '#121820'],
    '--color-background-muted': ['#eeebe4', '#151b23'],
    '--color-background-inverted': ['#0b0f14', '#f4f2ee'],
  },
});
