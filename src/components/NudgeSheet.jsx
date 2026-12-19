import React from 'react'
import { Sheet } from './ui.jsx'
import { NUDGE_KINDS, buildNudges, smsHref, suggestKind } from '../lib/nudge.js'
import { todayKey } from '../lib/brief.js'
import { first } from '../lib/voice.js'

// A text to a client, drafted in Jean's voice. Jean edits it if she wants,
// then hands it to her own Messages app. Nothing sends from here.
// req: { clientId?, kind?, ctx? }
export default function NudgeSheet({ req, state, update, onClose, toast }) {
  const open = !!req
  const [clientId, setClientId] = React.useState(null)
  const [kind, setKind] = React.useState('quiet')
  const [tone, setTone] = React.useState(1)
  const [text, setText] = React.useState('')
  const [phoneDraft, setPhoneDraft] = React.useState('')

  const client = state.clients.find((c) => c.id === clientId) || null
  const ctx = req?.ctx || {}

  // a new request resets the sheet
  React.useEffect(() => {
    if (!req) return
    const id = req.clientId || state.clients[0]?.id || null
    const c = state.clients.find((x) => x.id === id)
    setClientId(id)
    setKind(req.kind || suggestKind(state, c))
    setTone(1)
  }, [req]) // eslint-disable-line react-hooks/exhaustive-deps

  // any change to who / what / how rewrites the draft
  React.useEffect(() => {
    if (!open || !client) return
    setText(buildNudges(kind, client, ctx)[tone].text)
    setPhoneDraft(client.phone || '')
  }, [open, clientId, kind, tone]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null

  const savePhone = () => {
    if (!client || phoneDraft === (client.phone || '')) return
    update((s) => ({ ...s, clients: s.clients.map((c) => (c.id === client.id ? { ...c, phone: phoneDraft.trim() } : c)) }))
  }

  // once it is handed off, take this person out of today's queue
  const settle = () => {
    if (!client) return
    update((s) => ({
      ...s,
      handled: { ...(s.handled || {}), [`p_${client.id}`]: todayKey() },
      messages: kind === 'reply' ? (s.messages || []).map((m) => (m.clientId === client.id ? { ...m, answered: true } : m)) : s.messages,
    }))
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); toast?.('Copied. Paste it wherever.') } catch { toast?.('Could not copy. Select the text instead.') }
    settle()
    onClose()
  }

  return (
    <Sheet open onClose={onClose} eyebrow="A text, in your voice" title={client ? `Text ${first(client)}` : 'Text someone'}>
      {!req.clientId && (
        <select value={clientId || ''} onChange={(e) => setClientId(e.target.value)} className="input mb-3" aria-label="Who is this for">
          {state.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      )}

      <div className="flex gap-2 overflow-x-auto no-bar -mx-5 px-5 pb-1">
        {NUDGE_KINDS.map((k) => (
          <button key={k.id} className="chip py-2 shrink-0" data-on={kind === k.id} onClick={() => setKind(k.id)}>{k.label}</button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 mt-3">
        {['Sweet', 'Straight', 'Spicy'].map((t, i) => (
          <button key={t} className="chip py-2.5 justify-center" data-tone="hot" data-on={tone === i} onClick={() => setTone(i)}>{t}</button>
        ))}
      </div>

      <textarea className="input mt-3" rows="5" value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" />
      <div className="flex items-center justify-between mt-1">
        <span className="text-[11px]" style={{ color: 'var(--ink-faint)' }}>Edit anything. It’s your name on it.</span>
        <span className="stat-num text-[11px]" style={{ color: text.length > 300 ? 'var(--yellow)' : 'var(--ink-faint)' }}>{text.length}</span>
      </div>

      <label className="block mt-3">
        <span className="eyebrow block mb-1.5">{client ? `${first(client)}’s number` : 'Number'} · optional</span>
        <input className="input" type="tel" inputMode="tel" autoComplete="off" placeholder="Add it once, it sticks"
          value={phoneDraft} onChange={(e) => setPhoneDraft(e.target.value)} onBlur={savePhone} />
      </label>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <button className="btn btn-line" onClick={copy}>Copy</button>
        <a className="btn btn-primary text-[14px] whitespace-nowrap" href={smsHref(phoneDraft, text)} onClick={() => { savePhone(); settle(); onClose() }}>Open in Messages</a>
      </div>
      <p className="text-[11px] mt-3 text-center" style={{ color: 'var(--ink-faint)' }}>
        Opens your texting app with this ready to go. Nothing sends until you hit send.
      </p>
    </Sheet>
  )
}
