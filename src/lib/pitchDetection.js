/**
 * McLeod Pitch Method (MPM) — Normalized Square Difference Function.
 * Much more accurate than basic autocorrelation, with fewer octave errors.
 * Returns { frequency, clarity } or null if no pitch detected.
 */

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

// Pre-computed Hanning window (lazily initialized per buffer size)
const windowCache = new Map()
function getHanningWindow(size) {
  if (windowCache.has(size)) return windowCache.get(size)
  const win = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (size - 1)))
  }
  windowCache.set(size, win)
  return win
}

export function detectPitch(buffer, sampleRate) {
  const size = buffer.length

  // Check if signal is loud enough
  let rms = 0
  for (let i = 0; i < size; i++) {
    rms += buffer[i] * buffer[i]
  }
  rms = Math.sqrt(rms / size)
  if (rms < 0.01) return null

  // Apply Hanning window to reduce spectral leakage
  const window = getHanningWindow(size)
  const windowed = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    windowed[i] = buffer[i] * window[i]
  }

  // Compute Normalized Square Difference Function (NSDF)
  // NSDF(tau) = 2 * r(tau) / (m(tau))
  // where r(tau) = autocorrelation, m(tau) = sum of squared terms
  const halfSize = Math.floor(size / 2)
  const nsdf = new Float32Array(halfSize)

  for (let tau = 0; tau < halfSize; tau++) {
    let acf = 0  // autocorrelation
    let m = 0    // normalizing term
    for (let i = 0; i < halfSize; i++) {
      acf += windowed[i] * windowed[i + tau]
      m += windowed[i] * windowed[i] + windowed[i + tau] * windowed[i + tau]
    }
    nsdf[tau] = m > 0 ? (2 * acf) / m : 0
  }

  // Skip the initial positive region (trivial self-correlation around lag 0)
  // Find the first zero crossing, then collect peaks from subsequent positive regions
  let startIdx = 1
  while (startIdx < halfSize && nsdf[startIdx] > 0) {
    startIdx++
  }

  const peaks = []  // { lag, value }
  let positiveRegion = false
  let maxInRegion = -Infinity
  let maxLag = 0

  for (let i = startIdx; i < halfSize - 1; i++) {
    if (nsdf[i] > 0) {
      if (!positiveRegion) {
        positiveRegion = true
        maxInRegion = -Infinity
      }
      if (nsdf[i] > maxInRegion) {
        maxInRegion = nsdf[i]
        maxLag = i
      }
    } else if (positiveRegion) {
      if (maxInRegion > 0) {
        peaks.push({ lag: maxLag, value: maxInRegion })
      }
      positiveRegion = false
    }
  }
  if (positiveRegion && maxInRegion > 0) {
    peaks.push({ lag: maxLag, value: maxInRegion })
  }

  if (peaks.length === 0) return null

  // Find the global maximum peak value
  let globalMax = -Infinity
  for (const p of peaks) {
    if (p.value > globalMax) globalMax = p.value
  }

  // MPM: pick the first peak that exceeds CUTOFF * globalMax
  // Higher cutoff (0.95) reduces harmonic confusion vs fundamental
  const CUTOFF = 0.95
  const threshold = CUTOFF * globalMax
  let bestPeak = null
  for (const p of peaks) {
    if (p.value >= threshold) {
      bestPeak = p
      break
    }
  }

  if (!bestPeak || bestPeak.lag === 0) return null

  // Parabolic interpolation for sub-sample accuracy
  const lag = bestPeak.lag
  const prev = nsdf[lag - 1] || 0
  const curr = nsdf[lag]
  const next = nsdf[lag + 1] || 0
  const denom = 2 * (prev - 2 * curr + next)
  const shift = denom !== 0 ? (prev - next) / denom : 0
  const refinedLag = lag + (isFinite(shift) ? shift : 0)

  let frequency = sampleRate / refinedLag
  let clarity = bestPeak.value  // NSDF peak is already normalized 0-1

  // Subharmonic check: if detected frequency is high, it may be a harmonic of
  // the actual fundamental (e.g. open low-E guitar showing as B/3rd harmonic).
  // Only prefer lower pitch if the subharmonic NSDF is STRICTLY STRONGER than
  // the detected peak — the true fundamental always has the highest NSDF value,
  // so requiring > (not >=*0.90) prevents E4 → A2 false reads on clean notes.
  if (frequency > 150) {
    const SUBHARM_THRESHOLD = 0.82
    const lag3 = Math.round(refinedLag * 3)
    const lag2 = Math.round(refinedLag * 2)

    const parabolicRefine = (l) => {
      const p0 = nsdf[l - 1] || 0
      const p1 = nsdf[l]
      const p2 = nsdf[l + 1] || 0
      const d = 2 * (p0 - 2 * p1 + p2)
      const s = d !== 0 ? (p0 - p2) / d : 0
      return l + (isFinite(s) ? s : 0)
    }

    if (lag3 < halfSize - 1 && nsdf[lag3] >= SUBHARM_THRESHOLD && nsdf[lag3] > bestPeak.value) {
      frequency = sampleRate / parabolicRefine(lag3)
      clarity = nsdf[lag3]
    } else if (lag2 < halfSize - 1 && nsdf[lag2] >= SUBHARM_THRESHOLD && nsdf[lag2] > bestPeak.value) {
      frequency = sampleRate / parabolicRefine(lag2)
      clarity = nsdf[lag2]
    }
  }

  // Sanity check: musical range roughly 20 Hz to 5000 Hz
  if (frequency < 20 || frequency > 5000) return null

  return { frequency, clarity }
}

