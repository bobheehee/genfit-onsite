// ---------------------------------------------------------------
// The Brief — reads Jean's actual data and decides what matters.
// One row per person (not one row per problem): if Devon owes money,
// went quiet AND is nearly out of credits, that is one conversation.
// Pure function of state + clock, so it is easy to reason about.
// ---------------------------------------------------------------
import { greeting, dayLine, first } from './voice.js'

const MIN = 60 * 1000
const DAY = 24 * 60 * MIN

// the local calendar day, so "handled today" rolls over at Jean's midnight, not UTC's
export const todayKey = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`
const fmtTime = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

// "in 40 min", "now", "started 12 min ago", "Tomorrow · 10:00 AM"
export function whenLabel(date, now = new Date()) {
  const diff = date - now
  const sameDay = date.toDateString() === now.toDateString()
  if (sameDay) {
    const m = Math.round(diff / MIN)
    if (m > 90) return `Today · ${fmtTime(date)}`
    if (m > 1) return `In ${m} min`
    if (m >= -10) return 'Right now'
    return `Started ${-m} min ago`
  }
  const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1)
  if (date.toDateString() === tomorrow.toDateString()) return `Tomorrow · ${fmtTime(date)}`
  return `${date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} · ${fmtTime(date)}`
}

// days until the next occurrence of a MM-DD birthday
function daysToBirthday(mmdd, now) {
  if (!mmdd) return null
  const [m, d] = mmdd.split('-').map(Number)
  if (!m || !d) return null
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let next = new Date(now.getFullYear(), m - 1, d)
  if (next < start) next = new Date(now.getFullYear() + 1, m - 1, d)
  return Math.round((next - start) / DAY)
}

export function unpaidFor(state, client) {
  const open = (state.invoices || []).filter((i) => i.clientId === client.id && i.status === 'unpaid')
  if (open.length) return { amount: open.reduce((s, i) => s + i.amount, 0), label: open[0].label, overdue: open.some((i) => new Date(i.due) < new Date()) }
  if (client.payment === 'unpaid') {
    const pkg = (state.packages || []).find((p) => p.id === client.packageId)
    return { amount: pkg?.price || 0, label: pkg?.name || 'your package', overdue: false }
  }
  return null
}

export function buildBrief(state, now = new Date()) {
  const jean = !!state.settings?.jeanMode
  const clients = state.clients || []
  const handled = state.handled || {}
  const key = todayKey(now)
  const isHandled = (id) => handled[id] === key
  const locOf = (id) => (state.locations || []).find((l) => l.id === id)

  // ---- the day ----
  const timed = clients
    .filter((c) => c.nextSessionAt)
    .map((c) => ({ c, t: new Date(c.nextSessionAt) }))
    .sort((a, b) => a.t - b.t)
  const todays = timed.filter((x) => x.t.toDateString() === now.toDateString())
  const stillOn = todays.filter((x) => now - x.t < 75 * MIN) // not long finished
  const upcoming = stillOn[0] || timed.find((x) => x.t > now) || null
  const next = upcoming && {
    client: upcoming.c,
    location: locOf(upcoming.c.locationId),
    at: upcoming.t,
    when: whenLabel(upcoming.t, now),
    today: upcoming.t.toDateString() === now.toDateString(),
  }
  const rest = stillOn.slice(1).map((x) => ({ client: x.c, at: x.t, location: locOf(x.c.locationId) }))

  // ---- one row per person ----
  const people = []
  for (const c of clients) {
    const flags = []
    const owed = unpaidFor(state, c)
    if (owed) flags.push({ kind: 'unpaid', score: owed.overdue ? 50 : 40, text: jean ? `owes you ${money(owed.amount)}` : `${money(owed.amount)} unpaid`, ctx: owed })
    if (c.checkin === 'missed') flags.push({ kind: 'quiet', score: 30, text: jean ? 'went quiet' : 'missed check-in' })
    const msg = (state.messages || []).filter((m) => m.clientId === c.id && m.from === 'client' && !m.answered).slice(-1)[0]
    if (msg) flags.push({ kind: 'reply', score: 25, text: `${jean ? 'said' : 'wrote'} “${clip(msg.text, 46)}”`, ctx: { message: msg } })
    if (c.credits <= 2) flags.push({ kind: 'renew', score: 20, text: c.credits === 0 ? 'out of credits' : `${c.credits} credit${c.credits === 1 ? '' : 's'} left` })
    if (c.milestone) flags.push({ kind: 'hype', score: 15, text: `${jean ? 'just hit' : 'milestone'}: ${c.milestone}`, ctx: { win: c.milestone } })
    const bday = daysToBirthday(c.birthday, now)
    if (bday !== null && bday <= 7) flags.push({ kind: 'birthday', score: bday === 0 ? 35 : 10, text: bday === 0 ? 'birthday is today' : `birthday in ${bday} day${bday === 1 ? '' : 's'}` })
    if (!flags.length) continue
    flags.sort((a, b) => b.score - a.score)
    const id = `p_${c.id}`
    if (isHandled(id)) continue
    people.push({
      id,
      client: c,
      flags,
      score: flags[0].score + flags.length,
      nudge: { kind: flags[0].kind, ctx: Object.assign({}, ...flags.map((f) => f.ctx || {})) },
      winCard: flags.some((f) => f.kind === 'hype'),
    })
  }
  people.sort((a, b) => b.score - a.score)

  // ---- things that are not about a client ----
  const extras = []
  const pending = (state.testimonials || []).filter((t) => t.status === 'pending').length
  if (pending && !isHandled('x_testimonials')) {
    extras.push({ id: 'x_testimonials', text: jean ? `${pending} testimonial${pending === 1 ? '' : 's'} waiting on you. Free marketing, just sitting there.` : `${pending} testimonial${pending === 1 ? '' : 's'} pending review.`, action: { label: 'Review', go: 'social' } })
  }
  const reminders = (state.reminders || []).filter((r) => !r.done)

  // ---- the numbers ----
  const openInvoices = (state.invoices || []).filter((i) => i.status === 'unpaid')
  const stats = {
    sessionsToday: todays.length,
    clients: clients.length,
    unpaidTotal: openInvoices.reduce((s, i) => s + i.amount, 0),
    unpaidCount: openInvoices.length,
    quiet: clients.filter((c) => c.checkin === 'missed').length,
  }

  // ---- the paragraph at the top ----
  const lines = []
  const n = stats.sessionsToday
  if (jean) {
    lines.push(n === 0 ? 'Nobody on the books today.' : `${n} ${n === 1 ? 'person' : 'people'} to move today.`)
    if (stats.unpaidTotal > 0) lines.push(`${money(stats.unpaidTotal)} is out there with your name on it.`)
    if (stats.quiet > 0) lines.push(`${stats.quiet === 1 ? 'One person' : `${stats.quiet} people`} went quiet. Quiet isn’t a no.`)
    if (stats.unpaidTotal === 0 && stats.quiet === 0) lines.push('Nobody owes you and nobody’s hiding. Enjoy it.')
    if (people[0]) lines.push(`Start with ${first(people[0].client)}.`)
  } else {
    lines.push(`${n} session${n === 1 ? '' : 's'} today.`)
    if (stats.unpaidTotal > 0) lines.push(`${money(stats.unpaidTotal)} unpaid across ${stats.unpaidCount} invoice${stats.unpaidCount === 1 ? '' : 's'}.`)
    if (stats.quiet > 0) lines.push(`${stats.quiet} missed check-in${stats.quiet === 1 ? '' : 's'}.`)
  }

  return {
    greeting: jean ? greeting(now) : 'Today',
    dayLine: dayLine(now, jean),
    lines,
    next,
    rest,
    people,
    extras,
    reminders,
    personalDates: state.personalDates || [],
    stats,
  }
}
