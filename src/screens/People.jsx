import React from 'react'
import { Header, ClientCard, Segmented } from '../components/ui.jsx'
import { voice } from '../lib/voice.js'

// The roster, with Jean's one-line read on each person right on the card.
export default function People({ state, go }) {
  const jean = !!state.settings?.jeanMode
  const v = voice(jean)
  const [q, setQ] = React.useState('')
  const [filter, setFilter] = React.useState('all')
  const locOf = (id) => state.locations.find((l) => l.id === id)

  const needle = q.trim().toLowerCase()
  const list = state.clients.filter((c) =>
    (filter === 'all' || c.status === filter) &&
    (!needle || c.name.toLowerCase().includes(needle) || (c.goal || '').toLowerCase().includes(needle)))

  return (
    <div>
      <Header sub={`${v.peopleSub} · ${state.clients.length}`} title={v.people}
        right={<button className="btn btn-primary btn-sm shrink-0" onClick={() => go('intake')}>+ New</button>} />
      <div className="px-5 space-y-3">
        <input className="input" type="search" placeholder={jean ? 'Find someone' : 'Search clients'} value={q}
          onChange={(e) => setQ(e.target.value)} aria-label="Search clients" />
        <Segmented
          options={[{ value: 'all', label: 'All' }, { value: 'green', label: 'On track' }, { value: 'yellow', label: 'Watch' }, { value: 'red', label: 'At risk' }]}
          value={filter} onChange={setFilter} />
        {list.length === 0 ? (
          <div className="card p-6 text-center text-[13px]" style={{ color: 'var(--ink-faint)' }}>
            {jean ? 'Nobody matches. Either a typo or a ghost.' : 'No clients match.'}
          </div>
        ) : (
          <div className="space-y-2">
            {list.map((c) => (
              <ClientCard key={c.id} client={c} location={locOf(c.locationId)} onClick={() => go('client', { id: c.id })} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
