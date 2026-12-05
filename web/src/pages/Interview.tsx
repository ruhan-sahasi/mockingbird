// The live interview page. What happens when (the mic first, then the speakers, the interview and
// its socket; the End button; how the call can end) is in interviewSession.ts. This is the view.
//
// While the call is live the page says who is speaking and how much time is left, and draws the
// tape: the whole call left to right, each voice's turns in its own lane, and a playhead at now
// (tape.ts). The tape is on every screen of the call but a failure: drawn empty until the call is
// live, and held as it stood while the call ends. Screen readers, which skip the tape, get
// a sentence on whether the mic has heard the candidate. It follows the audio, not timers: the
// interviewer's turns come from the speakers and the server's cut-ins, and the candidate's from
// the mic's VAD.

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { startInterview, wsUrl, type LimitReason } from '../api'
import { startMic } from '../audio/mic'
import { createPlayer } from '../audio/player'
import { formatCountdown, secondsLeft } from '../countdown'
import { runInterview, type Phase, type Session } from '../interviewSession'
import Masthead from '../Masthead'
import { usePageTitle } from '../page'
import { LANDING_HASH, reportHash } from '../route'
import { openSocket } from '../socket'
import { cutOff, HOLD_MS, marks, noteSpeaking, played, speakingAt, type Turn } from '../tape'

type Props = {
  onLimit(reason: LimitReason): void
  onEnded(interviewId: string): void
}

/** How long the call may run, and when it went live on the page clock. */
type Call = { capS: number; startedAt: number }

export default function Interview({ onLimit, onEnded }: Props) {
  const [phase, setPhase] = useState<Phase>({ name: 'mic' })
  // The call once it has gone live, so the tape can hold still while the call ends.
  const [call, setCall] = useState<Call | null>(null)
  const [interviewer, setInterviewer] = useState<readonly Turn[]>([])
  const [candidate, setCandidate] = useState<readonly Turn[]>([])
  const [now, setNow] = useState(() => performance.now())
  const session = useRef<Session | null>(null)

  const limitReached = useEffectEvent(onLimit)
  const callEnded = useEffectEvent(onEnded)

  useEffect(() => {
    const running = runInterview(
      {
        startMic,
        createPlayer,
        startInterview,
        openSocket: (path, handlers) => openSocket(wsUrl(path, window.location), handlers),
        now: () => performance.now(),
        setTimeout: (run, ms) => {
          window.setTimeout(run, ms)
        },
      },
      {
        onPhase: (next) => {
          setPhase(next)
          if (next.name === 'live') setCall({ capS: next.capS, startedAt: next.startedAt })
        },
        onSpeaking: (on) => {
          const at = performance.now()
          setInterviewer((turns) => noteSpeaking(turns, on, at, HOLD_MS))
        },
        onCandidateSpeaking: (on, at) => {
          setCandidate((turns) => noteSpeaking(turns, on, at, HOLD_MS))
        },
        onCutIn: (at) => setInterviewer((turns) => cutOff(turns, at)),
        onLimit: (reason) => limitReached(reason),
        onEnded: (id) => callEnded(id),
      },
    )
    session.current = running
    return () => running.stop()
  }, [])

  usePageTitle(interviewTitle(phase))

  const isLive = phase.name === 'live'
  useEffect(() => {
    if (!isLive) return
    const timer = setInterval(() => setNow(performance.now()), 250)
    return () => clearInterval(timer)
  }, [isLive])

  return (
    <InterviewScreen
      phase={phase}
      call={call}
      interviewer={interviewer}
      candidate={candidate}
      now={now}
      onEnd={() => session.current?.end()}
    />
  )
}

type ScreenProps = {
  phase: Phase
  /** The call once it has gone live, which the tape holds as it stood while the call ends. */
  call?: Call | null
  /** When the interviewer's voice was heard, from the speakers. */
  interviewer: readonly Turn[]
  /** When the mic heard the candidate, from its VAD. */
  candidate: readonly Turn[]
  /** The page clock (performance.now()), for the countdown and the tape. */
  now: number
  onEnd(): void
}

/** What the interview page draws for a phase of the call. It runs nothing itself. */
export function InterviewScreen({
  phase,
  call = null,
  interviewer,
  candidate,
  now,
  onEnd,
}: ScreenProps) {
  return (
    <main className="page interview">
      <Masthead as="text" />
      <h1
        className={phase.name === 'failed' ? 'report-title wide' : 'visually-hidden'}
        tabIndex={-1}
      >
        {interviewTitle(phase)}
      </h1>
      {phase.name === 'failed' ? (
        <section className="ended">
          <p className="notice" role="alert">
            {phase.message}
          </p>
          <div className="ended-ways">
            {phase.reportId !== undefined && (
              <a className="button" href={reportHash(phase.reportId)}>
                See the report
              </a>
            )}
            <a href={LANDING_HASH}>Back to the first page</a>
          </div>
        </section>
      ) : (
        <section className="call span">
          <div className="call-head">
            <Status phase={phase} interviewer={interviewer} now={now} />
            {phase.name === 'live' && (
              <>
                <p className="visually-hidden">{heard(candidate)}</p>
                <p className="clock" role="timer" aria-live="off">
                  <Countdown seconds={secondsLeft(phase.capS, phase.startedAt, now)} />{' '}
                  <span className="clock-label">left</span>
                </p>
              </>
            )}
          </div>
          <Tape
            call={phase.name === 'live' ? phase : phase.name === 'ending' ? call : null}
            live={phase.name === 'live'}
            now={now}
            interviewer={interviewer}
            candidate={candidate}
          />
          {/* Nothing has started while the browser asks for the mic, so leaving costs nothing:
              the page lets go of the mic and the demo stays unused. */}
          {phase.name === 'mic' && (
            <div className="call-end">
              <a href={LANDING_HASH}>Back to the first page</a>
            </div>
          )}
          {/* End sits in one place from the moment the interviewer is being called. */}
          {(phase.name === 'calling' || phase.name === 'live') && (
            <div className="call-end">
              <button type="button" className="button button-quiet" onClick={onEnd}>
                End interview
              </button>
              <p className="note">You can talk over the interviewer. It stops and listens.</p>
            </div>
          )}
        </section>
      )}
    </main>
  )
}

