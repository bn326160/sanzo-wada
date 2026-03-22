import React, { Fragment, Component } from 'react'
import styled from 'styled-components'
import { withStore, ColorSwatches, ColorTable, CombinationsList, Title } from './../components'
import { flexRow, StyledButton, media, ButtonHref, ButtonLink, flexColumn } from './../styles'
import { colors, spacing, shared, breakpoints } from './../styles/theme.json'

class Landing extends Component {
  constructor(props) {
    super(props);
    this.state = {
      view: 'swatch'
    }
  }

  _setView(view) { this.setState({ view }) }

  render() {
    return (
      <Fragment>
        <StyleMenu>
          <Title/>
          <ButtonWrapper>
            <StyledButton onClick={() => this._setView('swatch')} className={(this.state.view === 'swatch') && 'active'}>
              <span>{(this.props.resize_state.window_width >= breakpoints.desktop) ? `Swatch View` : `Swatches`}</span>
            </StyledButton>
            <StyledButton onClick={() => this._setView('list')} className={(this.state.view === 'list') && 'active'}>
              <span>{(this.props.resize_state.window_width >= breakpoints.desktop) ? `List View` : `List`}</span>
            </StyledButton>
            <StyledButton onClick={() => this._setView('combos')} className={(this.state.view === 'combos') && 'active'}>
              <span>{(this.props.resize_state.window_width >= breakpoints.desktop) ? `Combinations View` : `Combos`}</span>
            </StyledButton>
            <ButtonHref href="/assets/colors.json">
              <span>JSON {(this.props.resize_state.window_width >= breakpoints.desktop) && `API`}</span>
            </ButtonHref>
            <ButtonLink to={'/about'}>
              <span>ABOUT</span>
            </ButtonLink>
          </ButtonWrapper>
        </StyleMenu>
        {this.state.view === 'list' && <ColorTable colorList={this.props.color_data.color_list_flat} breakPoint={this.props.resize_state.window_width}/>}
        {this.state.view === 'swatch' && <ColorSwatches colorList={this.props.color_data.color_list}/>}
        {this.state.view === 'combos' && <CombinationsList colorList={this.props.color_data.color_list_flat}/>}
      </Fragment>
    )
  }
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
