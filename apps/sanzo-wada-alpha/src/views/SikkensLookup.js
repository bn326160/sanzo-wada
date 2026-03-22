import React, { Component } from 'react'
import styled from 'styled-components'
import chroma from 'chroma-js'
import { withStore, SwatchHeader, Title } from './../components'
import { flexColumn, flexRow, flexRowWrap, media, ButtonLink, bigType, mediumType, smallType, microType, ComboTitle } from './../styles'
import { spacing, colors, breakpoints } from './../styles/theme.json'
import { allSikkensColors } from './../colors/sikkens'
import { findClosestWada, matchQuality } from './../colors/colorMatch'
import { accToHex, parseACC } from './../colors/acc'

class SikkensLookup extends Component {
  constructor(props) {
    super(props)
    this.state = {
      query: '',
      selectedColor: null,
      matches: [],
      browsing: true
    }
  }

  handleSearch(value) {
    this.setState({ query: value })
    const parsed = parseACC(value)
    if (parsed) {
      const hex = accToHex(value)
      if (hex) {
        const wadaColors = this.props.color_data.color_list_flat
        const matches = findClosestWada(hex, wadaColors, 5)
        this.setState({ selectedColor: { code: value.toUpperCase(), hex }, matches, browsing: false })
        return
      }
    }
    this.setState({ selectedColor: null, matches: [], browsing: value.length === 0 })
  }

  selectSikkens(sikkensColor) {
    const wadaColors = this.props.color_data.color_list_flat
    const matches = findClosestWada(sikkensColor.hex, wadaColors, 5)
    this.setState({
      query: sikkensColor.code,
      selectedColor: sikkensColor,
      matches,
      browsing: false
    })
  }

  render() {
    const { query, selectedColor, matches, browsing } = this.state
    const isDesktop = this.props.resize_state.window_width >= breakpoints.desktop

    // Filter Sikkens grid by typed query
    const filteredSikkens = query.length > 0 && browsing === false
      ? allSikkensColors
      : query.length > 0
        ? allSikkensColors.filter(c => c.code.toLowerCase().includes(query.toLowerCase()))
        : allSikkensColors

    return (
      <React.Fragment>
        <SwatchHeader>
          <ComboTitle>Sikkens Lookup</ComboTitle>
        </SwatchHeader>

        <PageWrapper>
          <SearchSection>
            <SearchLabel>Enter a Sikkens ACC code:</SearchLabel>
            <SearchInput
              type="text"
              placeholder="e.g. F3.10.80"
              value={query}
              onChange={(e) => this.handleSearch(e.target.value)}
              autoFocus
            />
            {selectedColor && (
              <SelectedPreview>
                <PreviewSwatch style={{ backgroundColor: selectedColor.hex }} />
                <PreviewInfo>
                  <PreviewCode>{selectedColor.code}</PreviewCode>
                  <PreviewHex>{selectedColor.hex}</PreviewHex>
                </PreviewInfo>
              </SelectedPreview>
            )}
          </SearchSection>

          {matches.length > 0 && (
            <MatchSection>
              <SectionTitle>Closest Sanzo Wada Colors:</SectionTitle>
              <MatchGrid>
                {matches.map((match, i) => (
                  <MatchCard key={match.slug} to={`/swatch/${match.slug}`}>
                    <MatchPreview style={{ backgroundColor: match.hex }} />
                    <MatchInfo>
                      <MatchName>{match.name}</MatchName>
                      <MatchHex>{match.hex}</MatchHex>
                      <MatchDelta>ΔE {match.deltaE} · {matchQuality(match.deltaE)}</MatchDelta>
                    </MatchInfo>
                  </MatchCard>
                ))}
              </MatchGrid>
            </MatchSection>
          )}

          <BrowseSection>
            <SectionTitle>Sikkens 5051 Collection:</SectionTitle>
            <SikkensGrid>
              {filteredSikkens.map(sc => (
                <SikkensTile
                  key={sc.code}
                  style={{ backgroundColor: sc.hex }}
                  onClick={() => this.selectSikkens(sc)}
                  title={sc.code}
                  active={selectedColor && selectedColor.code === sc.code}
                >
                  <TileLabel hex={sc.hex}>{sc.code}</TileLabel>
                </SikkensTile>
              ))}
            </SikkensGrid>
          </BrowseSection>
        </PageWrapper>
      </React.Fragment>
    )
  }
}

