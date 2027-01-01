'use client'

import { App } from 'antd'
import { useTranslations } from 'next-intl'
import { useCallback } from 'react'
import {
  useWatchedClock,
  useWatchedIdentity,
} from '@/hooks/useCharacterSheetDerived'
import { computeClockMoveFromRawTarget } from '@/lib/clock/clock'
import { getClockMoveFeedback } from '@/lib/clock/clockFeedback'
import { useNotify } from './useNotify'

/**
 * Hook for character-sheet clock changes: updates the stored slice and surfaces feedback.
 * Same-phase ticks use a short `message` toast; day/night boundary crossings use notify,
 * except Wanderers entering night, who get no extra feedback.
 *
 * @returns Callback — call with stamina, current clamped slice, and **unwrapped** next index
 * (e.g. `position + 1` / `position - 1`). Wrapping and phase detection use {@link computeClockMoveFromRawTarget}.
 */
export function useSetClockToRawTargetWithToast() {
  const { updateClock } = useWatchedClock()
  const { archetype } = useWatchedIdentity()
  const { message } = App.useApp()
  const notification = useNotify()
  const t = useTranslations()

  return useCallback(
    ({
      stamina,
      position,
      nextPosition,
    }: {
      /** Current stamina; defines ring size. */
      stamina: number
      /** Current slice index, already clamped to the ring (`clampClockSliceIndex` in `./clock`). */
      position: number
      /** Unwrapped target index before modulo
       * (e.g. advance = `position + 1`, back = `position - 1`). */
      nextPosition: number
    }) => {
      const { wrapped, totalSegments, crossedDayNightBoundary, nextIsDay } =
        computeClockMoveFromRawTarget(stamina, position, nextPosition)

      updateClock(wrapped)

      const feedback = getClockMoveFeedback({
        crossedDayNightBoundary,
        nextIsDay,
        archetype,
      })

      switch (feedback) {
        case 'none':
          return
        case 'food-reminder':
          return notification.warning({
            title: t('characters.map.clock_phase_shift', {
              phase: nextIsDay ? 'day' : 'night',
            }),
            description:
              t('characters.map.clock_phase_shift_description') +
              '\n' +
              t('characters.map.clock_slice', {
                position: wrapped + 1,
                total: totalSegments,
              }),
            placement: 'topRight',
            duration: 5,
            actions: (
              <a href='#inventory'>
                {t('common.actions.go_to', {
                  destination: t('characters.inventory.title'),
                })}
              </a>
            ),
          })
        case 'slice-toast':
          message.success(
            `${t('characters.map.clock_section')} : ${t(
              'characters.map.clock_slice',
              {
                position: wrapped + 1,
                total: totalSegments,
              }
            )}`,
            2
          )
          return
        default: {
          const _exhaustive: never = feedback
          return _exhaustive
        }
      }
    },
    [archetype, message, notification, t, updateClock]
  )
}
