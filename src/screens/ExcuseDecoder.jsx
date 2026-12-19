import React from 'react'
import { Header, Sticker } from '../components/ui.jsx'
import { EXCUSES, decodeExcuse } from '../lib/excuses.js'
import { smsHref } from '../lib/nudge.js'
import { FLOURISHES, first } from '../lib/voice.js'

// Type what the client said (or tap one). Get the honest read, a smaller
// plan that still counts, and a text back.
export default function ExcuseDecoder({ state, go, toast }) {
  const [text, setText] = React.useState('')
  const [picked, setPicked] = React.useState(null)
  const [clientId, setClientId] = React.useState('')
  const client = state.clients.find((c) => c.id === clientId) || null
  const hit = picked || decodeExcuse(text)

  const reply = hit ? (client ? `${first(client)}, ${hit.reply.charAt(0).toLowerCase()}${hit.reply.slice(1)}` : hit.reply) : ''
  const copy = async () => {
    try { await navigator.clipboard.writeText(reply); toast?.('Copied.') } catch { toast?.('Could not copy.') }
  }

  return (
    <div>
      <Header sub="Jean’s bag" title="Excuse decoder" onBack={() => go('dashboard')} />
      <div className="px-5 space-y-4">
        <div>
          <label className="eyebrow block mb-2" htmlFor="excuse">What did they say?</label>
          <input id="excuse" className="input" value={text} placeholder="“I’m slammed at work this week…”"
            onChange={(e) => { setText(e.target.value); setPicked(null) }} />
        </div>
        <div className="flex flex-wrap gap-2">
          {EXCUSES.map((e) => (
            <button key={e.id} className="chip py-2" style={{ textTransform: 'none' }} data-tone={e.notExcuse ? undefined : 'hot'}
              data-on={hit?.id === e.id} onClick={() => { setPicked(e); setText('') }}>
              {e.says}
            </button>
          ))}
        </div>

        {hit && (
          <div className="space-y-3 animate-in" key={hit.id} aria-live="polite">
            <div className="card slab p-5" style={{ background: 'var(--surface-2)' }}>
              <div className="flex items-start justify-between gap-3">
                <div className="display text-[26px] leading-[0.95]">“{hit.says}”</div>
                <Sticker tone={hit.notExcuse ? 'volt' : undefined} tilt="right" className="shrink-0 mt-1">
                  {hit.notExcuse ? 'Not an excuse' : 'Excuse logged'}
                </Sticker>
              </div>
              <Row label={hit.notExcuse ? 'The read' : 'What it usually means'} text={hit.means} />
              <Row label="The move" text={hit.move} strong />
            </div>

            <div className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="eyebrow">Text back</div>
                <select value={clientId} onChange={(e) => setClientId(e.target.value)} aria-label="Who said it"
                  className="bg-transparent text-[12px] font-semibold" style={{ color: 'var(--accent)' }}>
                  <option value="" style={{ color: '#000' }}>Nobody specific</option>
                  {state.clients.map((c) => <option key={c.id} value={c.id} style={{ color: '#000' }}>{c.name}</option>)}
                </select>
              </div>
              <p className="text-[15px] font-medium leading-snug">{reply}</p>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button className="btn btn-line btn-sm" onClick={copy}>Copy</button>
                <a className="btn btn-primary btn-sm" href={smsHref(client?.phone, reply)}>Open in Messages</a>
              </div>
            </div>

            {!hit.notExcuse && (
              <button className="btn btn-hot w-full" onClick={() => go('session', { id: client?.id, preset: hit.preset })}>
                Build the smaller session →
              </button>
            )}
            <p className="scribble text-center">{FLOURISHES.excusesLogged}</p>
          </div>
        )}

        {!hit && (
          <p className="text-[13px] text-center pt-4" style={{ color: 'var(--ink-faint)' }}>
            Most people are not lazy. They are overloaded. Start there.
          </p>
        )}
      </div>
    </div>
  )
}

function Row({ label, text, strong }) {
  return (
    <div className="mt-4">
      <div className="eyebrow mb-1" style={strong ? { color: 'var(--accent)' } : {}}>{label}</div>
      <p className={strong ? 'text-[16px] font-bold leading-snug' : 'text-[14px] leading-snug'} style={{ color: strong ? 'var(--ink)' : 'var(--ink-dim)' }}>{text}</p>
    </div>
  )
}
