// The wordmark at the top of every page but the first. It links back to the first page, except
// during an interview, where leaving the page ends the call, so there it is plain text.

import { LANDING_HASH } from './route'

export default function Masthead({ link = true }: { link?: boolean }) {
  return (
    <header className="masthead">
      {link ? (
        <a className="wordmark" href={LANDING_HASH}>
          Mockingbird
        </a>
      ) : (
        <span className="wordmark">Mockingbird</span>
      )}
    </header>
  )
}
