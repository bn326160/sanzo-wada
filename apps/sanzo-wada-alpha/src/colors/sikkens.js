import { accToHex, accToRgb, accToSlug } from './acc'

// Sikkens 5051 collection — 161 professional colors organized in 23 strips
// Source: https://www.sikkens.nl/nl/kleur/filters/c_7929
const SIKKENS_5051_CODES = [
  // Strip 1 — Off-White
  'ZN.00.81', 'BN.01.84', 'ZN.01.86', 'AN.01.86', 'WN.00.86', 'CN.00.85', 'BN.00.86',
  // Strip 2
  'ZN.01.81', 'AN.01.87', 'BN.01.87', 'CN.00.86', 'CN.00.87', 'CN.01.85', 'CN.00.88',
  // Strip 3
  'D0.03.83', 'ZN.00.87', 'D0.03.85', 'DN.03.87', 'D1.03.87', 'DN.00.87', 'CN.02.88',
  // Strip 4
  'D8.03.82', 'D0.03.86', 'EN.02.85', 'DN.00.84', 'DN.01.89', 'DN.00.88', 'DN.00.86',
  // Strip 5
  'E2.06.78', 'E1.04.82', 'D7.03.85', 'E0.03.84', 'EN.01.85', 'EN.02.88', 'EN.02.90',
  // Strip 6
  'E4.06.82', 'E4.05.87', 'E7.04.87', 'EN.02.86', 'E5.03.86', 'EN.02.87', 'F3.03.88',
  // Strip 7
  'E6.04.82', 'E4.04.83', 'F2.03.84', 'E7.03.86', 'E0.03.86', 'FN.02.85', 'FN.01.86',
  // Strip 8
  'F3.10.80', 'F0.08.83', 'F3.05.82', 'F6.06.84', 'F2.05.88', 'F5.04.85', 'F6.03.87',
  // Strip 9
  'F6.04.82', 'F2.06.84', 'F5.03.84', 'F8.04.85', 'F6.04.87', 'FN.02.88', 'F0.03.86',
  // Strip 10
  'F3.05.80', 'G0.05.80', 'F6.05.83', 'G0.03.86', 'F8.03.85', 'F7.03.86', 'FN.01.85',
  // Strip 11
  'F6.09.82', 'F7.06.84', 'F7.08.86', 'F5.06.87', 'G0.08.86', 'F6.05.86', 'F2.05.87',
  // Strip 12
  'F6.08.79', 'F8.07.87', 'F7.07.86', 'F6.06.87', 'F4.06.87', 'F6.06.86', 'G0.05.88',
  // Strip 13
  'G0.09.85', 'F9.08.87', 'G2.07.89', 'G1.07.86', 'GN.02.90', 'G2.03.88', 'G3.03.87',
  // Strip 14
  'G8.08.86', 'G5.09.88', 'G3.10.86', 'G2.08.88', 'G3.08.88', 'G2.03.89', 'GN.01.88',
  // Strip 15
  'G2.09.80', 'G4.08.83', 'G4.08.88', 'G4.06.87', 'G5.05.88', 'H2.04.88', 'G9.03.88',
  // Strip 16
  'HN.02.85', 'G3.04.83', 'G7.03.86', 'GN.02.86', 'HN.02.88', 'G5.03.88', 'H2.03.90',
  // Strip 17
  'J2.03.81', 'JN.02.86', 'H7.03.86', 'H4.06.85', 'H3.04.85', 'J0.04.88', 'KN.02.87',
  // Strip 18
  'NN.00.80', 'L1.03.86', 'M0.03.87', 'NN.01.85', 'MN.01.87', 'LN.00.86', 'JN.00.87',
  // Strip 19
  'QN.01.83', 'N7.03.85', 'M3.03.85', 'L2.03.87', 'MN.02.87', 'MN.01.86', 'MN.00.86',
  // Strip 20
  'S9.03.81', 'SN.02.85', 'RN.01.85', 'UN.02.86', 'UN.02.88', 'SN.00.87', 'SN.00.86',
  // Strip 21
  'T3.03.81', 'TN.02.84', 'UN.01.85', 'UN.01.87', 'UN.00.87', 'UN.00.86', 'ON.01.87',
  // Strip 22
  'ZN.01.85', 'VN.01.86', 'XN.02.86', 'XN.01.86', 'XN.00.87', 'ON.01.86', 'SN.01.86',
  // Strip 23
  'GN.00.81', 'ON.00.83', 'GN.03.87', 'GN.03.86', 'GN.00.88', 'JN.00.88', 'GN.01.89',
]

/**
 * Build the full Sikkens color database from ACC codes.
 * Each entry has: code, hex, rgb, slug, collection, url
 */
function buildSikkensColors(codes, collection) {
  return codes.map(code => {
    const hex = accToHex(code)
    const rgb = accToRgb(code)
    const slug = accToSlug(code)
    return {
      code,
      hex,
      rgb,
      slug,
      collection,
      url: `https://www.sikkens.nl/nl/kleur/${slug}`
    }
  }).filter(c => c.hex !== null)
}

// Pre-built color arrays
export const sikkens5051 = buildSikkensColors(SIKKENS_5051_CODES, '5051')

// All Sikkens colors (for matching). Start with 5051, extend later.
export const allSikkensColors = [...sikkens5051]

export default allSikkensColors
