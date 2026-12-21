import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'
import '@astryxdesign/theme-neutral/fonts.css'
import './theme/report.css'
import './styles/report.css'
import { Theme } from '@astryxdesign/core/theme'
import { reportTheme } from './theme/report'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Theme theme={reportTheme}>
      <App />
    </Theme>
  </StrictMode>,
)
