// Scraper for Levis color data from levis.info
// Run: node scripts/scrape-levis.js
const https = require('https');

// All Levis palette colors follow: Clear/Shady + Color + A/B/C + 10-80
const HUES = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'];
const VARIANTS = ['Clear', 'Shady'];
const SUBS = ['A', 'B', 'C'];
const LEVELS = [10, 20, 30, 40, 50, 60, 70, 80];

// Brown and Grey have a slightly different ordering (Shady first in some combos)
// but the naming is the same

function buildAllColorNames() {
  const names = [];
  for (const variant of VARIANTS) {
    for (const hue of [...HUES, 'Brown', 'Grey']) {
      for (const sub of SUBS) {
        for (const level of LEVELS) {
          names.push(`${variant} ${hue} ${sub}${level}`);
        }
      }
    }
  }
  return names;
}

function nameToSlug(name) {
  return name.toLowerCase().replace(/\s+/g, '-');
}

function fetchPage(urlStr) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(urlStr);
    https.get(urlObj, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        const location = res.headers.location;
        const nextUrl = location.startsWith('http') ? location : `https://${urlObj.host}${location}`;
        return fetchPage(nextUrl).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function extractColors(html) {
  const colors = {};
  // Pattern 1: data-label + data-hex
  const regex1 = /data-label="([^"]+)"[^>]*data-hex="(#[0-9A-Fa-f]+)"/g;
  let match;
  while ((match = regex1.exec(html)) !== null) {
    colors[match[1]] = match[2];
  }
  // Pattern 2: data-item-name + data-item-id + data-item-hex
  const regex2 = /data-item-name="([^"]+)"\s+data-item-id="(\d+)"\s+data-item-hex="(#[0-9A-Fa-f]+)"/g;
  while ((match = regex2.exec(html)) !== null) {
    if (!colors[match[1]]) {
      colors[match[1]] = match[3];
    }
  }
  // Pattern 3: data-ccid + data-label + data-hex (with possible other attrs in between)
  const regex3 = /data-ccid="(\d+)"\s+data-label="([^"]+)"\s+data-hex="(#[0-9A-Fa-f]+)"/g;
  while ((match = regex3.exec(html)) !== null) {
    if (!colors[match[2]]) {
      colors[match[2]] = match[3];
    }
  }
  return colors;
}

function extractIds(html) {
  const ids = {};
  const regex = /data-ccid="(\d+)"\s+data-label="([^"]+)"/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    ids[match[2]] = match[1];
  }
  const regex2 = /data-item-name="([^"]+)"\s+data-item-id="(\d+)"/g;
  while ((match = regex2.exec(html)) !== null) {
    if (!ids[match[1]]) {
      ids[match[1]] = match[2];
    }
  }
  return ids;
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  const allColors = {}; // name -> hex
  const allIds = {};    // name -> ccid

  // Strategy: Fetch each hue's A80 (darkest) page — it shows related colors from the same palette
  // Plus fetch A10, A40 variants for broader coverage
  const seedColors = [];
  for (const variant of VARIANTS) {
    for (const hue of [...HUES, 'Brown', 'Grey']) {
      for (const sub of SUBS) {
        for (const level of [80, 40, 10]) {
          seedColors.push(`${variant} ${hue} ${sub}${level}`);
        }
      }
    }
  }

  console.error(`Fetching ${seedColors.length} seed pages...`);
  
  let fetched = 0;
  for (const name of seedColors) {
    const slug = nameToSlug(name);
    const url = `https://www.levis.info/nl/kleurpaletten/${slug}`;
    
    try {
      const html = await fetchPage(url);
      const colors = extractColors(html);
      const ids = extractIds(html);
      
      Object.assign(allColors, colors);
      Object.assign(allIds, ids);
      
      fetched++;
      if (fetched % 10 === 0) {
        console.error(`Fetched ${fetched}/${seedColors.length} pages, found ${Object.keys(allColors).length} unique colors so far`);
      }
      
      await sleep(100); // Be polite
    } catch (e) {
      console.error(`Error fetching ${name}: ${e.message}`);
    }
  }

  console.error(`\nDone! Found ${Object.keys(allColors).length} unique colors`);
  
  // Output as JSON
  const result = Object.entries(allColors)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, hex]) => ({
      name,
      hex,
      id: allIds[name] || null,
      slug: nameToSlug(name)
    }));
  
  console.log(JSON.stringify(result, null, 2));
}

main().catch(console.error);
