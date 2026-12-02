import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { reloadOnceForStaleBuild } from './utils/staleBuild'

// Production builds: Vite fires this when a page's files from an older deploy are
// gone. Reload once to pick up the new version (guarded against loops).
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnceForStaleBuild()) event.preventDefault()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
