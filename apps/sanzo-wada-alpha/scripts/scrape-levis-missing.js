// Fetch missing Levis colors
const https = require('https');

function fetchPage(urlStr) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(urlStr);
    https.get(urlObj, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        const loc = res.headers.location;
        const next = loc.startsWith('http') ? loc : 'https://' + urlObj.host + loc;
        return fetchPage(next).then(resolve).catch(reject);
      }
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

const missing = [
  'Clear Red C60','Clear Red C70','Clear Orange A60','Clear Orange B60',
  'Clear Yellow B30','Clear Yellow B70','Clear Yellow C20','Clear Yellow C60',
  'Clear Green A20','Clear Green A60','Clear Green C70',
  'Clear Blue C60','Clear Blue C70',
  'Clear Brown C30','Clear Brown C50','Clear Grey C70',
  'Shady Red B60','Shady Red B70',
  'Shady Orange A20',
  'Shady Yellow A60','Shady Yellow C20','Shady Yellow C30',
  'Shady Green A20',
  'Shady Blue A30','Shady Blue A70',
  'Shady Purple A60','Shady Purple A70','Shady Purple B70',
  'Shady Brown B70','Shady Grey B70'
];

async function main() {
  const found = {};
  for (const name of missing) {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    const url = 'https://www.levis.info/nl/kleurpaletten/' + slug;
    try {
      const html = await fetchPage(url);
      
      // The main color detail div has: data-name="X" data-ccid="Y" data-colorid="Z"
      const mainRe = new RegExp('data-name="' + name + '"\\s+data-ccid="(\\d+)"\\s+data-colorid="(\\d+)"');
      const mainMatch = mainRe.exec(html);
      
      // The add-to-space button has: data-item-name="X" data-item-id="Y" data-item-hex="#Z"
      const itemRe = new RegExp('data-item-name="' + name + '"\\s+data-item-id="(\\d+)"\\s+data-item-hex="(#[0-9A-Fa-f]+)"');
      const itemMatch = itemRe.exec(html);
      
      // color-card div: data-ccid="Y" data-label="X" data-hex="#Z"
      const cardRe = new RegExp('data-ccid="(\\d+)"\\s+data-label="' + name + '"\\s+data-hex="(#[0-9A-Fa-f]+)"');
      const cardMatch = cardRe.exec(html);
      
      if (itemMatch) {
        found[name] = { hex: itemMatch[2], id: itemMatch[1] };
      } else if (cardMatch) {
        found[name] = { hex: cardMatch[2], id: cardMatch[1] };
      } else {
        // Last resort: check background-color in product container
        const bgRe = new RegExp('style="background-color:\\s*(#[0-9A-Fa-f]+)"[^>]*href="[^"]*' + slug);
        const bgMatch = bgRe.exec(html);
        if (bgMatch) {
          found[name] = { hex: bgMatch[1], id: mainMatch ? mainMatch[1] : null };
        }
      }
      
      if (found[name]) {
        process.stderr.write('Found: ' + name + ' ' + found[name].hex + ' id=' + found[name].id + '\n');
      } else {
        process.stderr.write('NOT FOUND: ' + name + ' (size: ' + html.length + ')\n');
      }
    } catch (e) {
      process.stderr.write('Error: ' + name + ' ' + e.message + '\n');
    }
    await new Promise(r => setTimeout(r, 150));
  }
  console.log(JSON.stringify(found, null, 2));
}

main();
