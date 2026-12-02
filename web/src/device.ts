// Whether this looks like a phone. Phones are turned away: the interview needs a mic that is not
// fighting its own speaker, so it wants a laptop or desktop with headphones.

// A phone in portrait is at most about 440 CSS px wide. Tablet and laptop screens are wider, but a
// window on one can be narrower: zoomed in, dragged narrow, or in split screen or Slide Over.
const PHONE_MAX_WIDTH = 500

/** What the check reads from the browser: `window`, or a stand-in for one in tests. */
export type Browser = {
  navigator: { userAgent: string; maxTouchPoints: number }
  /** The viewport width in CSS pixels. */
  innerWidth: number
  matchMedia(query: string): { matches: boolean }
}

/**
 * Whether `browser`, normally `window`, is on a phone. A laptop or desktop whose browser reports a
 * mouse or trackpad as the main pointer is not, however narrow its window. A tablet is not either,
 * unless its window is under 500 CSS px wide.
 */
export function isPhone(browser: Browser): boolean {
  const ua = browser.navigator.userAgent
  if (/iPhone|iPod/.test(ua)) return true
  // Android phones say "Mobile"; Android tablets leave it out.
  if (/Android/.test(ua) && /Mobile/.test(ua)) return true
  // Otherwise a phone is a narrow touch screen whose browser reports a finger as the main pointer.
  // Touch alone is not enough: a touch-screen laptop zoomed to 300% is about 455 CSS px wide, but
  // its browser reports the trackpad as the main pointer. Nor is a coarse pointer alone: Firefox
  // reports one in Windows 10 Tablet Mode even with no touch screen. Anything the browser takes to
  // be worked by a finger still reads as a phone when its window is this narrow: a tablet zoomed
  // in, in split screen or in Slide Over, or a laptop that Windows reports as a tablet.
  return (
    browser.navigator.maxTouchPoints > 0 &&
    browser.matchMedia('(pointer: coarse)').matches &&
    browser.innerWidth < PHONE_MAX_WIDTH
  )
}
