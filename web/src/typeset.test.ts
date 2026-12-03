import { describe, expect, it } from 'vitest'
import { curlQuotes, tieLastWords } from './typeset'

describe('curlQuotes', () => {
  it('sets an apostrophe after a letter or figure as a curly one', () => {
    expect(curlQuotes("I didn't")).toBe('I didn’t')
    expect(curlQuotes("the team's plan and the engineers' plan")).toBe(
      'the team’s plan and the engineers’ plan',
    )
    expect(curlQuotes("the 90's")).toBe('the 90’s')
  })

  it('sets a pair of straight double quotes as curly ones', () => {
    expect(curlQuotes('they said "ship it" and left')).toBe('they said “ship it” and left')
  })

  it('sets a pair of single quotes as curly ones, the way the grader quotes a phrase', () => {
    expect(curlQuotes("'We' all the way through, so the candidate's part is unclear.")).toBe(
      '‘We’ all the way through, so the candidate’s part is unclear.',
    )
    expect(curlQuotes("Only 'we handled it', or 'it went well'.")).toBe(
      'Only ‘we handled it’, or ‘it went well’.',
    )
  })

  it('keeps an apostrophe inside single quotes, and single quotes inside double ones', () => {
    expect(curlQuotes("'let's ship it' was the plan")).toBe('‘let’s ship it’ was the plan')
    expect(curlQuotes('she said "he told me \'no\'"')).toBe('she said “he told me ‘no’”')
    expect(curlQuotes("the engineers' plan, not 'we'")).toBe('the engineers’ plan, not ‘we’')
  })

  it('sets a word cut short as print does, and leaves an unpaired double quote as it is', () => {
    expect(curlQuotes("'cause it broke in the '90s")).toBe('’cause it broke in the ’90s')
    expect(curlQuotes('a "stray mark')).toBe('a "stray mark')
  })

  it('leaves curly marks as they are', () => {
    expect(curlQuotes('it’s “fine”')).toBe('it’s “fine”')
  })
})

describe('tieLastWords', () => {
  it('joins the last two words with a no-break space', () => {
    expect(tieLastWords('we replayed it against the new queue')).toBe(
      'we replayed it against the new\u00a0queue',
    )
  })

  it('joins them across any run of spaces, and leaves the rest alone', () => {
    expect(tieLastWords('a b  c')).toBe('a b\u00a0c')
  })

  it('leaves a single word, or none, as it is', () => {
    expect(tieLastWords('myself')).toBe('myself')
    expect(tieLastWords('')).toBe('')
  })

  it('leaves a pair longer than 20 characters free, so it always fits a line', () => {
    expect(tieLastWords('it was internationalization overall')).toBe(
      'it was internationalization overall',
    )
    expect(tieLastWords('the twenty character pair')).toBe('the twenty character\u00a0pair')
  })
})
