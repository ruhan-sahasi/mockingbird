# Mockingbird web: visual design

The look of the four pages (landing, interview, report, stats). It was written down before the
build so each commit could be checked against one plan, then revised after two design reviews, and
it now describes what was built. The copy, routes and behavior of the app stay as they were except
where this says otherwise.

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
   candidate's own words are the only thing set in a serif, upright, at one size on every page.
   Each device does one job: the serif says whose voice it is, the quotation marks say it is
   verbatim, and the yellow says it is evidence.
2. **Evidence is highlighted, like a reviewer marking a transcript.** One pale yellow sits behind
   the candidate's quoted words. It is the only color, and it means one thing: words you said that
   earned a score. It is not a brand color, so nothing else wears it: not the tab icon, not text
   selection.
3. **A transcript, not a dashboard.** Who is speaking, or which part is being scored, hangs in a
   narrow margin column, the way speaker names hang in a transcript. The content runs in one
   readable column. No cards, no shadows, no gradients.
4. **One memorable thing per page:** the marked example exchange on the landing page, the two lane
   tape on the interview page, the highlighted quotes in the report, the time bar on the stats
   page. Everything around it stays quiet.
5. **Show what is really happening.** During a call the page follows the mic and the speakers,
   not timers, so a dead mic looks dead.
6. **Nothing moves on its own.** Nothing fades, slides, sweeps, breathes or pulses. The tape grows
   because the call does.

## Color

From the Northern Mockingbird: cool grey plumage, charcoal wings, white wing patches, a pale yellow
eye. The greys lean a little blue, never warm, so the page never reads as cream.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#e9edf0` | `#191c1e` | page background, a cool feather grey |
| `--ink` | `#1b1f22` | `#e6eaed` | text, buttons, focus rings, filled marks, the tape |
| `--slate` | `#5d646a` | `#9ea6ab` | secondary text, the tape's remaining track |
| `--mid` | `#81878c` | `#676d71` | empty score steps |
| `--rule` | `#d4d8db` | `#33383c` | lines between table rows and, in one column, report items |
| `--iris` | `#f2d35b` | `#776014` | the highlight behind evidence, and nothing else |
| `--wing` | `#ffffff` | `#22262a` | the consent checkbox face |

Contrast (WCAG): ink on paper 14.1 (dark 14.2); slate on paper 5.1 (dark 6.9); paper on the ink
button 14.1; ink on iris 11.3 (dark 5.0); mid on paper 3.1 (dark 3.3). Rule is never used for
anything a reader must see to understand the page. The dark iris is the light one dimmed, as a
solid color, not mixed into the paper, which had turned it khaki.

Interactive color is ink, not a brand hue: the Start button is a charcoal slab with paper text.
Links are ink with a 1px slate underline set 0.28em below the text, clear of the descenders (p, q
and y reach 0.19em, g 0.2em); pointing at one turns the line ink and 2px.

## Type