/**
 * What the page is waiting for, or, while the call is live, who has the floor, in words. Until the
 * interviewer has first been heard it is still being called, even though the clock has started
 * with the call's audio. After that the interviewer counts as speaking until it has been quiet for
 * HOLD_MS, or until the candidate cuts it off. It is one element in every phase, so the sentence
 * that is already showing when the call goes live is not read out again.
 */
function Status({
  phase,
  interviewer,
  now,
}: {
  phase: Exclude<Phase, { name: 'failed' }>
  interviewer: readonly Turn[]
  now: number
}) {
  if (phase.name !== 'live' || interviewer.length === 0) {
    return (
      <p className="call-status" role="status">
        {WAITING[phase.name === 'live' ? 'calling' : phase.name]}
      </p>
    )
  }
  return (
    <p className="call-status">
      {speakingAt(interviewer, now, HOLD_MS) ? 'The interviewer is speaking' : 'Listening'}
    </p>
  )
}

/**
 * The tape: the call's whole length (its cap) left to right. The time already played is a heavy
 * line and the rest a thin one that ends at the cap, a short tick marks each whole minute, and
 * while the call is `live` a playhead stands at now. The interviewer's turns sit above the line
 * and the candidate's below it. A turn still going ends at the playhead and is drawn at least
 * 0.375rem wide, so a voice shows the moment it starts, even when a second of a long call is under
 * a pixel. With no `call` it is drawn empty: the lanes and the track to the cap, with no ticks,
 * since the page is handed the cap only when the call goes live. Once the call is no longer live
 * it holds as it stood at `now`, which stops moving then. Screen readers skip the tape. In words,
 * the status line says who has the floor, the countdown how long is left, and a sentence whether
 * the mic has heard the candidate.
 */
function Tape({
  call,
  live,
  now,
  interviewer,
  candidate,
}: {
  call: Call | null
  live: boolean
  now: number
  interviewer: readonly Turn[]
  candidate: readonly Turn[]
}) {
  const percent = (share: number) => `${(share * 100).toFixed(3)}%`
  const lane = (turns: readonly Turn[]) =>
    call !== null &&
    marks(turns, call.startedAt, call.capS * 1000, now).map((mark, i) => (
      <span
        key={i}
        className="tape-mark"
        style={
          mark.open
            ? {
                right: percent(1 - mark.start - mark.width),
                width: `max(${percent(mark.width)}, 0.375rem)`,
              }
            : { left: percent(mark.start), width: percent(mark.width) }
        }
      />
    ))
  const at = call !== null && percent(played(call.startedAt, call.capS * 1000, now))
  return (
    <div className="tape span" aria-hidden="true">
      <span className="tape-voice label">Interviewer</span>
      <div className="tape-lane">{lane(interviewer)}</div>
      <div className="tape-line">
        {call !== null &&
          Array.from({ length: Math.ceil(call.capS / 60) - 1 }, (_, i) => (
            <span
              key={i}
              className="tape-tick"
              style={{ left: percent(((i + 1) * 60) / call.capS) }}
            />
          ))}
        {at !== false && <span className="tape-played" style={{ width: at }} />}
      </div>
      <span className="tape-voice label">You</span>
      <div className="tape-lane">{lane(candidate)}</div>
      {live && at !== false && <span className="tape-playhead" style={{ left: at }} />}
    </div>
  )
}

/** The time left as m:ss, its colon set apart so it can sit close between the figures. */
function Countdown({ seconds }: { seconds: number }) {
  const [minutes, rest] = formatCountdown(seconds).split(':')
  return (
    <span className="clock-time">
      {minutes}
      <span className="clock-colon">:</span>
      {rest}
    </span>
  )
}

/**
 * The page's name for a phase, in the tab title and in the page's h1, which screen readers land on
 * and which a failure shows as the page title. A call that failed after it went live is the only
 * failure with a report; every other failure happened before the interview started.
 */
function interviewTitle(phase: Phase): string {
  if (phase.name !== 'failed') return 'Interview in progress'
  return phase.reportId === undefined ? 'Interview not started' : 'Interview ended'
}

/**
 * Whether the mic has heard the candidate, for screen readers, which skip the tape. It is not a
 * live region: it is there to be read when wanted, never spoken over the interviewer.
 */
function heard(candidate: readonly Turn[]): string {
  return candidate.length === 0 ? 'The mic has not heard you yet.' : 'The mic has heard you.'
}

const WAITING = {
  mic: 'Allow the microphone when your browser asks.',
  starting: 'Starting the interview…',
  calling: 'Calling the interviewer…',
  ending: 'Ending the interview…',
}
