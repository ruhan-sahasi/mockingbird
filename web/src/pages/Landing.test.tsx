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

  it.each([
    ['visitor_limit', "You've used today's demo. Come back tomorrow."],
    ['daily_budget', 'The demo is resting for today. Come back tomorrow.'],
  ] as const)('shows the %s message', (limit, message) => {
    expect(render({ limit })).toContain(message)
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
    expect(html).toMatch(/<mark>I wrote the checklist myself[^<]*\.<\/mark>/)
    expect(html).toContain('<p class="example-note">Action, 3 of 4</p>')
  })

  it('shows no limit message when there is no limit', () => {
    const html = render()
    expect(html).not.toContain('Come back tomorrow.')
  })
})