- **Schibsted Grotesk** (variable, 400 to 900): the interface and the interviewer. Page titles at
  600, the example question at 500, text at 400. Titles and the question lines (the example's and
  the report's) are tracked -0.01em, and nothing is set tight and bold as a display headline.
  Tabular figures for every number that changes or lines up (times, scores, ms), except the
  countdown's colon.
- **Newsreader** (variable, weight axis only, upright): the candidate's words only. Its words are
  only ever set at one size, so it loads without optical sizes or an italic (58 KB for Latin). Its
  figures are tabular by default, so it sets proportional figures: speech to text writes numbers
  as figures, and tabular ones open a gap around every 1 in running text.
  `font-synthesis: none`, so a missing face shows instead of being faked.

Both are self-hosted through fontsource, as before: no third-party font service.

On a dark ground, the whole dark page and the label of the light page's ink button, text is drawn
without macOS stem darkening (`-webkit-font-smoothing: antialiased`,
`-moz-osx-font-smoothing: grayscale`): light text glows into the dark, and with the darkening the
dark page read a weight heavier than the light one. The dark page's ink button keeps the system's
smoothing, since its label is dark on light. Other systems ignore both properties.

Scale at an 18px root (the classic 16, 18, 21, 24, 36 steps, plus 27 for the serif): 0.889rem (16px)
for notes, hints and captions; 1rem for text, speaker names and item names; 1.167rem (21px) for the
wordmark and messages; 1.333rem (24px) for the interviewer's questions and the live call's status
line and countdown; 1.5rem (27px) for the candidate's words; 2rem (36px) for page titles. The
candidate's words are a size up because Newsreader's lowercase is a fifth shorter than Schibsted's
(x-heights 0.426em and 0.527em): at one nominal size the answer read a size below the question, and
set a size up the two voices look like one size. Body line height 1.55 in the grotesk and 1.4 in the
serif. Headings use `text-wrap: balance` and paragraphs `text-wrap: pretty`. Lines that are read as
one unit are balanced too, so they come out about even rather than a full line over a short one: the
example question, the report's quotes, the stats row names and what the report page says while
there is no report. Balancing evens lengths; it does not look for phrases.
Both quote marks hang outside the column, the opening one by a negative indent and
the closing one in a box as wide as the mark, with a negative margin as wide, so it takes no room on
the line: a quote never wraps just to make room for its closing mark, and a word broken to fit never
leaves that mark alone on a line. On a full line the closing mark reaches 0.41em into the page's
margin, or 0.54em after an f: there the box starts 0.133em after the letter, the space Newsreader's
own kerning sets between f and a closing quote, which a box of its own would lose, so the mark
clears the f's hook. The box covers the mark, so a selection dragged past the end of a quote takes
the mark with it. Being a box has two costs: Chrome's find does not match text that runs into the
closing mark, and an editor that keeps the styles of pasted text keeps the box, so words typed right
after a pasted quote can stack inside it. The box sets its own color, the one it would inherit, so a
quote copied from the dark page into such an editor keeps its closing mark light rather than taking
the browser's black for marked text. A quote's last two words stay on one line with the closing mark
when they come to 20 characters or fewer, wherever the window is 22em (352px) or wider. The column
there is 307px, or 290px beside a classic scroll bar, and holds the widest real pairs, which run
about 287px at 27px ("commonwealth members"). Narrower, as on a zoomed phone, the pair wraps like
any words, so there a quote can end on one word. The closing mark goes inside the tie, so no line
can break before it. Placed after the tie, it can sit alone on the next line in Safari, which lets
the tied words run up to about 6px past the column. The tied words are their own piece of highlight
for the same reason: inside one highlight with the words before them, they run past the column in
Safari the same way. A word longer than the column breaks rather than running past it. "I wrote" and
"with it" in the example's highlight are joined by no-break spaces, short enough to fit anywhere, so
the example's band never starts or ends on one stray word, even where balancing is not supported.
In the stats notes a figure and its unit symbol (1.5 s, 1 s, 300 ms) are joined by a no-break
space, so a line never opens on a unit. The table cells never wrap, and the time bar caption keeps
a plain space, since tied it breaks as "Sum of the five hop / medians" at 300 to 320px.

## Layout

A margin grid. On screens 49.5em and wider a page is two columns: a 9rem margin for labels and a
main column of at most 36rem, 2rem apart. The block is centered, so the text column sits right of
center, with the labels hanging to its left. On a screen narrower than that it is one column, at
most the same 36rem and centered, so no line runs longer than it does beside the margin, and each
label sits above its content; a printed page keeps both columns (see Print). A media query measures
in the browser's own text size, not the page's 18px, so 49.5em is 792px at the default size: where
the margin, the gutter and a 30rem main column still fit. The queries use range syntax, so 792px
matches exactly one layout on screen; paper always takes the margin grid.

```
Mockingbird

label        content content content content
label        content content content
             content with no label
```

Every label shares the first baseline of the content beside it (the rows are a subgrid with
`align-items: baseline`), so a 16px label and a 24px line still sit on one line. Page padding is
2rem at the top, 1.25rem at the sides and 5rem at the bottom, and none in print, where the sheet's
16mm by 18mm margins frame the page. On screens 780px tall or less, from 49.5em wide, the top
padding is 1.25rem on every page, not only the landing, so the wordmark stays in one place (its
baseline at 42.5px) as the landing closes up. The wordmark and page titles start at the left edge of
the margin column.

### Landing

```
Mockingbird

              An example exchange
Interviewer   Tell me about a time you changed
              how your team did something.
Candidate     "So our releases kept slipping, and I, I asked the team for
              two weeks to try smaller ones. I wrote the checklist   <- last sentence highlighted
Action, 3 of 4 |||| myself and ran the first four releases with it."

              A practice behavioral interview you answer out loud: an interviewer
              asks about your past work and follows up on what you say, then a
              grader scores your answer with quotes from it.
              Use headphones. Through speakers, the interviewer hears itself and
              cuts its own lines short.

              [ ] Your voice is recorded and sent to Vapi and Claude to run and grade ...
              [ Start the interview ]   Your browser will ask to use your microphone.
```

- The example is a `figure` whose visible `figcaption` (1rem, slate) says "An example exchange",
  so it cannot be mistaken for a live question. The speakers are "Interviewer" and "Candidate",
  not "You", in the margin at 1rem 600 ink.
- The question is not one in `server/data/questions.yaml`, so the example never answers a
  question a visitor is then asked. A test reads the bank and checks this.
- The two voices look like one size, like a printed interview: the question in the grotesk at
  1.333rem 500, line height 1.3, and the answer in Newsreader a size up, at 1.5rem and line height
  1.4, with its opening quote hung by its measured width (0.41em) and its closing quote hung past
  its last word (see Type). The answer reads as spoken, false start and all; the highlighted
  sentence stays clean, so the example shows the grader picking out the line that counts.
- The grader's note, "Action, 3 of 4" in small slate with the report's four score steps after it,
  sits in the margin level with the answer's last line, beside the sentence it scores. Its line box
  is the answer's line height and sits on the answer's last line, so the two baselines meet. In one
  column it follows the answer.
- Order: example, description (1rem), headphones note (slate), consent, Start with its hint. The
  bottom of Start is at 702px, above the fold at 1440 by 790. On screens 780px tall or less the
  gaps close up and it is at 643px, in view on a 1366 by 768 laptop, whose browser shows about
  657px of page.
- On a phone, the laptop message comes directly under the wordmark, before the example, and
  there is no consent or Start. A limit message takes the place of the consent and Start block.

### Interview

```
Mockingbird

             The interviewer is speaking                      3:42 left

Interviewer  ####  ######      ###  #|
             =========================|-----------------------------|
You                ##########     #####|
                                      ^ playhead
             [ End interview ]   You can talk over the interviewer. It stops and listens.
```

- **Status line**, 1.333rem, words only: "The interviewer is speaking", "Listening", or a waiting
  sentence. There is no dot, ring or pulse.
- **The countdown** sits at the right of the status line, on its baseline, over the tape's end:
  "3:42" at 1.333rem 500 in tabular figures, then "left" in slate. The colon is set apart with
  normal figures, so it keeps its own width instead of a figure's, and sits 0.09em higher, centered
  on the figures. It keeps `role="timer"` and `aria-live="off"`. The longest live status and the
  longest time left ("20:00 left") need about 442px side by side, and before the call is live the
  head says "Allow the microphone when your browser asks.", about 529px on one line: about 591px
  of window with the page's sides and a classic 17px scroll bar. So below 38em (608px) the time
  always takes its own line, at the right over the tape's end, and the head keeps room for two
  lines whatever the status says. Below 23em (368px) the status line keeps room for two lines and
  the head for three: the mic sentence takes three below about 324px (341px beside a classic
  scroll bar), and the longest live status two below about 350px (367px). Either way the tape and
  End stay still as the wording changes, from the mic prompt to the end of the call, and nothing
  moves when the call goes live. Below about 257px the mic sentence takes four lines, more than
  the head keeps, far under the 320px a zoomed page is tested at.
- **The tape**: the whole interview, left to right, scaled from the call's own cap (`cap_s`, 300 s
  for the demo and 1200 s for a full interview). The part already played is a 2px ink line; the rest
  is a 1px slate line along its bottom edge, so it lands on whole pixels, ending in an ink tick at
  the cap. A 1px slate tick stands 0.15rem above and below the line at each whole minute inside the
  cap, the least ink that makes the line read as time, so a turn's length reads against the clock;
  over the played part only its ends show. The ticks come with the playhead and the countdown when
  the call goes live, the first phase that hands the page the cap. The interviewer's turns are ink
  blocks in a 1.5rem lane above the line and the candidate's are ink blocks in a lane below it:
  which lane a block is in already says whose it is. Lane names, "Interviewer" and "You", hang in
  the margin at 1rem 600, centered on their lanes. In one column they stay beside their lanes, at
  the start of each, rather than above.
