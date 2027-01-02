export const JOURNAL_ENTRY_HASH_PREFIX = 'journal-'

/**
 * Returns the journal entry id encoded in a location hash (`#journal-<id>`).
 */
export function parseJournalEntryIdFromHash(
  hash: string | undefined | null
): string | null {
  if (!hash) return null
  const value = hash.startsWith('#') ? hash.slice(1) : hash
  if (!value.startsWith(JOURNAL_ENTRY_HASH_PREFIX)) return null
  const entryId = value.slice(JOURNAL_ENTRY_HASH_PREFIX.length)
  return entryId.length > 0 ? entryId : null
}

export function journalEntryAnchorId(entryId: string): string {
  return `${JOURNAL_ENTRY_HASH_PREFIX}${entryId}`
}

/**
 * 1-based page that contains `index` in a list of `total` entries.
 *
 * Reverse-chronological pagination shows the newest entries on page 1.
 */
export function journalPageForIndex(
  index: number,
  total: number,
  pageSize: number,
  reverseChronological: boolean
): number {
  if (total <= 0 || pageSize <= 0 || index < 0 || index >= total) return 1
  if (reverseChronological) {
    return Math.floor((total - 1 - index) / pageSize) + 1
  }
  return Math.floor(index / pageSize) + 1
}
