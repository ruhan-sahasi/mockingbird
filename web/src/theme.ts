// The fonts and the stylesheet, shared by the app (main.tsx) and the dev-only gallery
// (gallery.tsx), so both draw with exactly the same look.
//
// The fonts are bundled with the app, not fetched from a font service, so a visit sends nothing to
// a third party. Schibsted Grotesk sets the page and the interviewer; Newsreader italic, with its
// optical sizes, sets only the candidate's own words.
import '@fontsource-variable/schibsted-grotesk'
import '@fontsource-variable/newsreader/opsz-italic.css'
import './styles.css'