- **The playhead** is a 2px ink line through both lanes and 0.5rem past them, at now, so it reads
  as the pen and not as the edge of the turn it is drawing. A turn still going ends at the
  playhead and is drawn at least 0.375rem wide, so a lane answers the moment its voice starts,
  even on a 20 minute call where a second is under a pixel. A finished turn is at least 2px wide.
  An empty lower lane while you talk means the mic is not hearing you.
- The tape is `aria-hidden`. In words, the status line says who has the floor and the countdown
  how long is left, and a visually hidden sentence says whether the mic has heard the candidate
  yet: "The mic has not heard you yet." or "The mic has heard you." It is not a live region, so a
  screen reader finds it when it looks, and is not interrupted by it at every turn. Under
  `forced-colors: active` the tape is drawn in the system's text color.
- **Honest status.** The player says the interviewer stopped after 0.4 s of quiet, which would flip
  the status to "Listening" between two sentences of one reply and cue the candidate to start.
  So, in the view and the tape only (turn timing keeps the raw events): "The interviewer is
  speaking" holds for 1.2 s after its audio stops, and a voice's turns less than 1.2 s apart are
  drawn as one. A cut-in is not a pause: when the candidate talks over the interviewer, the
  server cuts its reply off and says so, and the page ends the interviewer's turn there, says
  "Listening" at once, and never joins that turn to the next. Until the interviewer has first
  spoken, the status still says "Calling the interviewer…", even though the clock has started
  with the call's audio.
