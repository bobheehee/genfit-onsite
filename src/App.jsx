import React from 'react'
import { useStore } from './lib/store.js'
import { AppShell, MobileNav, useToast as useToastUI } from './components/ui.jsx'
import NudgeSheet from './components/NudgeSheet.jsx'

import Landing from './screens/Landing.jsx'
import Dashboard from './screens/Dashboard.jsx'
import People from './screens/People.jsx'
import ClientPortal from './screens/ClientPortal.jsx'
import Intake from './screens/Intake.jsx'
import SessionRunner from './screens/SessionRunner.jsx'
import ProgramBuilder from './screens/ProgramBuilder.jsx'
import ProgressTracker from './screens/ProgressTracker.jsx'
import RouteBoard from './screens/RouteBoard.jsx'
import ClientDetail from './screens/ClientDetail.jsx'
import SocialStudio from './screens/SocialStudio.jsx'
import ContentCalendarScreen from './screens/ContentCalendarScreen.jsx'
import Settings from './screens/Settings.jsx'
import ExcuseDecoder from './screens/ExcuseDecoder.jsx'
import RouletteScreen from './screens/RouletteScreen.jsx'
import WinCard from './screens/WinCard.jsx'

// routes that live inside the trainer app shell (show bottom nav)
const APP_ROUTES = ['dashboard', 'people', 'route', 'session', 'programs', 'settings', 'client', 'progress', 'portal', 'social', 'calendar', 'decoder', 'roulette', 'wincard']
// map any sub-route to its highlighted nav tab
const NAV_FOR = {
  client: 'people', portal: 'people',
  route: 'dashboard', programs: 'dashboard', progress: 'dashboard', decoder: 'dashboard', roulette: 'dashboard', wincard: 'dashboard',
  calendar: 'social',
}

export default function App() {
  const [state, update, reset] = useStore()
  // Strangers land on the public page. Once Jean has been through the trainer
  // door on this device, the app opens straight to her day.
  const [route, setRoute] = React.useState(() => (state.settings?.home === 'dashboard' ? 'dashboard' : 'landing'))
  const [params, setParams] = React.useState({})
  const [navId, setNavId] = React.useState(0)
  const [nudgeReq, setNudgeReq] = React.useState(null)
  const [toastNode, toast] = useToastUI()

  // apply saved theme to <html> on load + whenever it changes, and keep the
  // phone's status bar the same color as the page
  React.useEffect(() => {
    const theme = state.settings?.theme || 'volt'
    document.documentElement.setAttribute('data-theme', theme)
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
    if (bg) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg)
  }, [state.settings?.theme])

  const go = React.useCallback((r, p = {}) => {
    if (r === '_noop') { toast('Placeholder — wired up in the backend phase.'); return }
    if (r === 'dashboard') update((s) => (s.settings?.home === 'dashboard' ? s : { ...s, settings: { ...(s.settings || {}), home: 'dashboard' } }))
    setParams(p)
    setRoute(r)
    setNavId((n) => n + 1) // every navigation gets a fresh screen
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [toast, update])

  const nudge = React.useCallback((req) => setNudgeReq(req || {}), [])

  const shared = { state, update, reset, go, params, toast, nudge }

  let screen
  switch (route) {
    case 'landing': screen = <Landing {...shared} />; break
    case 'intake': screen = <Intake {...shared} />; break
    case 'portal': screen = <ClientPortal {...shared} />; break
    case 'dashboard': screen = <Dashboard {...shared} />; break
    case 'people': screen = <People {...shared} />; break
    case 'route': screen = <RouteBoard {...shared} />; break
    case 'session': screen = <SessionRunner {...shared} />; break
    case 'programs': screen = <ProgramBuilder {...shared} />; break
    case 'progress': screen = <ProgressTracker {...shared} />; break
    case 'client': screen = <ClientDetail {...shared} />; break
    case 'social': screen = <SocialStudio {...shared} />; break
    case 'calendar': screen = <ContentCalendarScreen {...shared} />; break
    case 'settings': screen = <Settings {...shared} />; break
    case 'decoder': screen = <ExcuseDecoder {...shared} />; break
    case 'roulette': screen = <RouletteScreen {...shared} />; break
    case 'wincard': screen = <WinCard {...shared} />; break
    default: screen = <Dashboard {...shared} />
  }
  const keyed = <React.Fragment key={navId}>{screen}</React.Fragment>

  const showNav = APP_ROUTES.includes(route)
  const nav = showNav ? <MobileNav route={NAV_FOR[route] || route} go={go} /> : null
  const sheet = <NudgeSheet req={nudgeReq} state={state} update={update} toast={toast} onClose={() => setNudgeReq(null)} />

  // Landing + intake are full-bleed (no shell padding for nav)
  if (route === 'landing' || route === 'intake') {
    return (
      <div className="flex justify-center" style={{ background: 'var(--bg)' }}>
        <div className="w-full" style={{ maxWidth: 'var(--shell-max)', minHeight: '100vh' }}>
          {keyed}
          {toastNode}
        </div>
      </div>
    )
  }

  return (
    <AppShell nav={nav}>
      {keyed}
      {sheet}
      {toastNode}
    </AppShell>
  )
}
