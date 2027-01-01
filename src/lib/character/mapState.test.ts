import { describe, expect, it } from 'vitest'
import { removeCharacterMapCellAt, updateCharacterMapCellAt } from './mapState'
import type { CharacterMapState } from './types'

const emptyMap: CharacterMapState = {
  currentPosition: { q: 0, r: 0 },
  cells: [],
}

describe('character/mapState', () => {
  it('keeps a station-only cell', () => {
    const next = updateCharacterMapCellAt(emptyMap, { q: 1, r: 0 }, () => ({
      q: 1,
      r: 0,
      station: 'active',
    }))
    expect(next.cells).toEqual([{ q: 1, r: 0, station: 'active' }])
  })

  it('drops a cell with no biome, icon, or station', () => {
    const current: CharacterMapState = {
      currentPosition: { q: 0, r: 0 },
      cells: [{ q: 1, r: 0, station: 'active' }],
    }
    const next = updateCharacterMapCellAt(
      current,
      { q: 1, r: 0 },
      existing => ({
        q: 1,
        r: 0,
        biome: existing?.biome,
        icon: existing?.icon,
      })
    )
    expect(next.cells).toEqual([])
  })

  it('clearing a cell removes its station', () => {
    const current: CharacterMapState = {
      currentPosition: { q: 0, r: 0 },
      cells: [{ q: 1, r: 0, biome: 'shadowWoods', station: 'active' }],
    }
    const next = removeCharacterMapCellAt(current, { q: 1, r: 0 })
    expect(next.cells).toEqual([])
  })
})
