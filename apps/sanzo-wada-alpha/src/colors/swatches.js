import flatten from 'lodash/flatten'
import mixin from 'lodash/mixin'
import _ from 'lodash/wrapperLodash'
import colors from './colors'
import { colors as precomputedColors } from '../../assets/colors.json'
import { swatches_a } from './swatches_a.json'
import { swatches_b } from './swatches_b.json'
import { swatches_c } from './swatches_c.json'
import { swatches_d } from './swatches_d.json'
import { swatches_e } from './swatches_e.json'
import { swatches_f } from './swatches_f.json'


mixin(_, {
  flatten: flatten
})

const swatchLists = [
  swatches_a,
  swatches_b,
  swatches_c,
  swatches_d,
  swatches_e,
  swatches_f
]

// Build a lookup map from precomputed colors (with accurate ICC profile conversions)
const precomputedByIndex = {}
precomputedColors.forEach(c => {
  precomputedByIndex[c.index] = c
})

let list = []
swatchLists.forEach((e) => {
  const listObject = {
    "swatches": colors(e, precomputedByIndex),
  }
  list.push(listObject)
})

const swatchArrayAll = colors(_.flatten(swatchLists), precomputedByIndex)
const swatchArray = list 

export {
  swatchArray,
  swatchArrayAll
}