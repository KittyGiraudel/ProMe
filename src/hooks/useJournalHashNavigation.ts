'use client'

import type { FormListFieldData } from 'antd/es/form'
import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'
import { useHash } from '@/components/Navigation/useHash'
import { useSettings } from '@/components/PageSettings/SettingsContext'
import { PAGE_SIZE } from '@/hooks/useJournalActions'
import type { JournalEntry } from '@/lib/character/types'
import {
  journalEntryAnchorId,
  journalPageForIndex,
  parseJournalEntryIdFromHash,
} from '@/lib/journal/journalHash'

function findFilteredFieldIndex(
  fields: FormListFieldData[],
  entries: JournalEntry[],
  entryId: string
): number {
  return fields.findIndex(field => entries[field.name]?.id === entryId)
}

/**
 * Follow `#journal-<id>` hashes by clearing a hiding search, switching the
 * journal page, and scrolling the matching entry into view.
 */
export function useJournalHashNavigation({
  entries,
  filteredFields,
  searchTerm,
  setSearchTerm,
  currentPage,
  setCurrentPage,
}: {
  entries: JournalEntry[]
  filteredFields: FormListFieldData[]
  searchTerm: string
  setSearchTerm: Dispatch<SetStateAction<string>>
  currentPage: number
  setCurrentPage: Dispatch<SetStateAction<number>>
}) {
  const hash = useHash()
  const { settings } = useSettings()
  const reverseChronological = settings.journal.timelineReverseChronological
  const entryId = parseJournalEntryIdFromHash(hash)
  const [activation, setActivation] = useState(0)
  const fieldIndex =
    entryId == null
      ? -1
      : findFilteredFieldIndex(filteredFields, entries, entryId)
  const entryExists =
    entryId != null && entries.some(entry => entry.id === entryId)

  useEffect(function retriggerSameJournalHashClicks() {
    function handleClick(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element)) return
      const anchor = target.closest('a[href^="#journal-"]')
      if (!anchor) return
      const clickedId = parseJournalEntryIdFromHash(anchor.getAttribute('href'))
      if (!clickedId) return
      if (clickedId === parseJournalEntryIdFromHash(window.location.hash)) {
        setActivation(value => value + 1)
      }
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [])

  useEffect(
    function revealHashedJournalEntry() {
      if (!entryId || !entryExists) return

      if (fieldIndex < 0) {
        if (searchTerm !== '') setSearchTerm('')
        return
      }

      setCurrentPage(
        journalPageForIndex(
          fieldIndex,
          filteredFields.length,
          PAGE_SIZE,
          reverseChronological
        )
      )
    },
    [
      activation,
      entryExists,
      entryId,
      fieldIndex,
      filteredFields.length,
      reverseChronological,
      searchTerm,
      setCurrentPage,
      setSearchTerm,
    ]
  )

  useEffect(
    function scrollHashedJournalEntryIntoView() {
      if (!entryId) return
      const element = document.getElementById(journalEntryAnchorId(entryId))
      element?.scrollIntoView({ block: 'center' })
    },
    [activation, currentPage, entryId, fieldIndex]
  )
}