- The candidate's speech comes from the mic's VAD, which the session already runs for turn timing.
  The session passes it on as an event, backdated the way timing backdates it.
- A visually hidden h1 says "Interview in progress". After a failure the h1 is shown as the
  page's title, 2rem 600 across both columns as on the report's dead ends: "Interview ended" when
  the call went live and left a report, and "Interview not started" when it never did. The tab
  title follows it.

### Waiting and failure

- Waiting phases (mic, starting, calling, ending) keep the live call's frame: the status line in
  words over the tape, with nothing that moves. Until the call is live the tape is drawn empty: its
  lane names, its empty lanes, and the track to the cap, with no playhead and no time left. Once
  End is pressed it holds as it stood, with no playhead or countdown, so the last thing on the
  page is the interview itself. While the browser is asking for the mic, "Back to the first page"
  sits under the tape, since nothing has started yet. From the moment the interviewer is being
  called, End interview and its note sit there, where they stay once the call is live.
- A failure shows the page title, then its message 2rem under it at 1.167rem in the main column,
  as the report's dead ends do (title and message baselines at 141.9 and 209.3px at 1280 on
  both). When the call left a report, "See the report" is the charcoal button and "Back to the
  first page" a plain link under it. The tab title changes to "Interview ended, Mockingbird", or
  "Interview not started, Mockingbird" when no call went live.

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

