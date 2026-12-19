import React from 'react'

// ---------- Layout shell ----------
export function AppShell({ children, nav }) {
  return (
    <div style={{ background: 'var(--bg)' }} className="min-h-screen flex justify-center">
      <div
        className="w-full flex flex-col relative"
        style={{ maxWidth: 'var(--shell-max)', minHeight: '100vh' }}
      >
        <div className="flex-1 pb-28">{children}</div>
        {nav}
      </div>
    </div>
  )
}

export function Header({ title, sub, right, onBack }) {
  return (
    <div className="sticky top-0 z-20 px-5 pt-5 pb-4"
      style={{ background: 'linear-gradient(var(--bg) 70%, transparent)' }}>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          {onBack && (
            <button onClick={onBack} className="eyebrow mb-2 flex items-center gap-1" style={{ color: 'var(--accent)' }}>
              ‹ Back
            </button>
          )}
          {sub && <div className="eyebrow mb-1">{sub}</div>}
          <h1 className="display text-[32px] leading-none truncate" style={{ color: 'var(--ink)' }}>{title}</h1>
        </div>
        {right}
      </div>
    </div>
  )
}

// ---------- Icons (inline, no icon font) ----------
const ICON_PATHS = {
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
  people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  play: <path d="M7 4.5v15l12-7.5-12-7.5z" fill="currentColor" />,
  video: <><path d="m23 7-7 5 7 5V7z" /><rect x="1" y="5" width="15" height="14" rx="2" /></>,
  smile: <><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01M15 9h.01" /></>,
  chat: <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />,
  dial: <><circle cx="12" cy="12" r="10" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /><circle cx="12" cy="12" r="2.5" fill="currentColor" /></>,
  ear: <><path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0" /><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4" /></>,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
  chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-3 3" /></>,
  route: <><circle cx="6" cy="19" r="3" /><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /><circle cx="18" cy="5" r="3" /></>,
}
export function Icon({ name, size = 20, stroke = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON_PATHS[name]}
    </svg>
  )
}

