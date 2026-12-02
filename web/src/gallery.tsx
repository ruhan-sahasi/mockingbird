// Every screen of the app with sample data, for looking at the design in development only: run
// `npm run dev` and open /gallery.html. Vite serves this page but never builds it, so it never
// ships. Each state has its own address (#landing, #report-graded, ...), so one screen can be
// opened, compared or screenshotted on its own. With no address, the page lists them all.
//
// The screens are the real ones, drawn from the same props the app gives them. Nothing here runs
// a call, asks the server or turns on the mic.

import { StrictMode, useSyncExternalStore, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme'
import type { Report, Stats } from './api'
import Masthead from './Masthead'
import { InterviewScreen } from './pages/Interview'
import Landing from './pages/Landing'
import { ReportView, type Shown } from './pages/Report'
import { StatsView } from './pages/Stats'

const GRADED: Report = {
  status: 'graded',
  questions: [
    {
      question_idx: 0,
      question_text: 'Tell me about a time you got feedback you did not agree with.',
      items: [
        {
          item: 'situation',
          score: 3,
          rationale:
            'A clear setting: a team of four moving billing to a new queue before the old one was shut off.',
          quotes: ['We had six weeks before the old queue was shut off'],
          dropped_quotes: [],
          status: 'scored',
        },
        {
          item: 'task',
          score: null,
          rationale: 'The goal is implied, but the candidate never says what their own part was.',
          quotes: [],
          dropped_quotes: ['My job was to own the whole migration'],
          status: 'not_enough_evidence',
        },
        {
          item: 'action',
          score: 3,
          rationale: 'Several concrete steps, and it is clear which were the candidate’s.',
          quotes: [
            'I wrote the cutover plan myself',
            'I paired with the on-call engineer for the first two nights',
          ],
          dropped_quotes: [],
          status: 'scored',
        },
        {
          item: 'result',
          score: 2,
          rationale:
            'There is an outcome, but no number or before and after to judge it by, so it reads as a feeling rather than a result.',
          quotes: ['it went a lot more smoothly than the last migration'],
          dropped_quotes: [],
          status: 'scored',
        },
        {
          item: 'specificity',
          score: 4,
          rationale:
            'Names the queue, the deadline and the exact check, so the story is easy to believe and easy to follow.',
          quotes: ['we replayed a full day of production traffic against the new queue'],
          dropped_quotes: [],
          status: 'scored',
        },
        {
          item: 'ownership',
          score: 1,
          rationale: 'Credits the lead with every decision, including the ones the candidate made.',
          quotes: ['honestly the lead made all the real calls'],
          dropped_quotes: [],
          status: 'scored',
        },
      ],
    },
    {
      question_idx: 1,
      question_text: 'Tell me about a time a project or assignment did not go the way you hoped.',
      items: [
        {
          item: 'situation',
          score: 2,
          rationale: 'The project is named, but not why it mattered or who it was for.',
          quotes: ['it was the onboarding redesign'],
          dropped_quotes: [],
          status: 'scored',
        },
        {
          item: 'task',
          score: null,
          rationale: 'No sentence says what the candidate was responsible for.',
          quotes: [],
          dropped_quotes: [],
          status: 'not_enough_evidence',
        },
        {
          item: 'action',
          score: 2,
          rationale: 'One step, told in general terms.',
          quotes: ['I talked to a few users'],
          dropped_quotes: [],
          status: 'scored',
        },
        {
          item: 'result',
          score: null,
          rationale: 'The answer stops before saying what happened.',
          quotes: [],
          dropped_quotes: [],
          status: 'not_enough_evidence',
        },
        {
          item: 'specificity',
          score: 2,
          rationale: 'Mostly general, with one concrete detail.',
          quotes: ['the signup form had eleven fields'],
          dropped_quotes: [],
          status: 'scored',
        },
        {
          item: 'ownership',
          score: 3,
          rationale: 'Owns the miss without blaming the team.',
          quotes: ['I should have tested it with real users sooner'],
          dropped_quotes: [],
          status: 'scored',
        },
      ],
    },
  ],
}

const STATS: Stats = {
  turns: 46,
  stop_to_audible_ms: { p50: 1420.4, p95: 2310, n: 41 },
  hops_ms: {
    last_candidate_audio_to_request: 912.5,
    request_to_first_token: 410.2,
    first_token_to_first_chunk: 2,
    first_chunk_to_assistant_started: 380,
    assistant_started_to_first_audio: 95.6,
  },
  cut_in_rate: 0.13,
  interrupt_to_silence_ms: { p50: 240, p95: 410, n: 9 },
  consider_ducking: true,
}

const NO_STATS: Stats = {
  turns: 0,
  stop_to_audible_ms: { p50: null, p95: null, n: 0 },
  hops_ms: {
    last_candidate_audio_to_request: null,
    request_to_first_token: null,
    first_token_to_first_chunk: null,
    first_chunk_to_assistant_started: null,
    assistant_started_to_first_audio: null,
  },
  cut_in_rate: null,
  interrupt_to_silence_ms: { p50: null, p95: null, n: 0 },
  consider_ducking: false,
}

// A demo call is 300 s. At 78 s in, 3:42 is left.
const LIVE = { name: 'live', capS: 300, startedAt: 0 } as const
const NOW = 78_000

function nothing() {}

function report(result: Shown | null, retrying = false) {
  return (
    <main className="page report">
      <Masthead />
      <ReportView result={result} retrying={retrying} />
    </main>
  )
}

function stats(data: Stats | null, failed = false) {
  return (
    <main className="page stats">
      <Masthead />
      <StatsView stats={data} failed={failed} />
    </main>
  )
}

const STATES: Record<string, () => ReactNode> = {
  landing: () => <Landing phone={false} limit={null} onStart={nothing} />,
  'landing-phone': () => <Landing phone limit={null} onStart={nothing} />,
  'landing-visitor-limit': () => <Landing phone={false} limit="visitor_limit" onStart={nothing} />,
  'landing-daily-budget': () => <Landing phone={false} limit="daily_budget" onStart={nothing} />,
  'interview-mic': () => (
    <InterviewScreen phase={{ name: 'mic' }} speaking={false} hearing={false} now={0} onEnd={nothing} />
  ),
  'interview-starting': () => (
    <InterviewScreen phase={{ name: 'starting' }} speaking={false} hearing={false} now={0} onEnd={nothing} />
  ),
  'interview-calling': () => (
    <InterviewScreen phase={{ name: 'calling' }} speaking={false} hearing={false} now={0} onEnd={nothing} />
  ),
  'interview-listening': () => (
    <InterviewScreen phase={LIVE} speaking={false} hearing={false} now={NOW} onEnd={nothing} />
  ),
  'interview-hearing': () => (
    <InterviewScreen phase={LIVE} speaking={false} hearing now={NOW} onEnd={nothing} />
  ),
  'interview-speaking': () => (
    <InterviewScreen phase={LIVE} speaking hearing={false} now={NOW} onEnd={nothing} />
  ),
  'interview-ending': () => (
    <InterviewScreen phase={{ name: 'ending' }} speaking={false} hearing={false} now={0} onEnd={nothing} />
  ),
  'interview-failed-with-report': () => (
    <InterviewScreen
      phase={{
        name: 'failed',
        message:
          'The connection dropped, so the interview ended early. What you said before that is still graded.',
        reportId: 'sample',
      }}
      speaking={false}
      hearing={false}
      now={0}
      onEnd={nothing}
    />
  ),
  'interview-failed': () => (
    <InterviewScreen
      phase={{
        name: 'failed',
        message:
          'Microphone access is blocked for this page. Allow it in your browser’s site settings, then start again. No interview was started, so your demo is still unused.',
      }}
      speaking={false}
      hearing={false}
      now={0}
      onEnd={nothing}
    />
  ),
  'report-graded': () => report(GRADED),
  'report-not-yet': () => report({ status: 'not_yet' }),
  'report-grading': () => report({ status: 'grading' }),
  'report-grading-retrying': () => report({ status: 'grading' }, true),
  'report-first-answer-failed': () => report(null, true),
  'report-not-found': () => report({ status: 'not_found' }),
  'report-no-answers': () => report({ status: 'no_answers', questions: [] }),
  'report-grading-failed': () => report({ status: 'grading_failed', questions: [] }),
  stats: () => stats(STATS),
  'stats-none-yet': () => stats(NO_STATS),
  'stats-failed': () => stats(null, true),
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function Gallery() {
  const name = useSyncExternalStore(subscribe, () => window.location.hash.slice(1))
  const draw = STATES[name]
  if (draw) return draw()
  return (
    <main className="page">
      <h1 className="report-title">Gallery</h1>
      <ul>
        {Object.keys(STATES).map((state) => (
          <li key={state}>
            <a href={`#${state}`}>{state}</a>
          </li>
        ))}
      </ul>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
)
