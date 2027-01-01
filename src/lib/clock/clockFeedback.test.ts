import { describe, expect, it } from 'vitest'
import { getClockMoveFeedback } from './clockFeedback'

describe('getClockMoveFeedback', () => {
  it('returns a slice toast when the move stays in the same phase', () => {
    expect(
      getClockMoveFeedback({
        crossedDayNightBoundary: false,
        nextIsDay: true,
        archetype: 'swordbearer',
      })
    ).toBe('slice-toast')
  })

  it('returns a food reminder when a Swordbearer crosses into night', () => {
    expect(
      getClockMoveFeedback({
        crossedDayNightBoundary: true,
        nextIsDay: false,
        archetype: 'swordbearer',
      })
    ).toBe('food-reminder')
  })

  it('returns a food reminder when a Troubadour crosses into day', () => {
    expect(
      getClockMoveFeedback({
        crossedDayNightBoundary: true,
        nextIsDay: true,
        archetype: 'troubadour',
      })
    ).toBe('food-reminder')
  })

  it('returns no feedback when a Wanderer crosses into night', () => {
    expect(
      getClockMoveFeedback({
        crossedDayNightBoundary: true,
        nextIsDay: false,
        archetype: 'wanderer',
      })
    ).toBe('none')
  })

  it('returns a food reminder when a Wanderer crosses into day', () => {
    expect(
      getClockMoveFeedback({
        crossedDayNightBoundary: true,
        nextIsDay: true,
        archetype: 'wanderer',
      })
    ).toBe('food-reminder')
  })

  it('returns a slice toast when a Wanderer stays in the same phase', () => {
    expect(
      getClockMoveFeedback({
        crossedDayNightBoundary: false,
        nextIsDay: false,
        archetype: 'wanderer',
      })
    ).toBe('slice-toast')
  })
})
