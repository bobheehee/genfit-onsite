import React from 'react'
import { Marquee, Sticker } from '../components/ui.jsx'
import { TRAINER, packages, SAFETY_LINE, SOCIAL_LINKS } from '../data/seed.js'
import { PUBLIC_EXCUSES } from '../lib/excuses.js'
import { smsHref } from '../lib/nudge.js'

// Only real links make it onto the public page. An unset handle shows nothing.
const SOCIALS = [
  ['TikTok', SOCIAL_LINKS.tiktok.url],
  ['Instagram', SOCIAL_LINKS.instagram.url],
  ['Facebook', SOCIAL_LINKS.facebook.url],
  ['YouTube', SOCIAL_LINKS.youtube.url],
].filter(([, url]) => url)

const WILL = [
  'Show up at your door, on time, with a plan.',
  'Build it around your actual stuff and your actual week.',
  'Tell you the truth, kindly. Then make you do it anyway.',
  'Modify when life happens. Not quit.',
]
const WONT = [
  'Sell you supplements or a meal plan.',
  'Make you feel bad about where you’re starting.',
  'Pretend burpees fix everything.',
  'Diagnose you. She’s your trainer, not your doctor.',
]

const TEXT_JEAN = 'Hi Jean! I found your site and I want to train with you.'

function Section({ children, className = '' }) {
  return <section className={`px-5 py-9 ${className}`}>{children}</section>
}

