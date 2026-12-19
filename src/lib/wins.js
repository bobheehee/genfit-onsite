// Real wins, read out of the data: milestones and any tracked metric that
// went up. Feeds the Today screen and pre-fills win cards.
import { first } from './voice.js'

const unitWord = (u) => (u === 's' ? ' second' : u === 'lb' ? ' lb' : ` ${u}`)

export function winsFor(state, clientId) {
  const out = []
  const client = (state.clients || []).find((c) => c.id === clientId)
  if (!client) return out
  if (client.milestone) out.push({ headline: client.milestone, detail: '' })
  const byMetric = {}
  for (const p of state.progressEntries || []) {
    if (p.clientId === clientId) (byMetric[p.metric] ||= []).push(p)
  }
  for (const [metric, pts] of Object.entries(byMetric)) {
    const sorted = [...pts].sort((a, b) => new Date(a.date) - new Date(b.date))
    const start = sorted[0]
    const latest = sorted[sorted.length - 1]
    if (sorted.length > 1 && latest.value > start.value) {
      out.push({
        headline: `${latest.value}${unitWord(latest.unit)} ${metric.toLowerCase()}`,
        detail: `${metric}: ${start.value} → ${latest.value} ${latest.unit}`,
      })
    }
  }
  return out
}

export function allWins(state) {
  return (state.clients || []).flatMap((c) => winsFor(state, c.id).map((w) => ({ ...w, client: c, who: first(c) })))
}
