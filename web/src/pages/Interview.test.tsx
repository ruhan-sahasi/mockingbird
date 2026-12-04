import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DROPPED, micProblem, type Phase } from '../interviewSession'
import type { Turn } from '../tape'
import { InterviewScreen } from './Interview'

// A 300 s demo call that went live at 10 s on the page clock, seen 78 s in: 3:42 left, and the
// playhead 26% of the way along.
const LIVE: Phase = { name: 'live', capS: 300, startedAt: 10_000 }
const NOW = 88_000

type Voices = { interviewer?: readonly Turn[]; candidate?: readonly Turn[] }

/** The screen for `phase`, with the call as it went live when that is known (`call`). */
function render(
  phase: Phase,
  { interviewer = [], candidate = [] }: Voices = {},
  call?: { capS: number; startedAt: number },
): string {
  return renderToStaticMarkup(
    <InterviewScreen
      phase={phase}
      call={call}
      interviewer={interviewer}
      candidate={candidate}
      now={NOW}
      onEnd={() => {}}
    />,
  )
}

/** The words on the status line. */
function status(html: string): string | undefined {
  return /<p class="call-status"[^>]*>([^<]*)<\/p>/.exec(html)?.[1]
}

const BACK = '<a href="#/">Back to the first page</a>'
const END = '<button type="button" class="button button-quiet">End interview</button>'

/** The row under the tape: End and its note, or the way back. */
function controls(html: string): string | undefined {
  return /<div class="call-end">.*?<\/div>/.exec(html)?.[0]
}

/** The tape with nothing on it yet: its lanes and the track to the cap. */
const EMPTY_TAPE =
  '<div class="tape span" aria-hidden="true"><span class="tape-voice label">Interviewer</span>' +
  '<div class="tape-lane"></div><div class="tape-line"></div>' +
  '<span class="tape-voice label">You</span><div class="tape-lane"></div></div>'

describe('InterviewScreen before the call is live', () => {
  it('asks for the mic, with a way back, since nothing has started yet', () => {
    const html = render({ name: 'mic' })
    expect(html).toContain(
      '<p class="call-status" role="status">Allow the microphone when your browser asks.</p>',
    )
    expect(html).toContain(BACK)
    expect(html).not.toContain('<button')
  })

  it('says it is starting, with no link and no button, while it starts', () => {
    const html = render({ name: 'starting' })
    expect(html).toContain('<p class="call-status" role="status">Starting the interview…</p>')
    expect(html).not.toContain('<a ')
    expect(html).not.toContain('<button')
  })

  it('offers End while the interviewer is being called, and no way back', () => {
    const html = render({ name: 'calling' })
    expect(status(html)).toBe('Calling the interviewer…')
    expect(html).toContain(END)
    expect(html).not.toContain('<a ')
  })

  it('draws the tape empty until the call is live, with no time on it', () => {
    for (const phase of [{ name: 'mic' }, { name: 'starting' }, { name: 'calling' }] as const) {
      const html = render(phase, { interviewer: [{ from: 1000, to: null }] })
      expect(html).toContain(EMPTY_TAPE)
      expect(html).not.toContain('class="clock"')
    }
  })

  it('keeps End and its note where the live call has them, so they stay put at go-live', () => {
    expect(controls(render({ name: 'calling' }))).toBe(controls(render(LIVE)))
    expect(controls(render(LIVE))).toContain(END)
  })

  it('puts the way back where End will be while the browser asks for the mic', () => {
    expect(controls(render({ name: 'mic' }))).toBe(`<div class="call-end">${BACK}</div>`)
  })
})

describe('InterviewScreen while the call ends', () => {
  it('says it is ending, with no link and no button', () => {
    const html = render({ name: 'ending' }, {}, LIVE)
    expect(html).toContain('<p class="call-status" role="status">Ending the interview…</p>')
    expect(html).not.toContain('<a ')
    expect(html).not.toContain('<button')
  })

  it('holds the tape as it stood, minute ticks and all, with no playhead and no time left', () => {
    const voices = { interviewer: [{ from: 40_000, to: 70_000 }], candidate: [] }
    const html = render({ name: 'ending' }, voices, LIVE)
    expect(html).toContain('<span class="tape-mark" style="left:10.000%;width:10.000%"></span>')
    expect(html).toContain('<span class="tape-played" style="width:26.000%"></span>')
    const ticks = [...html.matchAll(/class="tape-tick" style="left:([\d.]+)%"/g)].map((m) => m[1])
    expect(ticks).toEqual(['20.000', '40.000', '60.000', '80.000'])
    expect(html).not.toContain('tape-playhead')
    expect(html).not.toContain('class="clock"')
    expect(controls(html)).toBeUndefined()
  })

  it('draws the tape empty when End was pressed before the call went live', () => {
    expect(render({ name: 'ending' })).toContain(EMPTY_TAPE)
  })
})

