import React from 'react'
import { Header } from '../components/ui.jsx'
import { ConsentBadge } from '../components/social.jsx'
import { CARD_STYLES, CARD_SIZES, cardRules, drawWinCard, shareCard } from '../lib/wincard.js'
import { winsFor } from '../lib/wins.js'
import { first } from '../lib/voice.js'

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

// Turn a client win into an image. Drawn on this phone, shared by Jean.
// Consent decides where the card is allowed to go.
export default function WinCard({ state, go, params, toast }) {
  const [clientId, setClientId] = React.useState(params?.id || '')
  const client = state.clients.find((c) => c.id === clientId) || null
  const rules = cardRules(client)
  const suggestions = client ? winsFor(state, client.id) : []

  // open on the win that was handed in, or this client's best one
  const [headline, setHeadline] = React.useState(() => params?.headline || suggestions[0]?.headline || '')
  const [detail, setDetail] = React.useState(() => (params?.headline ? params.detail || '' : suggestions[0]?.detail || ''))
  const [named, setNamed] = React.useState(true)
  const [style, setStyle] = React.useState('poster')
  const [size, setSize] = React.useState('story')
  const canvasRef = React.useRef(null)

  // switching to a different client loads their best win
  const shownFor = React.useRef(clientId)
  React.useEffect(() => {
    if (shownFor.current === clientId) return
    shownFor.current = clientId
    setHeadline(suggestions[0]?.headline || '')
    setDetail(suggestions[0]?.detail || '')
  }, [clientId]) // eslint-disable-line react-hooks/exhaustive-deps

  const who = client && named ? first(client) : 'A client'
  const where = client ? cap(client.locationType) : 'At home'

  React.useEffect(() => {
    if (!rules.allowed || !canvasRef.current) return
    let stale = false
    const id = requestAnimationFrame(() => {
      if (!stale) drawWinCard(canvasRef.current, { style, size, headline, detail, who, where })
    })
    return () => { stale = true; cancelAnimationFrame(id) }
  }, [style, size, headline, detail, who, where, rules.allowed])

  const send = async (downloadOnly) => {
    const name = `win-${(client ? first(client) : 'card').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.png`
    const result = await shareCard(canvasRef.current, name, { downloadOnly })
    if (result === 'saved') toast?.('Saved to your downloads.')
    if (result === 'failed') toast?.('Could not make the image. Try again.')
  }

  const { w, h } = CARD_SIZES[size]

  return (
    <div>
      <Header sub="Jean’s bag" title="Win card" onBack={() => go('dashboard')} />
      <div className="px-5 space-y-4">
        <div className="card p-2">
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} aria-label="Whose win"
            className="w-full bg-transparent text-[15px] px-2 py-2 font-semibold" style={{ color: 'var(--ink)' }}>
            <option value="" style={{ color: '#000' }}>No client · general card</option>
            {state.clients.map((c) => <option key={c.id} value={c.id} style={{ color: '#000' }}>{c.name}</option>)}
          </select>
        </div>

        {/* the consent gate, said plainly */}
        <div className="rounded-xl p-4 flex items-start gap-3"
          style={rules.postable
            ? { background: 'var(--accent-soft)', border: '1px solid var(--accent)' }
            : { background: 'rgba(255,92,92,0.08)', border: '1px solid rgba(255,92,92,0.4)' }}>
          <div className="flex-1">
            <div className="eyebrow mb-1" style={{ color: rules.postable ? 'var(--accent)' : 'var(--red)' }}>
              {!rules.allowed ? 'Blocked' : rules.postable ? 'Cleared to post' : 'Private only'}
            </div>
            <p className="text-[13px] font-medium" style={{ color: 'var(--ink)' }}>{rules.note}</p>
          </div>
          {client && <ConsentBadge level={client.consent} size="sm" />}
        </div>

        {rules.allowed && (
          <>
            <div>
              <label className="eyebrow block mb-2" htmlFor="win">The win</label>
              <input id="win" className="input" value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="First full push-up" />
              {suggestions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {suggestions.map((s) => (
                    <button key={s.headline} className="chip py-1.5" style={{ textTransform: 'none' }}
                      data-on={headline === s.headline} onClick={() => { setHeadline(s.headline); setDetail(s.detail) }}>{s.headline}</button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="eyebrow block mb-2" htmlFor="detail">The fine print · optional</label>
              <input id="detail" className="input" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Goblet squat: 35 → 50 lb" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="eyebrow mb-2">Look</div>
                <div className="flex flex-wrap gap-2">
                  {CARD_STYLES.map((s) => <button key={s.id} className="chip py-2" data-on={style === s.id} onClick={() => setStyle(s.id)}>{s.label}</button>)}
                </div>
              </div>
              <div>
                <div className="eyebrow mb-2">Shape</div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(CARD_SIZES).map(([id, s]) => <button key={id} className="chip py-2" data-on={size === id} onClick={() => setSize(id)}>{s.label}</button>)}
                </div>
              </div>
            </div>
            {client && (
              <div className="flex gap-2">
                <button className="chip py-2" data-tone="hot" data-on={named} onClick={() => setNamed(true)}>Show “{first(client)}”</button>
                <button className="chip py-2" data-tone="hot" data-on={!named} onClick={() => setNamed(false)}>Anonymous</button>
              </div>
            )}

            <div className="mx-auto" style={{ width: size === 'story' ? 230 : 270, maxWidth: '100%' }}>
              <canvas ref={canvasRef} role="img" aria-label={`Win card preview: ${headline || 'no headline yet'}`}
                style={{ width: '100%', aspectRatio: `${w} / ${h}`, borderRadius: 14, border: '2px solid var(--ink)', boxShadow: '5px 5px 0 0 var(--hot)', display: 'block' }} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="btn btn-line" onClick={() => send(true)}>Save image</button>
              <button className="btn btn-primary" onClick={() => send(false)}>{rules.postable ? 'Share' : `Send to ${client ? first(client) : 'them'}`}</button>
            </div>
            <p className="text-[11px] text-center" style={{ color: 'var(--ink-faint)' }}>
              Made on this phone. Nothing uploads anywhere until you share it yourself.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