- The title is 2rem 600. Each question opens with a 1px ink rule across both columns and 4rem
  above it, its number in the margin and its text at 1.333rem 600.
- Item name (1rem 600) and score hang in the margin: the name on the baseline of the rationale's
  first line, and the score one line under it, at the rationale's line height, so where the
  rationale wraps the score sits on its second baseline. The score is "3 of 4" in words, the
  numeral at 1.167rem 600 ink in tabular figures and "of 4" small in slate, then four upright
  marks as tall as the capitals of "of 4" (0.3em by 0.7em, 0.15em apart, the width and gap
  rounded to whole pixels where the browser has `round()`, so all four snap alike on a 1x
  screen), standing on its baseline: scored marks ink, the rest `--mid`.
  The marks are `aria-hidden`; the words carry the score.
- Quotes are Newsreader at 1.5rem, line height 1.4, 0.75rem apart, each on the highlight, so the
  candidate's voice has the same size as on the landing page. The opening quote mark hangs by its
  measured width, in its own positioned span: the highlight reaches 0.1em back into it, and a
  positioned element paints after the highlight, so the mark stays on top. The closing mark hangs
  past the last word in a box that takes no room on the line. A quote's words are one `mark`
  element, drawn as pieces of highlight. When the last two words are tied, they are a piece of their
  own, with the closing mark after them in the tie, and the pieces meet with no seam (see Type).
- 2rem between items. In one column a 1px `--rule` line also separates items, since the labels no
  longer hang. There an item's name and its score share one line, the score 0.75rem after the name
  and on its baseline, as the landing's note sets "Action, 3 of 4"; where the two do not fit, the
  score wraps under the name.
- Status pages (looking, grading, not found, no answers, grading failed) show one sentence. The
  waiting ones already say the page updates by itself, so they need no moving sign of life. When
  a check fails while the page waits, a hint under the sentence says "The server did not answer
  the last check. Still trying." The three dead ends (not found, no answers, grading failed) end
  with "Back to the first page".
- A graded report closes the way each question opens: an ink rule across both columns, 4rem under
  the last question, then "Back to the first page" under it. Without it the last question ran off
  into the empty page, and the reader could not tell the end of the report from more still loading
  below, nor find the way on but the wordmark at the top.
- What the page says while there is no report is one live region (`role="status"`), there from
  the first paint and the same shape until the report comes, so each change to it is read out:
  the sentence, and the failed check (which is the notice itself before the server has answered
  at all). The way back sits outside it, so only the sentence is read.
- When the graded report arrives on a page that was waiting for it (grading, still looking, or
  after a failed check), focus moves to its lede, so a screen reader hears that the report is
  ready. A report already graded when the page first asks takes no focus of its own.

### Stats

```
Mockingbird

Latency
             46 interviewer replies traced in the last 7 days.

Measured in  Measure                       Median   95th percentile   Turns measured
the browser  ---------------------------------------------------------------------
             End of speech to ...         1420 ms           2310 ms               41

Server hops  Hop                                                              Median
             ---------------------------------------------------------------------
          1  Last candidate speech at the server to brain request             913 ms
          2  ...

             Sum of the five hop medians: 1801 ms
             =========================== =========== | ========== ===
                          1                   2            4       5
```

- Each table's name is an h2 in the margin, level with its column heads, and the table points to
  it with `aria-labelledby`. On a wide screen the column heads stay on one line, so the row has
  one baseline for the name to sit on.
- Tables are set in tabular figures, numbers right aligned, a 1px ink line under the column heads
  and a 1px `--rule` line under every row.
- The five server hops happen in order, so they are numbered 1 to 5 in slate, hanging in the
  gutter (by CSS counters, so the row text stays as it is). In one column the numbers move inside
  the row and the hop names hang clear of them.
