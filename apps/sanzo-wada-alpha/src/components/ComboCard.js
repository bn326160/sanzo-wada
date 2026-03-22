import React from 'react'
import styled from 'styled-components'
import { Link } from 'react-router-dom'
import { colors, spacing } from './../styles/theme.json'
import { microType, media } from './../styles'

const TwoColorLayout = ({ comboColors }) =>
  <Row>
    <Square style={{ backgroundColor: comboColors[0].hex }} />
    <Square style={{ backgroundColor: comboColors[1].hex }} />
  </Row>

const ThreeColorLayout = ({ comboColors }) =>
  <Row>
    <Square style={{ backgroundColor: comboColors[0].hex }} />
    <Square style={{ backgroundColor: comboColors[1].hex }} />
    <Square style={{ backgroundColor: comboColors[2].hex }} />
  </Row>

const FourColorLayout = ({ comboColors }) =>
  <FourGrid>
    <GridCell style={{ backgroundColor: comboColors[0].hex, gridColumn: '2 / 4', gridRow: '1' }} />
    <GridCell style={{ backgroundColor: comboColors[1].hex, gridColumn: '1 / 3', gridRow: '2' }} />
    <GridCell style={{ backgroundColor: comboColors[2].hex, gridColumn: '3 / 5', gridRow: '2' }} />
    <GridCell style={{ backgroundColor: comboColors[3].hex, gridColumn: '2 / 4', gridRow: '3' }} />
  </FourGrid>

const ComboCard = ({ id, colors: comboColors, starred, onToggleStar }) => {
  const count = comboColors.length
  const handleStar = (e) => {
    e.preventDefault()
    onToggleStar(id)
  }
  return (
    <CardWrapper>
      <CardLink to={`/combination/${id}`}>
        <ComboId>{id}</ComboId>
        {count === 2 && <TwoColorLayout comboColors={comboColors} />}
        {count === 3 && <ThreeColorLayout comboColors={comboColors} />}
        {count >= 4 && <FourColorLayout comboColors={comboColors} />}
      </CardLink>
      <StarButton onClick={handleStar} title={starred ? 'Unstar' : 'Star'}>
        {starred ? '★' : '☆'}
      </StarButton>
    </CardWrapper>
  )
}

export default ComboCard

// STYLES
const CardWrapper = styled.div`
  position: relative;
  width: 100%;
`

const CardLink = styled(Link)`
  display: block;
  position: relative;
  text-decoration: none;
  width: 100%;
  transition: opacity 300ms ease;
  will-change: opacity;
  &:hover {
    opacity: 0.85;
  }
`

const StarButton = styled.button`
  position: absolute;
  top: ${spacing.micro_pad};
  right: ${spacing.micro_pad};
  z-index: 2;
  background: none;
  border: 0;
  cursor: pointer;
  font-size: 2rem;
  line-height: 1;
  color: ${colors.med_grey};
  transition: transform 200ms ease;
  &:hover {
    transform: scale(1.2);
  }
`

const ComboId = styled.span`
  ${microType};
  position: absolute;
  top: ${spacing.micro_pad};
  left: ${spacing.micro_pad};
  color: ${colors.med_grey};
  z-index: 1;
  pointer-events: none;
`

const Row = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
`

const Square = styled.div`
  flex: 1;
  aspect-ratio: 1;
`

const FourGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(3, 1fr);
  width: 100%;
`

const GridCell = styled.div`
  aspect-ratio: 2 / 1;
`
