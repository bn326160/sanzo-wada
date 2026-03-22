const buildCombinations = (swatches) => {
  const comboMap = {}

  swatches.forEach((swatch) => {
    swatch.combinations.forEach((comboId) => {
      if (!comboMap[comboId]) {
        comboMap[comboId] = []
      }
      comboMap[comboId].push({
        hex: swatch.hex,
        name: swatch.name,
        slug: swatch.slug
      })
    })
  })

  const combinations = Object.keys(comboMap)
    .map(Number)
    .sort((a, b) => a - b)
    .map((id) => ({
      id,
      colors: comboMap[id]
    }))

  return combinations
}

export default buildCombinations
