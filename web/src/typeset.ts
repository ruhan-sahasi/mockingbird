// Text set the way print sets it, for words the page shows but did not write itself.

/**
 * A word cut short at its start, as speech is written down: ’cause, ’cos, ’em, ’til, ’tis, ’twas,
 * ’bout, rock ’n’ roll, the ’90s. Its mark is an apostrophe, set before pairs are found, so it
 * never opens one. A word with a mark right after it ('cause') is a quoted word instead. 'round is
 * left out, since a grader is likelier to quote 'round trip' than a candidate is to say 'round.
 */
const CUT_SHORT =
  /(^|[\s([{/"“\u2013\u2014])'(?=(?:cause|cos|em|til|tis|twas|bout|\p{N}0s)(?![\p{L}\p{N}'])|n')/giu

/**
 * A pair of single quotes: a mark at the start, or after a space, a bracket, a slash, a dash or a
 * double quote, with anything but a space or another mark right after it ('we', '$2M saved',
 * '...and it went well'), and the next mark that ends a word. An apostrophe inside the pair, as in
 * 'let's go', has a letter or figure right after it, so it never ends the pair.
 */
const SINGLE_PAIR =
  /(^|[\s([{/"“\u2013\u2014])'(?=[^\s'’])((?:[^'\n]|'(?=[\p{L}\p{N}]))*?)'(?![\p{L}\p{N}])/gu

/**
 * `text` with typewriter marks set as print sets them. A word cut short at its start gets its
 * apostrophe first (CUT_SHORT). Then a pair of single quotes is set as ‘ ’, every other straight '
 * as the apostrophe ’ (the team’s, the 90’s), and a pair of straight double quotes on one line as
 * “ ”. The words do not change. Speech to text and the grader both write the straight marks, and
 * the grader quotes a phrase in single marks, as the rubric it reads does. A year cut short to two
 * figures ('19) cannot be told from a quoted figure ('19 engineers'), so it can still open a pair.
 */
export function curlQuotes(text: string): string {
  return text
    .replace(CUT_SHORT, '$1’')
    .replace(SINGLE_PAIR, '$1‘$2’')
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
