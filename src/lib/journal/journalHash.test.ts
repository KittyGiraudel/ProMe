import { describe, expect, it } from 'vitest'
import {
  journalEntryAnchorId,
  journalPageForIndex,
  parseJournalEntryIdFromHash,
} from './journalHash'

describe('parseJournalEntryIdFromHash', () => {
  it('reads a journal entry id from a hash with or without #', () => {
    expect(parseJournalEntryIdFromHash('#journal-abc')).toBe('abc')
    expect(parseJournalEntryIdFromHash('journal-abc')).toBe('abc')
  })

  it('returns null for empty or non-journal hashes', () => {
    expect(parseJournalEntryIdFromHash(undefined)).toBeNull()
    expect(parseJournalEntryIdFromHash('')).toBeNull()
    expect(parseJournalEntryIdFromHash('#')).toBeNull()
    expect(parseJournalEntryIdFromHash('#journal-')).toBeNull()
    expect(parseJournalEntryIdFromHash('#E13')).toBeNull()
    expect(parseJournalEntryIdFromHash('#map')).toBeNull()
  })
})

describe('journalEntryAnchorId', () => {
  it('prefixes the entry id', () => {
    expect(journalEntryAnchorId('abc')).toBe('journal-abc')
  })
})

describe('journalPageForIndex', () => {
  it('maps chronological indexes onto 1-based pages', () => {
    expect(journalPageForIndex(0, 12, 5, false)).toBe(1)
    expect(journalPageForIndex(4, 12, 5, false)).toBe(1)
    expect(journalPageForIndex(5, 12, 5, false)).toBe(2)
    expect(journalPageForIndex(11, 12, 5, false)).toBe(3)
  })

  it('puts the newest reverse-chronological entries on page 1', () => {
    expect(journalPageForIndex(11, 12, 5, true)).toBe(1)
    expect(journalPageForIndex(7, 12, 5, true)).toBe(1)
    expect(journalPageForIndex(6, 12, 5, true)).toBe(2)
    expect(journalPageForIndex(2, 12, 5, true)).toBe(2)
    expect(journalPageForIndex(1, 12, 5, true)).toBe(3)
    expect(journalPageForIndex(0, 12, 5, true)).toBe(3)
  })

  it('falls back to page 1 for empty or out-of-range indexes', () => {
    expect(journalPageForIndex(0, 0, 5, false)).toBe(1)
    expect(journalPageForIndex(-1, 12, 5, false)).toBe(1)
    expect(journalPageForIndex(12, 12, 5, false)).toBe(1)
    expect(journalPageForIndex(0, 12, 0, false)).toBe(1)
  })
})
