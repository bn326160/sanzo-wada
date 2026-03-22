#!/usr/bin/env node
const fs = require('fs')
const entries = fs.readFileSync('/tmp/sikkens-merged-entries.txt', 'utf-8').trim()

const file = `import { accToHex, accToRgb, accToSlug } from './acc'
import { levisColors } from './levis'

// Sikkens 5051 collection — 2077 professional colors from the full catalog
// Each entry: [ACC code, Sikkens page ID] — IDs are required for working URLs
// Source: https://www.sikkens.nl/nl/kleur/filters/c_7929
const SIKKENS_5051 = [
${entries}
]

/**
 * Build the full Sikkens color database from [code, sikkensId] pairs.
 * Each entry has: code, hex, rgb, slug, collection, sikkensId, url
 */
function buildSikkensColors(entries, collection) {
  return entries.map(([code, sikkensId]) => {
    const hex = accToHex(code)
    const rgb = accToRgb(code)
    const slug = accToSlug(code)
    return {
      code,
      hex,
      rgb,
      slug,
      collection,
      sikkensId,
      url: ${'`'}https://www.sikkens.nl/nl/kleur/${'${slug}'}-${'${sikkensId}'}${'`'}
    }
  }).filter(c => c.hex !== null)
}

// Pre-built color arrays
export const sikkens5051 = buildSikkensColors(SIKKENS_5051, '5051')

// All paint colors (Sikkens + Levis) for matching
export const allSikkensColors = [...sikkens5051]
export const allPaintColors = [...sikkens5051, ...levisColors]

export default allPaintColors
`

fs.writeFileSync('src/colors/sikkens.js', file)
console.log('Written sikkens.js with', entries.split('\\n').length, 'entries')
