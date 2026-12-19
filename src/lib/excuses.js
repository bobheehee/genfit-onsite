// ---------------------------------------------------------------
// The Excuse Decoder.
// Jean is direct, but she is on the client's side: most people are
// not lazy, they are overloaded. Every excuse gets a read, a smaller
// plan that still counts, and a text back. Sick and hurt are NOT
// excuses — they get treated as information, not something to push
// through.
//   preset -> what to feed the Space-to-Session generator
//   pub    -> the comeback shown on the public page
// ---------------------------------------------------------------

export const EXCUSES = [
  {
    id: 'time',
    says: 'I don’t have time',
    match: ['time', 'busy', 'slammed', 'meeting', 'deadline', 'schedule', 'swamped', 'at work'],
    means: 'The day is running them. This is a scheduling problem wearing a motivation costume.',
    move: '12 minutes. Three moves. No changing clothes. Put it where the scroll break was.',
    preset: { time: 20, status: 'normal' },
    reply: 'You don\'t need an hour. Give me 12 minutes and a patch of floor. When today: before dinner or after?',
    pub: 'Good news: I come to you. Your commute is a hallway.',
  },
  {
    id: 'tired',
    says: 'I’m too tired',
    match: ['tired', 'exhausted', 'drained', 'no energy', 'wiped', 'slept'],
    means: 'Usually under-slept or under-fed, not unwilling. Pushing hard today would just prove them right.',
    move: 'Low gear. Mobility plus two easy strength moves. They should finish with more energy than they started.',
    preset: { time: 20, status: 'low energy' },
    reply: 'Tired is allowed. We go easy today: 20 minutes, and you will feel better after. Deal?',
    pub: 'Then we go easy. Easy still counts. Skipping doesn’t.',
  },
  {
    id: 'sore',
    says: 'I’m still sore',
    match: ['sore', 'stiff', 'achy', 'doms'],
    means: 'Sore is not injured. Movement fixes this more often than the couch does.',
    move: 'Recovery session: walk it out, hips, shoulders. Blood flow, zero heroics.',
    preset: { time: 20, status: 'sore' },
    reply: 'Sore means it worked. Light movement will help more than the couch. 15 easy minutes today?',
    pub: 'Sore means it worked. We move it out, we don’t sit on it.',
  },
  {
    id: 'travel',
    says: 'I’m traveling',
    match: ['travel', 'trip', 'hotel', 'flight', 'out of town', 'vacation', 'airport'],
    means: 'The routine broke. They need a version that fits in a carry-on.',
    move: 'Hotel-room version: zero equipment, 15 minutes, door closed.',
    preset: { time: 20, status: 'normal', equipment: ['none'], space: 'living room' },
    reply: 'Travel doesn\'t cancel it, it just shrinks it. I\'ll send a 15-minute no-equipment version. Do it once before you\'re back.',
    pub: 'I’ll give you a hotel-room version. No equipment. No excuses left in the minibar.',
  },
  {
    id: 'chaos',
    says: 'The house is chaos',
    match: ['kid', 'kids', 'baby', 'chaos', 'family', 'house', 'toddler', 'dog'],
    means: 'They are carrying a lot. They need permission for it to be messy.',
    move: 'Chaos session: 10 minutes. The kids can join in or heckle.',
    preset: { time: 20, status: 'low energy' },
    reply: 'Chaos is fine. I work in chaos. 10 minutes, and the kids can count your reps.',
    pub: 'I train in living rooms. I’ve been heckled by toddlers and judged by cats. Bring the chaos.',
  },
  {
    id: 'mood',
    says: 'I’m not feeling it',
    match: ['feel', 'motivat', 'mood', 'not into', 'blah', 'don’t want', "don't want", 'dont want'],
    means: 'They are waiting for motivation. It is not coming. Action goes first.',
    move: 'The five-minute rule: start, and they are allowed to quit after five. They won’t.',
    preset: { time: 20, status: 'low energy' },
    reply: 'You don\'t have to feel like it. Give me five minutes. If you still hate it, we stop. (You won\'t.)',
    pub: 'Nobody’s feeling it. We do it anyway and feel it after. That’s the whole secret.',
  },
  {
    id: 'monday',
    says: 'I’ll start Monday',
    match: ['monday', 'next week', 'new year', 'after the', 'start fresh', 'soon'],
    means: 'They want a clean slate. There isn’t one. There is today.',
    move: 'One small thing today, so Monday is not day one.',
    preset: { time: 20, status: 'normal' },
    reply: 'Monday is a made-up starting line. Do ten squats right now and text me "done". Then you already started.',
    pub: 'Monday’s booked solid with everybody else’s fresh start. I have today.',
  },
  {
    id: 'weather',
    says: 'The weather’s bad',
    match: ['weather', 'rain', 'cold', 'snow', 'hot out', 'storm', 'icy'],
    means: 'Outdoor plan, no backup. Easy fix.',
    move: 'Move it inside. Same session, less sky.',
    preset: { time: 30, status: 'normal', space: 'living room' },
    reply: 'Rain plan: we move it inside. Clear a little floor and I\'ll bring the rest.',
    pub: 'That’s the neat part. It’s in your living room.',
  },
  {
    id: 'gear',
    says: 'I don’t have equipment',
    match: ['equipment', 'weights', 'gear', 'dumbbell', 'no gym'],
    means: 'They think the stuff is the workout. It is not.',
    move: 'Bodyweight session. The floor, a wall, and a couch are plenty.',
    preset: { time: 30, status: 'normal', equipment: ['none'] },
    reply: 'You own a floor and a wall, so you\'re over-equipped. I\'ll build it around what\'s already there.',
    pub: 'Do you own a floor? A wall? A couch? You’re over-equipped.',
  },
  {
    id: 'space',
    says: 'I don’t have space',
    match: ['space', 'small', 'apartment', 'room', 'tiny', 'cramped'],
    means: 'They are picturing a gym. They need to picture a yoga mat.',
    move: 'Six feet of floor. One hallway. That is a full session.',
    preset: { time: 30, status: 'normal', space: 'living room' },
    reply: 'If you can lie down in it, we can train in it. Show me the space and I\'ll make it work.',
    pub: 'If you can lie down in it, we can train in it.',
  },
  {
    id: 'shape',
    says: 'I need to get in shape first',
    match: ['shape', 'embarrass', 'fit first', 'not ready', 'out of shape', 'judg', 'intimidat'],
    means: 'They are afraid of being judged. This one needs kindness more than a plan.',
    move: 'First session is a conversation and a few easy movements. Nothing to prove.',
    preset: { time: 30, status: 'low energy' },
    reply: 'Starting out of shape is the whole job, and you won\'t be the first. No mirrors, no audience. Just us.',
    pub: 'That’s like cleaning before the cleaner comes. No mirrors, no audience. Just you, me, and whatever your dog thinks.',
  },
  // ---- not excuses ----
  {
    id: 'sick',
    says: 'I’m sick',
    match: ['sick', 'flu', 'fever', 'a cold', 'head cold', 'covid', 'ill\\b', 'throwing up', 'nause'],
    notExcuse: true,
    means: 'That is not an excuse. That is information.',
    move: 'Rest. No make-up session, no guilt. Pick it back up when they are human again.',
    reply: 'Rest. Seriously. No making it up, no guilt. Text me when you feel human again and we\'ll pick it back up.',
  },
  {
    id: 'pain',
    says: 'Something hurts',
    match: ['hurt', 'pain', 'injur', 'tweak', 'pulled', 'sharp', 'swollen'],
    notExcuse: true,
    means: 'Pain is information, not an excuse. Jean works around it. She does not diagnose it.',
    move: 'Stop loading it. Train what does not hurt. If it is sharp or it sticks around, they see a professional.',
    reply: 'Thanks for telling me. We won\'t load it. If it\'s sharp or it sticks around, please get it looked at. We\'ll train around it in the meantime.',
  },
]

export const PUBLIC_EXCUSES = EXCUSES.filter((e) => e.pub)

// Free text in -> closest excuse. Falls back to "not feeling it".
export function decodeExcuse(text) {
  const t = (text || '').toLowerCase()
  if (!t.trim()) return null
  let best = null
  let bestHits = 0
  for (const e of EXCUSES) {
    // word-start match, so "ill" does not fire on "still" and "motivat" still catches "motivation"
    const hits = e.match.filter((m) => new RegExp(`\\b${m}`, 'i').test(t)).length
    const score = hits && e.notExcuse ? hits + 1 : hits // sick/hurt win ties
    if (score > bestHits) { best = e; bestHits = score }
  }
  return best || EXCUSES.find((e) => e.id === 'mood')
}
