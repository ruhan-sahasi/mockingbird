import { describe, expect, it } from 'vitest'
import type { Report } from './api'
import { FIRST_POLL, focusesReport, nextPoll, type Poll, type PollEvent } from './reportPoll'

const GRADED: Report = { status: 'graded', questions: [] }
const DEAD_ENDS: (Report | { status: 'not_found' })[] = [
  { status: 'not_found' },
  { status: 'no_answers', questions: [] },
  { status: 'grading_failed', questions: [] },
]

const GRADING: PollEvent = { type: 'grading' }
const NOT_YET: PollEvent = { type: 'not_yet' }
const RETRY: PollEvent = { type: 'retry' }

function done(result: Report | { status: 'not_found' }): PollEvent {
  return { type: 'done', result }
}

/** The page after these events, in order. */
function after(...events: PollEvent[]): Poll {
  return events.reduce(nextPoll, FIRST_POLL)
}

describe('nextPoll', () => {
  it('shows nothing, and has not waited, before the first answer', () => {
    expect(FIRST_POLL).toEqual({ result: null, retrying: false, waited: false })
  })

  it('shows a failed first check with no sentence yet', () => {
    expect(after(RETRY)).toEqual({ result: null, retrying: true, waited: true })
  })

  it('keeps the sentence and adds the failed check while it waits', () => {
    expect(after(GRADING, RETRY)).toEqual({
      result: { status: 'grading' },
      retrying: true,
      waited: true,
    })
  })

  it('clears a failed check at the next answer', () => {
    expect(after(RETRY, GRADING).retrying).toBe(false)
    expect(after(RETRY, NOT_YET).retrying).toBe(false)
  })

  it('clears a failed check at the last answer, so no dead end says it is still trying', () => {
    for (const result of DEAD_ENDS) {
      expect(after(RETRY, done(result))).toEqual({ result, retrying: false, waited: true })
    }
  })
})

describe('focusesReport', () => {
  it('moves focus to a report that arrives after the page waited, a failed check included', () => {
    expect(focusesReport(after(GRADING, done(GRADED)))).toBe(true)
    expect(focusesReport(after(NOT_YET, done(GRADED)))).toBe(true)
    expect(focusesReport(after(RETRY, done(GRADED)))).toBe(true)
    expect(focusesReport(after(GRADING, RETRY, done(GRADED)))).toBe(true)
  })

  it('leaves focus alone for a report already graded at the first ask', () => {
    expect(focusesReport(after(done(GRADED)))).toBe(false)
  })

  it('moves focus nowhere while there is no graded report', () => {
    expect(focusesReport(FIRST_POLL)).toBe(false)
    expect(focusesReport(after(GRADING))).toBe(false)
    for (const result of DEAD_ENDS) expect(focusesReport(after(RETRY, done(result)))).toBe(false)
  })
})
