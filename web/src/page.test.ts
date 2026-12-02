import { describe, expect, it } from 'vitest'
import { focusStart, pageTitle } from './page'

describe('pageTitle', () => {
  it('is the name alone for the first page', () => {
    expect(pageTitle()).toBe('Mockingbird')
  })

  it('puts the page first, so a narrow tab still shows which page it is', () => {
    expect(pageTitle('Your report')).toBe('Your report, Mockingbird')
  })
})

describe('focusStart', () => {
  // Just enough of a document: the elements a selector finds, and which of them took focus.
  function page(found: Record<string, string>) {
    const focused: string[] = []
    const root = {
      querySelector: (selector: string) =>
        selector in found ? { focus: () => void focused.push(found[selector]) } : null,
    } as unknown as Pick<ParentNode, 'querySelector'>
    return { root, focused }
  }

  it('focuses the h1 of a page with nothing marked', () => {
    const { root, focused } = page({ h1: 'Your report' })
    focusStart(root)
    expect(focused).toEqual(['Your report'])
  })

  it('focuses the marked element over the h1', () => {
    const { root, focused } = page({ h1: 'Mockingbird', '[data-focus-start]': 'the limit message' })
    focusStart(root)
    expect(focused).toEqual(['the limit message'])
  })

  it('does nothing on a page with neither', () => {
    const { root, focused } = page({})
    focusStart(root)
    expect(focused).toEqual([])
  })
})
