# Mockingbird web: visual design

The look of the four pages (landing, interview, report, stats), written down before it is built
so each commit can be checked against one plan. The copy, routes and behavior of the app stay as
they are except where this says otherwise.

## What it is for

Mockingbird is a practice behavioral interview you answer out loud. A voice interviewer asks about
past work and follows up. A grader then scores each answer from 1 to 4 on six parts of a strong
answer (situation, task, action, result, specificity, ownership). A score is shown only when the
candidate's own words back it, and those words are quoted under it. A fourth page shows latency.

The visitor is someone practicing for interviews, or an engineer or recruiter looking at the
project. The pages have two jobs: get the visitor talking, then show them honestly how their
answer held up, in their own words.

## Principles

1. **Two voices, two typefaces.** The interface and the interviewer speak in a grotesk. The
   candidate's own words are the only thing set in an italic serif, on every page.
2. **Evidence is highlighted, like a reviewer marking a transcript.** One pale yellow sits behind
   the candidate's quoted words. It is the only color, and it means one thing: words you said that
   earned a score. Text selection uses it too, because selecting is the same act of marking words.
3. **A transcript, not a dashboard.** Who is speaking, or which part is being scored, hangs in a
   narrow margin column, the way speaker names hang in a transcript. The content runs in one
   readable column. No cards, no shadows, no gradients.
4. **One memorable thing per page:** the example exchange on the landing page, the two lane tape
   on the interview page, the highlighted quotes in the report, the time bar on the stats page.
   Everything around it stays quiet.
5. **Show what is really happening.** During a call the page follows the mic and the speakers,
   not timers, so a dead mic looks dead.

## Color

From the Northern Mockingbird: grey plumage, charcoal wings, white wing patches, a pale yellow eye.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#f1f2ee` | `#1a1c1b` | page background, a cool feather grey (not cream) |
| `--ink` | `#1c1e1d` | `#e8eae5` | text, buttons, focus rings, filled marks |
| `--slate` | `#5b625e` | `#9ca39e` | secondary text, labels, the tape's remaining track |
| `--mid` | `#878d88` | `#636864` | empty meter steps, the candidate lane on the tape |
| `--rule` | `#d3d7d0` | `#343835` | lines between questions and table rows |
| `--iris` | `#f2d35b` | `#5b532e` | the highlight behind evidence, and selection |
| `--wing` | `#ffffff` | `#232624` | the consent checkbox face |

Contrast (WCAG): ink on paper 14.9 (dark 14.1); slate on paper 5.6 (dark 6.7); paper on the ink
button 14.9; ink on iris 11.4 (dark 6.4); mid on paper 3.0 in both. Rule is never used for
anything a reader must see to understand the page. In dark mode the highlight is a solid color
(iris at 30% over paper), so overlapping highlights never double up.

Interactive color is ink, not a brand hue: the Start button is a charcoal slab with paper text.
Links are ink with a 1px underline set 0.2em below the text.

## Type

- **Schibsted Grotesk** (variable, 400 to 900): the interface and the interviewer. Display sizes at
  600 to 700 with tracking from -0.02em to -0.03em; text at 400 with normal tracking. Tabular
  figures for every number that changes or lines up (times, scores, ms).
- **Newsreader italic** (variable, optical sizes 6 to 72): the candidate's words only. Optical
  sizing follows the font size, so a large quote and a small one are each drawn for their size.

Both are self-hosted through fontsource, as before: no third-party font service.

Scale at an 18px root (from the classic 14, 16, 18, 21, 24, 36, 48 scale): 0.889rem (16px) for
labels, hints and captions; 1rem for text; 1.167rem (21px) for ledes and messages; 1.333rem
(24px) for the live status and the example answer; 2rem (36px) for the countdown; 2.667rem
(48px) for page titles and the example question. Body line height 1.55 in the grotesk and 1.5 to
1.6 in the serif. Headings use `text-wrap: balance` and paragraphs `text-wrap: pretty`.

## Layout

A margin grid. On screens 44rem and wider a page is two columns: a 9rem margin for labels and a
main column of at most 36rem, 2rem apart. The block is centered, so the text column sits right of
center, with the labels hanging to its left. Under 44rem it is one column and each label sits
above its content.

```
Mockingbird

label        content content content content
label        content content content
             content with no label
```

Page padding is 2.5rem at the top and 1.25rem at the sides. The wordmark and page titles start at
the left edge of the margin column.

