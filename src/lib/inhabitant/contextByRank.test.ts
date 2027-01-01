import { createTranslator } from 'use-intl/core'
import { describe, expect, it } from 'vitest'
import { testLocalize } from '@/lib/localization/testLocalize'
import enMessages from '../../../messages/en.json'
import frMessages from '../../../messages/fr.json'
import { spokenNameContextRank } from './generate'

const testLocalizeEn = createTranslator({
  locale: 'en',
  messages: enMessages,
})

describe('inhabitant context_by_rank', () => {
  it('keeps the English calling-a-name event on rank 9 and Ruins on rank 10', () => {
    expect(enMessages.inhabitant.context_by_rank['9']).toMatch(
      /calling out a name/i
    )
    expect(enMessages.inhabitant.context_by_rank['9']).toMatch(/page 60/)
    expect(enMessages.inhabitant.context_by_rank['10']).toMatch(/Ruin/)
    expect(enMessages.inhabitant.context_by_rank['10']).not.toMatch(
      /calling out a name/i
    )
  })

  it('keeps the French calling-a-name event on rank 10 and Ruins on rank 9', () => {
    expect(frMessages.inhabitant.context_by_rank['10']).toMatch(
      /prononce un nom/i
    )
    expect(frMessages.inhabitant.context_by_rank['10']).toMatch(/page 60/)
    expect(frMessages.inhabitant.context_by_rank['9']).toMatch(/Ruin/)
    expect(frMessages.inhabitant.context_by_rank['9']).not.toMatch(
      /prononce un nom/i
    )
  })

  it('uses each locale’s calling-a-name rank for spoken-name follow-ups', () => {
    expect(spokenNameContextRank(testLocalizeEn)).toBe('9')
    expect(spokenNameContextRank(testLocalize)).toBe('10')
  })

  it('keeps the curious-item buyer and familiar stranger on each locale’s ranks', () => {
    expect(enMessages.inhabitant.context_by_rank.J).toMatch(/met before/)
    expect(enMessages.inhabitant.context_by_rank.Q).toMatch(/100 coins/)
    expect(frMessages.inhabitant.context_by_rank.J).toMatch(/100 pièces/)
    expect(frMessages.inhabitant.context_by_rank.Q).toMatch(/déjà rencontré/)
  })
})
