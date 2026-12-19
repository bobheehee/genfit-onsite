import React from 'react'
import { Header, StatCard, Sticker } from '../components/ui.jsx'
import { exportJSON, importJSON, migrate } from '../lib/store.js'
import { TRAINER, SAFETY_LINE, SOCIAL_LINKS } from '../data/seed.js'

const THEMES = [
  { id: 'volt', label: 'Volt', note: 'The original', a: '#c6ff2e', b: '#ff3d9a', bg: '#0c0c0d' },
  { id: 'coral', label: 'Spicy', note: 'Coral + lemon', a: '#ff5a4d', b: '#ffd84d', bg: '#0c0c0d' },
  { id: 'cream', label: 'Daylight', note: 'For bright rooms', a: '#1f8f3a', b: '#d4147a', bg: '#f3efe6' },
]

// What a stranger sees on the public page, and what is still a placeholder.
const PUBLIC_BITS = [
  ['Phone', !!TRAINER.phone],
  ['Email', !!TRAINER.email && !/^add /i.test(TRAINER.email)],
  ['TikTok', !!SOCIAL_LINKS.tiktok.url],
  ['Instagram', !!SOCIAL_LINKS.instagram.url],
  ['Facebook', !!SOCIAL_LINKS.facebook.url],
  ['YouTube Shorts', !!SOCIAL_LINKS.youtube.url, true],
]

// Add-to-Home-Screen helper. Shows a native install button on Android/Chrome
// when offered, and always shows the iOS Safari instructions.
function InstallCard() {
  const [deferred, setDeferred] = React.useState(null)
  React.useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setDeferred(e) }
    const onInstalled = () => setDeferred(null)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])
  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    await deferred.userChoice
    setDeferred(null)
  }
  return (
    <div className="card p-4">
      <div className="eyebrow mb-2">Install app</div>
      {deferred && (
        <button className="btn btn-primary w-full text-[13px] mb-3" onClick={install}>↓ Install GenFit OnSite</button>
      )}
      <p className="text-[12px] leading-relaxed" style={{ color: 'var(--ink-dim)' }}>
        <span style={{ color: 'var(--accent)' }}>iPhone:</span> open this site in Safari, tap Share, then Add to Home Screen.
      </p>
      <p className="text-[12px] leading-relaxed mt-2" style={{ color: 'var(--ink-dim)' }}>
        <span style={{ color: 'var(--accent)' }}>Android / Chrome:</span> tap Install App if prompted, or use browser menu → Add to Home Screen.
      </p>
    </div>
  )
}

