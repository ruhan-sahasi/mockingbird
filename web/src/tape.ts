// The interview so far, drawn as a tape: the call's whole length runs left to right, the time
// already passed is filled in, and each stretch where a voice spoke is marked, the interviewer's
// above the line and the candidate's below it. A glance shows how far in the call is, how the
// talking has been shared, and whether the mic hears the candidate at all.
//
// Every time here is in ms on the page clock (performance.now()), the clock the call's phase and
// its countdown already use.

/**
 * A stretch where one voice spoke: when it started, and when it stopped, or null while it is still
 * speaking. `cut` marks an interviewer turn the candidate cut off: it is over where it stopped,
 * with no hold, and nothing carries it on.
 */
export type Turn = { from: number; to: number | null; cut?: boolean }

/**
 * How long the interviewer still counts as speaking after its audio stops, and the longest gap
 * inside one turn. The player says the audio stopped after 0.4 s of quiet, which a pause between
 * two sentences of one reply already passes; without this the page would say "Listening" there,
 * a cue to start talking, and draw one reply as several. A cut-in is not a pause, so it ends the
 * hold at once (cutOff). Turn timing keeps the raw events.
 */
export const HOLD_MS = 1200

/**
 * The turns after a voice starts or stops speaking at `at`. A start less than `mergeMs` after the
 * last turn ended carries that turn on instead of opening a new one, unless that turn was cut off.
 * Being told the state it is already in changes nothing, so the same list comes back.
 */
export function noteSpeaking(
  turns: readonly Turn[],
  speaking: boolean,
  at: number,
  mergeMs = 0,
): readonly Turn[] {
  const last = turns.at(-1)
  if (last === undefined) return speaking ? [{ from: at, to: null }] : turns
  if (speaking && last.to !== null) {
    const carryOn = !last.cut && at - last.to < mergeMs
    return carryOn
      ? [...turns.slice(0, -1), { from: last.from, to: null }]
      : [...turns, { from: at, to: null }]
  }
  if (!speaking && last.to === null) return [...turns.slice(0, -1), { from: last.from, to: at }]
  return turns
}

/**
 * Whether a voice counts as speaking at `now`: it is, or it stopped less than `holdMs` ago and was
 * not cut off.
 */
export function speakingAt(turns: readonly Turn[], now: number, holdMs: number): boolean {
  const last = turns.at(-1)
  return last !== undefined && (last.to === null || (!last.cut && now - last.to < holdMs))
}

/**
 * The interviewer's turns after the candidate cuts it off at `at`: the server has stopped the
 * reply, so the turn ends there, or where the audio had already gone quiet, and counts as over at
 * once. With no turn to cut, the same list comes back.
 */
export function cutOff(turns: readonly Turn[], at: number): readonly Turn[] {
  const last = turns.at(-1)
  if (last === undefined || last.cut) return turns
  return [...turns.slice(0, -1), { from: last.from, to: last.to ?? at, cut: true }]
}

/**
 * A mark on the tape, as fractions of its width: where it starts, how wide it is, and whether its
 * voice is still speaking, in which case the mark ends at now.
 */
export type Mark = { start: number; width: number; open: boolean }

/**
 * Where to draw each turn on the tape of a call that went live at `startedAt` and may run for
 * `capMs`, as it stands at `now`. A turn still going runs to `now`. Each is cut to the call: any
 * part before it went live or past its cap is left off, and a turn with nothing left is dropped.
 */
export function marks(
  turns: readonly Turn[],
  startedAt: number,
  capMs: number,
  now: number,
): Mark[] {
  const end = startedAt + capMs
  const out: Mark[] = []
  for (const turn of turns) {
    const from = Math.max(turn.from, startedAt)
    const to = Math.min(turn.to ?? now, now, end)
    if (to > from) {
      const open = turn.to === null
      out.push({ start: (from - startedAt) / capMs, width: (to - from) / capMs, open })
    }
  }
  return out
}

/** How much of the tape is behind `now`, from 0 at the start of the call to 1 at its cap. */
export function played(startedAt: number, capMs: number, now: number): number {
  return Math.min(1, Math.max(0, (now - startedAt) / capMs))
}
