import { describe, expect, it } from 'vitest'
import { curlQuotes, splitLastWords } from './typeset'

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

describe('splitLastWords', () => {
  it('splits a text before its last two words', () => {
    expect(splitLastWords('we replayed it against the new queue')).toEqual([
      'we replayed it against the ',
      'new queue',
    ])
  })

  it('keeps one space inside the pair, whatever run of spaces it had', () => {
    expect(splitLastWords('a b  c')).toEqual(['a ', 'b c'])
  })

  it('finds no pair in a single word, or in none', () => {
    expect(splitLastWords('myself')).toBeNull()
    expect(splitLastWords('')).toBeNull()
  })

  it('keeps a pair of up to 20 characters, and leaves a longer one free', () => {
    expect(splitLastWords('x abcdefghij klmnopqrs')).toEqual(['x ', 'abcdefghij klmnopqrs'])
    expect(splitLastWords('x abcdefghij klmnopqrst')).toBeNull()
    expect(splitLastWords('it was internationalization overall')).toBeNull()
  })
})
