import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { ItemReport, Report } from '../api'
import type { Shown } from '../reportPoll'
import { ReportView } from './Report'

const QUESTION = 'Tell me about a time you got feedback you did not agree with.'

// The shapes report.py's verify_quotes and build_report produce.
const SCORED: ItemReport = {
  item: 'action',
  score: 3,
  rationale: 'Several concrete steps, and it is clear which were the candidate’s.',
  quotes: ['I wrote the cutover plan myself', 'I paired with the on-call engineer'],
  dropped_quotes: ['I fixed the whole company'],
  status: 'scored',
}

const NO_EVIDENCE: ItemReport = {
  item: 'task',
  score: null,
  rationale: 'The goal is implied but the candidate’s part is unclear.',
  quotes: [],
  dropped_quotes: ['What was your part in the cutover'],
  status: 'not_enough_evidence',
}

function graded(...items: ItemReport[]): Report {
  return { status: 'graded', questions: [{ question_idx: 0, question_text: QUESTION, items }] }
}

// The text a reader sees: the markup with its tags taken out and its spacing collapsed.
function render(result: Shown | null): { html: string; text: string } {
  const html = renderToStaticMarkup(<ReportView result={result} />)
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
  return { html, text }
}

describe('ReportView', () => {
  it('shows the question with its number and text', () => {
    const { text } = render(graded(SCORED))
    expect(text).toContain('Question 1')
    expect(text).toContain(QUESTION)
  })

  it('shows a scored item with its name, score out of 4, rationale and every kept quote', () => {
    const { text } = render(graded(SCORED))
    expect(text).toContain('Action')
    expect(text).toContain('3 of 4')
    expect(text).toContain(SCORED.rationale)
    for (const quote of SCORED.quotes) expect(text).toContain(quote)
    expect(text).not.toContain('Not enough evidence')
  })

  it('marks each quote once, its quotation marks outside the highlight', () => {
    expect(render(graded(SCORED)).html).toContain(
      '<li class="quote"><span class="quote-open">“</span><mark>' +
        '<span class="highlight">I wrote the cutover </span><span class="tie">' +
        '<span class="highlight">plan myself</span>' +
        '<span class="quote-close quote-close-f">”</span>' +
        '</span></mark></li>',
    )
  })

  it('keeps the last two words of a quote together only when they are short', () => {
    const long: ItemReport = { ...SCORED, quotes: ['it was internationalization overall'] }
    expect(render(graded(long)).html).toContain(
      '<mark><span class="highlight">it was internationalization overall</span>' +
        '<span class="quote-close">”</span></mark></li>',
    )
  })

  it('draws no empty highlight before a quote of two words', () => {
    const two: ItemReport = { ...SCORED, quotes: ['plan myself'] }
    expect(render(graded(two)).html).toContain(
      '<span class="quote-open">“</span><mark><span class="tie">' +
        '<span class="highlight">plan myself</span>',
    )
  })

  it('sets the straight marks the grader and speech to text write as print sets them', () => {
    const typed: ItemReport = {
      ...SCORED,
      rationale: "Names a fix, but not the candidate's own part in it, only 'we handled it'.",
      quotes: ['we called it "the big switch"', "I didn't wait for the lead"],
    }
    const question = "Tell me about a time you couldn't agree on a plan."
    const { html } = render({
      status: 'graded',
      questions: [{ question_idx: 0, question_text: question, items: [typed] }],
    })
    expect(html).toContain('<h2 class="question-text">Tell me about a time you couldn’t agree')
    expect(html).toContain(
      'Names a fix, but not the candidate’s own part in it, only ‘we handled it’.',
    )
    expect(html).toContain(
      '<span class="highlight">we called it ‘the </span><span class="tie">' +
        '<span class="highlight">big switch’</span>',
    )
    expect(html).toContain(
      '<span class="highlight">I didn’t wait for </span><span class="tie">' +
        '<span class="highlight">the lead</span>',
    )
  })

  it('draws the score as marks that repeat the words, hidden from screen readers', () => {
    const { html } = render(graded(SCORED))
    const meter = /<span class="meter" aria-hidden="true">(.*?)<\/span><\/p>/.exec(html)?.[1]
    const steps = [...(meter ?? '').matchAll(/data-filled="(true|false)"/g)].map((m) => m[1])
    expect(steps).toEqual(['true', 'true', 'true', 'false'])
  })

  it('never shows a quote that failed the check against the transcript', () => {
    const { text } = render(graded(SCORED, NO_EVIDENCE))
    expect(text).not.toContain('I fixed the whole company')
    expect(text).not.toContain('What was your part in the cutover')
  })

  it('shows "Not enough evidence" and no score for an item with no kept quote', () => {
    const { text } = render(graded(NO_EVIDENCE))
    expect(text).toContain('Task')
    expect(text).toContain('Not enough evidence')
    expect(text).not.toMatch(/\d of 4/)
    expect(text).toContain(NO_EVIDENCE.rationale)
  })

  it('names all six rubric items in plain words', () => {
    const items = ['situation', 'task', 'action', 'result', 'specificity', 'ownership'].map(
      (item): ItemReport => ({ ...SCORED, item }),
    )
    const { text } = render(graded(...items))
    for (const name of ['Situation', 'Task', 'Action', 'Result', 'Specificity', 'Ownership']) {
      expect(text).toContain(name)
    }
  })

  it('numbers questions from their index, counting from 1', () => {
    const report: Report = {
      status: 'graded',
      questions: [
        { question_idx: 0, question_text: 'First question?', items: [SCORED] },
        { question_idx: 1, question_text: 'Second question?', items: [SCORED] },
      ],
    }
    const { text } = render(report)
    expect(text.indexOf('Question 1')).toBeLessThan(text.indexOf('First question?'))
    expect(text.indexOf('Question 2')).toBeLessThan(text.indexOf('Second question?'))
  })

  it('says in one sentence that no answer was recorded', () => {
    const { text } = render({ status: 'no_answers', questions: [] })
    expect(text).toContain('No answer was recorded, so there was nothing to grade.')
    expect(text).not.toContain('Question 1')
  })

  it('says in one sentence that grading failed', () => {
    const { text } = render({ status: 'grading_failed', questions: [] })
    expect(text).toContain('The grader could not score this interview.')
    expect(text).not.toContain('Question 1')
  })

  it('says nothing but the title before the server has answered', () => {
    const { text } = render(null)
    expect(text).toBe('Your report')
  })

  it('has an h1 for focus to land on after a page change, whatever it shows', () => {
    for (const result of [null, { status: 'grading' } as const, graded(SCORED)]) {
      expect(render(result).html).toContain(
        '<h1 class="report-title wide" tabindex="-1">Your report</h1>',
      )
    }
  })

  it('says it is grading while the report is on its way', () => {
    const { text } = render({ status: 'grading' })
    expect(text).toContain('Grading your answers.')
  })

  it('says there is no report for an interview the server does not know', () => {
    const { text } = render({ status: 'not_found' })
    expect(text).toContain('There is no report for this interview.')
  })

  it('says it is still looking, not that there is no report, while 404s are within the grace', () => {
    const { text } = render({ status: 'not_yet' })
    expect(text).toContain('Looking for this interview’s report.')
    expect(text).not.toContain('There is no report')
  })

  it.each(['not_found', 'no_answers', 'grading_failed'] as const)(
    'gives a %s report a way back, since nothing more will come',
    (status) => {
      const shown: Shown =
        status === 'not_found' ? { status } : { status, questions: [] }
      const { html, text } = render(shown)
      expect(text).toContain('Back to the first page')
      expect(html).toContain('href="#/"')
    },
  )

  it('ends a graded report under a closing rule with the way back', () => {
    expect(render(graded(SCORED)).html).toMatch(
      /<div class="report-end span"><p><a href="#\/">Back to the first page<\/a><\/p><\/div>$/,
    )
  })

  it('offers no way back while the report is still coming', () => {
    expect(render({ status: 'grading' }).text).not.toContain('Back to the first page')
    expect(render({ status: 'not_yet' }).text).not.toContain('Back to the first page')
  })

  it('says a check failed while it is still looking', () => {
    const html = renderToStaticMarkup(<ReportView result={{ status: 'not_yet' }} retrying />)
    expect(html).toContain('Still trying.')
  })

  it('reads out a failed check while it waits, in the same live region as the sentence', () => {
    const html = renderToStaticMarkup(<ReportView result={{ status: 'grading' }} retrying />)
    expect(html).toContain(
      '<div role="status"><p class="notice">Grading your answers. This page updates by itself ' +
        'when the report is ready.</p><p class="hint">The server did not answer the last check. ' +
        'Still trying.</p></div>',
    )
  })

  it('has the live region there before the first answer, so a failed check is read out', () => {
    expect(render(null).html).toContain(
      '<div class="report-status"><div role="status"></div></div>',
    )
    const html = renderToStaticMarkup(<ReportView result={null} retrying />)
    expect(html).toContain(
      '<div role="status"><p class="notice">The server did not answer the last check. Still ' +
        'trying.</p></div>',
    )
  })

  it('keeps the way back out of the live region, so only the sentence is read out', () => {
    expect(render({ status: 'not_found' }).html).toContain(
      '<div role="status"><p class="notice">There is no report for this interview.</p></div>' +
        '<p class="call-leave"><a href="#/">Back to the first page</a></p>',
    )
  })

  it('lets code focus its first line, for a report that arrives while the page waits', () => {
    expect(render(graded(SCORED)).html).toContain('<p class="lede" tabindex="-1">')
  })

  it.each(['not_found', 'no_answers', 'grading_failed'] as const)(
    'never says a %s report is still trying after a failed check, since nothing more will come',
    (status) => {
      const shown: Shown = status === 'not_found' ? { status } : { status, questions: [] }
      const html = renderToStaticMarkup(<ReportView result={shown} retrying />)
      expect(html).not.toContain('Still trying.')
      expect(html).toContain('<p class="call-leave"><a href="#/">Back to the first page</a></p>')
    },
  )
})
