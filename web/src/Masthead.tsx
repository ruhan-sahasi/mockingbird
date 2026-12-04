// The wordmark at the top of every page. On the first page it is the page's h1. Elsewhere it links
// back to the first page, except during an interview, where leaving the page ends the call, so
// there it is plain text.

import { LANDING_HASH } from './route'

type Props = {
  /** "link" back to the first page (the default), plain "text", or the page's "heading". */
  as?: 'link' | 'text' | 'heading'
}

export default function Masthead({ as = 'link' }: Props) {
  return (
    <header className="masthead wide">
      {as === 'heading' ? (
        <h1 className="wordmark" tabIndex={-1}>
          Mockingbird
        </h1>
      ) : as === 'link' ? (
        <a className="wordmark" href={LANDING_HASH}>
          Mockingbird
        </a>
      ) : (
        <span className="wordmark">Mockingbird</span>
      )}
    </header>
  )
}
