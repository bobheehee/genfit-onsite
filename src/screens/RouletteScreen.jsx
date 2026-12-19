import React from 'react'
import { Header, useConfetti } from '../components/ui.jsx'
import Roulette from '../components/Roulette.jsx'
import { finisherPool, jointsFrom } from '../lib/finishers.js'

// Stand-alone wheel. Pick who is spinning and it only offers finishers
// that person can do with what is in the room.
export default function RouletteScreen({ state, go, params }) {
  const [clientId, setClientId] = React.useState(params?.id || state.clients[0]?.id)
  const client = state.clients.find((c) => c.id === clientId) || state.clients[0]
  const pool = React.useMemo(
    () => finisherPool({ equipment: client?.equipment || ['none'], injuries: client?.injuries || [] }),
    [client])
  const [confetti, fire] = useConfetti()
  const avoiding = jointsFrom(client?.injuries || [])
  const gear = (client?.equipment || []).filter((e) => e !== 'none')

  return (
    <div>
      {confetti}
      <Header sub="Jean’s bag" title="Finisher roulette" onBack={() => go('dashboard')} />
      <div className="px-5 space-y-4">
        <div className="card p-2">
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} aria-label="Who is spinning"
            className="w-full bg-transparent text-[15px] px-2 py-2 font-semibold" style={{ color: 'var(--ink)' }}>
            {state.clients.map((c) => <option key={c.id} value={c.id} style={{ color: '#000' }}>{c.name}</option>)}
          </select>
        </div>
        <p className="text-[12px]" style={{ color: 'var(--ink-faint)' }}>
          Rigged in their favor: built for {gear.length ? gear.join(', ') : 'bodyweight'}
          {avoiding.length ? `, nothing that loads the ${avoiding.join(' or ')}` : ''}.
        </p>
        <Roulette pool={pool} onResult={fire}
          onAdd={() => go('session', { id: client.id })} addLabel="Run their session →" />
      </div>
    </div>
  )
}
