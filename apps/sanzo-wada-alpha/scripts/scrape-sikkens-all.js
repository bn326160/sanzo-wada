#!/usr/bin/env node
/**
 * Scrape all Sikkens 5051 colors from all 10 hue category pages.
 * Extracts ACC code + page ID from color links.
 * 
 * Usage: node scripts/scrape-sikkens-all.js
 */

const CATEGORIES = [
  { name: 'Off-White', filter: 'h_Off-White' },
  { name: 'Red', filter: 'h_Red' },
  { name: 'Orange', filter: 'h_Orange' },
  { name: 'Yellow', filter: 'h_Yellow' },
  { name: 'Lime', filter: 'h_Lime' },
  { name: 'Green', filter: 'h_Green' },
  { name: 'Teal', filter: 'h_Teal' },
  { name: 'Blue', filter: 'h_Blue' },
  { name: 'Violet', filter: 'h_Violet' },
  { name: 'Neutral', filter: 'h_Neutral' },
]

const BASE = 'https://www.sikkens.nl/nl/kleur/filters'

async function fetchCategory(cat) {
  const url = `${BASE}/${cat.filter}/c_7929`
  console.error(`Fetching ${cat.name}: ${url}`)
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'Accept': 'text/html,application/xhtml+xml',
    }
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${cat.name}`)
  return res.text()
}

function extractColors(html) {
  // Match patterns like /nl/kleur/a0-04-82-1477957 in href attributes
  const re = /\/nl\/kleur\/([a-z][a-z0-9]+-\d+-\d+-(\d+))/gi
  const colors = new Map()
  let m
  while ((m = re.exec(html)) !== null) {
    const slug = m[1]
    const pageId = m[2]
    // Convert slug back to ACC code: a0-04-82-1477957 -> A0.04.82
    // Remove the pageId suffix first
    const codePart = slug.replace(/-\d+$/, '') // e.g. a0-04-82
    // The ACC code format: LETTER_PART.NUMBER.NUMBER
    // slug format: letter-number-number (dashes for dots)
    // But some codes have 2-char letter parts like "an", "bn", etc.
    const accCode = slugToAcc(codePart)
    if (accCode && !colors.has(accCode)) {
      colors.set(accCode, parseInt(pageId, 10))
    }
  }
  return colors
}

function slugToAcc(slug) {
  // slug examples: a0-04-82, an-02-77, bn-01-84, zn-01-86
  // ACC code: A0.04.82, AN.02.77, BN.01.84, ZN.01.86
  // Split by dashes — the first part is the hue code, rest are numbers
  const parts = slug.split('-')
  if (parts.length < 3) return null
  
  // The hue part is the first segment (e.g., "a0", "an", "bn", "c8")
  // The chroma is the second (e.g., "04", "02", "51")
  // The lightness is the third (e.g., "82", "77", "39")
  const hue = parts[0].toUpperCase()
  const chroma = parts[1]
  const lightness = parts[2]
  
  return `${hue}.${chroma}.${lightness}`
}

async function main() {
  const allColors = new Map()
  
  for (const cat of CATEGORIES) {
    try {
      const html = await fetchCategory(cat)
      const colors = extractColors(html)
      console.error(`  ${cat.name}: ${colors.size} colors`)
      for (const [code, id] of colors) {
        if (!allColors.has(code)) {
          allColors.set(code, id)
        }
      }
    } catch (err) {
      console.error(`  ERROR: ${cat.name}: ${err.message}`)
    }
    // Small delay to be polite
    await new Promise(r => setTimeout(r, 500))
  }
  
  console.error(`\nTotal unique colors: ${allColors.size}`)
  
  // Sort by ACC code for readability
  const sorted = [...allColors.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  
  // Output as JS array
  const lines = sorted.map(([code, id]) => `  ['${code}', ${id}]`)
  console.log('const SIKKENS_5051 = [')
  console.log(lines.join(',\n'))
  console.log(']')
  console.log(`\n// Total: ${sorted.length} colors`)
}

main().catch(err => { console.error(err); process.exit(1) })
