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
  <Column>
    <LandscapeRect style={{ backgroundColor: comboColors[0].hex }} />
    <Row>
      <Rect style={{ backgroundColor: comboColors[1].hex }} />
      <Rect style={{ backgroundColor: comboColors[2].hex }} />
    </Row>
    <LandscapeRect style={{ backgroundColor: comboColors[3].hex }} />
  </Column>

const ComboCard = ({ id, colors: comboColors }) => {
  const count = comboColors.length
  return (
    <CardLink to={`/combination/${id}`}>
      <ComboId>{id}</ComboId>
      {count === 2 && <TwoColorLayout comboColors={comboColors} />}
      {count === 3 && <ThreeColorLayout comboColors={comboColors} />}
      {count >= 4 && <FourColorLayout comboColors={comboColors} />}
    </CardLink>
  )
}

export default ComboCard

// STYLES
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

const Column = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`

const Square = styled.div`
  flex: 1;
  aspect-ratio: 1;
`

const LandscapeRect = styled.div`
  width: 100%;
  aspect-ratio: 2 / 1;
`

const Rect = styled.div`
  flex: 1;
  aspect-ratio: 1;
`