export default withStore(SikkensLookup)

// STYLES
const PageWrapper = styled.div`
  ${flexColumn};
  width: 100%;
  padding: ${spacing.double_pad} ${spacing.single_pad};
`

const SearchSection = styled.div`
  ${flexColumn};
  margin-bottom: ${spacing.double_pad};
`

const SearchLabel = styled.label`
  ${mediumType};
  margin-bottom: ${spacing.micro_pad};
  color: ${colors.black};
`

const SearchInput = styled.input`
  ${mediumType};
  padding: ${spacing.micro_pad} ${spacing.single_pad};
  border: 2px solid ${colors.grey};
  border-radius: 4px;
  width: 100%;
  max-width: 24rem;
  outline: none;
  &:focus {
    border-color: ${colors.med_grey};
  }
`

const SelectedPreview = styled.div`
  ${flexRow};
  align-items: center;
  margin-top: ${spacing.single_pad};
  gap: ${spacing.single_pad};
`

const PreviewSwatch = styled.div`
  width: 6rem;
  height: 6rem;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
`

const PreviewInfo = styled.div`
  ${flexColumn};
`

const PreviewCode = styled.span`
  ${mediumType};
  font-weight: 700;
`

const PreviewHex = styled.span`
  ${smallType};
  color: ${colors.med_grey};
  line-height: 1.6;
`

const MatchSection = styled.div`
  ${flexColumn};
  margin-bottom: ${spacing.double_pad};
`

const SectionTitle = styled.h2`
  ${mediumType};
  font-weight: 700;
  margin-bottom: ${spacing.single_pad};
  color: ${colors.black};
`

const MatchGrid = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: ${spacing.single_pad};
  ${media.small`
    flex-direction: column;
  `}
`

const MatchCard = styled(ButtonLink)`
  display: flex;
  flex-direction: column;
  text-decoration: none;
  border-radius: 6px;
  overflow: hidden;
  width: 16rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.12);
  height: auto;
  min-width: auto;
  padding: 0;
  background-color: white;
  transition: transform 200ms ease, box-shadow 200ms ease;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(0,0,0,0.2);
    background-color: white;
  }
  ${media.small`
    width: 100%;
    flex-direction: row;
    height: 5rem;
  `}
`

const MatchPreview = styled.div`
  width: 100%;
  height: 10rem;
  ${media.small`
    width: 5rem;
    height: 100%;
  `}
`

const MatchInfo = styled.div`
  ${flexColumn};
  padding: ${spacing.micro_pad};
`

const MatchName = styled.span`
  ${smallType};
  font-weight: 700;
  line-height: 1.4;
  color: ${colors.black};
`

const MatchHex = styled.span`
  ${microType};
  color: ${colors.med_grey};
  line-height: 1.8;
`

const MatchDelta = styled.span`
  ${microType};
  color: ${colors.med_grey};
  line-height: 1.6;
`

const BrowseSection = styled.div`
  ${flexColumn};
`

const SikkensGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`

const SikkensTile = styled.div`
  width: 7rem;
  height: 5rem;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 4px;
  cursor: pointer;
  border-radius: 3px;
  transition: transform 150ms ease, box-shadow 150ms ease;
  outline: ${props => props.active ? '3px solid ' + colors.black : 'none'};
  outline-offset: -3px;
  &:hover {
    transform: scale(1.08);
    box-shadow: 0 4px 12px rgba(0,0,0,0.25);
    z-index: 1;
  }
  ${media.small`
    width: 5.5rem;
    height: 4rem;
  `}
`

const TileLabel = styled.span`
  font-family: system-ui, sans-serif;
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: ${props =>
    chroma.contrast(props.hex, '#ffffff') > 2.5 ? '#ffffff' : colors.black};
  text-shadow: 0 1px 2px rgba(0,0,0,0.3);
`