- Under the hops table, one bar shows where the time goes: each hop's median, in hop order, as an
  ink part 1rem tall, 2px of paper between parts, square at both ends like the tape's blocks, each
  part at least 2px wide. Each hop's number sits centered under its part, hidden (by a container
  query) when the part is narrower than 1.25rem; the table has every number. The bar works from the
  medians as the table shows them, whole ms, so its caption, "Sum of the five hop medians: 1801 ms",
  is the sum of the column above it. Medians come from different turns and need not add up to any
  one reply, so the caption says only what the bar is. A hop that rounds to 0 ms has no part, and
  the others keep their numbers. No bar is drawn while any hop is n/a. The bar is `aria-hidden`; its
  caption is read.
- On a phone the tables drop to small type and the four-column table's row names may hyphenate, with
  at least three letters on each side of the hyphen (`hyphenate-limit-chars: 6 3 3`, and Safari's
  prefixed limits), so four columns need 311px, which a 360px phone has (315px inside the page's
  sides). Anything narrower scrolls the table sideways in its own box, not the page. While it does,
  the box is a region named by the table's heading and in the tab order, so a keyboard can scroll
  it. When the table fits, it is neither.

### Print

A report or the stats, printed or saved as a PDF, is set like the page on white paper, in the
light colors whatever the system's scheme. The margin grid is kept, a size down: the root is 87.5%
(text at 10.5pt, the candidate's words at 15.75pt), so the margin, gutter and column come to 658px,
about an A4 page's width inside its 16mm by 18mm margins. The page prints as blocks, each band its
own grid on the same columns, because Chrome does not move a subgrid's later rows down when a box
in an earlier one moves to the next page. A browser prints no backgrounds unless asked, so the
highlight, the score steps, the time bar and the tape ask for exact colors. On paper the
highlight's band is one solid color placed on the same 18% to 92% of the line, since Safari writes
the screen gradient's transparent ends into a PDF as black bars. No item, stats table, time bar or
note is split across two pages, and a question's number and text and a table's name stay with what
follows them. Safari is the exception: it does not break pages inside a grid, so it can still cut
an item, now and then through a line, as it did before the page was set for paper. The report closes with its ink rule drawn 4rem under the last item,
so it moves with that item and never starts a page alone; the way back, a link with nowhere to go
on paper, is left off, and so are focus rings. In Chrome the gallery report prints on 2 pages on
A4 and on Letter, a six-question report on 5 (A4) or 6 (Letter), and the stats on 1. The landing
and the interview are not set for paper, but a button prints as it looks: the ink button asks for
exact colors too, since without its fill its label, the color of the paper, would print white on
white.

## Components

- **Wordmark:** "Mockingbird" in the grotesk at 600, 1.167rem, normal tracking. On the landing
  page it is the h1. Elsewhere it links to the first page, except during a call.
- **Favicon:** the interview page's tape in miniature: the interviewer's block above a line, the
  candidate's below it, in ink, with no tile and no yellow. Every edge is on an even unit, so it
  stays sharp at 16px, and it switches to the light ink on a dark tab bar.
- **Home-screen icon:** the same tape at 4.5px a unit on a 180px square of the light paper
  (`apple-touch-icon.png`), since a home-screen icon must be opaque. Every edge is on a multiple of
  3px (centered across, 1.5px above center), so it stays sharp at 180px and at the 120px a 2x phone
  shows. iOS rounds its corners; nothing is drawn around the mark.
- **Button:** charcoal slab, paper text, 600, line height 1.25, a 2px corner, padding 0.85rem by
  1.5rem. Pointing at it underlines its label (1px, 0.28em below), the way links answer; the fill
  does not change and nothing fades. Active presses 1px. On a touch screen a press shows the
  pointing state; the browser's tap box is off. Disabled is transparent with a 2px slate ring, slate
  text and a not-allowed cursor, so it still reads as the page's button. The quiet button (End
  interview) is transparent with a 2px ink ring. Every ring is drawn inside, so a button keeps its
  size when it changes state.
