// Text set the way print sets it, for words the page shows but did not write itself.

/**
 * Where a single mark can open: at the start, or after a space, a bracket, a slash, a dash or a
 * double quote.
 */
const BEFORE = String.raw`(^|[\s([{/"“\u2013\u2014])`

/**
 * A word cut short at its start, as speech is written down: ’cause, ’cos, ’em, ’til, ’tis, ’twas,
 * ’bout, ’round, the ’90s. A word with a mark right after it ('cause') is a quoted word instead.
 */
const CUT_WORD = String.raw`(?:cause|cos|em|til|tis|twas|bout|round|\p{N}0s)(?![\p{L}\p{N}'])`

/** What a pair holds: anything but a mark or a line break, or an apostrophe inside a word. */
const INSIDE = String.raw`(?:[^'\n]|'(?=[\p{L}\p{N}]))`

/** The mark that closes a pair: the next one with no letter or figure right after it. */
const CLOSE = String.raw`'(?![\p{L}\p{N}])`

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

/**
 * A pair that opens on a word cut short ('cause it was faster', 'til Friday'), when its closing
 * mark follows no s: after an s that mark is likelier a plural's apostrophe ("'cause the engineers'
 * tests"), and the word is cut short, not quoted.
 */
const CUT_PAIR = new RegExp(
  String.raw`${BEFORE}'(?=${CUT_WORD})(${INSIDE}*?[^s'\n])${CLOSE}`,
  'giu',
)

/**
 * `text` with typewriter marks set as print sets them. Pairs of single quotes are set as ‘ ’, the
 * ones that open on a word cut short last, so such a word never takes the closing mark of a real
 * pair after it ("the '90s and 'legacy' code"). Every straight ' left is an apostrophe ’: a word
 * cut short that opens no pair (’cause, rock ’n’ roll), the team’s, the 90’s. A pair of straight
 * double quotes on one line is set as “ ”. The words do not change. Speech to text and the grader
 * both write the straight marks, and the grader quotes a phrase in single marks, as the rubric it
 * reads does. Some cases still come out wrong. A year cut short to two figures ('19) cannot be told
 * from a quoted figure ('19 engineers'), so it can open a pair, and so can a word cut short before
 * one cut short at its end ('cause we were goin' crazy). A quoted phrase that opens on a word cut
 * short and ends on an s ('cause of the tests') is set as that word, cut short.
 */
export function curlQuotes(text: string): string {
  return text
    .replace(PAIR, '$1‘$2’')
    .replace(CUT_PAIR, '$1‘$2’')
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
