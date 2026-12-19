// ---------------------------------------------------------------
// Jean Mode — the personality layer.
// Jean's voice is the default. The toggle in Settings swaps to the
// neutral "HR-approved" copy. Same keys both ways, so a component
// reads voice(jeanMode).someKey and never branches on its own.
// Jean is intense, funny, sharp, practical, and human — not crude,
// not corporate, not a wellness influencer.
// ---------------------------------------------------------------

const GENERIC = {
  todaysSessions: 'Today’s sessions',
  needAttention: 'Clients needing attention',
  missedCheckIns: 'Missed check-ins',
  missedCheckIn: 'Missed check-in',
  contentIdeas: 'Content ideas',
  restDay: 'Rest day',
  noSessions: 'No sessions today. Block out a build day.',
  sessionLogged: 'Session logged. Credit used.',
  sessionLoggedDraft: 'Session logged. Draft saved to Social Studio.',
  nextUp: 'Next session',
  restOfDay: 'Later today',
  queue: 'Needs attention',
  queueEmpty: 'Nothing needs attention right now.',
  tools: 'Tools',
  scoreboard: 'At a glance',
  people: 'Clients',
  peopleSub: 'Roster',
  statSessions: 'Sessions today',
  statPeople: 'Active clients',
  sessionDone: 'Session complete',
  sessionDoneSub: 'Logged and saved.',
}

const JEAN = {
  todaysSessions: 'Today’s people to move',
  needAttention: 'People trying to slip through the cracks',
  missedCheckIns: 'They went quiet',
  missedCheckIn: 'They went quiet',
  contentIdeas: 'Stuff worth posting',
  restDay: 'Recover like you mean it',
  noSessions: 'Nobody booked. Build a day worth showing up for.',
  sessionLogged: 'Handled. Log the win.',
  sessionLoggedDraft: 'Handled. Draft saved to Social Studio.',
  nextUp: 'Next up',
  restOfDay: 'Then these people',
  queue: 'Handle it',
  queueEmpty: 'Nobody owes you. Nobody’s hiding. Suspicious. Enjoy it.',
  tools: 'Jean’s bag',
  scoreboard: 'The scoreboard',
  people: 'Your people',
  peopleSub: 'The roster',
  statSessions: 'To move today',
  statPeople: 'On the roster',
  sessionDone: 'Handled.',
  sessionDoneSub: 'Log the win. Then go text them about it.',
}

export function voice(jeanMode) {
  return jeanMode ? JEAN : GENERIC
}

// ---- greeting + the one-liner about what kind of day it is ----
export function greeting(now = new Date()) {
  const h = now.getHours()
  if (h < 5) return 'Up late, Jean.'
  if (h < 12) return 'Morning, Jean.'
  if (h < 17) return 'Afternoon, Jean.'
  return 'Evening, Jean.'
}

const DAY_LINES = [
  'Sunday. Prep now or pay for it Monday.',
  'Monday. Everyone’s a brand new person until Wednesday.',
  'Tuesday. The week’s actual first day.',
  'Wednesday. This is where people start negotiating.',
  'Thursday. Almost-Friday is not a rest day.',
  'Friday. Finish like you meant it.',
  'Saturday. Bonus points for anyone who shows.',
]
export function dayLine(now = new Date(), jeanMode = true) {
  if (!jeanMode) return now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
  return DAY_LINES[now.getDay()]
}

// ---- things Jean says mid-set. Tap for another. ----
export const HYPE_LINES = [
  'Chest up. You’re not folding laundry.',
  'Slow is smooth. Smooth is strong.',
  'That face means it’s working.',
  'Two more. I’ll count, you breathe.',
  'Don’t negotiate with the rep. Do the rep.',
  'Form first. Ego can wait in the car.',
  'You’ve carried heavier groceries than this.',
  'Breathe. This is not a hostage situation.',
  'Rest is part of the set. Scrolling isn’t.',
  'Shaking is just your muscles clapping.',
  'Good. Now do it like someone’s filming.',
  'Strong is allowed to be inconvenient.',
  'You’re not tired, you’re mid-plot.',
  'That one counted. So will the next one.',
]
export function pickHype(prev) {
  let next = prev
  while (next === prev) next = HYPE_LINES[Math.floor(Math.random() * HYPE_LINES.length)]
  return next
}

// Jean's Rules — the dashboard card. Order matters.
export const JEAN_RULES = [
  'Show up.',
  'Tell the truth.',
  'Modify, don’t quit.',
  'Do the boring thing long enough to get dangerous.',
  'Leave people stronger than you found them.',
]

// "Close the Loop" — end-of-day checklist. Keep "Home reset" subtle.
export const CLOSE_THE_LOOP = [
  'Sessions done',
  'Notes finished',
  'Tomorrow prepped',
  'People nudged',
  'Money checked',
  'Home reset unlocked',
]

// Small copy flourishes used as quiet one-liners around the app.
export const FLOURISHES = {
  meetThem: 'Meet them where they are. Then move them.',
  stillCounts: 'No gym? Still counts.',
  houseIsGym: 'The house is the gym now.',
  excusesLogged: 'Excuses logged. Plan adjusted.',
  perfectLighting: 'Progress does not need perfect lighting.',
  inconvenient: 'Strong is allowed to be inconvenient.',
  fitTheLife: 'Make the session fit the life, not the fantasy.',
}

export const first = (client) => (client?.name || 'there').split(' ')[0]
