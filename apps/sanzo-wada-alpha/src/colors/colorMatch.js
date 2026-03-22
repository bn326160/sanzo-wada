import chroma from 'chroma-js'
import allPaintColors, { allSikkensColors } from './sikkens'

/**
 * Calculate Delta E 76 (CIE76) between two colors.
 * Lower = more similar. 0 = identical, <3 = barely distinguishable, <10 = close.
 */
export function deltaE(color1, color2) {
  const lab1 = chroma(color1).lab()
  const lab2 = chroma(color2).lab()
  return Math.sqrt(
    Math.pow(lab1[0] - lab2[0], 2) +
    Math.pow(lab1[1] - lab2[1], 2) +
    Math.pow(lab1[2] - lab2[2], 2)
  )
}

/**
 * Find the closest paint colors (Sikkens + Levis) for a given hex color.
 * Returns an array of { ...paintColor, deltaE } sorted by distance.
 */
export function findClosestPaint(hex, count = 5, paintColors = allPaintColors) {
  return paintColors
    .map(sc => ({
      ...sc,
      deltaE: Math.round(deltaE(hex, sc.hex) * 10) / 10
    }))
    .sort((a, b) => a.deltaE - b.deltaE)
    .slice(0, count)
}

// Backwards-compatible alias
export function findClosestSikkens(hex, count = 5, sikkensColors = allPaintColors) {
  return findClosestPaint(hex, count, sikkensColors)
}

/**
 * Find the closest Sanzo Wada colors for a given hex color.
 * wadaColors should be the flat color list from Redux.
 * Returns an array of { ...wadaColor, deltaE } sorted by distance.
 */
export function findClosestWada(hex, wadaColors, count = 5) {
  return wadaColors
    .map(wc => ({
      ...wc,
      deltaE: Math.round(deltaE(hex, wc.hex) * 10) / 10
    }))
    .sort((a, b) => a.deltaE - b.deltaE)
    .slice(0, count)
}

/**
 * Describe match quality based on Delta E value.
 */
export function matchQuality(de) {
  if (de < 1) return 'Exact'
  if (de < 3) return 'Very close'
  if (de < 6) return 'Close'
  if (de < 10) return 'Similar'
  if (de < 20) return 'Approximate'
  return 'Different'
}