describe('InterviewScreen during the call', () => {
  it('says the interviewer is still being called until it is first heard', () => {
    const html = render(LIVE)
    expect(html).toContain('<p class="call-status" role="status">Calling the interviewer…</p>')
  })

  it('says the interviewer is speaking while it speaks and through a short pause', () => {
    const speaking = render(LIVE, { interviewer: [{ from: 80_000, to: null }] })
    expect(status(speaking)).toBe('The interviewer is speaking')
    const paused = render(LIVE, { interviewer: [{ from: 80_000, to: NOW - 1100 }] })
    expect(status(paused)).toBe('The interviewer is speaking')
  })

  it('says Listening once the interviewer has been quiet for the hold', () => {
    const quiet = render(LIVE, { interviewer: [{ from: 80_000, to: NOW - 1200 }] })
    expect(status(quiet)).toBe('Listening')
  })

  it('says Listening the moment the candidate cuts the interviewer off', () => {
    const cut = render(LIVE, { interviewer: [{ from: 80_000, to: NOW - 100, cut: true }] })
    expect(status(cut)).toBe('Listening')
  })

  it('tells screen readers whether the mic has heard the candidate, without announcing it', () => {
    expect(render(LIVE)).toContain('<p class="visually-hidden">The mic has not heard you yet.</p>')
    const heard = render(LIVE, { candidate: [{ from: 50_000, to: 60_000 }] })
    expect(heard).toContain('<p class="visually-hidden">The mic has heard you.</p>')
  })

  it('shows the time left with its colon set apart, in a timer that is not read out', () => {
    expect(render(LIVE)).toContain(
      '<p class="clock" role="timer" aria-live="off"><span class="clock-time">3' +
        '<span class="clock-colon">:</span>42</span> <span class="clock-label">left</span></p>',
    )
  })

  it('draws a finished turn from where it began, and a turn still going back from now', () => {
    const html = render(LIVE, {
      interviewer: [
        { from: 40_000, to: 70_000 },
        { from: 80_000, to: null },
      ],
    })
    // 30 s to 60 s into the call, and 70 s in to now (78 s), which ends 74% short of the cap.
    expect(html).toContain('<span class="tape-mark" style="left:10.000%;width:10.000%"></span>')
    expect(html).toContain(
      '<span class="tape-mark" style="right:74.000%;width:max(2.667%, 0.375rem)"></span>',
    )
    expect(html).toContain('<span class="tape-played" style="width:26.000%"></span>')
    expect(html).toContain('<span class="tape-playhead" style="left:26.000%"></span>')
  })

  it('marks each whole minute inside the cap, which has its own tick', () => {
    const ticks = (html: string) => [...html.matchAll(/class="tape-tick" style="left:([\d.]+)%"/g)]
    expect(ticks(render(LIVE)).map((m) => m[1])).toEqual(['20.000', '40.000', '60.000', '80.000'])
    const full = render({ name: 'live', capS: 1200, startedAt: 10_000 })
    expect(ticks(full)).toHaveLength(19)
    expect(ticks(full)[0][1]).toBe('5.000')
    expect(ticks(render({ name: 'live', capS: 90, startedAt: 10_000 })).map((m) => m[1])).toEqual([
      '66.667',
    ])
  })

  it('puts each voice in its own lane, and hides the tape from screen readers', () => {
    const html = render(LIVE, {
      interviewer: [{ from: 40_000, to: 70_000 }],
      candidate: [{ from: 70_000, to: 80_000 }],
    })
    const lanes = [...html.matchAll(/<div class="tape-lane">(.*?)<\/div>/g)].map((m) => m[1])
    expect(lanes).toEqual([
      '<span class="tape-mark" style="left:10.000%;width:10.000%"></span>',
      '<span class="tape-mark" style="left:20.000%;width:3.333%"></span>',
    ])
    expect(html).toContain('<div class="tape span" aria-hidden="true">')
  })
})

describe('InterviewScreen after a failure', () => {
  it('calls a call that dropped after it went live ended, and offers its report', () => {
    const html = render({ name: 'failed', message: DROPPED, reportId: 'abc' })
    expect(html).toContain('<h1 class="report-title wide" tabindex="-1">Interview ended</h1>')
    expect(html).toContain(`<p class="notice" role="alert">${DROPPED}</p>`)
    expect(html).toContain('<a class="button" href="#/report/abc">See the report</a>')
    expect(html).toContain(BACK)
  })

  it('calls a failure before the call not started, with no report to offer', () => {
    const message = micProblem(new DOMException('', 'NotAllowedError'))
    const html = render({ name: 'failed', message })
    expect(html).toContain('<h1 class="report-title wide" tabindex="-1">Interview not started</h1>')
    expect(html).not.toContain('See the report')
    expect(html).toContain(BACK)
  })
})

describe('InterviewScreen in every phase', () => {
  const PHASES: Phase[] = [
    { name: 'mic' },
    { name: 'starting' },
    { name: 'calling' },
    LIVE,
    { name: 'ending' },
  ]

  it('has a heading for focus to land on, named Interview in progress', () => {
    for (const phase of PHASES) {
      expect(render(phase)).toContain(
        '<h1 class="visually-hidden" tabindex="-1">Interview in progress</h1>',
      )
    }
  })

  it('keeps the wordmark as plain text, since following a link would end the call', () => {
    for (const phase of PHASES) {
      const html = render(phase)
      expect(html).toContain('<span class="wordmark">Mockingbird</span>')
      expect(html).not.toContain('<a class="wordmark"')
    }
  })

  it('has no apostrophes and no em or en dashes in its copy', () => {
    for (const phase of PHASES) {
      const voices = { interviewer: [{ from: 80_000, to: null }], candidate: [] }
      expect(render(phase, voices)).not.toMatch(/['’–—]|&#x27;/)
    }
  })
})
