import React, { Component } from 'react'
import styled from 'styled-components'
import chroma from 'chroma-js'
import { SwatchHeader, Title } from './../components'
import { flexColumn, flexRow, flexRowWrap, media, ButtonLink, bigType, mediumType, smallType, microType, ComboTitle } from './../styles'
import { spacing, colors, breakpoints } from './../styles/theme.json'
import { allSikkensColors } from './../colors/sikkens'
import { levisColors } from './../colors/levis'
import { findClosestWada, matchQuality } from './../colors/colorMatch'
import { accToHex, parseACC } from './../colors/acc'
import { replace } from 'connected-react-router'
import { connect } from 'react-redux'

function getParams(search) {
  const params = new URLSearchParams(search)
  return {
    q: params.get('q') || '',
    tab: params.get('tab') || 'sikkens',
    selected: params.get('selected') || ''
  }
}

class SikkensLookup extends Component {
  constructor(props) {
    super(props)
    const { q, tab, selected } = getParams(props.router.location.search)
    this.state = {
      query: q,
      selectedColor: null,
      matches: [],
      browsing: true,
      activeCollection: tab
    }
    // Restore selected color + matches from URL on mount
    this._initialSelected = selected
    this._initialQuery = q
  }

  componentDidMount() {
    if (this._initialSelected) {
      // Find the color in our collections
      const all = [...allSikkensColors, ...levisColors]
      const found = all.find(c => c.code === this._initialSelected)
      if (found) {
        this.selectColor(found, true)
        return
      }
    }
    if (this._initialQuery && this.state.activeCollection === 'sikkens') {
      this.handleSearch(this._initialQuery, true)
    }
  }

  updateURL(query, tab, selected) {
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (tab) params.set('tab', tab)
    if (selected) params.set('selected', selected)
    const search = params.toString()
    this.props.dispatch(replace(`/akzonobel${search ? '?' + search : ''}`))
  }

  handleSearch(value, skipURL) {
    this.setState({ query: value })

    if (this.state.activeCollection === 'sikkens') {
      const parsed = parseACC(value)
      if (parsed) {
        const hex = accToHex(value)
        if (hex) {
          const wadaColors = this.props.color_data.color_list_flat
          const matches = findClosestWada(hex, wadaColors, 5)
          this.setState({ selectedColor: { code: value.toUpperCase(), hex }, matches, browsing: false })
          if (!skipURL) this.updateURL(value, this.state.activeCollection, value.toUpperCase())
          return
        }
      }
    }

    // For Levis (or non-matching Sikkens input): keep browsing so the grid filters
    this.setState({ selectedColor: null, matches: [], browsing: true })
    if (!skipURL) this.updateURL(value, this.state.activeCollection, '')
  }

  selectColor(paintColor, skipURL) {
    const wadaColors = this.props.color_data.color_list_flat
    const matches = findClosestWada(paintColor.hex, wadaColors, 5)
    this.setState({
      query: paintColor.code,
      selectedColor: paintColor,
      matches,
      browsing: false
    })
    if (!skipURL) this.updateURL(paintColor.code, this.state.activeCollection, paintColor.code)
  }

  switchCollection(tab) {
    this.setState({ activeCollection: tab, query: '', selectedColor: null, matches: [], browsing: true })
    this.updateURL('', tab, '')
  }

  render() {
    const { query, selectedColor, matches, browsing, activeCollection } = this.state
    const isDesktop = this.props.resize_state.window_width >= breakpoints.desktop

    const activeColors = activeCollection === 'sikkens' ? allSikkensColors : levisColors

    // Filter grid by typed query
    const filteredColors = query.length > 0 && browsing === false
      ? activeColors
      : query.length > 0
        ? activeColors.filter(c => c.code.toLowerCase().includes(query.toLowerCase()))
        : activeColors

    return (
      <React.Fragment>
        <SwatchHeader>
          <ComboTitle>Paint Color Lookup</ComboTitle>
        </SwatchHeader>

        <PageWrapper>
          <SearchSection>
            <SearchLabel>{activeCollection === 'sikkens' ? 'Enter a Sikkens ACC code:' : 'Search Levis colors:'}</SearchLabel>
            <SearchInput
              type="text"
              placeholder={activeCollection === 'sikkens' ? 'e.g. F3.10.80' : 'e.g. Clear Blue A10'}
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
            <CollectionTabs>
              <CollectionTab
                active={activeCollection === 'sikkens'}
                onClick={() => this.switchCollection('sikkens')}
              >
                Sikkens 5051
              </CollectionTab>
              <CollectionTab
                active={activeCollection === 'levis'}
                onClick={() => this.switchCollection('levis')}
              >
                Levis
              </CollectionTab>
            </CollectionTabs>
            <SikkensGrid>
              {filteredColors.map(sc => (
                <SikkensTile
                  key={`${sc.collection}-${sc.code}`}
                  style={{ backgroundColor: sc.hex }}
                  onClick={() => this.selectColor(sc)}
                  title={sc.code}
                  active={selectedColor && selectedColor.code === sc.code}
                >
                  <TileLabel hex={sc.hex}>{activeCollection === 'levis' ? sc.name.replace(/^(Clear|Shady)\s/, '') : sc.code}</TileLabel>
                </SikkensTile>
              ))}
            </SikkensGrid>
          </BrowseSection>
        </PageWrapper>
      </React.Fragment>
    )
  }
}

export default connect(state => state)(SikkensLookup)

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

const CollectionTabs = styled.div`
  ${flexRow};
  gap: ${spacing.micro_pad};
  margin-bottom: ${spacing.single_pad};
`

const CollectionTab = styled.button`
  ${smallType};
  font-weight: 700;
  padding: ${spacing.micro_pad} ${spacing.single_pad};
  border: 2px solid ${props => props.active ? colors.black : colors.grey};
  border-radius: 4px;
  background: ${props => props.active ? colors.black : 'transparent'};
  color: ${props => props.active ? '#ffffff' : colors.black};
  cursor: pointer;
  transition: all 150ms ease;
  &:hover {
    border-color: ${colors.black};
  }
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
