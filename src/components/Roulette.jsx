import React from 'react'
import { buzz } from '../lib/live.js'

const SIZE = 300
const R = SIZE / 2 - 6
const C = SIZE / 2
const FILLS = [
  { bg: 'var(--accent)', fg: 'var(--accent-ink)' },
  { bg: 'var(--surface-3)', fg: 'var(--ink)' },
  { bg: 'var(--hot)', fg: 'var(--hot-ink)' },
  { bg: 'var(--surface-3)', fg: 'var(--ink)' },
]
const point = (deg, r) => [C + r * Math.cos(((deg - 90) * Math.PI) / 180), C + r * Math.sin(((deg - 90) * Math.PI) / 180)]

// The finisher wheel. Hand the phone to the client and let them spin it.
export default function Roulette({ pool, onResult, onAdd, addLabel = 'Add to session' }) {
  const [rot, setRot] = React.useState(0)
  const [spinning, setSpinning] = React.useState(false)
  const [result, setResult] = React.useState(null)
  const timer = React.useRef(null)
  const step = 360 / pool.length

  React.useEffect(() => () => clearTimeout(timer.current), [])
  // a different pool (new client, new equipment) clears the last result
  React.useEffect(() => { setResult(null) }, [pool.map((p) => p.id).join()])

  const spin = () => {
    if (spinning) return
    const k = Math.floor(Math.random() * pool.length)
    const mid = k * step + step / 2
    const wobble = (Math.random() - 0.5) * (step - 10)
    const base = rot - (rot % 360)
    setResult(null)
    setSpinning(true)
    setRot(base + 360 * 6 + (360 - mid) + wobble)
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    timer.current = setTimeout(() => {
      setSpinning(false)
      setResult(pool[k])
      buzz([40, 60, 120])
      onResult?.(pool[k])
    }, calm ? 60 : 3700)
  }

  return (
    <div>
      <div className="relative mx-auto" style={{ width: SIZE, maxWidth: '100%' }}>
        {/* pointer */}
        <div className="absolute left-1/2 -translate-x-1/2 z-10" style={{ top: -6 }}>
          <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
            <path d="M17 32 4 6h26L17 32z" fill="var(--ink)" stroke="var(--bg)" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" role="img" aria-label="Finisher wheel"
          style={{ transform: `rotate(${rot}deg)`, transition: spinning ? 'transform 3.6s cubic-bezier(0.12, 0.78, 0.12, 1)' : 'none', display: 'block' }}>
          <circle cx={C} cy={C} r={R + 4} fill="var(--ink)" />
          {pool.map((f, i) => {
            const [x1, y1] = point(i * step, R)
            const [x2, y2] = point((i + 1) * step, R)
            const mid = i * step + step / 2
            const [tx, ty] = point(mid, R * 0.6)
            const c = FILLS[i % FILLS.length]
            return (
              <g key={f.id}>
                <path d={`M${C} ${C} L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`} fill={c.bg} stroke="var(--bg)" strokeWidth="2" />
                <text x={tx} y={ty} fill={c.fg} fontFamily="Anton, Impact, sans-serif" fontSize="13" letterSpacing="0.4"
                  textAnchor="middle" dominantBaseline="middle" transform={`rotate(${mid - 90} ${tx} ${ty})`}>
                  {f.short.toUpperCase()}
                </text>
              </g>
            )
          })}
          <circle cx={C} cy={C} r="26" fill="var(--bg)" stroke="var(--ink)" strokeWidth="3" />
          <text x={C} y={C + 1} fill="var(--ink)" fontFamily="Anton, Impact, sans-serif" fontSize="15" textAnchor="middle" dominantBaseline="middle">J</text>
        </svg>
      </div>

      <button className="btn btn-hot w-full mt-5 text-[16px]" onClick={spin} disabled={spinning} style={spinning ? { opacity: 0.6 } : {}}>
        {spinning ? 'No take-backs…' : result ? 'Spin again' : 'Spin it'}
      </button>

      <div aria-live="polite">
        {result && (
          <div className="card slab p-5 mt-5 pop" style={{ background: 'var(--surface-2)' }}>
            <div className="eyebrow" style={{ color: 'var(--hot)' }}>The wheel has spoken</div>
            <div className="display text-[30px] leading-none mt-1">{result.name}</div>
            <div className="stat-num text-[18px] mt-2" style={{ color: 'var(--accent)' }}>{result.dose}</div>
            <div className="scribble mt-2">{result.quip}</div>
            {onAdd && <button className="btn btn-primary w-full mt-4" onClick={() => onAdd(result)}>{addLabel}</button>}
          </div>
        )}
      </div>
    </div>
  )
}
