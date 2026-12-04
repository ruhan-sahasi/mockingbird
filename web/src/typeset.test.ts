import { describe, expect, it } from 'vitest'
import { curlNested, curlQuotes, splitLastWords } from './typeset'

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

  it('pairs single quotes around a phrase that opens on a sign, an ellipsis or a bracket', () => {
    expect(curlQuotes("The result, '$2M saved', is concrete.")).toBe(
      'The result, ‘$2M saved’, is concrete.',
    )
    expect(curlQuotes("Only '...we handled it'.")).toBe('Only ‘...we handled it’.')
    expect(curlQuotes("Quotes '[the lead] made the call'.")).toBe(
      'Quotes ‘[the lead] made the call’.',
    )
  })

  it('opens a pair after a bracket, a slash, a dash or a double quote', () => {
    expect(curlQuotes("Says it once ('I owned it') and moves on.")).toBe(
      'Says it once (‘I owned it’) and moves on.',
    )
    expect(curlQuotes("Switches between 'we'/'I' throughout.")).toBe(
      'Switches between ‘we’/‘I’ throughout.',
    )
    expect(curlQuotes("Names one step\u2014'I wrote the plan'\u2014and no result.")).toBe(
      'Names one step\u2014‘I wrote the plan’\u2014and no result.',
    )
    expect(curlQuotes("Names one step\u2013'I wrote the plan'.")).toBe(
      'Names one step\u2013‘I wrote the plan’.',
    )
    expect(curlQuotes('she said "\'no\' to it"')).toBe('she said “‘no’ to it”')
    expect(curlQuotes("she said “'no' to it”")).toBe('she said “‘no’ to it”')
  })

  it('opens no pair on a mark with a space after it', () => {
    expect(curlQuotes("a ' mark, then 'we'")).toBe('a ’ mark, then ‘we’')
  })

  it('keeps an apostrophe inside single quotes, and single quotes inside double ones', () => {
    expect(curlQuotes("'let's ship it' was the plan")).toBe('‘let’s ship it’ was the plan')
    expect(curlQuotes('she said "he told me \'no\'"')).toBe('she said “he told me ‘no’”')
    expect(curlQuotes("the engineers' plan, not 'we'")).toBe('the engineers’ plan, not ‘we’')
  })

  it('sets a word cut short at its start as an apostrophe, even before a plural possessive', () => {
    expect(curlQuotes("'cause it broke in the '90s")).toBe('’cause it broke in the ’90s')
    expect(curlQuotes("'cause the engineers' tests kept failing")).toBe(
      '’cause the engineers’ tests kept failing',
    )
    expect(curlQuotes("we told 'em the clients' deadline had moved")).toBe(
      'we told ’em the clients’ deadline had moved',
    )
    expect(curlQuotes("Mentions the '90s and 'legacy' code.")).toBe(
      'Mentions the ’90s and ‘legacy’ code.',
    )
    expect(curlQuotes("rock 'n' roll")).toBe('rock ’n’ roll')
    for (const word of ['cause', 'cos', 'em', 'til', 'tis', 'twas', 'bout', 'Til']) {
      expect(curlQuotes(`'${word} the clients' sign-off`)).toBe(`’${word} the clients’ sign-off`)
    }
  })

  it('pairs a quoted phrase that opens on a word cut short and does not end on an s', () => {
    expect(curlQuotes("Gives 'Cause it was faster' as the reason.")).toBe(
      'Gives ‘Cause it was faster’ as the reason.',
    )
    expect(curlQuotes("Gives 'til Friday' as the deadline.")).toBe(
      'Gives ‘til Friday’ as the deadline.',
    )
    expect(curlQuotes("Mentions '90s tooling' only.")).toBe('Mentions ‘90s tooling’ only.')
    expect(curlQuotes("Says 'cause of the tests' only.")).toBe('Says ’cause of the tests’ only.')
  })

  it('never lets a pair that opens on a word cut short cross a pair already set', () => {
    expect(curlQuotes("Quotes 'I told 'em we'd need a sprint' and 'cause the build broke'.")).toBe(
      'Quotes ‘I told ’em we’d need a sprint’ and ‘cause the build broke’.',
    )
    expect(curlQuotes("Says 'the old system from the '80s' and 'til the end of Q3'.")).toBe(
      'Says ‘the old system from the ’80s’ and ‘til the end of Q3’.',
    )
    expect(curlQuotes("Gives 'cause they said 'no' twice' as the reason.")).toBe(
      'Gives ‘cause they said ‘no’ twice’ as the reason.',
    )
    expect(curlQuotes("'cause we told 'em it was done'")).toBe('‘cause we told ’em it was done’')
    expect(curlQuotes("Gives 'I told 'em we were just talkin'' as the only detail.")).toBe(
      'Gives ‘I told ’em we were just talkin’’ as the only detail.',
    )
    expect(curlQuotes("Says 'we kept 'em runnin'' as the reason.")).toBe(
      'Says ‘we kept ’em runnin’’ as the reason.',
    )
  })

  it('still sets the cases its doc names as wrong, the way the doc says', () => {
    expect(curlQuotes("back in '19, we said 'ship it'")).toBe('back in ‘19, we said ’ship it’')
    expect(curlQuotes("goes 'round the clients' offices")).toBe('goes ‘round the clients’ offices')
    expect(curlQuotes("Mentions the '90s and 'til Friday' as the deadline.")).toBe(
      'Mentions the ‘90s and ’til Friday’ as the deadline.',
    )
    expect(curlQuotes("Describes the '90s stack and says 'we were goin' crazy'.")).toBe(
      'Describes the ‘90s stack and says ‘we were goin’ crazy’.',
    )
    expect(curlQuotes("'cause we were goin' crazy")).toBe('‘cause we were goin’ crazy')
  })

  it('pairs quoted figures and quoted words that only look cut short', () => {
    expect(curlQuotes("Backs the result with a number, '30 percent fewer tickets'.")).toBe(
      'Backs the result with a number, ‘30 percent fewer tickets’.',
    )
    expect(curlQuotes("names the 'cause' but not the fix")).toBe(
      'names the ‘cause’ but not the fix',
    )
    expect(curlQuotes("quotes the 'round trip' time")).toBe('quotes the ‘round trip’ time')
    expect(curlQuotes("Cites 'round trips' as the bottleneck.")).toBe(
      'Cites ‘round trips’ as the bottleneck.',
    )
    expect(curlQuotes("Says 'cos' for 'because'.")).toBe('Says ‘cos’ for ‘because’.')
  })

  it('leaves an unpaired double quote as it is', () => {
    expect(curlQuotes('a "stray mark')).toBe('a "stray mark')
  })

  it('leaves curly marks as they are', () => {
    expect(curlQuotes('it’s “fine”')).toBe('it’s “fine”')
  })
})

describe('curlNested', () => {
  it('sets a double pair inside as single marks, the way print nests one quote in another', () => {
    expect(curlNested('we called it "the big switch"')).toBe('we called it ‘the big switch’')
    expect(curlNested('we called it “the big switch”')).toBe('we called it ‘the big switch’')
  })

  it('sets every other mark as curlQuotes does', () => {
    expect(curlNested("I didn't wait for 'the lead'")).toBe('I didn’t wait for ‘the lead’')
    expect(curlNested('a "stray mark')).toBe('a "stray mark')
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
