// ---------------------------------------------------------------
// Finisher Roulette — what goes on the wheel.
// The wheel is a toy, the pool is not: it only offers finishers the
// client can actually do with the equipment in the room, and it drops
// anything that loads a joint they have flagged.
// ---------------------------------------------------------------

export const FINISHERS = [
  { id: 'f_carry', name: 'Suitcase carries', short: 'Carries', dose: '4 laps', needs: ['dumbbell', 'kettlebell'], loads: [], quip: 'Groceries, but make it personal.' },
  { id: 'f_wallsit', name: 'Wall sit', short: 'Wall sit', dose: '3 × 40s', needs: ['none'], loads: ['knee'], quip: 'The wall is doing nothing. You are doing everything.' },
  { id: 'f_plank', name: 'Plank ladder', short: 'Planks', dose: '20s · 30s · 40s', needs: ['none'], loads: ['shoulder'], quip: 'Time moves differently down here.' },
  { id: 'f_swing', name: 'Kettlebell swings', short: 'Swings', dose: '5 × 10', needs: ['kettlebell'], loads: ['back'], quip: 'Hips, not arms. The bell is just along for the ride.' },
  { id: 'f_tempo', name: 'Tempo squats', short: 'Slow squats', dose: '2 × 12, slow', needs: ['none'], loads: ['knee'], quip: 'Slow on the way down. Yes, slower than that.' },
  { id: 'f_march', name: 'Fast march', short: 'March', dose: '4 × 30s', needs: ['none'], loads: [], quip: 'Knees up. The neighbors can deal.' },
  { id: 'f_stairs', name: 'Stair climbs', short: 'Stairs', dose: '5 trips', needs: ['stairs'], loads: ['knee'], quip: 'You pay a mortgage on those stairs. Use them.' },
  { id: 'f_band', name: 'Band row burnout', short: 'Band rows', dose: '3 × 15', needs: ['bands'], loads: [], quip: 'Squeeze like you mean it.' },
  { id: 'f_deadbug', name: 'Dead bugs', short: 'Dead bugs', dose: '3 × 8 a side', needs: ['none'], loads: [], quip: 'Looks silly. Works anyway.' },
  { id: 'f_bridge', name: 'Glute bridge hold', short: 'Bridges', dose: '3 × 30s', needs: ['none'], loads: [], quip: 'Hold it. Think about your choices.' },
  { id: 'f_pushup', name: 'Push-up pyramid', short: 'Push-ups', dose: '1-2-3-4-3-2-1', needs: ['none'], loads: ['shoulder'], quip: 'Any version counts. Collapsing is not a version.' },
  { id: 'f_stepup', name: 'Bench step-ups', short: 'Step-ups', dose: '3 × 10 a side', needs: ['bench'], loads: ['knee'], quip: 'Stand all the way up. All the way.' },
  { id: 'f_dance', name: 'Dance break', short: 'Dance break', dose: 'One whole song', needs: ['none'], loads: [], quip: 'Client picks the song. Jean judges.' },
  { id: 'f_mercy', name: 'Mercy', short: 'Mercy', dose: 'Stretch it out', needs: ['none'], loads: [], quip: 'The wheel has spoken. Enjoy it. It will not happen twice.' },
]

// pull joints out of free-text injury notes ("Mild right shoulder", "Tight hips")
export function jointsFrom(injuries = []) {
  const text = injuries.join(' ').toLowerCase()
  const out = []
  if (/knee/.test(text)) out.push('knee')
  if (/back|spine|pelvic|core/.test(text)) out.push('back')
  if (/shoulder|neck|wrist|elbow/.test(text)) out.push('shoulder')
  return out
}

const STATUS_AVOID = { 'knee sensitive': ['knee'], 'back sensitive': ['back'], 'shoulder sensitive': ['shoulder'] }

export function finisherPool({ equipment = ['none'], injuries = [], status = 'normal', size = 8 } = {}) {
  const have = ['none', ...equipment]
  const avoid = [...jointsFrom(injuries), ...(STATUS_AVOID[status] || [])]
  const ok = FINISHERS.filter((f) => f.needs.some((n) => have.includes(n)) && !f.loads.some((j) => avoid.includes(j)))
  // equipment-specific ones first so the wheel reflects the room, then pad with bodyweight
  const withGear = ok.filter((f) => !f.needs.includes('none'))
  const bodyweight = ok.filter((f) => f.needs.includes('none') && f.id !== 'f_mercy' && f.id !== 'f_dance')
  const pool = [...withGear, ...bodyweight].slice(0, size - 2)
  // the two wildcards always make the wheel
  return [...pool, FINISHERS.find((f) => f.id === 'f_dance'), FINISHERS.find((f) => f.id === 'f_mercy')]
}
