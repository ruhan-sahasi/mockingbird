// One interview's report. The page asks for it every 2 s until grading is done, then shows each
// question with a score, a rationale and the candidate's own words for every rubric item.
//
// The page can be opened before the server has marked the interview ended, and until then the
// server says 404. pollReport keeps asking through those for a while (NOT_FOUND_GRACE_MS), and
// the page says it is still looking rather than that there is no report.
//
// When the report arrives on a page that was waiting for it, focus moves to its first line, so a
// screen reader says the report is there.

import { useEffect, useRef, useState, type Ref } from 'react'
import { pollReport, type ItemReport, type QuestionReport, type ReportResult } from '../api'
import Masthead from '../Masthead'
import { usePageTitle } from '../page'
import { LANDING_HASH } from '../route'
import Score from '../Score'

/** What the page shows: an answer from the server, or "not_yet" for a 404 within the grace. */
export type Shown = ReportResult | { status: 'not_yet' }

export default function Report({ id }: { id: string }) {
  // null until the server first answers. App keys this page by id, so another report starts over.
  const [result, setResult] = useState<Shown | null>(null)
  const [retrying, setRetrying] = useState(false)
  usePageTitle('Your report')

  const lede = useRef<HTMLParagraphElement>(null)
  const waited = useRef(false)
  useEffect(() => {
    if (result?.status === 'grading' || result?.status === 'not_yet') waited.current = true
    else if (result?.status === 'graded' && waited.current) lede.current?.focus()
  }, [result])

  useEffect(() => {
    const controller = new AbortController()
    pollReport(id, controller.signal, {
      onGrading: () => {
        setResult({ status: 'grading' })
        setRetrying(false)
      },
      onNotYet: () => {
        setResult({ status: 'not_yet' })
        setRetrying(false)
      },
      onRetry: () => setRetrying(true),
    }).then(setResult, () => {
      // Aborted: the page has gone.
    })
    return () => controller.abort()
  }, [id])

  return (
    <main className="page report">
      <Masthead />
      <ReportView result={result} retrying={retrying} ledeRef={lede} />
    </main>
  )
}

const ITEM_NAMES: Record<string, string> = {
  situation: 'Situation',
  task: 'Task',
  action: 'Action',
  result: 'Result',
  specificity: 'Specificity',
  ownership: 'Ownership',
}

/**
 * The report, or what to say while there is none. `result` is null before the server has
 * answered, and `retrying` says the last request failed. `ledeRef` is the report's first line,
 * which takes focus when the report arrives.
 */
export function ReportView({
  result,
  retrying = false,
  ledeRef,
}: {
  result: Shown | null
  retrying?: boolean
  ledeRef?: Ref<HTMLParagraphElement>
}) {
  return (
    <>
      <h1 className="report-title wide" tabIndex={-1}>
        Your report
      </h1>
      {result === null ? (
        retrying && <p className="notice">{RETRYING}</p>
      ) : result.status === 'graded' ? (
        <>
          <p className="lede" ref={ledeRef} tabIndex={-1}>
            Each answer is scored from 1 to 4 on six parts of a strong answer. A score is shown only
            when words you said back it up, and those words are quoted under it.
          </p>
          {result.questions.map((question) => (
            <Question key={question.question_idx} question={question} />
          ))}
        </>
      ) : result.status === 'grading' || result.status === 'not_yet' ? (
        <div className="report-status">
          <p className="presence" data-waiting="true" role="status">
            <span className="presence-dot" aria-hidden="true" />
            {STATUS_SENTENCES[result.status]}
          </p>
          {retrying && <p className="hint">{RETRYING}</p>}
        </div>
      ) : (
        <div className="report-status">
          <p className="notice" role="status">
            {STATUS_SENTENCES[result.status]}
          </p>
          <p className="call-leave">
            <a href={LANDING_HASH}>Back to the first page</a>
          </p>
        </div>
      )}
    </>
  )
}

const RETRYING = 'The server did not answer the last check. Still trying.'

const STATUS_SENTENCES = {
  not_yet: "Looking for this interview's report. This page updates by itself.",
  grading: 'Grading your answers. This page updates by itself when the report is ready.',
  not_found: 'There is no report for this interview.',
  no_answers: 'No answer was recorded, so there was nothing to grade.',
  grading_failed: 'The grader could not score this interview.',
}

function Question({ question }: { question: QuestionReport }) {
  return (
    <section className="question span">
      <p className="question-number label">Question {question.question_idx + 1}</p>
      <h2 className="question-text">{question.question_text}</h2>
      <ul className="items span">
        {question.items.map((item, i) => (
          <Item key={`${item.item}-${i}`} item={item} />
        ))}
      </ul>
    </section>
  )
}

function Item({ item }: { item: ItemReport }) {
  const score = item.status === 'scored' ? item.score : null
  return (
    <li className="item span">
      <div className="item-head label">
        <h3 className="item-name">{ITEM_NAMES[item.item] ?? item.item}</h3>
        {score !== null ? (
          <Score score={score} />
        ) : (
          <p className="score score-missing">Not enough evidence</p>
        )}
      </div>
      <div className="item-body">
        <p className="rationale">{item.rationale}</p>
        {item.quotes.length > 0 && (
          <ul className="quotes" aria-label="What you said">
            {item.quotes.map((quote, i) => (
              <li key={i} className="quote">
                “<mark>{quote}</mark>”
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
