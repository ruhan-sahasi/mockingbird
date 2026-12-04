// When a box that may be narrower than what it holds should join the tab order. A box that scrolls
// must be reachable from the keyboard to be scrolled without a mouse, and Safari gives a scrolling
// box no focus by itself. A focusable box is a region, and a region needs a name. A box that fits
// stays plain, so it is no extra stop for the keyboard.

/** Whether what the box holds is wider than the box, so it scrolls sideways. */
export function overflows(box: { scrollWidth: number; clientWidth: number }): boolean {
  return box.scrollWidth > box.clientWidth
}

/** The attributes for the box: in the tab order and named by `labelledBy` while it scrolls. */
export function scrollerProps(scrolls: boolean, labelledBy: string) {
  return scrolls ? { tabIndex: 0, role: 'region', 'aria-labelledby': labelledBy } : {}
}