### Landing

```
Mockingbird

              An example exchange
Interviewer   Tell me about a time you changed
              how your team did something.

Candidate     "Our releases kept slipping, so I asked the team for two weeks
Action         to try smaller ones. I wrote the checklist myself and ran the
3 of 4 ||||    first four releases with it."    <- the last sentence is highlighted

              A practice behavioral interview you answer out loud. An interviewer asks
              about your past work and follows up on what you say, then a grader scores
              your answer with quotes from it.

              Use headphones. Through speakers, the interviewer hears itself and cuts
              its own lines short.

              [ ] Your voice is recorded and sent to Vapi and Claude to run and grade ...
              [ Start the interview ]   Your browser will ask to use your microphone.
```

- The example is a `figure` whose visible `figcaption` says "An example exchange", so it cannot
  be mistaken for a live question. The speakers are "Interviewer" and "Candidate", not "You".
- The question is not one in `server/data/questions.yaml`, so the example never answers a
  question a visitor is then asked. A test reads the bank and checks this.
- The question is set at `clamp(1.75rem, 1rem + 3vw, 2.667rem)` with line height 1.08, 600. The
  answer is Newsreader italic at 1.333rem. The sentence that earned the score is highlighted, and
  its score sits in the margin under the speaker label: "Action", "3 of 4" and the same ink meter
  the report uses.
- Order: example, description, headphones note, consent, Start with its hint. At 1440 by 790 the
  bottom of Start is above the fold.
- On a phone, the laptop message comes directly under the wordmark, before the example. A limit
  message takes the place of the consent and Start block.

### Interview

```
Mockingbird

             (o) The interviewer is speaking

Interviewer  ####  ######      ###
             ======================-------------------------|   3:42 left
You                ##########        ######

             [ End interview ]   You can talk over the interviewer. It stops and listens.
```

- **Status line**, 1.333rem, with a 0.75rem dot. While the interviewer speaks the dot is filled ink
  with a soft ink halo (ink at 15%, not yellow). While listening it is an ink ring, which fills and
  grows to 1.25 times its size only while the mic hears the candidate. Waiting phases show a slate
  ring that breathes.
- **The tape**: the whole interview, left to right, scaled from the call's own cap (`cap_s`, 300 s
  for the demo and 1200 s for a full interview). The part already played is a 2px ink line; the
  rest is a 1px slate line that ends in a 1rem ink tick at the cap. The interviewer's turns are ink
  blocks above the line and the candidate's are `--mid` blocks below it, so an empty lower lane
  while you talk means the mic is not hearing you. Lane labels hang in the margin. The tape is
  `aria-hidden`: the status line and the countdown say the same things in words.
- **The countdown** sits at the right end of the tape: "3:42" at 2rem 600 in tabular figures, then
  "left" in slate. It keeps `role="timer"` and `aria-live="off"`.
- **Honest status.** The player says the interviewer stopped after 0.4s of quiet, which would flip
  the status to "Listening" between two sentences of one reply and cue the candidate to start.
  So, in the view and the tape only (turn timing keeps the raw events): "The interviewer is
  speaking" holds for 1.2s after its audio stops, and turns less than 1.2s apart are drawn as one.
  Until the interviewer has first spoken, the status still says "Calling the interviewer…", even
  though the clock has started with the call's audio.
- The candidate's speech comes from the mic's VAD, which the session already runs for turn timing.
  The session passes it on as a new event, backdated the way timing backdates it.
- A visually hidden h1 says "Interview in progress".

### Waiting and failure

- Waiting phases (mic, starting, calling, ending) show the status line alone. While the browser is
  asking for the mic, "Back to the first page" is shown too, since nothing has started yet.
- A failure message is set at 1.167rem in the main column. When the call left a report, "See the
  report" is the charcoal button and "Back to the first page" a plain link under it. The tab title
  changes to "Interview ended, Mockingbird".

### Report

```
Mockingbird

Your report
             Each answer is scored from 1 to 4 on six parts of a strong answer. ...

-----------------------------------------------------------------------------
Question 1   Tell me about a time you got feedback you did not agree with.

Action       Several concrete steps, and it is clear which were the candidate's.
3 of 4 ||||  "I wrote the cutover plan myself"
             "I paired with the on-call engineer for the first two nights"

Task         The goal is implied, but the candidate never says what their own part was.
Not enough
evidence
```

