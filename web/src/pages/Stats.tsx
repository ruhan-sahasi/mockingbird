// The latency stats over every call in the last 7 days, from GET /api/stats. The page asks once
// and shows the numbers in plain tables: the two the browser measures, then the median of each
// server hop, the cut-in rate, and one sentence when interrupt to silence is slow enough that
// the interviewer audio should be ducked in the browser. Under the hops, one bar shows where
// the time goes.
//
// The numbers are about all the calls together, so the page needs no Start and names no one.

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { getStats, type Spread, type Stats as StatsData } from '../api'
import Masthead from '../Masthead'
import { usePageTitle } from '../page'

const DAYS = 7

export default function Stats() {
  // null until the server answers.
  const [stats, setStats] = useState<StatsData | null>(null)
  const [failed, setFailed] = useState(false)
  usePageTitle('Latency')

  useEffect(() => {
    const controller = new AbortController()
    getStats(DAYS, controller.signal).then(setStats, () => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [])

  return (
    <main className="page stats">
      <Masthead />
      <StatsView stats={stats} failed={failed} />
    </main>
  )
}

// In the order they happen in a reply, which is the order the table numbers them.
const HOPS: [keyof StatsData['hops_ms'], string][] = [
  ['last_candidate_audio_to_request', 'Last candidate speech at the server to brain request'],
  ['request_to_first_token', 'Brain request to first token from Claude'],
  ['first_token_to_first_chunk', 'First token to first chunk sent to Vapi'],
  ['first_chunk_to_assistant_started', 'First chunk to Vapi starting to speak'],
  ['assistant_started_to_first_audio', 'Vapi starting to speak to first audible frame'],
]

/**
 * The stats, or what to say while there are none. `stats` is null before the server has
 * answered, and `failed` says the request failed.
 */
export function StatsView({
  stats,
  failed = false,
}: {
  stats: StatsData | null
  failed?: boolean
}) {
  const browserId = useId()
  const hopsId = useId()
  return (
    <>
      <h1 className="report-title wide" tabIndex={-1}>
        Latency
      </h1>
      {stats === null ? (
        failed && (
          <p className="notice" role="status">
            The server did not answer. Reload the page to try again.
          </p>
        )
      ) : stats.turns === 0 ? (
        <p className="notice" role="status">
          No measured turns yet.
        </p>
      ) : (
        <>
          <p className="lede">{traced(stats.turns)}</p>
          {/* Each table's name hangs in the margin, level with its column heads. */}
          <section className="stats-section span">
            <h2 className="stats-name label" id={browserId}>
              Measured in the browser
            </h2>
            <Scroller labelledBy={browserId}>
              <table className="stats-table" aria-labelledby={browserId}>
                <thead>
                  <tr>
                    <th scope="col">Measure</th>
                    <th scope="col">Median</th>
                    <th scope="col">95th percentile</th>
                    <th scope="col">Turns measured</th>
                  </tr>
                </thead>
                <tbody>
                  <SpreadRow
                    label="End of speech to interviewer audible"
                    spread={stats.stop_to_audible_ms}
                  />
                  <SpreadRow label="Interrupt to silence" spread={stats.interrupt_to_silence_ms} />
                </tbody>
              </table>
            </Scroller>
          </section>
          <section className="stats-section span">
            <h2 className="stats-name label" id={hopsId}>
              Server hops
            </h2>
            <Scroller labelledBy={hopsId}>
              <table className="stats-table stats-hops" aria-labelledby={hopsId}>
                <thead>
                  <tr>
                    <th scope="col">Hop</th>
                    <th scope="col">Median</th>
                  </tr>
                </thead>
                <tbody>
                  {HOPS.map(([hop, label]) => (
                    <tr key={hop}>
                      <th scope="row">{label}</th>
                      <td>{ms(stats.hops_ms[hop])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Scroller>
            <TimeBar medians={HOPS.map(([hop]) => stats.hops_ms[hop])} />
          </section>
          <p className="stats-note">
            Cut-in rate: {percent(stats.cut_in_rate)}. A cut-in is the candidate talking over a
            reply within 1.5 s of hearing it start, as the page times it. For a reply the page sent
            no timing for, two Vapi events stand in, and they catch only about the first 1 s.
          </p>
          {stats.consider_ducking && (
            <p className="stats-note">
              Interrupt to silence p95 is above 300 ms, so consider ducking the interviewer audio in
              the browser as soon as the candidate starts talking.
            </p>
          )}
        </>
      )}
    </>
  )
}

/**
 * A box around a table that may be wider than a narrow screen, which scrolls it sideways (in one
 * column). While the table is wider than the box, the box is a region named like the table that
 * the keyboard can reach and scroll: Safari gives a scrolling box no focus by itself. Otherwise
 * it is a plain box, and no stop for the keyboard.
 */
function Scroller({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const element = box.current
    if (element === null) return
    const observer = new ResizeObserver(() => {
      setScrolls(element.scrollWidth > element.clientWidth)
    })
    observer.observe(element)
    for (const child of element.children) observer.observe(child)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={box}
      className="stats-scroll"
      {...(scrolls && { tabIndex: 0, role: 'region', 'aria-labelledby': labelledBy })}
    >
      {children}
    </div>
  )
}

function SpreadRow({ label, spread }: { label: string; spread: Spread }) {
  return (
    <tr>
      <th scope="row">{label}</th>
      <td>{ms(spread.p50)}</td>
      <td>{ms(spread.p95)}</td>
      <td>{spread.n}</td>
    </tr>
  )
}

/**
 * Where the time goes: each hop's median, in the order the hops happen, as a part of one bar,
 * numbered like the table rows. It works from the medians as the table shows them, whole ms, so
 * the sum in its caption is the sum of the column above it. The medians come from different
 * turns, so they need not add up to any one reply, and the caption says only what the bar is.
 * The bar repeats the table, so screen readers skip it and read the caption.
 *
 * Nothing is drawn while any hop has no median, since the parts would not be the whole. A hop
 * whose median rounds to 0 ms has no part, and the others keep their numbers.
 */
function TimeBar({ medians }: { medians: readonly (number | null)[] }) {
  const shown = medians.map((median) => (median === null ? null : Math.round(median)))
  if (shown.some((median) => median === null)) return null
  const parts = (shown as number[])
    .map((median, i) => ({ number: i + 1, median }))
    .filter((part) => part.median > 0)
  if (parts.length === 0) return null
  const sum = parts.reduce((total, part) => total + part.median, 0)
  return (
    <div className="time-bar">
      <p className="time-bar-caption">Sum of the five hop medians: {sum} ms</p>
      <div aria-hidden="true">
        <div className="time-bar-parts">
          {parts.map((part) => (
            <span key={part.number} className="time-bar-part" style={{ flexGrow: part.median }} />
          ))}
        </div>
        <div className="time-bar-numbers">
          {parts.map((part) => (
            <span key={part.number} className="time-bar-slot" style={{ flexGrow: part.median }}>
              <span className="time-bar-number">{part.number}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

function traced(turns: number): string {
  const replies = turns === 1 ? 'reply' : 'replies'
  return `${turns} interviewer ${replies} traced in the last ${DAYS} days.`
}

function ms(value: number | null): string {
  return value === null ? 'n/a' : `${Math.round(value)} ms`
}

function percent(share: number | null): string {
  return share === null ? 'n/a' : `${Math.round(share * 100)}%`
}
