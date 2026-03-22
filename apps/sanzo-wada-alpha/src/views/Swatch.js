import React from 'react'
import styled from 'styled-components'
import chroma from 'chroma-js'
import { swatchData, SwatchHeader, CopyHex } from './../components'
import { flexColumn, flexRow, ComboLink, ComboHex, bigType, ComboTitle, smallType, microType, media } from './../styles'
import { spacing, colors } from './../styles/theme.json'
import { findClosestPaint, matchQuality } from './../colors/colorMatch'

const Swatch = (props) => {
  const paintMatches = props.hex ? findClosestPaint(props.hex, 5) : []
  return (
    <React.Fragment>
      <SwatchHeader>
        <ComboTitle>
          {props.name}
        </ComboTitle>
        <ComboHex>
          <CopyHex hex={props.hex} />
        </ComboHex>
      </SwatchHeader>
      <SwatchSection style={{ backgroundColor: props.hex }} hex={props.hex}>
        <ComboHeader><span>Combinations:</span></ComboHeader>
        <ComboList>
          {props.combinations.map((combo, i) =>
            <ComboLink to={`/combination/${combo}`} key={`${props.slug}-${combo}`} hex={props.hex}>{combo}</ComboLink>
          )}
        </ComboList>
        {paintMatches.length > 0 && (
          <SikkensSection>
            <ComboHeader><span>Closest Paint Colors:</span></ComboHeader>
            <SikkensGrid>
              {paintMatches.map((match, i) => (
                <SikkensCard
                  key={`${match.collection}-${match.code}`}
                  href={match.url || undefined}
                  target={match.url ? '_blank' : undefined}
                  rel={match.url ? 'noopener noreferrer' : undefined}
                >
                  <SikkensPreview style={{ backgroundColor: match.hex }} />
                  <SikkensInfo hex={props.hex}>
                    <SikkensCode>{match.code}</SikkensCode>
                    <SikkensMeta>{match.collection === 'levis' ? 'Levis' : 'Sikkens 5051'} · ΔE {match.deltaE} · {matchQuality(match.deltaE)}</SikkensMeta>
                  </SikkensInfo>
                </SikkensCard>
              ))}
            </SikkensGrid>
          </SikkensSection>
        )}
      </SwatchSection>
    </React.Fragment>
  )
}

export default swatchData(Swatch)

// STYLES
const SwatchSection = styled.section`
  ${flexColumn};
  width: 100%;
  flex: 1;
  padding: ${spacing.double_pad} 0 ${spacing.big_pad};
  * {
    color: ${(props) =>
      chroma.contrast(props.hex, colors.grey) > 2 ? colors.grey : colors.black}!important;
  }
`

const ComboList = styled.menu`
  ${flexColumn};
  padding: 0 ${spacing.single_pad};
`

const ComboHeader = styled.h2`
  ${bigType};
  padding: 0 ${spacing.single_pad} ${spacing.single_pad};
`

const SikkensSection = styled.div`
  ${flexColumn};
  width: 100%;
  padding-top: ${spacing.double_pad};
  border-top: 1px solid rgba(255,255,255,0.15);
  margin-top: ${spacing.single_pad};
`

const SikkensGrid = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  padding: 0 ${spacing.single_pad};
  gap: ${spacing.single_pad};
  ${media.small`
    flex-direction: column;
  `}
`

const SikkensCard = styled.a`
  display: flex;
  flex-direction: column;
  text-decoration: none;
  border-radius: 6px;
  overflow: hidden;
  width: 14rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  transition: transform 200ms ease, box-shadow 200ms ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.25);
  }
  ${media.small`
    width: 100%;
    flex-direction: row;
    height: 4rem;
  `}
`

const SikkensPreview = styled.div`
  width: 100%;
  height: 8rem;
  ${media.small`
    width: 4rem;
    height: 100%;
  `}
`

const SikkensInfo = styled.div`
  ${flexColumn};
  padding: ${spacing.micro_pad};
  background: rgba(255,255,255,0.9);
  * {
    color: ${colors.black} !important;
  }
`

const SikkensCode = styled.span`
  ${smallType};
  font-weight: 700;
  line-height: 1.4;
`

const SikkensMeta = styled.span`
  ${microType};
  color: ${colors.med_grey} !important;
  line-height: 1.6;
`
