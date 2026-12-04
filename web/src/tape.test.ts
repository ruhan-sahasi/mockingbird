import { describe, expect, it } from 'vitest'
import { cutOff, marks, noteSpeaking, played, speakingAt, type Turn } from './tape'

describe('noteSpeaking', () => {
  it('opens a turn when the interviewer starts speaking', () => {
    expect(noteSpeaking([], true, 1000)).toEqual([{ from: 1000, to: null }])
  })

  it('closes the open turn when the interviewer stops', () => {
    expect(noteSpeaking([{ from: 1000, to: null }], false, 4000)).toEqual([
      { from: 1000, to: 4000 },
    ])
  })

  it('keeps earlier turns as they were', () => {
    const turns: Turn[] = [{ from: 0, to: 2000 }]
    expect(noteSpeaking(turns, true, 5000)).toEqual([
      { from: 0, to: 2000 },
      { from: 5000, to: null },
    ])
  })

  it('changes nothing when told the state it is already in', () => {
    const speaking: Turn[] = [{ from: 1000, to: null }]
    expect(noteSpeaking(speaking, true, 3000)).toBe(speaking)
    const quiet: Turn[] = [{ from: 1000, to: 2000 }]
    expect(noteSpeaking(quiet, false, 3000)).toBe(quiet)
    expect(noteSpeaking([], false, 3000)).toEqual([])
  })

  it('carries a turn on through a pause shorter than the merge gap', () => {
    const paused: Turn[] = [{ from: 1000, to: 4000 }]
    expect(noteSpeaking(paused, true, 5100, 1200)).toEqual([{ from: 1000, to: null }])
  })

  it('opens a new turn after a pause of the merge gap or longer', () => {
    const paused: Turn[] = [{ from: 1000, to: 4000 }]
    expect(noteSpeaking(paused, true, 5200, 1200)).toEqual([
      { from: 1000, to: 4000 },
      { from: 5200, to: null },
    ])
  })

  it('merges nothing by default', () => {
    expect(noteSpeaking([{ from: 1000, to: 4000 }], true, 4001)).toHaveLength(2)
  })

  it('never carries on a turn the candidate cut off', () => {
    const cut: Turn[] = [{ from: 1000, to: 4000, cut: true }]
    expect(noteSpeaking(cut, true, 4100, 1200)).toEqual([
      { from: 1000, to: 4000, cut: true },
      { from: 4100, to: null },
    ])
  })
})

describe('cutOff', () => {
  it('ends the turn still going where the candidate cut in', () => {
    expect(cutOff([{ from: 1000, to: null }], 3000)).toEqual([{ from: 1000, to: 3000, cut: true }])
  })

  it('keeps where the audio stopped if it had already gone quiet', () => {
    expect(cutOff([{ from: 1000, to: 2500 }], 3000)).toEqual([{ from: 1000, to: 2500, cut: true }])
  })

  it('changes nothing with no turn, or a turn already cut', () => {
    expect(cutOff([], 3000)).toEqual([])
    const cut: Turn[] = [{ from: 1000, to: 2500, cut: true }]
    expect(cutOff(cut, 3000)).toBe(cut)
  })

  it('leaves the turn as cut when the speakers then report the audio stopped', () => {
    const cut = cutOff([{ from: 1000, to: null }], 3000)
    expect(noteSpeaking(cut, false, 3040, 1200)).toBe(cut)
  })
})

describe('speakingAt', () => {
  it('is true while a turn is open', () => {
    expect(speakingAt([{ from: 1000, to: null }], 90_000, 1200)).toBe(true)
  })

  it('holds for the hold time after the voice stops, and not after', () => {
    const turns: Turn[] = [{ from: 1000, to: 4000 }]
    expect(speakingAt(turns, 5100, 1200)).toBe(true)
    expect(speakingAt(turns, 5200, 1200)).toBe(false)
  })

  it('is false before the voice has spoken at all', () => {
    expect(speakingAt([], 5000, 1200)).toBe(false)
  })

  it('does not hold a turn the candidate cut off', () => {
    expect(speakingAt([{ from: 1000, to: 4000, cut: true }], 4001, 1200)).toBe(false)
  })
})

describe('marks', () => {
  // A 300 s demo call that went live at 10 s on the page clock.
  const START = 10_000
  const CAP = 300_000

  it('places a finished turn as fractions of the whole call', () => {
    expect(marks([{ from: 40_000, to: 70_000 }], START, CAP, 100_000)).toEqual([
      { start: 0.1, width: 0.1, open: false },
    ])
  })

  it('runs a turn that is still going up to now', () => {
    expect(marks([{ from: 40_000, to: null }], START, CAP, 55_000)).toEqual([
      { start: 0.1, width: 0.05, open: true },
    ])
  })

  it('leaves off the part of a turn before the call went live', () => {
    expect(marks([{ from: 4000, to: 40_000 }], START, CAP, 50_000)).toEqual([
      { start: 0, width: 0.1, open: false },
    ])
  })

  it('stops every turn at the cap', () => {
    expect(marks([{ from: 280_000, to: null }], START, CAP, 400_000)).toEqual([
      { start: 0.9, width: 0.1, open: true },
    ])
  })

  it('drops a turn with nothing left inside the call', () => {
    expect(marks([{ from: 1000, to: 5000 }], START, CAP, 50_000)).toEqual([])
    expect(marks([{ from: 40_000, to: 40_000 }], START, CAP, 50_000)).toEqual([])
  })

  it('draws nothing when the interviewer never spoke', () => {
    expect(marks([], START, CAP, 200_000)).toEqual([])
  })
})

describe('played', () => {
  it('is the share of the call behind now', () => {
    expect(played(10_000, 300_000, 85_000)).toBe(0.25)
  })

  it('stays between 0 and 1', () => {
    expect(played(10_000, 300_000, 5000)).toBe(0)
    expect(played(10_000, 300_000, 900_000)).toBe(1)
  })
})