- Item name (1rem 600) and score hang in the margin, top aligned with the first line of the
  rationale. The score is "3 of 4" in words with a four step meter beside it: filled steps ink,
  empty steps `--mid`. The meter is `aria-hidden`; the words carry the score.
- Quotes are Newsreader italic at 1.111rem, line height 1.5, 0.4rem apart, each on the highlight.
  The opening quote mark hangs outside the text column.
- 2rem between items. Between questions, 4rem and one `--rule` line across both columns. Under
  44rem, a 1px rule also separates items, since the labels no longer hang.
- Status pages (looking, grading, not found, no answers, grading failed) show one sentence. While
  something is still happening, the breathing dot comes with it. The three dead ends (not found,
  no answers, grading failed) end with "Back to the first page".
- When the graded report arrives on a page that was waiting, focus moves to its lede, so a screen
  reader hears that the report is ready.

### Stats

- Tables set in tabular figures, numbers right aligned, a 1px `--rule` line under every row.
- The five server hops happen in order, so they are numbered 1 to 5 (by CSS counters, so the row
  text stays as it is).
- Under the hops table, one bar shows where the time goes: each hop's median as a segment, ink
  segments separated by paper gaps, numbered 1 to 5 under the bar. Medians do not add up to a
  reply, so the caption says exactly what the bar is: "Sum of the five hop medians: 1800 ms".
  A number is hidden when its segment is narrower than 1.25rem; the table has every number. No bar
  is drawn when any hop is n/a. The bar is `aria-hidden`.

## Components

- **Wordmark:** "Mockingbird" in the grotesk at 700, 1.167rem, tracking -0.02em. On the landing
  page it is the h1. Elsewhere it links to the first page, except during a call.
- **Favicon:** an opening quote mark in ink on a yellow square: the candidate's words, highlighted.
- **Button:** charcoal slab, paper text, 600, radius 0.375rem, padding 0.85rem by 1.5rem. Hover
  darkens nothing and lifts nothing; it lightens the slab slightly toward slate. Active presses
  1px. Disabled is transparent with a 1.5px slate ring, slate text and a not-allowed cursor, so
  it still reads as the page's button. The quiet button (End interview) is transparent with a
  1.5px ink ring.
- **Checkbox:** the native input with `appearance: none`, 1.15rem, 1.5px ink border, wing face;
  checked is an ink square with a paper tick drawn with `::before`. The global focus ring lands on
  the input itself. Under `forced-colors: active` it falls back to the native checkbox.
- **Focus:** a 3px ink outline 3px out, everywhere. Elements focused by code (`tabindex="-1"`)
  show no ring unless the keyboard brought focus there.
- **Highlight:** `mark` elements and report quotes. The fill runs from a little above the x-height
  to just below the baseline, like a marker stroke, not a full box; quotes that wrap keep it on
  every line.

## Motion

Only these move: the highlight sweeping once behind the example answer on the landing page
(600ms, after 400ms, ease out), the breathing dot on waiting states, the dot growing while the
candidate speaks, the tape growing with time, and a 1px press on buttons. With
`prefers-reduced-motion: reduce` the highlight is simply there, nothing breathes, and the dot
fills without growing. Nothing fades or slides in on load.

## Accessibility

- Every page has an h1, and after each page change focus moves to it (not on first load), so a
  screen reader announces the new page. A limit redirect focuses the limit message instead.
- Each page sets the tab title: "Mockingbird", "Interview in progress, Mockingbird", "Interview
  ended, Mockingbird", "Your report, Mockingbird", "Latency, Mockingbird".
- The Start button is described by its hint (`aria-describedby`).
- Every color pair a reader needs is 4.5:1 or better for text and 3:1 for UI parts.

## Copy

Unchanged except the example exchange, the tab titles, the visually hidden interview heading, the
countdown's "left", the time bar caption, and "Back to the first page" on the report dead ends.
New copy has no em or en dashes and no apostrophes.

## What this avoids

A generic "clean, beautiful interview practice app" would likely use Inter or Geist on white, an
indigo or violet accent, a centered hero with a big headline over a gradient, three feature cards
with icons, rounded cards with soft shadows, a mic button with a glowing pulse, and a dashboard of
score cards with circular progress rings. This design uses a grotesk with character and an italic
serif tied to meaning, feather grey and one yellow with one meaning, a transcript excerpt where a
slogan would go, no cards, a two lane tape instead of a glowing mic, and scores in the margin
instead of rings.