export default function Landing({ go }) {
  const apply = () => go('intake', { mode: 'public' })
  return (
    <div className="animate-in" style={{ overflowX: 'hidden' }}>
      {/* top bar */}
      <div className="flex items-center justify-between px-5 pt-5">
        <span className="display text-[16px] tracking-tight">GENFIT<span style={{ color: 'var(--accent)' }}>.</span>ONSITE</span>
        <button className="btn btn-line py-2 px-3 text-[12px]" onClick={() => go('dashboard')}>Trainer login</button>
      </div>

      {/* HERO — the thesis */}
      <Section className="pt-9 pb-8">
        <div className="flex items-center gap-3 mb-5">
          <Sticker className="wiggle" style={{ fontSize: 15, padding: '8px 12px 7px' }}>Train with Jean</Sticker>
          <span className="eyebrow">In-home personal training</span>
        </div>
        <h1 className="display" style={{ fontSize: 'min(17.5vw, 82px)', lineHeight: 0.86 }}>
          Training<br />where life<br />
          <span style={{ color: 'var(--accent)' }}>actually</span><br />happens.
        </h1>
        <p className="scribble mt-4" style={{ fontSize: 23 }}>(yes, your living room counts)</p>
        <p className="mt-4 text-[15px] leading-relaxed" style={{ color: 'var(--ink-dim)' }}>
          In-home personal training for real lives, real homes, real schedules, and real
          progress. No gym? No problem. Jean brings the plan, the pressure, and the progress
          to your house, garage, apartment gym, office, or wherever you’re ready to work.
        </p>
        <button className="btn btn-primary w-full mt-6 text-[17px] py-[18px]" onClick={apply}>
          Apply to train →
        </button>
        <a className="btn btn-line w-full mt-3 text-[14px]" href={smsHref(TRAINER.phone, TEXT_JEAN)}>
          Or just text Jean
        </a>
        {SOCIALS.length > 0 && (
          <div className="mt-6">
            <div className="eyebrow mb-2">Watch Jean work</div>
            <div className="flex flex-wrap gap-2">
              {SOCIALS.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer" className="chip">{name}</a>
              ))}
            </div>
          </div>
        )}
      </Section>

      {/* tape */}
      <div style={{ transform: 'rotate(-2deg)', margin: '0 -12px' }}>
        <Marquee items={['No gym? Still counts', 'The house is the gym now', 'Your space', 'Your schedule', 'Real progress', 'Strong is allowed to be inconvenient']} />
      </div>

      {/* excuses */}
      <Section className="pt-12">
        <h2 className="display text-[34px] leading-[0.92]">Go ahead.<br />Give me your <span style={{ color: 'var(--hot)' }}>best excuse.</span></h2>
        <ExcuseBar onApply={apply} />
      </Section>

      {/* Who it's for */}
      <Section>
        <h2 className="display text-[28px] mb-4">Who it’s for</h2>
        <div className="grid gap-3">
          {[
            ['Busy professionals', 'You don’t have an hour to commute to a gym. The gym comes to you.'],
            ['Home-gym owners', 'You bought the dumbbells. Now use them with a real plan.'],
            ['Comeback clients', 'Injury, time off, or starting fresh — we meet you where you are.'],
            ['50+ and strong', 'Joint-smart strength so you keep doing what you love.'],
          ].map(([t, d], i) => (
            <div key={t} className="card p-4 flex gap-4">
              <span className="stat-num text-[26px] leading-none shrink-0" style={{ color: i % 2 ? 'var(--hot)' : 'var(--accent)' }}>0{i + 1}</span>
              <div>
                <h3 className="display text-[18px] leading-tight">{t}</h3>
                <p className="text-[13px] mt-1" style={{ color: 'var(--ink-dim)' }}>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* the deal */}
      <Section>
        <h2 className="display text-[28px] mb-4">The deal</h2>
        <div className="grid gap-3">
          <div className="card p-5" style={{ borderColor: 'var(--accent)' }}>
            <div className="display text-[18px] mb-3" style={{ color: 'var(--accent)' }}>Jean will</div>
            <ul className="space-y-2.5">
              {WILL.map((t) => <li key={t} className="flex gap-3 text-[14px] font-medium"><span className="font-black" style={{ color: 'var(--accent)' }}>✓</span>{t}</li>)}
            </ul>
          </div>
          <div className="card p-5" style={{ borderColor: 'var(--hot)' }}>
            <div className="display text-[18px] mb-3" style={{ color: 'var(--hot)' }}>Jean won’t</div>
            <ul className="space-y-2.5">
              {WONT.map((t) => <li key={t} className="flex gap-3 text-[14px] font-medium"><span className="font-black" style={{ color: 'var(--hot)' }}>✕</span>{t}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      {/* Packages */}
      <Section>
        <h2 className="display text-[28px] mb-4">Service packages</h2>
        <div className="grid gap-4">
          {packages.map((p, i) => (
            <div key={p.id} className={`card p-5 relative ${i === 1 ? 'slab' : ''}`}>
              {i === 1 && <Sticker tilt="right" className="absolute" style={{ top: -10, right: 14 }}>Most picked</Sticker>}
              <h3 className="display text-[22px]">{p.name}</h3>
              <div className="stat-num text-[38px] leading-none mt-2">${p.price}
                <span className="text-[13px]" style={{ color: 'var(--ink-faint)' }}> / {p.sessions} sessions</span>
              </div>
              <div className="eyebrow mt-2">${p.per} per session</div>
              <p className="text-[13px] mt-3" style={{ color: 'var(--ink-dim)' }}>{p.blurb}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* How it works */}
      <Section>
        <h2 className="display text-[28px] mb-4">How it works</h2>
        <div className="space-y-3">
          {[
            ['Apply', 'Tell Jean your goals, space, and schedule. Two minutes.'],
            ['Onboard', 'Quick screening + a plan built for your setup. Not a template.'],
            ['Train', 'Jean shows up. You work. Every session tracked.'],
            ['Progress', 'Strength, consistency, and wins, all logged. Receipts available.'],
          ].map(([t, d], i) => (
            <div key={t} className="flex gap-4">
              <div className="stat-num text-[24px] shrink-0 w-9" style={{ color: 'var(--accent)' }}>0{i + 1}</div>
              <div className="pb-3 border-b flex-1" style={{ borderColor: 'var(--line-soft)' }}>
                <div className="display text-[18px]">{t}</div>
                <div className="text-[13px] mt-1" style={{ color: 'var(--ink-dim)' }}>{d}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Benefits + what Jean tracks */}
      <Section>
        <div className="grid gap-3">
          <div className="card p-5">
            <h2 className="display text-[20px] mb-3">In-home training benefits</h2>
            <ul className="space-y-2 text-[13px]" style={{ color: 'var(--ink-dim)' }}>
              {['Zero commute, zero gym anxiety', 'Built around your real equipment', 'Flexible around your week', 'Privacy to actually focus', 'Accountability that shows up at your door'].map((b) => (
                <li key={b} className="flex gap-2"><span style={{ color: 'var(--accent)' }}>—</span>{b}</li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <h2 className="display text-[20px] mb-3">What Jean tracks</h2>
            <div className="flex flex-wrap gap-2">
              {['Sessions', 'Consistency', 'Strength PRs', 'Mobility', 'Energy', 'Sleep', 'Mood', 'Wins'].map((t) => (
                <span key={t} className="chip" data-on="false">{t}</span>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section>
        <div className="rounded-[22px] p-6 text-center" style={{ background: 'var(--accent)', border: '2px solid var(--ink)', boxShadow: '5px 5px 0 0 var(--hot)' }}>
          <h2 className="display text-[40px] leading-[0.9]" style={{ color: 'var(--accent-ink)' }}>Ready to work?</h2>
          <p className="text-[13px] font-semibold mt-3" style={{ color: 'var(--accent-ink)', opacity: 0.75 }}>Spots are limited to keep the schedule real.</p>
          <button className="btn w-full mt-5 text-[16px]" style={{ background: 'var(--bg)', color: 'var(--ink)' }} onClick={apply}>
            Apply to train
          </button>
        </div>
      </Section>

      {/* FAQ */}
      <Section>
        <h2 className="display text-[28px] mb-4">FAQ</h2>
        <div className="space-y-2">
          {[
            ['Do I need equipment?', 'No. Jean can run a full session with nothing but your bodyweight and the space you’ve got.'],
            ['What areas do you serve?', `${TRAINER.service_area}. Ask if you’re just outside it.`],
            ['Can we train at my office or a park?', 'Yes. Living rooms, garages, driveways, apartment gyms, offices, and parks all work.'],
            ['What if I’m injured?', 'We screen for it and program around it. We don’t replace your doctor.'],
            ['Is Jean going to yell at me?', 'No. She’s direct, not mean. You’ll laugh more than you expect. You’ll also do the work.'],
            ['What if my place is a mess?', 'Good. That’s where real life happens. She has seen worse and trained in it.'],
          ].map(([q, a]) => <Faq key={q} q={q} a={a} />)}
        </div>
      </Section>

      {/* Disclaimer */}
      <Section className="pb-12">
        <div className="rounded-xl p-4" style={{ background: 'var(--surface-2)', border: '1px solid var(--line)' }}>
          <div className="eyebrow mb-2">Fitness coaching, not medical care</div>
          <p className="text-[12px] leading-relaxed" style={{ color: 'var(--ink-faint)' }}>{SAFETY_LINE}</p>
        </div>
        {SOCIALS.length > 0 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            {SOCIALS.map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" className="chip">{name}</a>
            ))}
          </div>
        )}
        <p className="text-center text-[11px] mt-6" style={{ color: 'var(--ink-faint)' }}>
          {TRAINER.brand} · <a href={`tel:${TRAINER.phone.replace(/[^\d+]/g, '')}`}>{TRAINER.phone}</a>
        </p>
      </Section>
    </div>
  )
}

// Tap an excuse, get Jean's answer. The same comebacks she actually uses.
function ExcuseBar({ onApply }) {
  const [id, setId] = React.useState(null)
  const hit = PUBLIC_EXCUSES.find((e) => e.id === id)
  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2">
        {PUBLIC_EXCUSES.map((e) => (
          <button key={e.id} className="chip py-2.5" style={{ textTransform: 'none' }} data-tone="hot" data-on={id === e.id}
            aria-pressed={id === e.id} onClick={() => setId(e.id)}>{e.says}</button>
        ))}
      </div>
      <div className="mt-4" aria-live="polite">
        {hit ? (
          <div className="card slab p-5 pop" key={hit.id} style={{ background: 'var(--surface-2)' }}>
            <div className="eyebrow">You</div>
            <p className="text-[14px] mt-1" style={{ color: 'var(--ink-dim)' }}>“{hit.says}.”</p>
            <div className="eyebrow mt-4" style={{ color: 'var(--accent)' }}>Jean</div>
            <p className="display text-[23px] leading-[1.02] mt-1" style={{ textTransform: 'none' }}>{hit.pub}</p>
            <button className="btn btn-hot w-full mt-5" onClick={onApply}>Fine. I’m out of excuses →</button>
          </div>
        ) : (
          <p className="scribble">Tap one. I’ve heard them all.</p>
        )}
      </div>
    </div>
  )
}

function Faq({ q, a }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left">
        <span className="font-bold text-[14px]">{q}</span>
        <span className="stat-num text-[18px] shrink-0" style={{ color: 'var(--accent)' }}>{open ? '–' : '+'}</span>
      </button>
      {open && <p className="px-4 pb-4 text-[13px]" style={{ color: 'var(--ink-dim)' }}>{a}</p>}
    </div>
  )
}