export default function Settings({ state, update, reset, go, toast }) {
  const fileRef = React.useRef(null)

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme)
    update((s) => ({ ...s, settings: { ...(s.settings || {}), theme } }))
    toast?.(`Theme: ${THEMES.find((t) => t.id === theme)?.label || theme}`)
  }

  async function onImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = await importJSON(file)
      update(() => migrate(data)) // older backups get brought up to date
      toast?.('Data imported.')
    } catch {
      toast?.('Import failed — not valid JSON.')
    }
    e.target.value = ''
  }

  const jeanMode = !!state.settings?.jeanMode
  function toggleJean() {
    update((s) => ({ ...s, settings: { ...(s.settings || {}), jeanMode: !s.settings?.jeanMode } }))
    toast?.(jeanMode ? 'HR-approved mode. Very beige.' : 'Jean Mode on. No filler.')
  }

  const totalCredits = state.clients.reduce((s, c) => s + c.credits, 0)
  const completed = (state.completedSessions || []).length
  const missing = PUBLIC_BITS.filter(([, set, optional]) => !set && !optional)

  return (
    <div>
      <Header sub="Trainer profile" title={TRAINER.name} />
      <div className="px-5 space-y-4">
        <div className="card slab p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="display text-[22px] leading-none">{TRAINER.brand}</div>
            <Sticker tilt="right">Freelance</Sticker>
          </div>
          <div className="scribble mt-2">{TRAINER.tagline}</div>
          <div className="text-[13px] mt-3" style={{ color: 'var(--ink-dim)' }}>{TRAINER.email} · {TRAINER.phone}</div>
          <div className="eyebrow mt-3">{TRAINER.service_area}</div>
        </div>

        {/* Jean Mode — personality toggle */}
        <button onClick={toggleJean} role="switch" aria-checked={jeanMode}
          className="card p-4 w-full text-left flex items-center justify-between gap-3"
          style={jeanMode ? { borderColor: 'var(--accent)' } : {}}>
          <div className="min-w-0">
            <div className="display text-[18px]">Jean Mode</div>
            <p className="text-[12px] mt-1" style={{ color: 'var(--ink-dim)' }}>
              {jeanMode ? 'The app talks like you. Direct, sharp, no filler.' : 'HR-approved mode. Polite. Accurate. Beige. Flip it back.'}
            </p>
          </div>
          <span className="shrink-0 w-12 h-7 rounded-full relative transition-colors"
            style={{ background: jeanMode ? 'var(--accent)' : 'var(--surface-3)', border: '1px solid var(--line)' }}>
            <span className="absolute top-0.5 w-5 h-5 rounded-full transition-all"
              style={{ left: jeanMode ? '26px' : '3px', background: jeanMode ? 'var(--accent-ink)' : 'var(--ink-faint)' }} />
          </span>
        </button>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Clients" value={state.clients.length} />
          <StatCard label="Credits out" value={totalCredits} />
          <StatCard label="Logged" value={completed} accent />
        </div>

        {/* theme switcher */}
        <div className="card p-4">
          <div className="eyebrow mb-3">Theme</div>
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((t) => {
              const active = (state.settings?.theme || 'volt') === t.id
              return (
                <button key={t.id} onClick={() => setTheme(t.id)} aria-pressed={active}
                  className="card p-3 text-center press"
                  style={active ? { borderColor: 'var(--accent)' } : {}}>
                  <span className="block w-full h-9 rounded-lg mb-2 relative overflow-hidden" style={{ background: t.bg, border: '1px solid var(--line)' }}>
                    <span className="absolute left-2 top-2 w-5 h-5 rounded-full" style={{ background: t.a }} />
                    <span className="absolute left-5 top-2 w-5 h-5 rounded-full" style={{ background: t.b }} />
                  </span>
                  <span className="text-[12px] font-bold block">{t.label}</span>
                  <span className="text-[10px] block" style={{ color: 'var(--ink-faint)' }}>{active ? 'On' : t.note}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* public page status */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="eyebrow">Public page</div>
            <button className="eyebrow" style={{ color: 'var(--accent)' }} onClick={() => go('landing')}>View it →</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {PUBLIC_BITS.map(([label, set, optional]) => (
              <span key={label} className="chip" style={{ textTransform: 'none', cursor: 'default', ...(set ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : {}) }}>
                {set ? '✓' : optional ? '○' : '+'} {label}{!set && optional ? ' · optional' : ''}
              </span>
            ))}
          </div>
          <p className="text-[11px] mt-3" style={{ color: 'var(--ink-faint)' }}>
            {missing.length
              ? `Still a placeholder: ${missing.map(([l]) => l).join(', ')}. Unset links stay hidden from the public page until the real ones are added to the site.`
              : 'Everything a stranger needs is filled in.'}
          </p>
        </div>

        {/* install / add to home screen */}
        <InstallCard />

        {/* data */}
        <div className="card p-4 space-y-3">
          <div className="eyebrow">Your data</div>
          <p className="text-[12px]" style={{ color: 'var(--ink-faint)' }}>
            Everything lives on this device via localStorage. Back it up or move it between devices with JSON.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-primary text-[13px]" onClick={() => { exportJSON(state); toast?.('Exported JSON.') }}>↓ Export</button>
            <button className="btn btn-ghost text-[13px]" onClick={() => fileRef.current?.click()}>↑ Import</button>
          </div>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={onImport} />
        </div>

        {/* hub: jump to every screen */}
        <div className="card p-2">
          {[
            ['Excuse decoder', 'decoder'],
            ['Finisher roulette', 'roulette'],
            ['Win cards', 'wincard'],
            ['Program builder', 'programs'],
            ['Progress tracker', 'progress'],
            ['Social studio', 'social'],
            ['Content calendar', 'calendar'],
            ['Route board', 'route'],
            ['Client portal preview', 'portal'],
            ['Public landing page', 'landing'],
            ['New intake', 'intake'],
          ].map(([l, r]) => (
            <button key={r} onClick={() => go(r)} className="w-full flex items-center justify-between px-3 py-3 text-[14px] border-b last:border-0"
              style={{ borderColor: 'var(--line-soft)' }}>
              <span>{l}</span><span style={{ color: 'var(--ink-faint)' }}>›</span>
            </button>
          ))}
        </div>

        {/* danger */}
        <button className="btn btn-line w-full text-[13px]" style={{ borderColor: 'rgba(255,92,92,0.4)', color: 'var(--red)' }}
          onClick={() => { if (confirm('Reset all demo data to seeded defaults?')) { reset(); toast?.('Reset to seed data.') } }}>
          Reset demo data
        </button>

        <div className="rounded-xl p-4 mb-2" style={{ background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
          <div className="eyebrow mb-1">Disclaimer</div>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--ink-faint)' }}>{SAFETY_LINE}</p>
        </div>
      </div>
    </div>
  )
}
