// The app's four pages, picked by the location hash (route.ts).
//
// The interview page opens only after the Start button, which is where consent is given. A
// reload, a typed #/interview or the Forward button lands on the first page instead, so the mic
// never turns on without a fresh Start. Those rules are screenFor and startHolds in route.ts.
//
// After each change of page (not on the first load) focus moves to the new page's start, so a
// screen reader announces it (page.ts).

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { LimitReason } from './api'
import { isPhone } from './device'
import { focusStart } from './page'
import Interview from './pages/Interview'
import Landing from './pages/Landing'
import Report from './pages/Report'
import Stats from './pages/Stats'
import {
  INTERVIEW_HASH,
  LANDING_HASH,
  parseRoute,
  reportHash,
  screenFor,
  startHolds,
} from './route'

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function currentHash(): string {
  return window.location.hash
}

export default function App() {
  const route = parseRoute(useSyncExternalStore(subscribe, currentHash))
  const [started, setStarted] = useState(false)
  const [limit, setLimit] = useState<LimitReason | null>(null)
  const [phone] = useState(() =>
    isPhone(navigator.userAgent, navigator.maxTouchPoints, window.innerWidth),
  )

  // Leaving the interview page uses up the Start that opened it.
  const lastPage = useRef(route.page)
  useEffect(() => {
    if (!startHolds(lastPage.current, route.page)) setStarted(false)
    lastPage.current = route.page
  }, [route.page])

  const screen = screenFor(route, started, phone)
  const blocked = screen.page === 'landing' && screen.redirect
  useEffect(() => {
    if (blocked) window.location.replace(LANDING_HASH)
  }, [blocked])

  // Which page is shown. A report for another interview counts as another page.
  const shownKey = screen.page === 'report' ? `report/${screen.id}` : screen.page
  const lastShown = useRef(shownKey)
  useEffect(() => {
    if (lastShown.current === shownKey) return
    lastShown.current = shownKey
    focusStart()
  }, [shownKey])

  if (screen.page === 'report') return <Report key={screen.id} id={screen.id} />
  if (screen.page === 'stats') return <Stats />
  if (screen.page === 'interview') {
    return (
      <Interview
        onLimit={(reason) => {
          setLimit(reason)
          window.location.replace(LANDING_HASH)
        }}
        onEnded={(id) => window.location.replace(reportHash(id))}
      />
    )
  }
  return (
    <Landing
      phone={phone}
      limit={limit}
      onStart={() => {
        setStarted(true)
        window.location.hash = INTERVIEW_HASH
      }}
    />
  )
}
