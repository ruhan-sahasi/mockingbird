// The first page: an example exchange that shows what Mockingbird does, what it is, the headphones
// note, consent, and Start. A phone gets the laptop message instead, and a visitor the server
// turned away gets the limit message.

import { useState } from 'react'
import type { LimitReason } from '../api'
import Masthead from '../Masthead'
import { usePageTitle } from '../page'
import Score from '../Score'

type Props = {
  phone: boolean
  limit: LimitReason | null
  onStart(): void
}

const CONSENT =
  'Your voice is recorded and sent to Vapi and Claude to run and grade this interview. Recordings are deleted after 7 days. Nothing is shared publicly.'
const PHONE = 'Mockingbird needs a laptop or desktop browser with a mic. Open this link there.'
const LIMITS: Record<LimitReason, string> = {
  visitor_limit: "You've used today's demo. Come back tomorrow.",
  daily_budget: 'The demo is resting for today. Come back tomorrow.',
}

export default function Landing({ phone, limit, onStart }: Props) {
  const [consent, setConsent] = useState(false)
  usePageTitle()

  return (
    <main className="page landing">
      <Masthead as="heading" />
      {phone && <p className="notice">{PHONE}</p>}
      <Example />
      <p className="lede">
        A practice behavioral interview you answer out loud: an interviewer asks about your past
        work and follows up on what you say, then a grader scores your answer with quotes from it.
      </p>
      <p className="headphones">
        Use headphones. Through speakers, the interviewer hears itself and cuts its own lines short.
      </p>

      {phone ? null : limit !== null ? (
        <p className="notice" role="status" tabIndex={-1} data-focus-start>
          {LIMITS[limit]}
        </p>
      ) : (
        <form
          className="start"
          onSubmit={(event) => {
            event.preventDefault()
            if (consent) onStart()
          }}
        >
          <label className="consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span>{CONSENT}</span>
          </label>
          <div className="start-row">
            <button
              type="submit"
              className="button"
              disabled={!consent}
              aria-describedby="start-hint"
            >
              Start the interview
            </button>
            <p className="hint" id="start-hint">
              Your browser will ask to use your microphone.
            </p>
          </div>
        </form>
      )}
    </main>
  )
}

/**
 * One exchange as the report would mark it: a question, an answer, the sentence of the answer that
 * earned a score highlighted, and that score. The question is not one the interviewer asks
 * (server/data/questions.yaml), so the example never answers a question a visitor then gets.
 */
function Example() {
  return (
    <figure className="example span">
      <figcaption className="example-caption">An example exchange</figcaption>
      <p className="speaker label">Interviewer</p>
      <p className="example-question">
        Tell me about a time you changed how your team did something.
      </p>
      <div className="label">
        <p className="speaker">Candidate</p>
        <div className="example-score">
          <p className="item-name">Action</p>
          <Score score={3} />
        </div>
      </div>
      <blockquote className="example-answer">
        <p>
          “Our releases kept slipping, so I asked the team for two weeks to try smaller ones.{' '}
          <mark>I wrote the checklist myself and ran the first four releases with it.</mark>”
        </p>
      </blockquote>
    </figure>
  )
}
