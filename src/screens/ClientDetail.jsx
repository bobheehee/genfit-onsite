import React from 'react'
import { Header, StatusPill, ProgressChart, Icon } from '../components/ui.jsx'
import { ConsentBadge } from '../components/social.jsx'
import { CONSENT_LEVELS, CONSENT_LABEL, SAFETY_LINE } from '../data/seed.js'
import { fmtDay, fmtTime } from '../lib/store.js'
import { FLOURISHES, first } from '../lib/voice.js'

// Real World Notes — the stuff that actually decides how a session goes.
const RW_FIELDS = [
  ['parking', 'Parking'],
  ['pets', 'Pets'],
  ['gateCode', 'Gate code'],
  ['flooring', 'Weird flooring'],
  ['spaceLimits', 'Space limits'],
  ['equipment', 'Equipment actually available'],
  ['patterns', 'Excuses / patterns'],
  ['motivates', 'What motivates them'],
  ['dontSay', 'What not to say'],
  ['tone', 'Best coaching tone'],
]

// ISO <-> the value a datetime-local input wants (local time, no zone)
const toLocalInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function ClientDetail({ state, update, go, params, toast, nudge }) {
  const c = state.clients.find((x) => x.id === params?.id) || state.clients[0]
  const loc = state.locations.find((l) => l.id === c.locationId)
  const program = state.programs.find((p) => p.id === c.programId)
  const pkg = state.packages.find((p) => p.id === c.packageId)
  const prPoints = state.progressEntries.filter((p) => p.clientId === c.id)
  const [editConsent, setEditConsent] = React.useState(false)
  const [editNotes, setEditNotes] = React.useState(false)
  const [draft, setDraft] = React.useState({ read: '', milestone: '', rw: {} })
  const [phone, setPhone] = React.useState(c.phone || '')
  React.useEffect(() => { setPhone(c.phone || ''); setEditNotes(false) }, [c.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (fields) => update((s) => ({ ...s, clients: s.clients.map((x) => (x.id === c.id ? { ...x, ...fields } : x)) }))
  const setConsent = (level) => { patch({ consent: level }); toast?.(`Consent set: ${CONSENT_LABEL[level]}`); setEditConsent(false) }
  // paid/unpaid lives on the client and on their invoices; keep the two in step
  const togglePaid = () => {
    const paid = c.payment !== 'paid'
    update((s) => ({
      ...s,
      clients: s.clients.map((x) => (x.id === c.id ? { ...x, payment: paid ? 'paid' : 'unpaid' } : x)),
      invoices: paid ? (s.invoices || []).map((i) => (i.clientId === c.id ? { ...i, status: 'paid' } : i)) : s.invoices,
    }))
    toast?.(paid ? 'Marked paid.' : 'Marked unpaid.')
  }
  const reschedule = (value) => {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return
    patch({ nextSessionAt: d.toISOString() })
  }

  const startNotes = () => {
    setDraft({ read: c.clientRead || '', milestone: c.milestone || '', rw: { ...(c.realWorld || {}) } })
    setEditNotes(true)
  }
  const saveNotes = () => {
    const rw = Object.fromEntries(Object.entries(draft.rw).filter(([, val]) => val && val.trim()))
    patch({ clientRead: draft.read.trim(), milestone: draft.milestone.trim(), realWorld: rw })
    setEditNotes(false)
    toast?.('Notes saved.')
  }
  const shownNotes = RW_FIELDS.filter(([k]) => c.realWorld?.[k] && c.realWorld[k] !== '—')

  return (
    <div>
      <Header sub="Client" title={c.name} onBack={() => go('people')} right={<StatusPill status={c.status} />} />

      <div className="px-5 space-y-4">
        {/* headline */}
        <div className="card slab p-5">
          <div className="eyebrow mb-1" style={{ color: 'var(--accent)' }}>Goal</div>
          <div className="display text-[24px] leading-[0.95]">{c.goal}</div>
          {c.clientRead && <div className="scribble mt-3">“{c.clientRead}”</div>}
          {c.milestone && <div className="eyebrow mt-3" style={{ color: 'var(--accent)' }}>★ Milestone: {c.milestone}</div>}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <Stat label="Sessions" v={c.credits} sub="credits left" danger={c.credits <= 2} />
            <Stat label="Done" v={c.sessionsDone ?? '—'} sub="logged" />
            <Stat label="Package" v={pkg ? pkg.sessions : '—'} sub={pkg?.name?.split(' ')[0] || ''} />
          </div>
        </div>

        {/* primary actions */}
        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-primary" onClick={() => go('session', { id: c.id })}><Icon name="play" size={15} /> Run session</button>
          <button className="btn btn-hot" onClick={() => nudge({ clientId: c.id })}><Icon name="chat" size={15} /> Text {first(c)}</button>
        </div>
        <div className="grid grid-cols-4 gap-2">
          <button className="btn btn-ghost btn-sm" onClick={() => go('wincard', { id: c.id })}>Win card</button>
          <button className="btn btn-ghost btn-sm" onClick={() => go('roulette', { id: c.id })}>Wheel</button>
          <button className="btn btn-ghost btn-sm" onClick={() => go('portal', { id: c.id })}>Portal</button>
          <button className="btn btn-ghost btn-sm" onClick={() => go('programs')}>Program</button>
        </div>

        {/* next session */}
        <div className="card p-4">
          <div className="eyebrow mb-2">Next session</div>
          <div className="display text-[20px]">{c.nextSessionAt ? `${fmtDay(c.nextSessionAt)} · ${fmtTime(c.nextSessionAt)}` : 'Not booked'}</div>
          <div className="text-[13px] mt-1" style={{ color: 'var(--ink-dim)' }}>Focus: {c.nextFocus}</div>
          <label className="block mt-3">
            <span className="eyebrow block mb-1.5">Move it</span>
            <input className="input" type="datetime-local" value={toLocalInput(c.nextSessionAt)} onChange={(e) => reschedule(e.target.value)} />
          </label>
        </div>

        {/* setup */}
        <div className="card p-4 space-y-3">
          <Field label="Location type" v={c.locationType} />
          {loc && <Field label="Where" v={`${loc.nickname} · ${loc.parking}`} />}
          <Field label="Equipment" v={c.equipment.join(', ')} />
          <Field label="Injuries / limits" v={c.injuries.length ? c.injuries.join(' · ') : 'None noted'} danger={c.injuries.length > 0} />
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12px] shrink-0" style={{ color: 'var(--ink-faint)' }}>Payment</span>
            <button className="btn btn-sm" onClick={togglePaid}
              style={c.payment === 'paid' ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : { background: 'rgba(255,92,92,0.14)', color: 'var(--red)' }}>
              {c.payment === 'paid' ? 'Paid · mark unpaid' : 'Unpaid · mark paid'}
            </button>
          </div>
          <Field label="Check-in" v={c.checkin === 'current' ? 'current' : 'went quiet'} danger={c.checkin !== 'current'} />
          <label className="flex items-center justify-between gap-3">
            <span className="text-[12px] shrink-0" style={{ color: 'var(--ink-faint)' }}>Phone</span>
            <input className="input" style={{ maxWidth: 200, padding: '8px 12px', textAlign: 'right' }} type="tel" inputMode="tel" autoComplete="off"
              placeholder="Add number" value={phone} onChange={(e) => setPhone(e.target.value)}
              onBlur={() => { if (phone !== (c.phone || '')) { patch({ phone: phone.trim() }); toast?.('Number saved.') } }} />
          </label>
        </div>

        {/* No-BS client read + real world notes */}
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="display text-[20px]">Real world notes</div>
            {editNotes
              ? <button className="eyebrow" style={{ color: 'var(--ink-faint)' }} onClick={() => setEditNotes(false)}>Cancel</button>
              : <button className="eyebrow" style={{ color: 'var(--accent)' }} onClick={startNotes}>Edit</button>}
          </div>

          {editNotes ? (
            <div className="space-y-3">
              <EditRow label="No-BS client read" value={draft.read} onChange={(val) => setDraft({ ...draft, read: val })} placeholder="Says yes too fast. Confirm understanding." />
              <EditRow label="Latest milestone" value={draft.milestone} onChange={(val) => setDraft({ ...draft, milestone: val })} placeholder="First full push-up" />
              {RW_FIELDS.map(([k, label]) => (
                <EditRow key={k} label={label} value={draft.rw[k] || ''} onChange={(val) => setDraft({ ...draft, rw: { ...draft.rw, [k]: val } })} />
              ))}
              <button className="btn btn-primary w-full" onClick={saveNotes}>Save notes</button>
            </div>
          ) : (
            <>
              {c.clientRead && (
                <div className="rounded-xl p-3 mb-4" style={{ background: 'var(--surface-2)', border: '1px solid var(--hot-soft)' }}>
                  <div className="eyebrow mb-1" style={{ color: 'var(--hot)' }}>No-BS client read</div>
                  <p className="text-[15px] font-bold" style={{ color: 'var(--ink)' }}>{c.clientRead}</p>
                </div>
              )}
              {shownNotes.length > 0 ? (
                <div className="space-y-3">
                  {shownNotes.map(([k, label]) => <RWRow key={k} label={label} v={c.realWorld[k]} />)}
                </div>
              ) : !c.clientRead && (
                <p className="text-[13px]" style={{ color: 'var(--ink-faint)' }}>
                  Nothing yet. After the first visit, write down the parking, the pets, and what actually makes {first(c)} tick.
                </p>
              )}
              <p className="scribble mt-4">{FLOURISHES.excusesLogged}</p>
            </>
          )}
        </div>

        {/* notes */}
        <div className="card p-4">
          <div className="eyebrow mb-2">Last session notes</div>
          <p className="text-[14px]" style={{ color: 'var(--ink)' }}>{c.lastNotes}</p>
          <div className="eyebrow mt-3 mb-2">Next focus</div>
          <p className="text-[14px]" style={{ color: 'var(--ink-dim)' }}>{c.nextFocus}</p>
        </div>

        {/* progress */}
        <div className="card p-4">
          <div className="eyebrow mb-3">Progress</div>
          <ProgressChart points={prPoints} unit={prPoints[0]?.unit} label={prPoints[0]?.metric || 'No metric logged'} />
        </div>

        {/* current program */}
        {program && (
          <div className="card p-4">
            <div className="eyebrow mb-2">Current program</div>
            <div className="display text-[16px]">{program.name}</div>
            <div className="text-[12px] mt-1" style={{ color: 'var(--ink-dim)' }}>{program.focus}</div>
          </div>
        )}

        {/* SOCIAL CONSENT — the gate for everything in Social Studio */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div className="eyebrow">Social consent</div>
            <button className="eyebrow" style={{ color: 'var(--accent)' }} onClick={() => setEditConsent((e) => !e)}>{editConsent ? 'Close' : 'Change'}</button>
          </div>
          <div className="mt-2"><ConsentBadge level={c.consent} /></div>
          {editConsent && (
            <div className="mt-3 space-y-2">
              {CONSENT_LEVELS.map((lvl) => (
                <button key={lvl} onClick={() => setConsent(lvl)}
                  className="card w-full p-3 text-left flex items-center justify-between"
                  style={c.consent === lvl ? { borderColor: 'var(--accent)' } : {}}>
                  <span className="text-[13px] font-semibold">{CONSENT_LABEL[lvl]}</span>
                  {c.consent === lvl && <span style={{ color: 'var(--accent)' }}>✓</span>}
                </button>
              ))}
              <p className="text-[11px]" style={{ color: 'var(--ink-faint)' }}>Default is no sharing. Only raise this with the client's explicit, documented permission.</p>
            </div>
          )}
          <div className="eyebrow mt-3 mb-1">Content notes</div>
          <p className="text-[13px]" style={{ color: 'var(--ink-dim)' }}>{c.contentNotes || 'No notes yet.'}</p>
        </div>

        <p className="text-[11px] pb-2" style={{ color: 'var(--ink-faint)' }}>{SAFETY_LINE}</p>
      </div>
    </div>
  )
}

function Stat({ label, v, sub, danger }) {
  return (
    <div className="rounded-lg px-2 py-2" style={{ background: 'var(--surface-2)' }}>
      <div className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--ink-faint)' }}>{label}</div>
      <div className="stat-num text-[18px]" style={danger ? { color: 'var(--red)' } : {}}>{v}</div>
      <div className="text-[9px]" style={{ color: 'var(--ink-faint)' }}>{sub}</div>
    </div>
  )
}
function RWRow({ label, v }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: 'var(--ink-faint)' }}>{label}</div>
      <div className="text-[13px]" style={{ color: 'var(--ink)' }}>{v}</div>
    </div>
  )
}
function EditRow({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-wider block mb-1" style={{ color: 'var(--ink-faint)' }}>{label}</span>
      <input className="input" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}
function Field({ label, v, danger }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-[12px] shrink-0" style={{ color: 'var(--ink-faint)' }}>{label}</span>
      <span className="text-[13px] font-semibold text-right capitalize" style={{ color: danger ? 'var(--red)' : 'var(--ink)' }}>{v}</span>
    </div>
  )
}
