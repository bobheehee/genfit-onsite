import { useState, useEffect, useCallback } from 'react'
import { seed } from '../data/seed.js'

// The live site stores under KEY. Preview builds of this branch used the
// legacy key, so fall back to it rather than strand anyone's data.
const KEY = 'genfit_onsite_v2'
const LEGACY_KEYS = ['genfit_onsite_v1']

function readRaw() {
  for (const k of [KEY, ...LEGACY_KEYS]) {
    const raw = localStorage.getItem(k)
    if (raw) return raw
  }
  return null
}

// Bring saved data (or an imported backup) up to the current shape without
// throwing any of it away. Saved values always win over seed defaults.
export function migrate(parsed) {
  const base = seed()
  const from = parsed?.version || 0
  const s = { ...base, ...parsed }

  if (from < 9) {
    // Jean's voice became the default. Flip it on once; the toggle still works.
    s.settings = { ...(parsed.settings || {}), jeanMode: true }
    // The demo clients gained a read, real-world notes and a milestone.
    // Fill those in where a saved copy predates them; never overwrite.
    const seeded = Object.fromEntries(base.clients.map((c) => [c.id, c]))
    s.clients = (parsed.clients || base.clients).map((c) => {
      const d = seeded[c.id]
      if (!d) return c
      return { ...c, clientRead: c.clientRead ?? d.clientRead, realWorld: c.realWorld ?? d.realWorld, milestone: c.milestone ?? d.milestone }
    })
    // Content ideas added to the seed since.
    const have = new Set((parsed.contentIdeas || []).map((i) => i.id))
    s.contentIdeas = [...(parsed.contentIdeas || []), ...base.contentIdeas.filter((i) => !have.has(i.id))]
  }

  s.settings = { ...base.settings, ...(s.settings || {}) }
  s.handled = s.handled || {}
  s.version = base.version
  return s
}

export function loadState() {
  try {
    const raw = readRaw()
    if (!raw) return seed()
    return migrate(JSON.parse(raw))
  } catch {
    return seed()
  }
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {}
}

// Tiny global store via a custom hook + window event so any screen stays in sync.
export function useStore() {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  const update = useCallback((fn) => {
    setState((prev) => {
      const next = typeof fn === 'function' ? fn(structuredClone(prev)) : fn
      return next
    })
  }, [])

  const reset = useCallback(() => {
    for (const k of [KEY, ...LEGACY_KEYS]) localStorage.removeItem(k)
    setState(seed())
  }, [])

  return [state, update, reset, setState]
}

export function exportJSON(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `genfit-onsite-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      try { resolve(JSON.parse(reader.result)) } catch (e) { reject(e) }
    }
    reader.onerror = reject
    reader.readAsText(file)
  })
}

// ---- format utils ----
export const fmtTime = (isoStr) =>
  new Date(isoStr).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

export const fmtDay = (isoStr) =>
  new Date(isoStr).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })

export const isToday = (isoStr) => {
  const d = new Date(isoStr), n = new Date()
  return d.toDateString() === n.toDateString()
}

export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 8)}`
