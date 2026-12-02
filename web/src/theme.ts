// The fonts and the stylesheet, shared by the app (main.tsx) and the dev-only gallery
// (gallery.tsx), so both draw with exactly the same look.
//
// The fonts are bundled with the app, not fetched from a font service, so a visit sends nothing to
// a third party. Plex Sans sets the page; Plex Serif italic sets only the candidate's own words.
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-serif/400-italic.css'
import './styles.css'
