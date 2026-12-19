// ---------------------------------------------------------------
// Nudges — texts in Jean's voice, three ways: sweet, straight, spicy.
// Nothing is sent from here. The app hands the draft to the phone's
// own Messages app, so Jean always sees it and hits send herself.
// Bodies stay plain ASCII on purpose: a curly quote or emoji forces
// SMS into a 70-character encoding and splits the message.
// ---------------------------------------------------------------
import { first } from './voice.js'

export const NUDGE_KINDS = [
  { id: 'onMyWay', label: 'On my way' },
  { id: 'late', label: 'Running late' },
  { id: 'recap', label: 'Recap' },
  { id: 'quiet', label: 'Went quiet' },
  { id: 'unpaid', label: 'Money' },
  { id: 'renew', label: 'Renewal' },
  { id: 'hype', label: 'Hype' },
  { id: 'reply', label: 'Reply' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'welcome', label: 'Welcome' },
]

const money = (n) => `$${Math.round(n || 0).toLocaleString('en-US')}`
const timeOf = (iso) => (iso ? new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'our time')
const sentence = (s) => {
  const t = (s || '').trim()
  if (!t) return ''
  return /[.!?]$/.test(t) ? t : `${t}.`
}
const lowerFirst = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s)

const TEMPLATES = {
  onMyWay: (f, c) => [
    `Hey ${f}! Heading your way now. See you at ${c.time}.`,
    `On my way. See you at ${c.time}.`,
    `On my way, ${f}. Shoes on. Excuses can wait in the other room.`,
  ],
  late: (f) => [
    `Hi ${f}, I'm running about 10 minutes behind. So sorry! Start warming up and I'll be right there.`,
    `Running 10 minutes late. Start your warm-up without me.`,
    `10 minutes behind, ${f}. That is not a break. March in place until I get there.`,
  ],
  recap: (f, c) => [
    `${f}, great work today. ${c.win} Next time: ${c.next} Drink water, eat something real, get some sleep.`,
    `Session logged. ${c.win} Next time: ${c.next}`,
    `${f}. Today counted. ${c.win} Next time: ${c.next} You're welcome in advance.`,
  ],
  quiet: (f) => [
    `Hey ${f}, I haven't heard from you and wanted to check in. No guilt. Just tell me how the week is actually going.`,
    `${f}, you went quiet. Where are we at? A one-line answer is fine.`,
    `${f}. I can hear you not texting me. Give me a day this week and we'll pretend this never happened.`,
  ],
  unpaid: (f, c) => [
    `Hi ${f}! Quick heads up, I still have ${c.amount} open for ${c.label}. Whenever you get a second. Thank you!`,
    `${f}, reminder that ${c.amount} is still open for ${c.label}. Can you send it today?`,
    `${f}, you are one of my favorite people with a ${c.amount} balance. Let's fix the second part today.`,
  ],
  renew: (f, c) => [
    `${f}, you're down to ${c.left}, which means you've been showing up. Want me to set up your next block?`,
    `${f}, you have ${c.left} on your package. Renew now so we don't lose your time slot?`,
    `${f}, ${c.left}. We are not stopping right when it gets good. Same package, or are we leveling up?`,
  ],
  hype: (f, c) => [
    `${f}!! ${c.winLine} I'm so proud of you. That was all you.`,
    `${c.winLine} That is real progress, ${f}. Remember where you started.`,
    `${c.winLine} Who even are you, ${f}? Don't get comfortable. But yes, brag about it.`,
  ],
  reply: (f) => [
    `Got your message, ${f}, and I love it. We'll work it in at our next session.`,
    `Got it. We'll handle that at our next session.`,
    `Read it, ${f}. Careful what you ask for. See you next session.`,
  ],
  birthday: (f) => [
    `Happy birthday, ${f}! I hope today is full of people who love you. See you soon.`,
    `Happy birthday, ${f}. Enjoy the day.`,
    `Happy birthday, ${f}! Eat the cake. We will discuss it never. See you at our next session.`,
  ],
  welcome: (f) => [
    `Hi ${f}! It's Jean. So glad you're doing this. Our first session is just about how you move. Nothing to prove.`,
    `${f}, it's Jean. For our first session: wear shoes you can move in, keep water nearby, and clear a little floor space.`,
    `${f}, it's Jean. The hard part was signing up. The rest is just showing up, and I'm literally coming to you.`,
  ],
}

const TONES = ['Sweet', 'Straight', 'Spicy']

// ctx: anything the caller already knows (amount, label, win, notes, message).
export function buildNudges(kind, client, ctx = {}) {
  const f = first(client)
  const credits = client?.credits ?? 0
  const win = ctx.win || client?.milestone || ''
  const filled = {
    time: timeOf(client?.nextSessionAt),
    amount: money(ctx.amount),
    label: ctx.label || 'your package',
    left: credits === 0 ? 'zero sessions' : `${credits} session${credits === 1 ? '' : 's'} left`,
    win: sentence(ctx.notes || client?.lastNotes || 'You showed up and did the work'),
    next: sentence(client?.nextFocus || 'we build on it'),
    winLine: win ? sentence(win.charAt(0).toUpperCase() + win.slice(1)) : `That session? ${sentence(lowerFirst(client?.lastNotes) || 'you crushed it')}`,
  }
  const make = TEMPLATES[kind] || TEMPLATES.quiet
  return make(f, filled).map((text, i) => ({ tone: TONES[i], text }))
}

// Which draft makes sense to open with for this client right now.
export function suggestKind(state, client) {
  if (!client) return 'quiet'
  const owes = (state.invoices || []).some((i) => i.clientId === client.id && i.status === 'unpaid') || client.payment === 'unpaid'
  if (owes) return 'unpaid'
  if (client.checkin === 'missed') return 'quiet'
  if (client.credits <= 2) return 'renew'
  if (client.milestone) return 'hype'
  return 'onMyWay'
}

// Hand the draft to the phone's Messages app. iOS wants "&body=", everything
// else wants "?body=". With no number it still opens a blank-recipient draft.
export function smsHref(phone, body) {
  const to = (phone || '').replace(/[^\d+]/g, '')
  const ios = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent)
  return `sms:${to}${ios ? '&' : '?'}body=${encodeURIComponent(body)}`
}
