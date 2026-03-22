import React, { Component } from 'react'
import { connect } from 'react-redux'
import find from 'lodash/find'
import mixin from 'lodash/mixin'
import _ from 'lodash/wrapperLodash'

mixin(_, {
  find: find
})

const returnSlug = (route) => {
  const splitRoute = route.split('/')
  const splitLength = splitRoute.length - 1
  return splitRoute[splitLength]
}

const filterSwatchData = (data, pageSlug) => {
  const swatch = _.find(data, {
    slug: pageSlug
  })
  return swatch
}

const buildCombinationColors = (comboIds, allSwatches) => {
  return comboIds.map(comboId => {
    const colors = allSwatches.filter(s => s.combinations.includes(comboId))
    return {
      id: comboId,
      colors: colors.map(c => ({ hex: c.hex, name: c.name, slug: c.slug }))
    }
  })
}

export default (InnerComponent) => {
  class SwatchWrapper extends Component {
    constructor(props){
      super(props)
      this.state = {
        swatch: null,
        combinationColors: []
      }
    }
    componentWillMount(){
      const swatch = filterSwatchData(
        this.props.swatches, this.props.slug
      )
      this.setState({
        swatch,
        combinationColors: buildCombinationColors(
          swatch.combinations, this.props.swatches
        )
      })
    }
    render(){
      return (
        <InnerComponent
          {...this.state.swatch}
          combinationColors={this.state.combinationColors}
        />
      )
    }
  }
  return connect(
    state => ({
      swatches: state.color_data.color_list_flat,
      slug: returnSlug(state.router.location.pathname)
    })
  )(SwatchWrapper)
}
