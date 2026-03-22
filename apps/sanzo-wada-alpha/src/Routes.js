import React from 'react'
import { Route, Redirect } from 'react-router'
import Document from './Document'
import { Landing, Swatch, Combination, About, SikkensLookup } from './views'

export default function () {
  return (
    <Document>
      <Route exact path={'/'} render={() => <Redirect to={'/swatches'}/>}/>
      <Route exact path={'/swatches'} component={Landing}/>
      <Route exact path={'/list'} component={Landing}/>
      <Route exact path={'/combos'} component={Landing}/>
      <Route exact path={'/about'} component={About}/>
      <Route exact path={'/akzonobel'} component={SikkensLookup}/>
      <Route exact path={'/swatch/:slug'} component={props => <Swatch {...props}/>}/>
      <Route exact path={'/combination/:slug'} component={props => <Combination {...props}/>}/>
    </Document>
  )
}
