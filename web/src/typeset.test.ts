import { describe, expect, it } from 'vitest'
import { tieLastWords } from './typeset'

describe('tieLastWords', () => {
  it('joins the last two words with a no-break space', () => {
    expect(tieLastWords('we replayed it against the new queue')).toBe(
      'we replayed it against the new queue',
    )
  })

  it('joins them across any run of spaces, and leaves the rest alone', () => {
    expect(tieLastWords('a b  c')).toBe('a b c')
  })

  it('leaves a single word, or none, as it is', () => {
    expect(tieLastWords('myself')).toBe('myself')
    expect(tieLastWords('')).toBe('')
  })

  it('leaves a pair longer than 20 characters free, so it always fits a line', () => {
    expect(tieLastWords('it was internationalization overall')).toBe(
      'it was internationalization overall',
    )
    expect(tieLastWords('the twenty character pair')).toBe('the twenty character pair')
  })
})
