// What the report page knows while it asks for the report (pollReport in api.ts), worked out one
// step for each thing the poll tells it, so the rules can be tested without a browser:
//
// - Every answer before the last one means the page has waited: grading, a 404 within the grace,
//   or a check that failed.
// - A failed check is shown until the next answer arrives. The last answer clears it, so a dead
//   end never says the page is still trying.
// - The report's first line takes focus when the report arrives graded on a page that waited, so
//   a screen reader hears that it is there. A report already graded at the first ask is left
//   alone: the page has only just opened, so focus stays where opening it put it. That is the h1
//   after a page change in the app, and nowhere on a first load, where App moves no focus.

import type { Report, ReportResult } from './api'

/** What the page shows: an answer from the server, or "not_yet" for a 404 within the grace. */
export type Shown = ReportResult | { status: 'not_yet' }

/**
 * The answer to show (null before the first), whether the last check failed, and whether the
 * page has waited.
 */
export type Poll = { result: Shown | null; retrying: boolean; waited: boolean }

/**
 * What the poll tells the page: still grading, a 404 within the grace, a failed check, or the
 * last answer.
 */
export type PollEvent =
  | { type: 'grading' }
  | { type: 'not_yet' }
  | { type: 'retry' }
  | { type: 'done'; result: Report | { status: 'not_found' } }

export const FIRST_POLL: Poll = { result: null, retrying: false, waited: false }

export function nextPoll(poll: Poll, event: PollEvent): Poll {
  switch (event.type) {
    case 'grading':
      return { result: { status: 'grading' }, retrying: false, waited: true }
    case 'not_yet':
      return { result: { status: 'not_yet' }, retrying: false, waited: true }
    case 'retry':
      return { ...poll, retrying: true, waited: true }
    case 'done':
      return { ...poll, result: event.result, retrying: false }
  }
}

/** Whether the report's first line takes focus: the report is here, and the page waited. */
export function focusesReport(poll: Poll): boolean {
  return poll.result?.status === 'graded' && poll.waited
}
