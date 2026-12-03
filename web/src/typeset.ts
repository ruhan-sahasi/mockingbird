// Text set the way print sets it, for words the page shows but did not write itself.

/**
 * A pair of single quotes: a mark that opens a word (at the start, or after a space, a bracket, a
 * slash, a dash or a double quote) and the next mark that ends one. An apostrophe inside the pair,
 * as in 'let's go', has a letter or figure right after it, so it never ends the pair.
 */
const SINGLE_PAIR =
  /(^|[\s([{/"“\u2013\u2014])'(?=[\p{L}\p{N}])((?:[^'\n]|'(?=[\p{L}\p{N}]))*?)'(?![\p{L}\p{N}])/gu

/**
 * `text` with typewriter marks set as print sets them: a pair of single quotes as ‘ ’, every other
 * straight ' as the apostrophe ’ (the team’s, the 90’s, ’cause), and a pair of straight double
 * quotes as “ ”. The words do not change. Speech to text and the grader both write the straight
 * marks, and the grader quotes a phrase in single marks, as the rubric it reads does.
 */
export function curlQuotes(text: string): string {
  return text.replace(SINGLE_PAIR, '$1‘$2’').replace(/'/g, '’').replace(/"([^"\n]*)"/g, '“$1”')
}

/** The longest pair of words kept on one line, in characters. */
const MAX_TIED = 20

/**
 * `text` split before its last two words, as `[rest, pair]`, so a page can keep the pair on one
 * line and a text that wraps never ends on one word alone. Null when there is no pair, or when the
 * pair is longer than MAX_TIED characters. A run of spaces inside the pair becomes one space.
 */
export function splitLastWords(text: string): [string, string] | null {
  const last = /(\S+)\s+(\S+)$/.exec(text)
  if (last === null || last[1].length + 1 + last[2].length > MAX_TIED) return null
  return [text.slice(0, last.index), `${last[1]} ${last[2]}`]
}
