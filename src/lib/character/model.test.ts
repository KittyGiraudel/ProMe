import { describe, expect, it } from 'vitest'
import {
  createCharacter,
  createDefaultCharacterInput,
  getDefaultPoolsForArchetype,
  normalizeCharacter,
  validateCharacterForPersistence,
} from './model'
import { ValidationError } from './store/localStorageStore'

describe('character/model', () => {
  it('default pools match archetype mapping', () => {
    expect(getDefaultPoolsForArchetype('swordbearer')).toEqual({
      health: { current: 2, max: 2 },
      courage: { current: 4, max: 4 },
      stamina: { current: 3, max: 3 },
    })
    expect(getDefaultPoolsForArchetype('wanderer')).toEqual({
      health: { current: 3, max: 3 },
      courage: { current: 2, max: 2 },
      stamina: { current: 4, max: 4 },
    })
    expect(getDefaultPoolsForArchetype('troubadour')).toEqual({
      health: { current: 4, max: 4 },
      courage: { current: 3, max: 3 },
      stamina: { current: 2, max: 2 },
    })
  })

  it('createDefaultCharacterInput sets money=100 and archetype pools', () => {
    const input = createDefaultCharacterInput('wanderer')
    expect(input.money).toBe(100)
    expect(input.health).toEqual({ current: 3, max: 3 })
    expect(input.courage).toEqual({ current: 2, max: 2 })
    expect(input.stamina).toEqual({ current: 4, max: 4 })
    expect(input.honor).toBe(0)
    expect(input.inspiration).toBe(0)
    expect(input.journalEntries).toEqual([])
    expect(input.lifeStatus).toBe('alive')
  })

  it('normalize defaults life status to alive for invalid payloads', () => {
    const normalized = normalizeCharacter({
      id: 'pc-life-status',
      name: 'Status',
      archetype: 'swordbearer',
      lifeStatus: 'ghost',
    })
    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.lifeStatus).toBe('alive')
  })

  it('normalize migrates legacy notes string to one journal entry', () => {
    const normalized = normalizeCharacter({
      id: 'pc-legacy-journal',
      name: 'Legacy',
      archetype: 'swordbearer',
      notes: 'Souvenir important',
    })

    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.journalEntries).toHaveLength(1)
    expect(normalized.journalEntries[0].content).toBe('Souvenir important')
  })

  it('normalize keeps explicit journal entries and ignores empty ones', () => {
    const normalized = normalizeCharacter({
      id: 'pc-journal',
      name: 'Journal',
      archetype: 'troubadour',
      journalEntries: [
        {
          id: 'e1',
          content: 'Texte',
          createdAt: '2025-01-01T00:00:00.000Z',
          updatedAt: '2025-01-01T00:00:00.000Z',
        },
        {
          id: 'e2',
          content: '',
        },
      ],
      notes: 'Ignored because journalEntries exist',
    })

    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.journalEntries).toHaveLength(2)
    expect(normalized.journalEntries[0].id).toBe('e1')
    expect(normalized.journalEntries[1].id).toBe('e2')
  })

  it('validate rejects empty inventory item labels', () => {
    const pc = createCharacter({
      inventory: [{ id: 'i1', label: '', quantity: 1 }],
      spellbook: [{ id: 's1', name: 'Feu' }],
    })

    const result = validateCharacterForPersistence(pc)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors[0]).toBeInstanceOf(ValidationError)
      expect(result.errors[0].key).toBe(
        'characters.actions.save.invalid_inventory_item'
      )
    }
  })

  it('validate rejects empty spell names', () => {
    const pc = createCharacter({
      inventory: [{ id: 'i1', label: 'Potion', quantity: 1 }],
      spellbook: [{ id: 's1', name: '' }],
    })

    const result = validateCharacterForPersistence(pc)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors[0]).toBeInstanceOf(ValidationError)
      expect(result.errors[0].key).toBe(
        'characters.actions.save.invalid_spellbook_item'
      )
    }
  })

  it('validate accepts non-empty inventory and spells', () => {
    const pc = createCharacter({
      inventory: [
        { id: 'i1', label: 'Potion', quantity: 1 },
        { id: 'i2', label: 'Bois', quantity: 2 },
      ],
      spellbook: [{ id: 's1', name: 'Feu' }],
    })

    const result = validateCharacterForPersistence(pc)
    expect(result.ok).toBe(true)
  })

  it('validate rejects inventory above Endurance-based cap', () => {
    const inventory = Array.from({ length: 7 }, (_, i) => ({
      id: `i${i}`,
      label: `Obj${i}`,
      quantity: 1,
    }))

    const pc = createCharacter({
      stamina: { current: 1, max: 1 },
      inventory,
      spellbook: [{ id: 's1', name: 'Feu' }],
    })

    const result = validateCharacterForPersistence(pc)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors[0]).toBeInstanceOf(ValidationError)
      expect(result.errors[0].key).toBe(
        'characters.actions.save.invalid_inventory'
      )
    }
  })

  it('validate accepts inventory at Endurance-based cap', () => {
    const cap = 6 // stamina.current=1 => cap=6
    const inventory = Array.from({ length: cap }, (_, i) => ({
      id: `i${i}`,
      label: `Obj${i}`,
      quantity: 1,
    }))

    const pc = createCharacter({
      stamina: { current: 1, max: 1 },
      inventory,
      spellbook: [{ id: 's1', name: 'Feu' }],
    })

    const result = validateCharacterForPersistence(pc)
    expect(result.ok).toBe(true)
  })

  it('defaults map to sparse unexplored state at core position', () => {
    const pc = createCharacter()
    expect(pc.map.currentPosition).toEqual({ q: 0, r: 0 })
    expect(pc.map.cells).toEqual([])
  })

  it('normalize map deduplicates by coordinates and trims icon', () => {
    const normalized = normalizeCharacter({
      id: 'pc-1',
      name: 'Test',
      archetype: 'swordbearer',
      map: {
        currentPosition: { q: 1.9, r: -2.2 },
        cells: [
          { q: 3.7, r: 4.1, biome: 'shadowWoods', icon: '  🌳  ' },
          {
            q: 3,
            r: 4,
            biome: 'silentWastes',
            icon: '😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀',
          },
        ],
      },
    })
    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.map.currentPosition).toEqual({ q: 1, r: -2 })
    expect(normalized.map.cells).toHaveLength(1)
    expect(normalized.map.cells[0]).toEqual({
      q: 3,
      r: 4,
      biome: 'silentWastes',
      icon: '😀',
    })
  })

  it('normalize drops invalid biome and keeps core non-biome', () => {
    const normalized = normalizeCharacter({
      id: 'pc-2',
      name: 'Test',
      archetype: 'wanderer',
      map: {
        currentPosition: { q: 0, r: 0 },
        cells: [
          { q: 0, r: 0, biome: 'shadowWoods', icon: '🏠' },
          { q: 2, r: 1, biome: 'invalidBiome', icon: '🧭' },
        ],
      },
    })
    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.map.cells).toEqual([
      { q: 0, r: 0, biome: undefined, icon: '🏠' },
      { q: 2, r: 1, biome: undefined, icon: '🧭' },
    ])
  })

  it('normalize keeps station active and drops unknown station values', () => {
    const normalized = normalizeCharacter({
      id: 'pc-station',
      name: 'Test',
      archetype: 'swordbearer',
      map: {
        currentPosition: { q: 0, r: 0 },
        cells: [
          { q: 1, r: 0, station: 'active' },
          { q: 2, r: 0, biome: 'shadowWoods', station: 'inactive' },
          { q: 3, r: 0, icon: '🏠', station: true },
        ],
      },
    })
    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.map.cells).toEqual([
      { q: 1, r: 0, biome: undefined, icon: undefined, station: 'active' },
      { q: 2, r: 0, biome: 'shadowWoods', icon: undefined },
      { q: 3, r: 0, biome: undefined, icon: '🏠' },
    ])
  })

  it('normalize keeps a station on the core hex', () => {
    const normalized = normalizeCharacter({
      id: 'pc-station-core',
      name: 'Test',
      archetype: 'wanderer',
      map: {
        currentPosition: { q: 0, r: 0 },
        cells: [{ q: 0, r: 0, biome: 'shadowWoods', station: 'active' }],
      },
    })
    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.map.cells).toEqual([
      { q: 0, r: 0, biome: undefined, icon: undefined, station: 'active' },
    ])
  })

  it('validate rejects core biome assignment', () => {
    const pc = createCharacter()
    pc.map.cells = [{ q: 0, r: 0, biome: 'shadowWoods' }]
    const result = validateCharacterForPersistence(pc)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.errors[0]).toBeInstanceOf(ValidationError)
      expect(result.errors[0].key).toBe(
        'characters.actions.save.invalid_map_cell_core'
      )
    }
  })

  it('normalize drops legacy clock adaptive-appearance flag from character payload', () => {
    const normalized = normalizeCharacter({
      id: 'pc-legacy-clock',
      name: 'Legacy',
      archetype: 'swordbearer',
      stamina: { current: 3, max: 3 },
      clock: {
        position: 2,
        sheetDarkWithClockNight: true,
      },
    })

    expect(normalized).not.toBeNull()
    if (!normalized) return
    expect(normalized.clock).toBe(2)
  })
})
