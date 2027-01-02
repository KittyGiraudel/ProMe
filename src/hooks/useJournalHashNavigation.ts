'use client'

import type { FormListFieldData } from 'antd/es/form'
import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
} from 'react'
import { useHash } from '@/components/Navigation/useHash'
import { useSettings } from '@/components/PageSettings/SettingsContext'
import { PAGE_SIZE } from '@/hooks/useJournalActions'
import type { JournalEntry } from '@/lib/character/types'
import {
  JOURNAL_ENTRY_HASH_PREFIX,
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

function scrollJournalEntryIntoView(entryId: string) {
  const element = document.getElementById(journalEntryAnchorId(entryId))
  if (!element) return false
  element.scrollIntoView({ block: 'center' })
  return true
}

/**
 * Follow `#journal-<id>` hashes by clearing a hiding search, switching the
 * journal page, and scrolling the matching entry into view.
 *
 * The hash is followed only when it is opened or clicked. Later pagination or
 * search stays under the user's control even if the hash remains in the URL.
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
  const fieldIndex =
    entryId == null
      ? -1
      : findFilteredFieldIndex(filteredFields, entries, entryId)
  const entryExists =
    entryId != null && entries.some(entry => entry.id === entryId)
  const pendingFollowIdRef = useRef<string | null>(null)

  const revealEntry = useCallback(
    (targetId: string) => {
      if (!entries.some(entry => entry.id === targetId)) return

      const targetIndex = findFilteredFieldIndex(
        filteredFields,
        entries,
        targetId
      )
      if (targetIndex < 0) {
        if (searchTerm !== '') setSearchTerm('')
        return
      }

      setCurrentPage(
        journalPageForIndex(
          targetIndex,
          filteredFields.length,
          PAGE_SIZE,
          reverseChronological
        )
      )
    },
    [
      entries,
      filteredFields,
      reverseChronological,
      searchTerm,
      setCurrentPage,
      setSearchTerm,
    ]
  )

  const followEntry = useCallback(
    (targetId: string) => {
      pendingFollowIdRef.current = targetId
      revealEntry(targetId)
    },
    [revealEntry]
  )

  useEffect(
    function retriggerSameJournalHashClicks() {
      function handleClick(event: MouseEvent) {
        const target = event.target
        if (!(target instanceof Element)) return
        const anchor = target.closest(
          `a[href^="#${JOURNAL_ENTRY_HASH_PREFIX}"]`
        )
        if (!anchor) return
        const clickedId = parseJournalEntryIdFromHash(
          anchor.getAttribute('href')
        )
        if (!clickedId) return
        if (clickedId !== parseJournalEntryIdFromHash(window.location.hash)) {
          return
        }

        followEntry(clickedId)
        requestAnimationFrame(() => {
          if (scrollJournalEntryIntoView(clickedId)) {
            pendingFollowIdRef.current = null
          }
        })
      }

      document.addEventListener('click', handleClick, true)
      return () => document.removeEventListener('click', handleClick, true)
    },
    [followEntry]
  )

  useEffect(
    function markJournalHashFollow() {
      pendingFollowIdRef.current = entryId
    },
    [entryId]
  )

  useEffect(
    function revealFollowedJournalEntry() {
      const pendingId = pendingFollowIdRef.current
      if (!pendingId || pendingId !== entryId || !entryExists) return
      revealEntry(pendingId)
    },
    [entryExists, entryId, fieldIndex, revealEntry]
  )

  useEffect(
    function scrollFollowedJournalEntryIntoView() {
      const pendingId = pendingFollowIdRef.current
      if (!pendingId) return
      if (scrollJournalEntryIntoView(pendingId)) {
        pendingFollowIdRef.current = null
      }
    },
    [currentPage, entryId, fieldIndex]
  )
}
