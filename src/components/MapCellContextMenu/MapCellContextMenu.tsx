'use client'

import { ConfigProvider, Dropdown, Modal, Spin } from 'antd'
import { type EmojiClickData, EmojiStyle, Theme } from 'emoji-picker-react'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { type MouseEvent, useCallback, useEffect, useState } from 'react'
import { useMapState } from '@/components/MapDisplay/useMapState'
import { useSettings } from '@/components/PageSettings/SettingsContext'
import { VisuallyHidden } from '@/components/VisuallyHidden/VisuallyHidden'
import type { CellCoordinate } from '@/lib/character/types'
import { useMapCellContextMenuItems } from './mapCellContextMenuItems'
import { useMapActions } from './useMapActions'

const cellMenuClosers = new Set<() => void>()

const EmojiPicker = dynamic(
  () => import('emoji-picker-react').then(m => m.default),
  {
    ssr: false,
    loading: () => (
      <div className='Map__EmojiPickerLoading'>
        <Spin size='small' />
      </div>
    ),
  }
)

type MapCellContextMenuProps = {
  coord: CellCoordinate
  coordLabel: string
  isReachable: boolean
  label: string
  selectCell: (coord: CellCoordinate) => void
  setSelectedCell: (coord: CellCoordinate | null) => void
}

export function MapCellContextMenu({
  coord,
  coordLabel,
  isReachable,
  selectCell,
  setSelectedCell,
  label,
}: MapCellContextMenuProps) {
  const t = useTranslations()
  const { getCellState } = useMapState()
  const { moveToCell, setIconAt } = useMapActions()
  const biome = getCellState(coord)?.biome
  const { componentDisabled } = ConfigProvider.useConfig()
  const [open, setOpen] = useState(false)
  const [emojiModalOpen, setEmojiModalOpen] = useState(false)
  const { settings } = useSettings()

  useEffect(() => {
    const close = () => setOpen(false)
    cellMenuClosers.add(close)
    return () => {
      cellMenuClosers.delete(close)
    }
  }, [])

  const items = useMapCellContextMenuItems({
    setEmojiModalOpen,
    coord,
    isReachable,
  })

  const onEmojiPicked = useCallback(
    (data: EmojiClickData) => {
      setIconAt(coord, firstGrapheme(data.emoji))
      setEmojiModalOpen(false)
    },
    [setIconAt, coord]
  )

  const onDoubleClick = useCallback(() => {
    if (isReachable) moveToCell(coord)
  }, [isReachable, moveToCell, coord])

  const onContextMenu = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault()
      if (componentDisabled) return
      for (const close of cellMenuClosers) close()
      setSelectedCell(coord)
      setOpen(true)
    },
    [componentDisabled, coord, setSelectedCell]
  )

  return (
    <>
      <Dropdown
        trigger={['click']}
        arrow={{ pointAtCenter: true }}
        disabled={componentDisabled}
        menu={{
          items,
          selectable: true,
          selectedKeys: [biome ? `biome:${biome}` : 'biome:clear'],
        }}
        open={open}
        onOpenChange={setOpen}
        placement='topLeft'
        classNames={{ root: 'Map__DropdownOverlay' }}>
        <button
          type='button'
          onClick={() => selectCell(coord)}
          onDoubleClick={onDoubleClick}
          onContextMenu={onContextMenu}
          title={label}
          className='MapCell__Button'
          disabled={componentDisabled}>
          {settings.map.coordinatesDisplay === 'axes' ? (
            <VisuallyHidden>{coordLabel}</VisuallyHidden>
          ) : (
            coordLabel
          )}
        </button>
      </Dropdown>

      <Modal
        open={emojiModalOpen}
        title={t('characters.map.icon_label')}
        footer={null}
        onCancel={() => setEmojiModalOpen(false)}
        destroyOnHidden
        width={360}
        classNames={{ body: 'Map__EmojiModalBody' }}>
        <div className='Map__EmojiPickerWrap'>
          <EmojiPicker
            onEmojiClick={onEmojiPicked}
            theme={Theme.LIGHT}
            emojiStyle={EmojiStyle.NATIVE}
            searchPlaceHolder={t('characters.map.emoji_search_placeholder')}
            width={320}
            height={380}
            previewConfig={{ showPreview: false }}
          />
        </div>
      </Modal>
    </>
  )
}

function firstGrapheme(value: string): string {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: 'grapheme',
    })
    const [first] = Array.from(segmenter.segment(value), part => part.segment)
    return first ?? ''
  }
  return Array.from(value).slice(0, 1).join('')
}
