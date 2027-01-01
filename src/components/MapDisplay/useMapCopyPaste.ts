'use client'

import { ConfigProvider } from 'antd'
import { useEffect, useRef } from 'react'
import { useMapActions } from '@/components/MapCellContextMenu/useMapActions'
import { useSettings } from '@/components/PageSettings/SettingsContext'
import type { CellCoordinate } from '@/lib/character/types'
import { formatDisplayedCellReference } from '@/lib/map/coordinates'
import { isRectVisibleInViewport, rectsOverlap } from '@/lib/map/viewport'
import type { BiomeId } from '@/lib/types'
import { useMapState } from './useMapState'

type CellClipboard = {
  icon?: string
  biome?: BiomeId
}

function isInTextField(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  const tag = target.tagName.toLowerCase()
  if (tag === 'input' || tag === 'textarea') return true
  if ((target as HTMLElement).isContentEditable) return true
  return false
}

function hasPageTextSelection(): boolean {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed) return false
  return selection.toString().length > 0
}

function isSelectedMapCellVisible(selectedCell: CellCoordinate): boolean {
  const cell =
    document.getElementById(formatDisplayedCellReference(selectedCell)) ??
    document.querySelector(
      `.MapCell[data-q="${selectedCell.q}"][data-r="${selectedCell.r}"]`
    )
  if (!cell) return false

  const cellRect = cell.getBoundingClientRect()
  if (
    !isRectVisibleInViewport(cellRect, window.innerWidth, window.innerHeight)
  ) {
    return false
  }

  const scroller = cell.closest('.MapScroller')
  if (scroller && !rectsOverlap(cellRect, scroller.getBoundingClientRect())) {
    return false
  }

  return true
}

export function useMapCopyPaste({
  selectedCell,
  isDead,
}: {
  selectedCell: CellCoordinate | null
  isDead: boolean
}) {
  const { componentDisabled } = ConfigProvider.useConfig()
  const { settings } = useSettings()
  const { getCellState } = useMapState()
  const { setBiomeAt, setIconAt } = useMapActions()
  const clipboard = useRef<CellClipboard | null>(null)

  useEffect(
    function bindDOMEvents() {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (!settings.shortcuts.enabled) return
        if (!(e.metaKey || e.ctrlKey)) return
        if (e.key !== 'c' && e.key !== 'v') return
        if (isInTextField(e.target)) return
        if (hasPageTextSelection()) return
        if (!selectedCell) return
        if (!isSelectedMapCellVisible(selectedCell)) return

        if (e.key === 'c') {
          e.preventDefault()
          const { icon, biome } = getCellState(selectedCell) ?? {
            icon: undefined,
            biome: undefined,
          }
          clipboard.current = { icon, biome }
        } else if (e.key === 'v') {
          if (componentDisabled) return
          if (!clipboard.current) return
          if (isDead) return
          e.preventDefault()
          const { icon, biome } = clipboard.current
          setBiomeAt(selectedCell, biome)
          setIconAt(selectedCell, icon)
        }
      }

      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    },
    [
      componentDisabled,
      getCellState,
      selectedCell,
      setBiomeAt,
      setIconAt,
      isDead,
      settings,
    ]
  )
}
