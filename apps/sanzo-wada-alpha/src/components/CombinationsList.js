import React, { useState, useCallback, useMemo } from 'react'
import styled from 'styled-components'
import ComboCard from './ComboCard'
import buildCombinations from './../colors/combinations'
import { colors, spacing } from './../styles/theme.json'
import { flexColumn, flexRow, microType, media } from './../styles'
import chroma from 'chroma-js'

const STORAGE_KEY = 'sanzo-starred-combos'

const readStarred = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    return []
  }
}

const writeStarred = (ids) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
}

const CombinationsList = ({ colorList }) => {
  const combinations = buildCombinations(colorList)
  const [colorCountFilter, setColorCountFilter] = useState(null)
  const [showStarredOnly, setShowStarredOnly] = useState(false)
  const [starredIds, setStarredIds] = useState(readStarred)

  const toggleStar = useCallback((id) => {
    setStarredIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((s) => s !== id)
        : [...prev, id]
      writeStarred(next)
      return next
    })
  }, [])

  const filtered = useMemo(() => {
    return combinations.filter((combo) => {
      if (colorCountFilter && combo.colors.length !== colorCountFilter) return false
      if (showStarredOnly && !starredIds.includes(combo.id)) return false
      return true
    })
  }, [combinations, colorCountFilter, showStarredOnly, starredIds])

  return (
    <Wrapper>
      <FilterBar>
        <FilterGroup>
          <FilterLabel>Colors:</FilterLabel>
          <FilterButton active={colorCountFilter === null} onClick={() => setColorCountFilter(null)}>All</FilterButton>
          <FilterButton active={colorCountFilter === 2} onClick={() => setColorCountFilter(2)}>2</FilterButton>
          <FilterButton active={colorCountFilter === 3} onClick={() => setColorCountFilter(3)}>3</FilterButton>
          <FilterButton active={colorCountFilter === 4} onClick={() => setColorCountFilter(4)}>4</FilterButton>
        </FilterGroup>
        <FilterGroup>
          <FilterButton active={showStarredOnly} onClick={() => setShowStarredOnly((v) => !v)}>
            {showStarredOnly ? '★' : '☆'} Starred
          </FilterButton>
        </FilterGroup>
      </FilterBar>
      <ListWrapper>
        {filtered.length === 0 && <EmptyMessage>No combinations match the current filters.</EmptyMessage>}
        {filtered.map((combo) =>
          <CardItem key={`combo-${combo.id}`}>
            <ComboCard
              id={combo.id}
              colors={combo.colors}
              starred={starredIds.includes(combo.id)}
              onToggleStar={toggleStar}
            />
          </CardItem>
        )}
      </ListWrapper>
    </Wrapper>
  )
}

export default CombinationsList

// STYLES
const Wrapper = styled.div`
  ${flexColumn};
  width: 100%;
`

const FilterBar = styled.div`
  ${flexRow};
  align-items: center;
  justify-content: center;
  gap: ${spacing.single_pad};
  padding: ${spacing.single_pad} ${spacing.double_pad};
  flex-wrap: wrap;
  ${media.small`
    padding: ${spacing.single_pad};
  `}
`

const FilterGroup = styled.div`
  ${flexRow};
  align-items: center;
  gap: .5rem;
`

const FilterLabel = styled.span`
  ${microType};
  color: ${colors.med_grey};
  text-transform: uppercase;
  padding-top: 2px;
`

const FilterButton = styled.button`
  ${microType};
  border: 0;
  cursor: pointer;
  text-transform: uppercase;
  height: 3rem;
  border-radius: 1.5rem;
  padding: 0 1.5rem;
  background-color: ${(props) => props.active ? chroma(colors.grey).darken(.5).css() : chroma(colors.grey).darken(.2).css()};
  color: ${colors.white};
  transition: background-color 250ms ease;
  &:hover {
    background-color: ${chroma(colors.grey).darken(1.5)};
  }
`

const EmptyMessage = styled.p`
  ${microType};
  color: ${colors.med_grey};
  text-align: center;
  padding: ${spacing.double_pad};
`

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
  margin-bottom: 12rem;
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
