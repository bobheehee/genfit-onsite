import React from 'react'
import { beep, buzz, keepAwake, primeAudio } from '../lib/live.js'

const PRESETS = [
  { id: '40-20', label: '40 / 20', work: 40, rest: 20, rounds: 8 },
  { id: '30-30', label: '30 / 30', work: 30, rest: 30, rounds: 8 },
  { id: '45-15', label: '45 / 15', work: 45, rest: 15, rounds: 6 },
  { id: 'tabata', label: 'Tabata', work: 20, rest: 10, rounds: 8 },
  { id: 'emom', label: 'EMOM', work: 60, rest: 0, rounds: 10 },
]

const clock = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return m ? `${m}:${String(s).padStart(2, '0')}` : String(s)
}
const stopwatch = (ms) => {
  const total = Math.floor(ms / 1000)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

// The session clock. Stopwatch for strength work, intervals for conditioning.
// It beeps the last three seconds, flips color between work and rest, keeps
// the screen awake, and can go full-screen so the client can see it from the floor.
export default function LiveTimer() {
  const [mode, setMode] = React.useState('interval')
  const [presetId, setPresetId] = React.useState('40-20')
  const [sound, setSound] = React.useState(true)
  const [big, setBig] = React.useState(false)
  const preset = PRESETS.find((p) => p.id === presetId)

  // phase: idle | work | rest | done. `left` is ms remaining (or elapsed, for the stopwatch).
  const [s, setS] = React.useState({ phase: 'idle', round: 1, left: preset.work * 1000, running: false })
  const live = React.useRef(s)
  live.current = s
  const mark = React.useRef(0) // interval: when this phase ends. stopwatch: when it started.
  const lastTick = React.useRef('')

  const reset = React.useCallback((p = preset, m = mode) => {
    setS({ phase: 'idle', round: 1, left: m === 'interval' ? p.work * 1000 : 0, running: false })
  }, [preset, mode])

  // engine
  React.useEffect(() => {
    if (!s.running) return
    const id = setInterval(() => {
      const cur = live.current
      if (mode === 'stopwatch') { setS({ ...cur, left: Date.now() - mark.current }); return }
      const left = mark.current - Date.now()
      if (left > 0) {
        const sec = Math.ceil(left / 1000)
        const tick = `${cur.phase}${cur.round}${sec}`
        if (sec <= 3 && tick !== lastTick.current) { lastTick.current = tick; if (sound) beep(620, 90); buzz(20) }
        setS({ ...cur, left })
        return
      }
      // phase over: work -> rest -> next round's work -> ... -> done
      const lastRound = cur.round >= preset.rounds
      if (cur.phase === 'work' && lastRound) {
        if (sound) { beep(880, 160); setTimeout(() => beep(1100, 160), 200); setTimeout(() => beep(1320, 320), 400) }
        buzz([80, 60, 80, 60, 200])
        setS({ phase: 'done', round: cur.round, left: 0, running: false })
        return
      }
      const toRest = cur.phase === 'work' && preset.rest > 0
      const next = toRest
        ? { phase: 'rest', round: cur.round, len: preset.rest }
        : { phase: 'work', round: cur.round + 1, len: preset.work }
      mark.current = Date.now() + next.len * 1000
      if (sound) beep(next.phase === 'work' ? 1040 : 440, 320)
      buzz(next.phase === 'work' ? [120] : [40, 40, 40])
      setS({ phase: next.phase, round: next.round, left: next.len * 1000, running: true })
    }, 150)
    return () => clearInterval(id)
  }, [s.running, mode, preset, sound])

  // keep the screen on while the clock runs (the lock drops if the tab hides)
  React.useEffect(() => {
    if (!s.running) return
    let release = () => {}
    let dead = false
    const grab = () => keepAwake().then((r) => { if (dead) r(); else release = r })
    grab()
    const onVis = () => { if (document.visibilityState === 'visible') grab() }
    document.addEventListener('visibilitychange', onVis)
    return () => { dead = true; release(); document.removeEventListener('visibilitychange', onVis) }
  }, [s.running])

  const toggle = () => {
    primeAudio()
    if (s.running) { setS({ ...s, running: false }); return }
    if (mode === 'stopwatch') {
      mark.current = Date.now() - s.left
      setS({ ...s, phase: 'work', running: true })
      return
    }
    if (s.phase === 'idle' || s.phase === 'done') {
      mark.current = Date.now() + preset.work * 1000
      if (sound) beep(1040, 320)
      setS({ phase: 'work', round: 1, left: preset.work * 1000, running: true })
    } else {
      mark.current = Date.now() + s.left
      setS({ ...s, running: true })
    }
  }
  const skip = () => { if (mode === 'interval' && s.running) mark.current = Date.now() }
  const pickMode = (m) => { setMode(m); reset(preset, m) }
  const pickPreset = (id) => { setPresetId(id); reset(PRESETS.find((p) => p.id === id), mode) }

  const interval = mode === 'interval'
  const label = !interval ? (s.running ? 'Go' : s.left ? 'Paused' : 'Ready')
    : s.phase === 'idle' ? 'Ready' : s.phase === 'done' ? 'Done' : !s.running ? 'Paused' : s.phase === 'work' ? 'Work' : 'Rest'
  const tone = !interval ? (s.running ? 'work' : 'idle') : s.phase === 'work' ? 'work' : s.phase === 'rest' ? 'rest' : s.phase === 'done' ? 'work' : 'idle'
  const colors = tone === 'work'
    ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
    : tone === 'rest'
      ? { background: 'var(--hot)', color: 'var(--hot-ink)' }
      : { background: 'var(--surface)', color: 'var(--ink)' }
  const phaseLen = (s.phase === 'rest' ? preset.rest : preset.work) * 1000
  const pct = interval && s.phase !== 'idle' && s.phase !== 'done' ? 100 - (s.left / phaseLen) * 100 : s.phase === 'done' ? 100 : 0
  const digits = interval ? (s.phase === 'done' ? '✓' : clock(s.left)) : stopwatch(s.left)

  const face = (huge) => (
    <>
      <div className="flex items-center justify-between">
        <span className="display" style={{ fontSize: huge ? 34 : 15, letterSpacing: '0.06em' }}>{label}</span>
        {interval && <span className="stat-num" style={{ fontSize: huge ? 30 : 14, opacity: 0.75 }}>{Math.min(s.round, preset.rounds)} / {preset.rounds}</span>}
      </div>
      <div className="stat-num text-center" aria-live="off"
        style={{ fontSize: huge ? 'min(44vw, 52vh)' : 92, lineHeight: 0.95, marginTop: huge ? 0 : 6 }}>
        {digits}
      </div>
      {interval && (
        <div className="rounded-full overflow-hidden" style={{ height: huge ? 14 : 8, background: 'rgba(0,0,0,0.22)', marginTop: huge ? 12 : 10 }}>
          <div style={{ width: `${pct}%`, height: '100%', background: 'currentColor', transition: 'width 0.16s linear' }} />
        </div>
      )}
    </>
  )

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <button className="chip py-2" data-on={interval} onClick={() => pickMode('interval')}>Intervals</button>
        <button className="chip py-2" data-on={!interval} onClick={() => pickMode('stopwatch')}>Stopwatch</button>
        <span className="flex-1" />
        <button className="chip py-2" data-on={sound} onClick={() => { primeAudio(); setSound((v) => !v) }} aria-pressed={sound}>
          {sound ? 'Sound on' : 'Sound off'}
        </button>
      </div>

      {interval && (
        <div className="flex gap-2 overflow-x-auto no-bar pb-1 mb-3">
          {PRESETS.map((p) => (
            <button key={p.id} className="chip py-2 shrink-0" data-tone="hot" data-on={presetId === p.id} onClick={() => pickPreset(p.id)}>
              {p.label}{p.id === 'emom' || p.id === 'tabata' ? '' : ` ×${p.rounds}`}
            </button>
          ))}
        </div>
      )}

      <div className="rounded-[20px] p-5" style={{ ...colors, border: '2px solid var(--ink)', transition: 'background 0.2s ease, color 0.2s ease' }}>
        {face(false)}
      </div>

      <div className="grid grid-cols-4 gap-2 mt-3">
        <button className="btn btn-primary col-span-2" onClick={toggle}>{s.running ? 'Pause' : s.phase === 'done' ? 'Again' : s.left && s.phase !== 'idle' ? 'Resume' : 'Start'}</button>
        <button className="btn btn-ghost text-[13px]" onClick={interval ? skip : () => reset()} disabled={interval && !s.running} style={interval && !s.running ? { opacity: 0.4 } : {}}>{interval ? 'Skip' : 'Reset'}</button>
        <button className="btn btn-ghost text-[13px]" onClick={() => setBig(true)}>Big</button>
      </div>
      {interval && (s.phase !== 'idle') && !s.running && (
        <button className="eyebrow mt-3 w-full text-center" style={{ color: 'var(--ink-faint)' }} onClick={() => reset()}>Reset the clock</button>
      )}

      {big && (
        <div className="fixed inset-0 z-50 flex flex-col p-6" style={{ ...colors, transition: 'background 0.2s ease' }}
          onClick={toggle} role="button" aria-label="Tap to start or pause">
          <div className="flex-1 flex flex-col justify-center">{face(true)}</div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-bold" style={{ opacity: 0.7 }}>Tap anywhere to {s.running ? 'pause' : 'start'}</span>
            <button className="btn btn-sm" style={{ background: 'rgba(0,0,0,0.25)', color: 'inherit' }}
              onClick={(e) => { e.stopPropagation(); setBig(false) }}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
