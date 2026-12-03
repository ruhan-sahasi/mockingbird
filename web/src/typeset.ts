// Text set the way print sets it, for words the page shows but did not write itself.

/** The longest pair of words tied together, in characters, so a pair always fits a phone's line. */
const MAX_TIED = 20

/**
 * `text` with its last two words joined by a no-break space, so when it wraps its last word never
 * sits alone on a line. A pair longer than MAX_TIED characters is left free.
 */
export function tieLastWords(text: string): string {
  const last = /(\S+)\s+(\S+)$/.exec(text)
  if (last === null || last[1].length + 1 + last[2].length > MAX_TIED) return text
  return `${text.slice(0, last.index)}${last[1]} ${last[2]}`
}
