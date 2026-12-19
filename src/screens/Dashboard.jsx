import React from 'react'
import { StatCard, Sticker, Icon, useConfetti } from '../components/ui.jsx'
import { ConsentBadge } from '../components/social.jsx'
import { fmtTime } from '../lib/store.js'
import { voice, first, JEAN_RULES, CLOSE_THE_LOOP, FLOURISHES } from '../lib/voice.js'
import { buildBrief, todayKey } from '../lib/brief.js'
import { allWins } from '../lib/wins.js'

const STATUS_COLOR = { red: 'var(--red)', yellow: 'var(--yellow)', green: 'var(--green)' }

export default function Dashboard({ state, go, update, toast, nudge }) {
  const jean = !!state.settings?.jeanMode
  const v = voice(jean)
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])
  const b = React.useMemo(() => buildBrief(state, now), [state, now])
  const wins = React.useMemo(() => allWins(state).slice(0, 3), [state])
  const [confetti, fire] = useConfetti()

  const queueSize = b.people.length + b.extras.length + b.reminders.length
  const handle = (id) => {
    update((s) => ({ ...s, handled: { ...(s.handled || {}), [id]: todayKey() } }))
    if (queueSize === 1) { fire(); toast?.(jean ? 'Queue cleared. Look at you.' : 'All caught up.') } else toast?.(jean ? 'Handled.' : 'Marked done.')
  }
  const tickReminder = (r) => {
    update((s) => ({ ...s, reminders: (s.reminders || []).map((x) => (x.id === r.id ? { ...x, done: true } : x)) }))
    if (queueSize === 1) fire()
    toast?.('Done. Nice.')
  }

  const [hello, who] = b.greeting.includes(',') ? b.greeting.split(',') : [b.greeting, '']
  const next = b.next

  return (
    <div>
      {confetti}

      {/* ---- the brief ---- */}
      <div className="px-5 pt-6">
        <div className="flex items-center justify-between">
          <span className="display text-[14px] tracking-tight">GENFIT<span style={{ color: 'var(--accent)' }}>.</span>ONSITE</span>
          <span className="eyebrow">{now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
        </div>
        <h1 className="display mt-5" style={{ fontSize: 58, lineHeight: 0.88 }}>
          {hello}{who && ','}
          {who && <><br /><span style={{ color: 'var(--accent)' }}>{who.trim()}</span></>}
        </h1>
        {jean && <div className="scribble mt-3">{b.dayLine}</div>}
        <p className="text-[17px] font-semibold leading-snug mt-4" style={{ color: 'var(--ink)' }}>{b.lines.join(' ')}</p>
        {b.personalDates.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {b.personalDates.map((d) => <Sticker key={d.id} tone="ink" tilt="right">{d.label}</Sticker>)}
          </div>
        )}
      </div>

      <div className="px-5 mt-6 space-y-7">
        {/* ---- next up ---- */}
        {next ? (
          <div className="rounded-[22px] p-5 animate-in" style={{ background: 'var(--accent)', color: 'var(--accent-ink)', border: '2px solid var(--ink)', boxShadow: '5px 5px 0 0 var(--hot)' }}>
            <div className="flex items-center justify-between gap-3">
              <span className="display text-[13px]" style={{ letterSpacing: '0.14em' }}>{v.nextUp}</span>
              <Sticker tone="ink" tilt="right">{next.when}</Sticker>
            </div>
            <button className="block text-left w-full" onClick={() => go('client', { id: next.client.id })}>
              <div className="display mt-3" style={{ fontSize: 46, lineHeight: 0.9 }}>{next.client.name}</div>
              <div className="text-[14px] font-bold mt-2">
                {fmtTime(next.client.nextSessionAt)} · {next.location?.nickname || next.client.locationType}
              </div>
              <p className="text-[14px] font-medium mt-2" style={{ opacity: 0.85 }}>{next.client.nextFocus}</p>
            </button>
            <div className="rounded-xl mt-4 px-3 py-1" style={{ background: 'rgba(0,0,0,0.12)' }}>
              {next.client.injuries?.length > 0 && <HeadsUp label="Watch" text={next.client.injuries.join(' · ')} />}
              {headsUp(next) && <HeadsUp label="Heads up" text={headsUp(next)} />}
              {next.client.clientRead && <HeadsUp label="Read" text={next.client.clientRead} />}
            </div>
            <div className="grid grid-cols-5 gap-2 mt-4">
              <button className="btn col-span-3" style={{ background: 'var(--bg)', color: 'var(--ink)' }} onClick={() => go('session', { id: next.client.id })}>
                <Icon name="play" size={15} /> Start session
              </button>
              <button className="btn col-span-2 text-[13px] whitespace-nowrap" style={{ background: 'rgba(0,0,0,0.14)', color: 'inherit' }}
                onClick={() => nudge({ clientId: next.client.id, kind: 'onMyWay' })}>
                On my way
              </button>
            </div>
          </div>
        ) : (
          <div className="card p-6 text-center">
            <div className="display text-[22px]">{jean ? 'Clear road' : 'No sessions scheduled'}</div>
            <p className="text-[13px] mt-2" style={{ color: 'var(--ink-dim)' }}>{v.noSessions}</p>
            <button className="btn btn-ghost w-full mt-4 text-[13px]" onClick={() => go('people')}>See the roster</button>
          </div>
        )}

        {/* ---- rest of the day ---- */}
        {b.rest.length > 0 && (
          <section>
            <SectionHead title={v.restOfDay} action="Whole route" onAction={() => go('route')} />
            <div className="card overflow-hidden">
              {b.rest.map((r) => (
                <button key={r.client.id} onClick={() => go('client', { id: r.client.id })}
                  className="w-full flex items-center gap-4 px-4 py-3 text-left border-b last:border-0 press" style={{ borderColor: 'var(--line-soft)' }}>
                  <span className="stat-num text-[15px] w-[68px] shrink-0" style={{ color: 'var(--accent)' }}>{fmtTime(r.client.nextSessionAt)}</span>
                  <span className="flex-1 min-w-0">
                    <span className="display text-[17px] block truncate">{r.client.name}</span>
                    <span className="text-[12px] block truncate" style={{ color: 'var(--ink-dim)' }}>{r.location?.nickname || r.client.locationType}</span>
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: STATUS_COLOR[r.client.status] }} />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ---- handle it ---- */}
        <section>
          <SectionHead title={v.queue} count={queueSize || null} />
          {queueSize === 0 ? (
            <div className="card p-5 text-center text-[14px] font-semibold" style={{ color: 'var(--ink-dim)' }}>{v.queueEmpty}</div>
          ) : (
            <div className="space-y-2 stagger">
              {b.people.map((p) => (
                <div key={p.id} className="card p-4">
                  <div className="flex items-start gap-3">
                    <button className="flex-1 min-w-0 text-left" onClick={() => go('client', { id: p.client.id })}>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: STATUS_COLOR[p.client.status] }} />
                        <span className="display text-[21px] leading-none truncate">{p.client.name}</span>
                      </div>
                      <div className="text-[13px] mt-2 leading-snug" style={{ color: 'var(--ink-dim)' }}>
                        {p.flags.map((f, i) => (
                          <span key={f.kind}>{i > 0 && <span style={{ color: 'var(--ink-faint)' }}> · </span>}
                            <span style={i === 0 ? { color: 'var(--ink)', fontWeight: 700 } : {}}>{f.text}</span>
                          </span>
                        ))}
                      </div>
                    </button>
                    <button onClick={() => handle(p.id)} aria-label={`Mark ${first(p.client)} handled`}
                      className="w-9 h-9 rounded-full grid place-items-center shrink-0 text-[14px] press"
                      style={{ border: '1px solid var(--line)', color: 'var(--ink-faint)' }}>✓</button>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button className="btn btn-primary btn-sm flex-1" onClick={() => nudge({ clientId: p.client.id, kind: p.nudge.kind, ctx: p.nudge.ctx })}>
                      <Icon name="chat" size={14} /> Text {first(p.client)}
                    </button>
                    {p.winCard && <button className="btn btn-hot btn-sm" onClick={() => go('wincard', { id: p.client.id })}>Win card</button>}
                  </div>
                </div>
              ))}
              {b.extras.map((x) => (
                <div key={x.id} className="card p-4 flex items-center gap-3">
                  <span className="text-[13px] flex-1" style={{ color: 'var(--ink)' }}>{x.text}</span>
                  <button className="btn btn-ghost btn-sm shrink-0" onClick={() => go(x.action.go)}>{x.action.label}</button>
                </div>
              ))}
              {b.reminders.map((r) => (
                <button key={r.id} onClick={() => tickReminder(r)} className="card p-4 w-full flex items-center gap-3 text-left press">
                  <span className="w-5 h-5 rounded-md shrink-0" style={{ border: '2px solid var(--hot)' }} />
                  <span className="scribble flex-1" style={{ fontSize: 21 }}>{r.text}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* ---- the bag ---- */}
        <section>
          <SectionHead title={v.tools} />
          <div className="grid grid-cols-2 gap-3">
            <Tool icon="ear" title="Excuse decoder" sub={jean ? 'They said what?' : 'Reframe and reply'} onClick={() => go('decoder')} hot />
            <Tool icon="dial" title="Finisher roulette" sub={jean ? 'Let the wheel decide' : 'Random finisher'} onClick={() => go('roulette')} />
            <Tool icon="trophy" title="Win cards" sub={jean ? 'Receipts, but pretty' : 'Shareable wins'} onClick={() => go('wincard')} />
            <Tool icon="chat" title="Text someone" sub={jean ? 'In your voice' : 'Message drafts'} onClick={() => nudge({})} />
            <Tool icon="grid" title="Programs" sub={jean ? 'Build a block' : 'Program builder'} onClick={() => go('programs')} />
            <Tool icon="chart" title="Progress" sub={jean ? 'The numbers don’t lie' : 'Progress tracker'} onClick={() => go('progress')} />
          </div>
        </section>

        {/* ---- receipts: wins read straight out of the data ---- */}
        {wins.length > 0 && (
          <section>
            <SectionHead title={jean ? 'Receipts' : 'Recent wins'} action="Open studio" onAction={() => go('social')} />
            <div className="card overflow-hidden">
              {wins.map((w, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3 border-b last:border-0" style={{ borderColor: 'var(--line-soft)' }}>
                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-bold truncate">{w.who}: {w.headline}</div>
                    <div className="mt-1"><ConsentBadge level={w.client.consent} size="sm" /></div>
                  </div>
                  <button className="btn btn-ghost btn-sm shrink-0" onClick={() => go('wincard', { id: w.client.id, headline: w.headline, detail: w.detail })}>Card</button>
                </div>
              ))}
            </div>
            <p className="text-[11px] mt-2" style={{ color: 'var(--ink-faint)' }}>Always confirm consent before posting. Default is no sharing.</p>
          </section>
        )}

        {/* ---- scoreboard ---- */}
        <section>
          <SectionHead title={v.scoreboard} />
          <div className="grid grid-cols-2 gap-3">
            <StatCard label={v.statSessions} value={b.stats.sessionsToday} accent />
            <StatCard label={v.statPeople} value={b.stats.clients} />
            <StatCard label="Unpaid" value={`$${b.stats.unpaidTotal.toLocaleString('en-US')}`} hint={`${b.stats.unpaidCount} invoice${b.stats.unpaidCount === 1 ? '' : 's'}`} />
            <StatCard label={v.missedCheckIns} value={b.stats.quiet} hint={b.stats.quiet ? 'Follow up' : 'All current'} />
          </div>
        </section>

        {/* ---- Jean's rules ---- */}
        <section className="card p-5" style={{ background: 'var(--surface-2)' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="display text-[22px]">Jean’s rules</div>
            <Sticker>Non-negotiable</Sticker>
          </div>
          <ol className="space-y-3">
            {JEAN_RULES.map((rule, i) => (
              <li key={i} className="flex gap-3 items-baseline">
                <span className="stat-num text-[22px] shrink-0 w-5" style={{ color: 'var(--accent)' }}>{i + 1}</span>
                <span className="text-[15px] font-bold leading-snug" style={{ color: 'var(--ink)' }}>{rule}</span>
              </li>
            ))}
          </ol>
          <p className="scribble mt-4">{FLOURISHES.meetThem}</p>
        </section>

        {/* ---- end of day ---- */}
        <CloseTheLoop toast={toast} fire={fire} />
      </div>
    </div>
  )
}

// the thing most likely to trip her up at the door
function headsUp(next) {
  const rw = next.client.realWorld || {}
  if (rw.gateCode && rw.gateCode !== '—') return rw.gateCode
  if (rw.parking) return rw.parking
  return next.location?.parking || ''
}

function HeadsUp({ label, text }) {
  return (
    <div className="flex gap-3 py-2 border-b last:border-0" style={{ borderColor: 'rgba(0,0,0,0.12)' }}>
      <span className="text-[10px] font-extrabold uppercase shrink-0 w-[62px] pt-0.5" style={{ letterSpacing: '0.1em' }}>{label}</span>
      <span className="text-[13px] font-semibold leading-snug">{text}</span>
    </div>
  )
}

function SectionHead({ title, count, action, onAction }) {
  return (
    <div className="flex items-end justify-between mb-3">
      <h2 className="display text-[24px] leading-none flex items-center gap-2">
        {title}
        {count ? <span className="stat-num text-[13px] px-2 py-0.5 rounded-full" style={{ background: 'var(--hot)', color: 'var(--hot-ink)' }}>{count}</span> : null}
      </h2>
      {action && <button className="eyebrow" style={{ color: 'var(--accent)' }} onClick={onAction}>{action} →</button>}
    </div>
  )
}

function Tool({ icon, title, sub, onClick, hot }) {
  return (
    <button onClick={onClick} className="card p-4 text-left press">
      <span className="w-10 h-10 rounded-xl grid place-items-center"
        style={hot ? { background: 'var(--hot)', color: 'var(--hot-ink)' } : { background: 'var(--accent-soft)', color: 'var(--accent)' }}>
        <Icon name={icon} size={20} />
      </span>
      <div className="display text-[17px] leading-tight mt-3">{title}</div>
      <div className="text-[12px] mt-1" style={{ color: 'var(--ink-dim)' }}>{sub}</div>
    </button>
  )
}

// End-of-day checklist. Ephemeral by design — fresh every day.
function CloseTheLoop({ toast, fire }) {
  const [done, setDone] = React.useState(() => CLOSE_THE_LOOP.map(() => false))
  const allDone = done.every(Boolean)
  const toggle = (i) => setDone((d) => d.map((x, idx) => (idx === i ? !x : x)))
  return (
    <section className="card p-5" style={{ borderColor: allDone ? 'var(--accent)' : 'var(--line)' }}>
      <div className="display text-[22px] mb-4">Close the loop</div>
      <div className="space-y-3">
        {CLOSE_THE_LOOP.map((item, i) => (
          <button key={item} onClick={() => toggle(i)} className="w-full flex items-center gap-3 text-left" aria-pressed={done[i]}>
            <span className="w-6 h-6 rounded-md grid place-items-center shrink-0 text-[13px] font-black transition-colors"
              style={{ border: '2px solid', borderColor: done[i] ? 'var(--accent)' : 'var(--line)', background: done[i] ? 'var(--accent)' : 'transparent', color: 'var(--accent-ink)' }}>
              {done[i] ? '✓' : ''}
            </span>
            <span className="text-[15px] font-semibold" style={{ color: done[i] ? 'var(--ink-faint)' : 'var(--ink)', textDecoration: done[i] ? 'line-through' : 'none' }}>{item}</span>
          </button>
        ))}
      </div>
      <button className="btn btn-primary w-full mt-5" disabled={!allDone}
        style={!allDone ? { opacity: 0.45 } : {}}
        onClick={() => { fire(); toast?.('Day closed. Go recover.') }}>
        Call it. Go recover.
      </button>
    </section>
  )
}
