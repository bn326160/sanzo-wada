import React, { Fragment } from 'react'
import styled from 'styled-components'
import { withStore, ColorSwatches, ColorTable, CombinationsList, Title } from './../components'
import { flexRow, media, ButtonHref, ButtonLink, flexColumn } from './../styles'
import { colors, spacing, shared, breakpoints } from './../styles/theme.json'

const viewFromPath = (pathname) => {
  if (pathname === '/list') return 'list'
  if (pathname === '/combos') return 'combos'
  return 'swatch'
}

const Landing = (props) => {
  const view = viewFromPath(props.router.location.pathname)
  const isDesktop = props.resize_state.window_width >= breakpoints.desktop
  return (
    <Fragment>
      <StyleMenu>
        <Title/>
        <ButtonWrapper>
          <ButtonLink to={'/swatches'} className={view === 'swatch' && 'active'}>
            <span>{isDesktop ? `Swatch View` : `Swatches`}</span>
          </ButtonLink>
          <ButtonLink to={'/list'} className={view === 'list' && 'active'}>
            <span>{isDesktop ? `List View` : `List`}</span>
          </ButtonLink>
          <ButtonLink to={'/combos'} className={view === 'combos' && 'active'}>
            <span>{isDesktop ? `Combinations View` : `Combos`}</span>
          </ButtonLink>
          <ButtonHref href="/assets/colors.json">
            <span>JSON {isDesktop && `API`}</span>
          </ButtonHref>
          <ButtonLink to={'/akzonobel?tab=sikkens'}>
            <span>{isDesktop ? `Paint Lookup` : `Paint`}</span>
          </ButtonLink>
          <ButtonLink to={'/about'}>
            <span>ABOUT</span>
          </ButtonLink>
        </ButtonWrapper>
      </StyleMenu>
      {view === 'list' && <ColorTable colorList={props.color_data.color_list_flat} breakPoint={props.resize_state.window_width}/>}
      {view === 'swatch' && <ColorSwatches colorList={props.color_data.color_list}/>}
      {view === 'combos' && <CombinationsList colorList={props.color_data.color_list_flat}/>}
    </Fragment>
  )
}

export default withStore(Landing)

// STYLES
const StyleMenu = styled.menu`
  ${flexRow};
  width: 100%;
  border-bottom: 1px solid ${colors.med_grey};
  position: -webkit-sticky;
  position: sticky;
  top: 0px;
  z-index: 9000;
  background-color: ${colors.white};
  ${media.small`
    ${flexColumn};
    padding: ${spacing.single_pad} 0 0;
  `}
  ${media.small`
    h1 {
      padding-left: ${spacing.single_pad};
    }
  `}
`

const ButtonWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  height: ${shared.nav_height};
  margin-left: auto;
  padding-left: ${spacing.single_pad};
  button,
  a {
    margin-right: ${spacing.single_pad};
    ${media.small`
      margin-bottom: ${spacing.single_pad};
    `}
  }
  ${media.small`
    margin: auto;
    flex-wrap: wrap;
    justify-content: flex-start;
    height: auto;
    padding: ${spacing.single_pad} ${spacing.single_pad} 0;
  `}
`
