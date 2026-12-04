// Text set the way print sets it, for words the page shows but did not write itself.

/**
 * Where a single mark can open: at the start, or after a space, a bracket, a slash, a dash or a
 * double quote.
 */
const BEFORE = String.raw`(^|[\s([{/"“\u2013\u2014])`

/**
 * A word cut short at its start, as speech is written down: ’cause, ’cos, ’em, ’til, ’tis, ’twas,
 * ’bout, the ’90s. A word with a mark right after it ('cause') is a quoted word instead. ’round is
 * left off: a grader is likelier to quote a phrase that opens on round ('round trips') than a
 * candidate is to say round for around.
 */
const CUT_WORD = String.raw`(?:cause|cos|em|til|tis|twas|bout|\p{N}0s)(?![\p{L}\p{N}'])`

/** What a pair holds: anything but a mark or a line break, or an apostrophe inside a word. */
const INSIDE = String.raw`(?:[^'\n]|'(?=[\p{L}\p{N}]))`

/** The mark that closes a pair: the next one with no letter or figure right after it. */
const CLOSE = String.raw`'(?![\p{L}\p{N}])`

/**
 * The marks of a pair already set, while the pairs that open on a word cut short are found. Both
 * are noncharacters, which Unicode sets aside for a program's own use rather than for text. One
 * already in the text would come out as a quote mark.
 */
const SET_OPEN = '\uFDD0'
const SET_CLOSE = '\uFDD1'

/**
 * A pair of single quotes that opens neither on a word cut short nor on the n of rock 'n' roll: a
 * mark after BEFORE with anything but a space or another mark right after it ('we', '$2M saved',
 * '...and it went well'), and the next mark that closes. An apostrophe inside the pair ('let's go')
 * never closes it.
 */
const PAIR = new RegExp(
  String.raw`${BEFORE}'(?!${CUT_WORD}|n')(?=[^\s'’])(${INSIDE}*?)${CLOSE}`,
  'giu',
)

/** A whole pair already set. */
const SET_PAIR = String.raw`${SET_OPEN}[^${SET_OPEN}${SET_CLOSE}\n]*${SET_CLOSE}`

/**
 * What a pair that opens on a word cut short holds: what INSIDE holds, and a whole pair already
 * set, but never one mark of such a pair.
 */
const CUT_INSIDE = String.raw`(?:${SET_PAIR}|[^'\n${SET_OPEN}${SET_CLOSE}]|'(?=[\p{L}\p{N}]))`

/**
 * A pair that opens on a word cut short ('cause it was faster', 'til Friday'), when its closing
 * mark follows no s: after an s that mark is likelier a plural's apostrophe ("'cause the engineers'
 * tests"), and the word is cut short, not quoted. Its last character is not one mark of a pair
 * already set either, so it never crosses one: a word cut short inside a quote cannot take the
 * closing mark of a later quote ("'I told 'em it was done' and 'cause it broke'"), or the mark
 * right after its own quote's ("'I told 'em we were talkin''").
 */
const CUT_PAIR = new RegExp(
  String.raw`${BEFORE}'(?=${CUT_WORD})(${CUT_INSIDE}*?[^s'\n${SET_OPEN}${SET_CLOSE}])${CLOSE}`,
  'giu',
)

/**
 * `text` with typewriter marks set as print sets them. Pairs of single quotes are set as ‘ ’, the
 * ones that open on a word cut short last, so they never cross a pair already set: in "'I told 'em
 * it was done' and 'cause it broke'", ’em stays an apostrophe. Every straight ' left is an
 * apostrophe ’: a word cut short that opens no pair (’cause, rock ’n’ roll), the team’s, the 90’s.
 * A pair of straight double quotes on one line is set as “ ”. The words do not change. Speech to
 * text and the grader both write the straight marks, and the grader quotes a phrase in single
 * marks, as the rubric it reads does. Some cases still come out wrong. A year cut short to two
 * figures ('19) cannot be told from a quoted figure ('19 engineers'), so it can open a pair, and so
 * can round cut short ('round the clients' offices). A word cut short opens a pair that runs to the
 * next closing mark it can take, so it does when it stands bare before a quote that opens on one
 * ("the '90s and 'til Friday'") or that holds a word cut short at its end ("the '90s and 'we were
 * goin' crazy'"), or before a word cut short at its end ('cause we were goin' crazy). A quoted
 * phrase that opens on a word cut short and ends on an s ('cause of the tests') is set as that
 * word, cut short.
 */
export function curlQuotes(text: string): string {
  return text
    .replace(PAIR, `$1${SET_OPEN}$2${SET_CLOSE}`)
    .replace(CUT_PAIR, '$1‘$2’')
    .replaceAll(SET_OPEN, '‘')
    .replaceAll(SET_CLOSE, '’')
    .replace(/'/g, '’')
    .replace(/"([^"\n]*)"/g, '“$1”')
}

/**
 * `text` set by curlQuotes for a page that sets it inside its own double marks, as the report sets
 * a quote: a double pair inside becomes a single one, the way print nests one quotation in another
 * (“we called it ‘the big switch’”).
 */
export function curlNested(text: string): string {
  return curlQuotes(text).replace(/“/g, '‘').replace(/”/g, '’')
}

/** The longest pair of words kept on one line, in characters. */
const MAX_TIED = 20

/**
 * `text` split before its last two words, as `[rest, pair]`, so a page can keep the pair on one
 * line where it has room, and a text that wraps there ends on two words, not one. Null when there
 * is no pair, or when the pair is longer than MAX_TIED characters. A run of spaces inside the pair
 * becomes one space.
 */
export function splitLastWords(text: string): [string, string] | null {
  const last = /(\S+)\s+(\S+)$/.exec(text)
  if (last === null || last[1].length + 1 + last[2].length > MAX_TIED) return null
  return [text.slice(0, last.index), `${last[1]} ${last[2]}`]
}
