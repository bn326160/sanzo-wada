import React from 'react'
import styled from 'styled-components'
import ComboCard from './ComboCard'
import buildCombinations from './../colors/combinations'
import { spacing } from './../styles/theme.json'
import { flexColumn, media } from './../styles'

const CombinationsList = ({ colorList }) => {
  const combinations = buildCombinations(colorList)
  return (
    <ListWrapper>
      {combinations.map((combo) =>
        <CardItem key={`combo-${combo.id}`}>
          <ComboCard id={combo.id} colors={combo.colors} />
        </CardItem>
      )}
    </ListWrapper>
  )
}

export default CombinationsList

// STYLES
const ListWrapper = styled.ul`
  ${flexColumn};
  align-items: center;
  width: 100%;
  padding: ${spacing.double_pad};
  ${media.small`
    padding: ${spacing.single_pad};
  `}
`

const CardItem = styled.li`
  width: 80%;
  margin-bottom: ${spacing.double_pad};
  &:last-child {
    margin-bottom: 0;
  }
  ${media.medium`
    width: 90%;
  `}
  ${media.small`
    width: 100%;
  `}
`
