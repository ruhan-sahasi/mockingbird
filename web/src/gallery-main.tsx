// The entry for the dev-only gallery (gallery.html loads it): the app's fonts and stylesheet, and
// the gallery drawn into the page. It is kept apart from gallery.tsx the way main.tsx is kept
// apart from App.tsx, so an edit to a screen there refreshes it in place.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme'
import { Gallery } from './gallery'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
)
