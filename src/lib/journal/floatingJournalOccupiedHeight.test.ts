import { describe, expect, it } from 'vitest'
import { getFloatingJournalOccupiedHeight } from './floatingJournalOccupiedHeight'

describe('getFloatingJournalOccupiedHeight', () => {
  it('returns the distance from the editor top to the viewport bottom', () => {
    expect(getFloatingJournalOccupiedHeight(407, 681)).toBe(274)
  })

  it('returns 0 when the editor top is below the viewport', () => {
    expect(getFloatingJournalOccupiedHeight(800, 681)).toBe(0)
  })
})
