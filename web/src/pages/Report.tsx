// One interview's report. The page asks for it every 2 s until grading is done, then shows each
// question with a score, a rationale and the candidate's own words for every rubric item.
//
// The page can be opened before the server has marked the interview ended, and until then the
// server says 404. pollReport keeps asking through those for a while (NOT_FOUND_GRACE_MS), and
// the page says it is still looking rather than that there is no report.
//
// What the page knows while it waits, and when the report takes focus, are worked out step by
// step in reportPoll.ts. Until the report arrives, what the page says is in one live region, there
// from the first paint, so each change to it is read out.

import { useEffect, useReducer, useRef, type ReactNode, type Ref } from 'react'
import { pollReport, type ItemReport, type QuestionReport } from '../api'
import Masthead from '../Masthead'
import { usePageTitle } from '../page'
import { FIRST_POLL, focusesReport, nextPoll, type Shown } from '../reportPoll'
import { LANDING_HASH } from '../route'
import Score from '../Score'
import { curlNested, curlQuotes, splitLastWords } from '../typeset'

export default function Report({ id }: { id: string }) {
  // App keys this page by id, so another report starts over from FIRST_POLL.
  const [poll, dispatch] = useReducer(nextPoll, FIRST_POLL)
  usePageTitle('Your report')

  const lede = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (focusesReport(poll)) lede.current?.focus()
  }, [poll])

  useEffect(() => {
    const controller = new AbortController()
    pollReport(id, controller.signal, {
      onGrading: () => dispatch({ type: 'grading' }),
      onNotYet: () => dispatch({ type: 'not_yet' }),
      onRetry: () => dispatch({ type: 'retry' }),
    }).then(
      (result) => dispatch({ type: 'done', result }),
      () => {
        // Aborted: the page has gone.
      },
    )
    return () => controller.abort()
  }, [id])

  return (
    <main className="page report">
      <Masthead />
      <ReportView result={poll.result} retrying={poll.retrying} ledeRef={lede} />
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
      {result?.status === 'graded' ? (
        <>
          <p className="lede" ref={ledeRef} tabIndex={-1}>
            Each answer is scored from 1 to 4 on six parts of a strong answer. A score is shown only
            when words you said back it up, and those words are quoted under it.
          </p>
          {result.questions.map((question) => (
            <Question key={question.question_idx} question={question} />
          ))}
          {/* The report closes the way each question opens, then gives the way on. */}
          <div className="report-end span">
            <p>
              <a href={LANDING_HASH}>Back to the first page</a>
            </p>
          </div>
        </>
      ) : (
        <ReportStatus result={result} retrying={retrying} />
      )}
    </>
  )
}

/** Every answer but a graded report, or null before the first one. */
type Unfinished = Exclude<Shown, { status: 'graded' }> | null

/**
 * What the page says while there is no report to show. It is one live region with the same shape
 * from before the first answer to the last, so every change is read out: the sentence, and a
 * failed check while the page waits. With no sentence yet, the failed check is the notice. A
 * report that will not come offers the way back, outside the region.
 */
function ReportStatus({ result, retrying }: { result: Unfinished; retrying: boolean }) {
  const waiting = result === null || result.status === 'grading' || result.status === 'not_yet'
  return (
    <div className="report-status">
      <div role="status">
        {result !== null && <p className="notice">{STATUS_SENTENCES[result.status]}</p>}
        {waiting && retrying && (
          <p className={result === null ? 'notice' : 'hint'}>{RETRYING}</p>
        )}
      </div>
      {!waiting && (
        <p className="call-leave">
          <a href={LANDING_HASH}>Back to the first page</a>
        </p>
      )}
    </div>
  )
}

const RETRYING = 'The server did not answer the last check. Still trying.'

const STATUS_SENTENCES = {
  not_yet: 'Looking for this interview’s report. This page updates by itself.',
  grading: 'Grading your answers. This page updates by itself when the report is ready.',
  not_found: 'There is no report for this interview.',
  no_answers: 'No answer was recorded, so there was nothing to grade.',
  grading_failed: 'The grader could not score this interview.',
}

function Question({ question }: { question: QuestionReport }) {
  return (
    <section className="question span">
      <p className="question-number label">Question {question.question_idx + 1}</p>
      <h2 className="question-text">{curlQuotes(question.question_text)}</h2>
      <ul className="items span">
        {question.items.map((item, i) => (
          <Item key={`${item.item}-${i}`} item={item} />
        ))}
      </ul>
    </section>
  )
}

/**
 * A quote's words and its closing quote mark, in one `mark` element so a screen reader names the
 * highlight once, with pieces inside it drawing the highlight. When the last two words come to 20
 * characters or fewer (splitLastWords), they are a piece of their own, in a `tie` with the closing
 * mark after them. The tie keeps them on one line from 22em (352px), where the column has room for
 * them (styles.css). Narrower, or when the pair is longer, a quote can end on one word. The
 * closing mark is inside the tie so that no line can break before it. Placed after the tie, it can
 * sit alone on the next line in Safari, which lets the tied words run up to about 6px past the
 * column. Drawn in one piece with the words before them, the tied words run past the column in
 * Safari the same way. A quote that ends in f gets quote-close-f, which sets the mark off the f
 * by the font's own kern (styles.css).
 */
function marked(text: string): ReactNode {
  const close = (
    <span className={text.endsWith('f') ? 'quote-close quote-close-f' : 'quote-close'}>”</span>
  )
  const split = splitLastWords(text)
  if (split === null) {
    return (
      <mark>
        <span className="highlight">{text}</span>
        {close}
      </mark>
    )
  }
  return (
    <mark>
      {split[0] !== '' && <span className="highlight">{split[0]}</span>}
      <span className="tie">
        <span className="highlight">{split[1]}</span>
        {close}
      </span>
    </mark>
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
        <p className="rationale">{curlQuotes(item.rationale)}</p>
        {item.quotes.length > 0 && (
          <ul className="quotes" aria-label="What you said">
            {item.quotes.map((quote, i) => (
              <li key={i} className="quote">
                <span className="quote-open">“</span>
                {marked(curlNested(quote))}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
