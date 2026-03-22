import chroma from 'chroma-js'

// ACC (AkzoNobel Color Coding) notation: "F3.10.80"
// Format: [HueLetter][HueDigit].[Chroma].[Lightness]
// Special: "NN" = pure neutral, "XN" = near-neutral variant of hue X

// 25 hue letters (A-H, J-Z, skipping I) mapped to approximate CIE LCh hue angles.
// The ACC wheel starts at A (yellow ~85°) and progresses:
// A=yellow → D=orange → F=red-orange → H=red → K=magenta → N=purple → Q=blue → T=cyan → W=green → Z=yellow-green
const HUE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z']

// Each letter spans 360/25 = 14.4°, each digit adds 1.44°
// A0 starts at approximately 85° (yellow) in CIE LCh
const HUE_OFFSET = 85
const LETTER_SPAN = 360 / HUE_LETTERS.length // 14.4°

// Chroma scaling: ACC chroma values (typically 0–50) map to CIE C*
// Empirically, ACC chroma ≈ CIE C* × 0.45 (so multiply ACC by ~2.2)
const CHROMA_SCALE = 2.2

/**
 * Parse an ACC color code string into its components.
 * Examples: "F3.10.80", "NN.00.81", "GN.02.86"
 */
export function parseACC(code) {
  const upper = code.toUpperCase().trim()
  const parts = upper.split('.')

  if (parts.length !== 3) return null

  const hueCode = parts[0]
  const accChroma = parseFloat(parts[1])
  const accLightness = parseFloat(parts[2])

  if (isNaN(accChroma) || isNaN(accLightness)) return null

  // Pure neutral
  if (hueCode === 'NN') {
    return { hueCode, hueLetter: null, hueDigit: null, accChroma, accLightness, isNeutral: true, isNearNeutral: false }
  }

  // Near-neutral (e.g., "GN", "FN", "BN")
  if (hueCode.length === 2 && hueCode[1] === 'N') {
    return { hueCode, hueLetter: hueCode[0], hueDigit: null, accChroma, accLightness, isNeutral: false, isNearNeutral: true }
  }

  // Standard hue (e.g., "F3", "G0", "D8")
  if (hueCode.length === 2) {
    const letter = hueCode[0]
    const digit = parseInt(hueCode[1], 10)
    if (!HUE_LETTERS.includes(letter) || isNaN(digit)) return null
    return { hueCode, hueLetter: letter, hueDigit: digit, accChroma, accLightness, isNeutral: false, isNearNeutral: false }
  }

  return null
}

/**
 * Convert parsed ACC components to CIE LCh values.
 * ACC hue progresses: A=yellow → D=orange → F=red → H=red-purple → K=magenta → N=blue-purple → Q=blue → T=cyan → W=green → Z=yellow-green
 * This is the DECREASING direction in CIE LCh hue angle.
 */
export function accToLCh(parsed) {
  const L = parsed.accLightness
  const C = parsed.accChroma * CHROMA_SCALE

  if (parsed.isNeutral) {
    return { L, C: 0, h: 0 }
  }

  let letterIndex
  if (parsed.isNearNeutral) {
    letterIndex = HUE_LETTERS.indexOf(parsed.hueLetter)
    const h = ((HUE_OFFSET - letterIndex * LETTER_SPAN - LETTER_SPAN / 2) % 360 + 360) % 360
    return { L, C, h }
  }

  letterIndex = HUE_LETTERS.indexOf(parsed.hueLetter)
  const h = ((HUE_OFFSET - letterIndex * LETTER_SPAN - parsed.hueDigit * (LETTER_SPAN / 10)) % 360 + 360) % 360
  return { L, C, h }
}

/**
 * Convert CIE LCh to hex via chroma-js.
 */
export function lchToHex(L, C, h) {
  try {
    return chroma.lch(L, C, h).hex()
  } catch (e) {
    // Fallback for out-of-gamut colors: clamp
    return chroma.lch(Math.max(0, Math.min(100, L)), Math.max(0, C), h).hex()
  }
}

/**
 * Convert an ACC code string directly to a hex color.
 * Returns null if the code cannot be parsed.
 */
export function accToHex(code) {
  const parsed = parseACC(code)
  if (!parsed) return null
  const { L, C, h } = accToLCh(parsed)
  return lchToHex(L, C, h)
}

/**
 * Convert an ACC code string to an RGB array [r, g, b].
 */
export function accToRgb(code) {
  const hex = accToHex(code)
  if (!hex) return null
  return chroma(hex).rgb()
}

/**
 * Convert an ACC code to CIE Lab values (for Delta E calculations).
 */
export function accToLab(code) {
  const hex = accToHex(code)
  if (!hex) return null
  return chroma(hex).lab()
}

/**
 * Format an ACC code into a Sikkens website URL slug.
 * "F3.10.80" → "f3-10-80"
 */
export function accToSlug(code) {
  return code.toLowerCase().replace(/\./g, '-')
}
