// The fonts and the stylesheet, shared by the app (main.tsx) and the dev-only gallery
// (gallery-main.tsx), so both draw with exactly the same look.
//
// The fonts are bundled with the app, not fetched from a font service, so a visit sends nothing to
// a third party. Schibsted Grotesk sets the page and the interviewer; Newsreader, upright, sets
// only the candidate's own words. Those words are only ever set at one size, so the weight axis
// is all the serif needs, without optical sizes or an italic.
import '@fontsource-variable/schibsted-grotesk'
import '@fontsource-variable/newsreader/wght.css'
import './styles.css'