- **Checkbox:** the native input with `appearance: none`, 1.111rem, a 2px inside ink ring, a 2px
  corner and the wing face; checked is an ink square with a paper tick drawn with `::before`. It
  sits centered on the first line of the consent text. The global focus ring lands on the input
  itself. Under `forced-colors: active` it falls back to the native checkbox.
- **Focus:** a 3px ink outline 3px out, everywhere. Elements focused by code (`tabindex="-1"`)
  show no ring unless the keyboard brought focus there.
- **Highlight:** a `highlight` class, drawn the same wherever it is: on the landing's `mark` itself,
  and on the pieces inside each report quote's `mark`, which stays one element so a screen reader
  names it once. The fill runs from a little above the x-height to just below the baseline, like a
  marker stroke, not a full box, and reaches 0.1em past the first and last letter. Quotes that wrap
  keep it on every line, each line its own stroke (`box-decoration-break: clone`). It is there from
  the first paint.

## Motion

Nothing animates. The tape grows and the playhead moves because the call goes on, every 250ms;
that is data, not decoration, so it stays with `prefers-reduced-motion: reduce`. A button moves
down 1px while pressed. Nothing fades, slides, sweeps, breathes or pulses, on load or after.
Touch browsers draw no tap box of their own (`-webkit-tap-highlight-color: transparent`): it was a
second color, and it faded. A tap shows the states pointing does.

## Accessibility

- Every page has an h1, and after each page change focus moves to it (not on first load), so a
  screen reader announces the new page. A limit redirect focuses the limit message instead.
- Each page sets the tab title: "Mockingbird", "Interview in progress, Mockingbird", "Interview
  ended, Mockingbird", "Interview not started, Mockingbird", "Your report, Mockingbird",
  "Latency, Mockingbird".
- The Start button is described by its hint (`aria-describedby`).
- During a call, a visually hidden sentence says whether the mic has heard the candidate.
- While the report is on its way, its status is one live region, and the report takes focus when
  it arrives.
- The stats tables are named by their margin headings, and a table too wide for the screen can be
  scrolled from the keyboard.
- Text is 4.5:1 or better against what it sits on, and every UI part a reader needs is 3:1 or
  better. The highlight band is not held to 3:1 against the paper: it is a fill behind text
  (1.25:1 against the paper in light, 2.83:1 in dark), the text on it is 11.3:1 (5.0:1 in dark),
  and it still shows in grayscale. In the report it is never the only sign, since the same words
  are also quoted, in the serif, in a list named "What you said". On the landing example it is
  the only mark of the scored sentence, a cost recorded under Calls made after review.
- Under `forced-colors: active` the checkbox is native; the tape, the time bar and the score steps
  use the system's text color (an empty step is outlined in it); the highlight uses the system's
  `Mark` and `MarkText`, and the quote marks either side of it the system's text color, as the
  system draws them; and buttons, whose fill the system drops, get a 2px `ButtonText` border
  (`GrayText` when disabled).

## Copy

