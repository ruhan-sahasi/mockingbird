import { describe, expect, it } from 'vitest'
import { overflows, scrollerProps } from './scroller'

describe('overflows', () => {
  it('is true when what the box holds is wider than the box', () => {
    // The browser table in a 320px window: 311px of table in a 275px box.
    expect(overflows({ scrollWidth: 311, clientWidth: 275 })).toBe(true)
  })

  it('is false when it fits, to the pixel', () => {
    expect(overflows({ scrollWidth: 315, clientWidth: 315 })).toBe(false)
    expect(overflows({ scrollWidth: 311, clientWidth: 315 })).toBe(false)
  })
})

describe('scrollerProps', () => {
  it('puts a box that scrolls in the tab order, as a region named by its heading', () => {
    expect(scrollerProps(true, 'heading')).toEqual({
      tabIndex: 0,
      role: 'region',
      'aria-labelledby': 'heading',
    })
  })

  it('leaves a box that fits plain, with no stop for the keyboard', () => {
    expect(scrollerProps(false, 'heading')).toEqual({})
  })
})
