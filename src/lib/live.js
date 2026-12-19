// ---------------------------------------------------------------
// Live-session hardware helpers: sound, haptics, keep-screen-awake.
// Every one of these is optional on some phone, so each fails quiet.
// ---------------------------------------------------------------

let audio = null

// Must be called from a tap before the first beep (browsers block audio otherwise).
export function primeAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume()
  } catch { /* no audio on this device */ }
}

export function beep(freq = 880, ms = 140, volume = 0.18) {
  try {
    if (!audio) return
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'square'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(volume, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000)
    osc.connect(gain)
    gain.connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + ms / 1000)
  } catch { /* ignore */ }
}

export function buzz(pattern = 30) {
  try { navigator.vibrate?.(pattern) } catch { /* iOS has no vibrate */ }
}

// Returns a release function. The lock drops whenever the tab is hidden, so
// callers re-request on visibilitychange.
export async function keepAwake() {
  try {
    const lock = await navigator.wakeLock?.request('screen')
    return () => { try { lock?.release() } catch { /* already released */ } }
  } catch {
    return () => {}
  }
}