/**
 * Temperaments as per-pitch-class deviations from 12-TET, in cents (C..B, root C).
 * Applied relative to A so A4 always lands exactly on the reference pitch.
 */
export const TEMPERAMENTS = {
  equal: { label: 'Equal temperament', offsets: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // Werckmeister III (1691): four 1/4-comma narrow fifths (C-G-D-A, B-F#)
  werckmeister3: {
    label: 'Werckmeister III (1691)',
    offsets: [0, -9.8, -7.8, -5.9, -9.8, -2.0, -11.7, -3.9, -7.8, -11.7, -3.9, -7.8],
  },
  // Thomas Young No. 2 (1799)
  young: {
    label: 'Thomas Young No. 2 (1799)',
    offsets: [0, -6.1, -4.2, -2.2, -8.3, -0.1, -8.1, -2.1, -4.2, -6.2, -0.2, -8.2],
  },
}

/**
 * Given a frequency and reference A4, return note info.
 * Cents are measured against the selected temperament's target for the nearest note.
 */
export function frequencyToNote(frequency, a4 = 440, temperament = 'equal') {
  const offsets = (TEMPERAMENTS[temperament] || TEMPERAMENTS.equal).offsets
  const semitonesFromA4 = 12 * Math.log2(frequency / a4)
  const centsFromA4 = semitonesFromA4 * 100
  // Tempered target (cents from A4) for a semitone step relative to A4
  const target = (step) => {
    const pc = (((69 + step) % 12) + 12) % 12
    return step * 100 + offsets[pc] - offsets[9]
  }
  // Nearest tempered note: check the ET-nearest note and its neighbours
  const base = Math.round(semitonesFromA4)
  let roundedSemitones = base
  for (const step of [base - 1, base + 1]) {
    if (Math.abs(centsFromA4 - target(step)) < Math.abs(centsFromA4 - target(roundedSemitones))) {
      roundedSemitones = step
    }
  }
  const cents = Math.round(centsFromA4 - target(roundedSemitones))

  // A4 is MIDI note 69
  const midiNote = 69 + roundedSemitones
  const octave = Math.floor(midiNote / 12) - 1
  const noteIndex = ((midiNote % 12) + 12) % 12
  const name = NOTE_NAMES[noteIndex]

  return { name, octave, cents, midiNote }
}
