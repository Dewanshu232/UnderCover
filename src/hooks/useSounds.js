// Programmatic sound effects using Web Audio API — no files needed

let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function playTone({ type = 'sine', freq = 440, endFreq, gain = 0.3, duration = 0.1, delay = 0 }) {
  try {
    const ac = getCtx()
    const osc = ac.createOscillator()
    const gainNode = ac.createGain()
    osc.connect(gainNode)
    gainNode.connect(ac.destination)

    osc.type = type
    osc.frequency.setValueAtTime(freq, ac.currentTime + delay)
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, ac.currentTime + delay + duration)
    }

    gainNode.gain.setValueAtTime(gain, ac.currentTime + delay)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + delay + duration)

    osc.start(ac.currentTime + delay)
    osc.stop(ac.currentTime + delay + duration)
  } catch (e) {
    // silently fail if audio not supported
  }
}

export const sounds = {
  click() {
    playTone({ type: 'square', freq: 600, endFreq: 800, gain: 0.12, duration: 0.06 })
  },

  add() {
    playTone({ type: 'sine', freq: 500, endFreq: 700, gain: 0.18, duration: 0.12 })
    playTone({ type: 'sine', freq: 750, gain: 0.1, duration: 0.08, delay: 0.1 })
  },

  remove() {
    playTone({ type: 'sine', freq: 500, endFreq: 200, gain: 0.15, duration: 0.15 })
  },

  flip() {
    playTone({ type: 'sine', freq: 200, endFreq: 900, gain: 0.2, duration: 0.25 })
    playTone({ type: 'sine', freq: 900, endFreq: 600, gain: 0.1, duration: 0.15, delay: 0.2 })
  },

  reveal() {
    // Dramatic sting
    playTone({ type: 'sawtooth', freq: 100, endFreq: 400, gain: 0.2, duration: 0.3 })
    playTone({ type: 'sine', freq: 400, endFreq: 800, gain: 0.25, duration: 0.4, delay: 0.25 })
    playTone({ type: 'sine', freq: 800, gain: 0.15, duration: 0.3, delay: 0.6 })
  },

  vote() {
    playTone({ type: 'triangle', freq: 300, endFreq: 150, gain: 0.2, duration: 0.15 })
  },

  eliminate() {
    // Dramatic descending sting
    playTone({ type: 'sawtooth', freq: 400, endFreq: 80, gain: 0.3, duration: 0.5 })
    playTone({ type: 'sine', freq: 200, endFreq: 50, gain: 0.2, duration: 0.4, delay: 0.3 })
  },

  civilianWin() {
    // Triumphant fanfare
    const notes = [523, 659, 784, 1047]
    notes.forEach((freq, i) => {
      playTone({ type: 'sine', freq, gain: 0.2, duration: 0.2, delay: i * 0.12 })
      playTone({ type: 'triangle', freq: freq * 1.5, gain: 0.08, duration: 0.2, delay: i * 0.12 })
    })
  },

  undercoverWin() {
    // Sneaky ascending
    const notes = [200, 250, 180, 300, 150]
    notes.forEach((freq, i) => {
      playTone({ type: 'sawtooth', freq, gain: 0.15, duration: 0.15, delay: i * 0.1 })
    })
  },

  mrWhiteWin() {
    // Ghostly
    playTone({ type: 'sine', freq: 300, endFreq: 600, gain: 0.15, duration: 0.6 })
    playTone({ type: 'sine', freq: 600, endFreq: 300, gain: 0.1, duration: 0.6, delay: 0.5 })
  },

  navigate() {
    playTone({ type: 'sine', freq: 400, endFreq: 600, gain: 0.1, duration: 0.08 })
  },

  error() {
    playTone({ type: 'square', freq: 200, endFreq: 150, gain: 0.15, duration: 0.15 })
    playTone({ type: 'square', freq: 150, endFreq: 100, gain: 0.12, duration: 0.15, delay: 0.12 })
  },

  nextTurn() {
    playTone({ type: 'sine', freq: 660, gain: 0.12, duration: 0.08 })
    playTone({ type: 'sine', freq: 880, gain: 0.1, duration: 0.08, delay: 0.07 })
  },
}

export function useSounds() {
  return sounds
}
