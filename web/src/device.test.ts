import { describe, expect, it } from 'vitest'
import { isPhone } from './device'

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
const ANDROID_PHONE =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36'
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
const WINDOWS_CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
const WINDOWS_FIREFOX =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0'
// Since iPadOS 13, Safari on an iPad sends a Mac user agent. Only its touch screen gives it away.
const IPAD_SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15'

/**
 * A stand-in for `window` on a device: its user agent, how many touch points its screen takes (0
 * with no touch screen), whether its browser reports a finger ("coarse") or a mouse or trackpad
 * ("fine") as the main pointer, and its viewport width in CSS pixels.
 */
function device(ua: string, touchPoints: number, pointer: 'coarse' | 'fine', width: number) {
  return {
    navigator: { userAgent: ua, maxTouchPoints: touchPoints },
    innerWidth: width,
    matchMedia: (query: string) => ({ matches: query === `(pointer: ${pointer})` }),
  }
}

describe('isPhone', () => {
  it('is true for an iPhone', () => {
    expect(isPhone(device(IPHONE, 5, 'coarse', 390))).toBe(true)
  })

  it('is true for an Android phone', () => {
    expect(isPhone(device(ANDROID_PHONE, 5, 'coarse', 412))).toBe(true)
  })

  it('is false for desktop Chrome', () => {
    expect(isPhone(device(MAC_CHROME, 0, 'fine', 1440))).toBe(false)
    expect(isPhone(device(WINDOWS_CHROME, 0, 'fine', 1920))).toBe(false)
  })

  it('is false for tablets, which have room for the interview', () => {
    expect(isPhone(device(IPAD_SAFARI, 5, 'coarse', 820))).toBe(false)
    expect(isPhone(device(ANDROID_TABLET, 5, 'coarse', 800))).toBe(false)
  })

  it('is true for a narrow screen worked by a finger, with a user agent it does not know', () => {
    expect(isPhone(device('SomeNewBrowser/1.0', 5, 'coarse', 390))).toBe(true)
  })

  it('is false for a narrow desktop window with no touch', () => {
    expect(isPhone(device(MAC_CHROME, 0, 'fine', 400))).toBe(false)
  })

  // Firefox reports a coarse main pointer while Windows 10 is in Tablet Mode, touch screen or not.
  it('is false for a narrow window with no touch screen, even with a coarse main pointer', () => {
    expect(isPhone(device(WINDOWS_FIREFOX, 0, 'coarse', 455))).toBe(false)
  })

  it('is false for a wide touch laptop', () => {
    expect(isPhone(device(WINDOWS_CHROME, 10, 'fine', 1366))).toBe(false)
  })

  // A 1366 px laptop screen at 300% zoom is about 455 CSS px wide, and a 1280 px one at 400%, the
  // zoom a page must still work at (WCAG 1.4.10), is 320. A window dragged that narrow is the same.
  it.each([455, 320])('is false for a touch laptop whose window is %i CSS px wide', (width) => {
    expect(isPhone(device(WINDOWS_CHROME, 10, 'fine', width))).toBe(false)
  })
})
