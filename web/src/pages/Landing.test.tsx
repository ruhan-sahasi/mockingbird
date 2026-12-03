import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Landing from './Landing'

// Every question the interviewer can ask (server/mockingbird/questions.py loads it).
const BANK = readFileSync(
  new URL('../../../server/data/questions.yaml', import.meta.url),
  'utf8',
)

const CONSENT =
  'Your voice is recorded and sent to Vapi and Claude to run and grade this interview. Recordings are deleted after 7 days. Nothing is shared publicly.'
const PHONE = 'Mockingbird needs a laptop or desktop browser with a mic. Open this link there.'

function render(props: Partial<Parameters<typeof Landing>[0]> = {}): string {
  return renderToStaticMarkup(<Landing phone={false} limit={null} onStart={() => {}} {...props} />)
    .replace(/&#x27;/g, "'")
}

describe('Landing', () => {
  it('asks for consent in the exact words', () => {
    expect(render()).toContain(CONSENT)
  })

  it('tells the visitor to use headphones', () => {
    expect(render()).toMatch(/headphones/i)
  })

  it('starts with the Start button disabled, since consent is not given yet', () => {
    const html = render()
    expect(html).toMatch(/<input[^>]*type="checkbox"(?![^>]*checked)[^>]*>/)
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Start the interview<\/button>/)
  })

  it('shows a phone the laptop message in place of Start', () => {
    const html = render({ phone: true })
    expect(html).toContain(PHONE)
    expect(html).not.toContain('<button')
  })

  it('tells a phone to use a laptop before the example, so it is the first thing read', () => {
    const html = render({ phone: true })
    expect(html.indexOf(PHONE)).toBeGreaterThan(-1)
    expect(html.indexOf(PHONE)).toBeLessThan(html.indexOf('An example exchange'))
  })

  it('has the wordmark as its h1, for focus to land on after a page change', () => {
    expect(render()).toContain('<h1 class="wordmark" tabindex="-1">Mockingbird</h1>')
  })

  it.each([
    ['visitor_limit', 'You’ve used today’s demo. Come back tomorrow.'],
    ['daily_budget', 'The demo is resting for today. Come back tomorrow.'],
  ] as const)('shows the %s message', (limit, message) => {
    expect(render({ limit })).toContain(message)
  })

  it('starts focus on the limit message and reads it out, for a visitor turned away', () => {
    expect(render({ limit: 'daily_budget' })).toContain(
      '<p class="notice" role="status" tabindex="-1" data-focus-start="true">',
    )
  })

  it('says under Start that the browser will ask for the mic, and ties that to the button', () => {
    const html = render()
    expect(html).toMatch(/<button[^>]*aria-describedby="start-hint"[^>]*>Start the interview</)
    expect(html).toContain(
      '<p class="hint" id="start-hint">Your browser will ask to use your microphone.</p>',
    )
  })

  it('captions the example exchange as an example, so it never reads as a live question', () => {
    expect(render()).toMatch(/<figcaption[^>]*>An example exchange<\/figcaption>/)
  })

  it('asks no example question the interviewer really asks, so it never answers one in advance', () => {
    const question = /class="example-question">([^<]+)</.exec(render())?.[1].trim()
    expect(question).toMatch(/^Tell me about a time .+\.$/)
    expect(BANK).not.toContain(question)
  })

  it('highlights the sentence that earned the example score, with the grader note beside it', () => {
    const html = render()
    expect(html).toContain(
      '<mark class="highlight">I\u00a0wrote the checklist myself and ran the first four releases ' +
        'with\u00a0it.</mark>' +
        '<span class="quote-close">”</span>',
    )
    const note = /<p class="example-note">(.*?)<\/p>/.exec(html)?.[1] ?? ''
    expect(note).toMatch(/^Action, 3 of 4<span class="meter" aria-hidden="true">/)
    const steps = [...note.matchAll(/data-filled="(true|false)"/g)].map((m) => m[1])
    expect(steps).toEqual(['true', 'true', 'true', 'false'])
  })

  it('shows no limit message when there is no limit', () => {
    const html = render()
    expect(html).not.toContain('Come back tomorrow.')
  })
})