// ---------- Bottom nav: Run sits raised in the middle ----------
const NAV = [
  { id: 'dashboard', label: 'Today', icon: 'bolt' },
  { id: 'people', label: 'People', icon: 'people' },
  { id: 'session', label: 'Run', icon: 'play', big: true },
  { id: 'social', label: 'Post', icon: 'video' },
  { id: 'settings', label: 'Jean', icon: 'smile' },
]
export function MobileNav({ route, go }) {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full z-30"
      style={{ maxWidth: 'var(--shell-max)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-3 mb-3 grid grid-cols-5 items-end rounded-[22px]"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--line)', boxShadow: '0 12px 30px -10px rgba(0,0,0,0.6)' }}>
        {NAV.map((n) => {
          const on = route === n.id
          if (n.big) {
            return (
              <button key={n.id} onClick={() => go(n.id)} aria-label={n.label}
                className="flex flex-col items-center gap-1 pb-2.5 press">
                <span className="w-[54px] h-[54px] -mt-5 rounded-full grid place-items-center"
                  style={{ background: 'var(--accent)', color: 'var(--accent-ink)', border: '4px solid var(--bg)', boxShadow: on ? '0 0 0 2px var(--hot)' : 'none' }}>
                  <Icon name={n.icon} size={22} />
                </span>
                <span className="text-[10px] font-bold tracking-wide" style={{ color: on ? 'var(--accent)' : 'var(--ink-faint)' }}>{n.label}</span>
              </button>
            )
          }
          return (
            <button key={n.id} onClick={() => go(n.id)}
              className="py-3 flex flex-col items-center gap-1 transition-colors"
              style={{ color: on ? 'var(--accent)' : 'var(--ink-faint)' }}>
              <Icon name={n.icon} size={19} />
              <span className="text-[10px] font-bold tracking-wide">{n.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

// ---------- Sticker: tilted label that interrupts the layout ----------
export function Sticker({ children, tone, tilt, className = '', style }) {
  return <span className={`sticker ${className}`} data-tone={tone} data-tilt={tilt} style={style}>{children}</span>
}

// ---------- Marquee tape ----------
export function Marquee({ items, tone = 'volt', speed = 24, className = '', style }) {
  const colors = tone === 'hot'
    ? { background: 'var(--hot)', color: 'var(--hot-ink)' }
    : tone === 'ink'
      ? { background: 'var(--ink)', color: 'var(--bg)' }
      : { background: 'var(--accent)', color: 'var(--accent-ink)' }
  const track = (hidden) => (
    <div aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className="display text-[15px] px-3 py-2 flex items-center gap-3">
          {t}<span aria-hidden="true">✦</span>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`marquee ${className}`} style={{ ...colors, '--marquee-dur': `${speed}s`, ...style }}>
      {track(false)}{track(true)}
    </div>
  )
}

// ---------- Bottom sheet ----------
export function Sheet({ open, onClose, eyebrow, title, children }) {
  React.useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" />
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            {eyebrow && <div className="eyebrow mb-1">{eyebrow}</div>}
            {title && <div className="display text-[24px] leading-none">{title}</div>}
          </div>
          <button onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full grid place-items-center shrink-0 text-[16px]"
            style={{ background: 'var(--surface-2)', color: 'var(--ink-dim)' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ---------- Confetti: fire() throws a burst, then cleans itself up ----------
const CONFETTI_COLORS = ['var(--accent)', 'var(--hot)', 'var(--ink)', 'var(--yellow)']
export function useConfetti() {
  const [burst, setBurst] = React.useState(null)
  const fire = React.useCallback(() => {
    const pieces = Array.from({ length: 34 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2
      const dist = 90 + Math.random() * 190
      return {
        id: i,
        dx: `${Math.cos(angle) * dist}px`,
        dy: `${Math.sin(angle) * dist - 60}px`,
        rot: `${(Math.random() - 0.5) * 900}deg`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${Math.random() * 0.08}s`,
      }
    })
    const key = Date.now()
    setBurst({ key, pieces })
    setTimeout(() => setBurst((b) => (b && b.key === key ? null : b)), 1400)
  }, [])
  const node = burst ? (
    <div className="confetti" key={burst.key} aria-hidden="true">
      {burst.pieces.map((p) => (
        <i key={p.id} style={{ background: p.color, '--dx': p.dx, '--dy': p.dy, '--rot': p.rot, animationDelay: p.delay }} />
      ))}
    </div>
  ) : null
  return [node, fire]
}

// ---------- Status ----------
const STATUS_MAP = {
  green: { c: 'var(--green)', t: 'On track' },
  yellow: { c: 'var(--yellow)', t: 'Watch' },
  red: { c: 'var(--red)', t: 'At risk' },
}
export function StatusPill({ status, label, pulse }) {
  const s = STATUS_MAP[status] || STATUS_MAP.green
  return (
    <span className="inline-flex items-center gap-2 rounded-full px-3 py-1"
      style={{ background: 'var(--surface-3)', border: '1px solid var(--line)' }}>
      <span className={`w-2 h-2 rounded-full ${pulse ? 'pulse-dot' : ''}`} style={{ background: s.c, color: s.c }} />
      <span className="text-[11px] font-semibold" style={{ color: 'var(--ink-dim)' }}>{label || s.t}</span>
    </span>
  )
}

// ---------- Stat ----------
export function StatCard({ label, value, hint, accent }) {
  return (
    <div className="card p-4">
      <div className="eyebrow mb-2">{label}</div>
      <div className="stat-num text-[26px]" style={{ color: accent ? 'var(--accent)' : 'var(--ink)' }}>{value}</div>
      {hint && <div className="text-[11px] mt-1" style={{ color: 'var(--ink-faint)' }}>{hint}</div>}
    </div>
  )
}

// ---------- Client card ----------
export function ClientCard({ client, location, onClick, compact }) {
  const s = STATUS_MAP[client.status]
  return (
    <button onClick={onClick}
      className="card w-full text-left p-4 active:scale-[0.99] transition-transform animate-in">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.c }} />
            <h3 className="display text-[18px] truncate" style={{ color: 'var(--ink)' }}>{client.name}</h3>
          </div>
          <div className="text-[13px] mt-1" style={{ color: 'var(--ink-dim)' }}>{client.goal}</div>
        </div>
        {client.payment === 'unpaid' && (
          <span className="text-[10px] font-bold px-2 py-1 rounded-md shrink-0"
            style={{ background: 'rgba(255,92,92,0.12)', color: 'var(--red)' }}>UNPAID</span>
        )}
      </div>
      {client.clientRead && (
        <div className="scribble mt-2" style={{ fontSize: 17 }}>“{client.clientRead}”</div>
      )}
      {!compact && (
        <div className="grid grid-cols-3 gap-2 mt-3">
          <Mini label="Credits" v={`${client.credits}`} danger={client.credits <= 2} />
          <Mini label="Space" v={client.locationType.split(' ')[0]} />
          <Mini label="Check-in" v={client.checkin === 'current' ? 'OK' : 'Quiet'}
            danger={client.checkin !== 'current'} />
        </div>
      )}
      {location && (
        <div className="eyebrow mt-3 truncate">⤳ {location.nickname}</div>
      )}
    </button>
  )
}
function Mini({ label, v, danger }) {
  return (
    <div className="rounded-lg px-2 py-2" style={{ background: 'var(--surface-2)' }}>
      <div className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--ink-faint)' }}>{label}</div>
      <div className="stat-num text-[14px]" style={{ color: danger ? 'var(--red)' : 'var(--ink)' }}>{v}</div>
    </div>
  )
}

// ---------- Session block (Session Runner) ----------
export function SessionBlock({ title, accent, children, defaultOpen = true }) {
  const [open, setOpen] = React.useState(defaultOpen)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3">
        <span className="display text-[15px] flex items-center gap-2" style={{ color: 'var(--ink)' }}>
          <span className="w-1.5 h-5 rounded-full" style={{ background: accent || 'var(--accent)' }} />
          {title}
        </span>
        <span style={{ color: 'var(--ink-faint)' }}>{open ? '–' : '+'}</span>
      </button>
      {open && <div className="px-4 pb-4 space-y-2">{children}</div>}
    </div>
  )
}

// ---------- Exercise row ----------
export function ExerciseRow({ row, onChange, subs = [] }) {
  const [showSub, setShowSub] = React.useState(false)
  const set = (k, v) => onChange?.({ ...row, [k]: v })
  return (
    <div className="rounded-xl p-3" style={{ background: 'var(--surface-2)', border: '1px solid var(--line-soft)' }}>
      <div className="flex items-center justify-between">
        <div className="font-semibold text-[14px]" style={{ color: 'var(--ink)' }}>{row.name}</div>
        {subs.length > 0 && (
          <button onClick={() => setShowSub((s) => !s)} className="eyebrow" style={{ color: 'var(--accent)' }}>
            swap
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2 mt-2 text-[12px]" style={{ color: 'var(--ink-dim)' }}>
        <span className="stat-num">{row.sets}×{row.reps}</span>
        {row.rpe && <span>· {row.rpe}</span>}
        {row.rest && row.rest !== '-' && <span>· rest {row.rest}</span>}
      </div>
      {onChange && (
        <div className="grid grid-cols-4 gap-2 mt-3">
          <NumInput label="Set" v={row.doneSets || ''} on={(v) => set('doneSets', v)} />
          <NumInput label="Reps" v={row.doneReps || ''} on={(v) => set('doneReps', v)} />
          <NumInput label="Load" v={row.load || ''} on={(v) => set('load', v)} text />
          <RpeBox v={row.actualRpe} on={(v) => set('actualRpe', v)} />
        </div>
      )}
      {onChange && (
        <div className="flex items-center gap-2 mt-2">
          <button onClick={() => set('pain', !row.pain)}
            className="text-[11px] px-2 py-1 rounded-md font-semibold"
            style={{
              background: row.pain ? 'rgba(255,92,92,0.15)' : 'var(--surface-3)',
              color: row.pain ? 'var(--red)' : 'var(--ink-faint)',
            }}>
            ⚑ Pain flag{row.pain ? ' ON' : ''}
          </button>
        </div>
      )}
      {showSub && (
        <div className="flex flex-wrap gap-2 mt-3">
          {subs.map((s) => (
            <button key={s} className="chip" onClick={() => { set('name', s); setShowSub(false) }}>{s}</button>
          ))}
        </div>
      )}
    </div>
  )
}
function NumInput({ label, v, on, text }) {
  return (
    <label className="block">
      <span className="text-[9px] uppercase tracking-wider block mb-1" style={{ color: 'var(--ink-faint)' }}>{label}</span>
      <input value={v} onChange={(e) => on(e.target.value)} inputMode={text ? 'text' : 'numeric'}
        className="w-full rounded-lg px-2 py-2 text-[14px] stat-num"
        style={{ background: 'var(--surface-3)', border: '1px solid var(--line)', color: 'var(--ink)' }} />
    </label>
  )
}
function RpeBox({ v, on }) {
  return (
    <label className="block">
      <span className="text-[9px] uppercase tracking-wider block mb-1" style={{ color: 'var(--ink-faint)' }}>RPE</span>
      <select value={v || ''} onChange={(e) => on(e.target.value)}
        className="w-full rounded-lg px-1 py-2 text-[14px] stat-num"
        style={{ background: 'var(--surface-3)', border: '1px solid var(--line)', color: 'var(--ink)' }}>
        <option value="">–</option>
        {[5, 6, 7, 8, 9, 10].map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </label>
  )
}

// ---------- Program template card ----------
export function ProgramTemplateCard({ tpl, onClick }) {
  return (
    <button onClick={onClick} className="card text-left p-4 active:scale-[0.99] transition-transform">
      <div className="flex items-center justify-between">
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>{tpl.tag}</span>
        <span className="stat-num text-[11px]" style={{ color: 'var(--ink-faint)' }}>{tpl.weeks}w · {tpl.days}d</span>
      </div>
      <h3 className="display text-[17px] mt-2 leading-tight" style={{ color: 'var(--ink)' }}>{tpl.name}</h3>
      <p className="text-[12px] mt-1" style={{ color: 'var(--ink-dim)' }}>{tpl.focus}</p>
    </button>
  )
}

// ---------- Simple bar/line progress chart (CSS, no deps) ----------
export function ProgressChart({ points, unit = '', label }) {
  if (!points || points.length === 0)
    return <div className="text-[12px]" style={{ color: 'var(--ink-faint)' }}>No data yet.</div>
  const vals = points.map((p) => p.value)
  const max = Math.max(...vals), min = Math.min(...vals)
  const span = max - min || 1
  return (
    <div>
      {label && <div className="eyebrow mb-2">{label}</div>}
      <div className="flex items-end gap-2 h-28">
        {points.map((p, i) => {
          const h = 20 + ((p.value - min) / span) * 80
          const top = i === points.length - 1
          return (
            <div key={p.id || i} className="flex-1 flex flex-col items-center gap-1">
              <span className="stat-num text-[11px]" style={{ color: top ? 'var(--accent)' : 'var(--ink-faint)' }}>{p.value}</span>
              <div className="w-full rounded-t-md transition-all"
                style={{ height: Math.round(h * 0.86), background: top ? 'var(--accent)' : 'var(--surface-3)' }} />
            </div>
          )
        })}
      </div>
      <div className="text-[10px] mt-1" style={{ color: 'var(--ink-faint)' }}>{unit && `measured in ${unit}`}</div>
    </div>
  )
}

// ---------- Segmented control ----------
export function Segmented({ options, value, onChange }) {
  return (
    <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value
        const l = typeof o === 'string' ? o : o.label
        const on = value === v
        return (
          <button key={v} onClick={() => onChange(v)}
            className="flex-1 py-2 rounded-lg text-[12px] font-semibold transition-colors capitalize"
            style={{ background: on ? 'var(--accent)' : 'transparent', color: on ? 'var(--accent-ink)' : 'var(--ink-dim)' }}>
            {l}
          </button>
        )
      })}
    </div>
  )
}

// ---------- Toast ----------
export function useToast() {
  const [msg, setMsg] = React.useState(null)
  const show = React.useCallback((m) => {
    setMsg(m)
    setTimeout(() => setMsg(null), 2200)
  }, [])
  const node = msg ? (
    <div className="fixed inset-x-0 bottom-28 z-[70] flex justify-center px-5 pointer-events-none" role="status">
      <div className="px-4 py-3 rounded-xl pop"
        style={{ background: 'var(--ink)', color: 'var(--bg)', maxWidth: 'calc(var(--shell-max) - 40px)', boxShadow: '3px 3px 0 0 var(--hot)' }}>
        <span className="font-bold text-[13px]">{msg}</span>
      </div>
    </div>
  ) : null
  return [node, show]
}