Unchanged except the example exchange and its note, the tab titles, the interview heading
("Interview in progress", visually hidden, and "Interview ended" or "Interview not started", shown
as the page title after a failure), the lane names "Interviewer" and "You", the mic sentences
("The mic has not heard you yet." and "The mic has heard you."), the countdown's "left", the time
bar caption, and "Back to the first page" while the browser asks for the mic, on the report dead
ends and at the end of a graded report. New copy has no em or
en dashes and no apostrophes. The apostrophes in the existing copy are set as ’, and so are the
straight marks in what the server sends (the questions, the grader's reasons and the quotes). A pair
of single quotes becomes ‘ ’ (the grader quotes a phrase in single marks, as the rubric it reads
does). A word cut short at its start (’cause, ’cos, ’em, ’til, ’tis, ’twas, ’bout, the ’90s) opens a
pair only after every other pair is set, never across one, and only when the closing mark follows no
s, since after an s that mark is likelier the apostrophe of a plural (’cause the engineers’ tests).
’round is left off the list: a grader is likelier to quote a phrase that opens on round ('round
trips') than a candidate is to say round for around. Every straight ' left becomes the apostrophe ’
(the team’s, rock ’n’ roll), and a pair of straight double quotes on one line becomes “ ”. Inside a
quote, which the page sets in its own double marks, a double pair becomes ‘ ’, as print nests one
quotation in another. So the most carefully set words on the page show no typewriter mark, except a
double quote with no partner on its line, which stays straight because which way it faces cannot be
told. A year cut short to two figures ('19) cannot be told from a quoted figure, so with a closing
mark later in the text it opens a pair, and so does round cut short ('round the clients' offices). A
word cut short opens a pair that runs to the next closing mark it can take, so it does when it
stands bare before a quote that opens on one (the '90s and 'til Friday') or that holds a word cut
short at its end (the '90s and 'we were goin' crazy'), or before a word cut short at its end ('cause
we were goin' crazy). A quoted phrase that opens on a word cut short and ends on an s ('cause of the
tests') is set as that word, cut short.

## What this avoids

A generic "clean, beautiful interview practice app" would likely use Inter or Geist on white, an
indigo or violet accent, a centered hero with a big headline over a gradient, three feature cards
with icons, rounded cards with soft shadows, a mic button with a glowing pulse, and a dashboard of
score cards with circular progress rings. Asked to avoid those, a generator lands on a second set
of defaults: a bold, tightly tracked headline over an italic serif, a highlighter sweeping in on
load, a pulsing status dot, a near-black UI-kit button with a 6px corner, a warm off-white page,
and a glyph in a rounded colored square for an icon.

This design uses a grotesk with character set at reading sizes, an upright serif tied to one
meaning, cool grey and one yellow with one meaning, a transcript excerpt where a slogan would go,
no cards, a two lane tape with a playhead instead of a glowing mic, scores set as a line of type in
the margin instead of rings, and nothing that moves on its own.

## Calls made after review

Two reviews (one looking for what reads as generated, one for craft) were folded in. Where they
disagreed, or where a finding was set aside, this is what was decided:

- **The candidate's lane is ink, not slate.** Which lane a block sits in already says whose turn it
  is, and the lane the candidate watches to check the mic should not be the faint one.
- **Text selection is the system's, not the yellow.** Selecting the interviewer's question is not
  evidence. The contrast problem a yellow selection had (slate text on it) goes with it.
- **Page titles are 2rem everywhere**, including the report and stats, not 2.667rem.
- **Tape lanes are 1.5rem**, between the 0.5rem blocks and 2rem lanes the two reviews proposed:
  strong enough to be the page's main thing, not so heavy that turns read as a barcode.
- **The dark highlight is `#776014`**, a step brighter than the `#6a5516` proposed, which still read
  brown; ink on it is 5.0:1.
- **The marker band keeps a stroke per line** (`clone`), with the 0.1em reach at each line's ends,
  rather than one sliced strip: it reads as each line marked by hand.
- **The checkbox tick stays a `::before`** on the `appearance: none` input rather than an SVG
  background per theme: it draws in every current browser, and forced colors fall back to the
  native box.

A code review of the build then looked at its logic, tests, accessibility and craft. Its fixes are
written into the sections above. One finding was decided rather than fixed:

- **The highlight stays pale.** One reviewer measured the band at 1.25:1 against the paper and
  asked for a stronger fill; another found it right as it is. It stays: it is a fill behind text,
  and the text on it is 11.3:1; it still shows in grayscale (L* 85 against the paper's 93.5); and
  in the report the same words are also quoted, in the serif, in a named list. On the landing
  example the band alone marks the scored sentence, so that is where this costs if it is wrong: a
  reader with no hue vision may not tell which sentence the note scores.
