import type { Archetype } from '@/lib/character/types'

export type ClockMoveFeedback = 'food-reminder' | 'slice-toast' | 'none'

/**
 * Chooses sheet feedback after a clock move.
 *
 * Same-phase ticks use a short slice toast. Day/night crossings show a food
 * reminder, except Wanderers entering night: they only eat at the end of night.
 */
export function getClockMoveFeedback({
  crossedDayNightBoundary,
  nextIsDay,
  archetype,
}: {
  crossedDayNightBoundary: boolean
  nextIsDay: boolean
  archetype: Archetype | undefined
}): ClockMoveFeedback {
  if (!crossedDayNightBoundary) return 'slice-toast'
  if (archetype === 'wanderer' && !nextIsDay) return 'none'
  return 'food-reminder'
}
