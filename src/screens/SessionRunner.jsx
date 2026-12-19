import React from 'react'
import { Header, SessionBlock, ExerciseRow, Segmented, Sticker, useConfetti } from '../components/ui.jsx'
import LiveTimer from '../components/LiveTimer.jsx'
import Roulette from '../components/Roulette.jsx'
import { generateSession, substitutesFor } from '../lib/generator.js'
import { finisherPool } from '../lib/finishers.js'
import { uid, fmtDay, fmtTime } from '../lib/store.js'
import { voice, first, pickHype, FLOURISHES } from '../lib/voice.js'

const TIMES = [20, 30, 45, 60]
const SPACES = ['living room', 'garage', 'driveway', 'apartment gym', 'office', 'park']
const EQUIP = ['none', 'bands', 'dumbbell', 'kettlebell', 'bench', 'stairs', 'machines']
const STATUS = ['normal', 'sore', 'low energy', 'knee sensitive', 'back sensitive', 'shoulder sensitive']

export default function SessionRunner({ state, update, go, params, toast, nudge }) {
  const clients = state.clients
  const jean = !!state.settings?.jeanMode
  const v = voice(jean)
  const [clientId, setClientId] = React.useState(params?.id || clients[0]?.id)
  const client = clients.find((c) => c.id === clientId) || clients[0]

  // generator inputs — pre-seed from client setup, then any preset handed in
  // (the Excuse Decoder sends a smaller, gentler one)
  const [cfg, setCfg] = React.useState(() => ({
    time: 45,
    space: client.locationType,
    equipment: client.equipment.length ? client.equipment : ['none'],
    status: 'normal',
    ...(params?.preset || {}),
  }))
  const [session, setSession] = React.useState(null)
  const [notes, setNotes] = React.useState('')
  const [content, setContent] = React.useState([])
  const [hype, setHype] = React.useState(() => pickHype())
  const [finished, setFinished] = React.useState(null)
  const [confetti, fire] = useConfetti()

  const toggleContent = (tag) =>
    setContent((p) => (p.includes(tag) ? p.filter((x) => x !== tag) : [...p, tag]))

  const toggleEquip = (e) =>
    setCfg((p) => ({ ...p, equipment: p.equipment.includes(e) ? p.equipment.filter((x) => x !== e) : [...p.equipment, e] }))

  const pool = React.useMemo(
    () => finisherPool({ equipment: cfg.equipment, injuries: client.injuries, status: cfg.status }),
    [cfg.equipment, cfg.status, client])

  function generate() {
    setSession(generateSession(cfg))
    toast?.(jean ? 'Built. Change anything you don’t like.' : 'Session built. Edit anything before you run it.')
  }

  function editRow(block, row) {
    setSession((s) => ({ ...s, [block]: s[block].map((r) => (r.id === row.id ? row : r)) }))
  }

  function addFinisher(f) {
    setSession((s) => ({
      ...s,
      conditioning: [...s.conditioning, { id: uid('row'), name: f.name, sets: 1, reps: f.dose, load: '', rpe: 'finisher', rest: '-', note: f.quip }],
    }))
    toast?.(`${f.name} added. No take-backs.`)
  }

  function complete() {
    const doNotShare = content.includes('Do not share')
    const rec = {
      id: uid('done'), clientId: client.id, date: new Date().toISOString(),
      cfg: session.meta, notes, blocks: session, content,
    }
    // if something content-worthy happened and the client did not block it,
    // drop a draft idea into the social library so it is not lost.
    const shareable = content.filter((t) => t !== 'Do not share' && t !== 'Ask permission later')
    const makeIdea = shareable.length > 0 && !doNotShare
    const idea = makeIdea ? {
      id: uid('idea'),
      title: `${first(client)}: ${shareable[0]}`,
      tone: 'behind-the-scenes',
      day: 'Wednesday',
      status: 'idea',
      hook: `Real session, real ${shareable[0].toLowerCase()}.`,
      angle: shareable.join(' · '),
      clientId: client.id,
      needsConsent: !(client.consent === 'video' || client.consent === 'photo'),
      source: 'session',
      createdAt: new Date().toISOString(),
    } : null

    // The session that was on the books just happened, so pencil in the same
    // slot next week. Otherwise this client sits at "next up" all day.
    let nextAt = client.nextSessionAt
    const booked = nextAt ? new Date(nextAt) : null
    const endOfToday = new Date(); endOfToday.setHours(23, 59, 59, 999)
    if (booked && booked <= endOfToday) {
      const n = new Date(booked)
      do { n.setDate(n.getDate() + 7) } while (n <= new Date())
      nextAt = n.toISOString()
    }

    update((s) => ({
      ...s,
      completedSessions: [rec, ...(s.completedSessions || [])],
      contentIdeas: idea ? [idea, ...(s.contentIdeas || [])] : s.contentIdeas,
      clients: s.clients.map((c) =>
        c.id === client.id ? { ...c, credits: Math.max(0, c.credits - 1), lastNotes: notes || c.lastNotes, checkin: 'current', nextSessionAt: nextAt } : c
      ),
    }))
    toast?.(makeIdea ? v.sessionLoggedDraft : v.sessionLogged)
    fire()
    setFinished({ clientId: client.id, notes, drafted: makeIdea, creditsLeft: Math.max(0, client.credits - 1), minutes: session.meta.time, nextAt, rebooked: nextAt !== client.nextSessionAt })
    setSession(null)
    setNotes('')
    setContent([])
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  // ---- finish screen ----
  if (finished) {
    const who = clients.find((c) => c.id === finished.clientId) || client
    return (
      <div>
        {confetti}
        <div className="px-5 pt-10 text-center">
          <Sticker className="wiggle">{finished.minutes} minutes, logged</Sticker>
          <h1 className="display mt-5 pop" style={{ fontSize: 76, lineHeight: 0.86, color: 'var(--accent)' }}>{v.sessionDone}</h1>
          <p className="text-[15px] font-semibold mt-4" style={{ color: 'var(--ink-dim)' }}>{v.sessionDoneSub}</p>
        </div>
        <div className="px-5 mt-8 space-y-3">
          <div className="card p-4 flex items-center justify-between">
            <span className="text-[14px] font-semibold">{first(who)} has</span>
            <span className="stat-num text-[22px]" style={{ color: finished.creditsLeft <= 2 ? 'var(--red)' : 'var(--accent)' }}>
              {finished.creditsLeft} credit{finished.creditsLeft === 1 ? '' : 's'} left
            </span>
          </div>
          {finished.rebooked && (
            <button className="card p-4 w-full flex items-center justify-between gap-3 text-left press" onClick={() => go('client', { id: who.id })}>
              <span>
                <span className="eyebrow block mb-1">Penciled in · same time next week</span>
                <span className="text-[14px] font-bold">{fmtDay(finished.nextAt)} · {fmtTime(finished.nextAt)}</span>
              </span>
              <span className="eyebrow shrink-0" style={{ color: 'var(--accent)' }}>Move it →</span>
            </button>
          )}
          {finished.drafted && (
            <div className="card p-4 text-[13px]" style={{ color: 'var(--ink-dim)' }}>
              A content draft is waiting in Social Studio. Nothing posts without consent.
            </div>
          )}
          <button className="btn btn-primary w-full" onClick={() => nudge({ clientId: who.id, kind: 'recap', ctx: { notes: finished.notes } })}>
            Text {first(who)} the recap
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-hot" onClick={() => go('wincard', { id: who.id })}>Make a win card</button>
            <button className="btn btn-ghost" onClick={() => go('client', { id: who.id })}>Their page</button>
          </div>
          <button className="btn btn-line w-full" onClick={() => go('dashboard')}>Back to today</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <Header sub="Session runner" title={session ? 'Run it' : 'Space → Session'}
        right={<span className="stat-num text-[12px] shrink-0" style={{ color: 'var(--ink-faint)' }}>{client.credits} credits</span>} />

      <div className="px-5 space-y-4">
        {/* client selector */}
        <div className="card p-2">
          <select value={clientId} onChange={(e) => { setClientId(e.target.value); setSession(null) }} aria-label="Client"
            className="w-full bg-transparent text-[15px] px-2 py-2 font-semibold" style={{ color: 'var(--ink)' }}>
            {clients.map((c) => <option key={c.id} value={c.id} style={{ color: '#000' }}>{c.name} · {c.locationType}</option>)}
          </select>
        </div>

        {client.injuries.length > 0 && (
          <div className="rounded-xl px-4 py-3" style={{ background: 'rgba(255,92,92,0.08)', border: '1px solid rgba(255,92,92,0.3)' }}>
            <span className="eyebrow" style={{ color: 'var(--red)' }}>Watch:</span>
            <span className="text-[12px] ml-2" style={{ color: 'var(--ink-dim)' }}>{client.injuries.join(' · ')}</span>
          </div>
        )}
        {client.clientRead && !session && (
          <div className="scribble px-1">“{client.clientRead}”</div>
        )}

        {!session ? (
          <>
            {/* GENERATOR PANEL — the "mixer" */}
            <div className="card p-5 space-y-5">
              <div>
                <div className="eyebrow mb-2">Available time</div>
                <Segmented options={TIMES.map((t) => ({ value: t, label: `${t}m` }))} value={cfg.time} onChange={(val) => setCfg({ ...cfg, time: val })} />
              </div>
              <div>
                <div className="eyebrow mb-2">Space</div>
                <div className="flex flex-wrap gap-2">
                  {SPACES.map((s) => <button key={s} className="chip py-2.5" data-on={cfg.space === s} onClick={() => setCfg({ ...cfg, space: s })}>{s}</button>)}
                </div>
              </div>
              <div>
                <div className="eyebrow mb-2">Equipment on hand</div>
                <div className="flex flex-wrap gap-2">
                  {EQUIP.map((e) => <button key={e} className="chip py-2.5" data-on={cfg.equipment.includes(e)} onClick={() => toggleEquip(e)}>{e}</button>)}
                </div>
              </div>
              <div>
                <div className="eyebrow mb-2">How’s the client today?</div>
                <div className="flex flex-wrap gap-2">
                  {STATUS.map((s) => <button key={s} className="chip py-2.5" data-on={cfg.status === s} onClick={() => setCfg({ ...cfg, status: s })}>{s}</button>)}
                </div>
              </div>
              <button className="btn btn-primary w-full text-[16px]" onClick={generate}>Build the session</button>
            </div>
            <p className="scribble text-center">{FLOURISHES.fitTheLife}</p>
            <p className="text-[12px] text-center" style={{ color: 'var(--ink-faint)' }}>
              Built from local preset logic — pick a program template instead in Programs.
            </p>
          </>
        ) : (
          <>
            <LiveTimer />

            {/* something to say out loud */}
            <button onClick={() => setHype(pickHype(hype))} className="card p-4 w-full text-left press" aria-label="Another line">
              <div className="flex items-center justify-between">
                <span className="eyebrow" style={{ color: 'var(--hot)' }}>Say it out loud</span>
                <span className="eyebrow">Tap for another</span>
              </div>
              <div className="display text-[22px] leading-[1.02] mt-2">{hype}</div>
            </button>

            <div className="space-y-3">
              <SessionBlock title="Warmup" accent="var(--yellow)">
                {session.warmup.map((r) => <ExerciseRow key={r.id} row={r} />)}
              </SessionBlock>

              <SessionBlock title="Strength block" accent="var(--accent)">
                {session.strength.map((r) => (
                  <ExerciseRow key={r.id} row={r} onChange={(nr) => editRow('strength', nr)}
                    subs={substitutesFor(r.exId)} />
                ))}
              </SessionBlock>

              <SessionBlock title="Conditioning block" accent="var(--red)">
                {session.conditioning.map((r) => (
                  <ExerciseRow key={r.id} row={r} onChange={(nr) => editRow('conditioning', nr)}
                    subs={substitutesFor(r.exId)} />
                ))}
              </SessionBlock>

              <SessionBlock title="Finisher roulette" accent="var(--hot)" defaultOpen={false}>
                <p className="text-[12px] mb-3" style={{ color: 'var(--ink-faint)' }}>
                  Hand {first(client)} the phone. The wheel only has finishers that fit this room and this body.
                </p>
                <Roulette pool={pool} onResult={fire} onAdd={addFinisher} />
              </SessionBlock>

              <SessionBlock title="Mobility / cooldown" accent="var(--green)" defaultOpen={false}>
                {session.mobility.map((r) => <ExerciseRow key={r.id} row={r} />)}
              </SessionBlock>
            </div>

            {/* content-worthy capture */}
            <div className="card p-4" style={{ borderColor: 'var(--accent-soft)' }}>
              <div className="eyebrow mb-1" style={{ color: 'var(--accent)' }}>Did anything content-worthy happen?</div>
              <p className="text-[11px] mb-3" style={{ color: 'var(--ink-faint)' }}>
                Tag it now while it is fresh. We will draft it later — nothing posts without consent.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Client PR', 'Funny moment', 'Form improvement', 'Before / after', 'Client quote'].map((t) => (
                  <button key={t} className="chip py-2.5" data-on={content.includes(t)} onClick={() => toggleContent(t)}>{t}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {['Ask permission later', 'Do not share'].map((t) => {
                  const on = content.includes(t)
                  return (
                    <button key={t} className="chip py-2.5" data-on={on} onClick={() => toggleContent(t)}
                      style={on && t === 'Do not share' ? { borderColor: 'var(--red)', color: 'var(--red)' } : {}}>{t}</button>
                  )
                })}
              </div>
              {content.includes('Do not share') && (
                <p className="text-[11px] mt-3" style={{ color: 'var(--red)' }}>
                  Locked. This session will not generate any draft.
                </p>
              )}
            </div>

            {/* next-session notes */}
            <div className="card p-4">
              <div className="eyebrow mb-2">Notes for next session</div>
              <textarea className="input" rows="3" value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="What moved well, what to progress, any pain flags…" />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-2">
              <button className="btn btn-line" onClick={() => setSession(null)}>Discard</button>
              <button className="btn btn-primary" onClick={complete}>✓ Complete session</button>
            </div>
          </>
        )}
        {confetti}
      </div>
    </div>
  )
}
