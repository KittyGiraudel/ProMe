import { describe, expect, it } from 'vitest'
import enMessages from '../../../messages/en.json'
import frMessages from '../../../messages/fr.json'

const locales = [
  { locale: 'en', messages: enMessages },
  { locale: 'fr', messages: frMessages },
] as const

describe('inhabitant context_by_rank', () => {
  it('keeps the calling-a-name event on rank 10, matching spoken-name auto-handling', () => {
    for (const { locale, messages } of locales) {
      const text = messages.inhabitant.context_by_rank['10']
      expect(text, `${locale} rank 10`).toMatch(/page 60/)
      expect(text, `${locale} rank 10`).not.toMatch(/Ruin/i)
    }

    expect(enMessages.inhabitant.context_by_rank['10']).toMatch(
      /calling out a name/i
    )
    expect(frMessages.inhabitant.context_by_rank['10']).toMatch(
      /prononce un nom/i
    )
  })

  it('keeps the ruins rumour on rank 9 in every locale', () => {
    expect(enMessages.inhabitant.context_by_rank['9']).toMatch(/Ruin/)
    expect(frMessages.inhabitant.context_by_rank['9']).toMatch(/Ruin/)
    expect(enMessages.inhabitant.context_by_rank['9']).not.toMatch(
      /calling out a name/i
    )
    expect(frMessages.inhabitant.context_by_rank['9']).not.toMatch(
      /prononce un nom/i
    )
  })

  it('keeps the curious-item buyer on rank J and the familiar stranger on rank Q', () => {
    expect(enMessages.inhabitant.context_by_rank.J).toMatch(/100 coins/)
    expect(frMessages.inhabitant.context_by_rank.J).toMatch(/100 pièces/)
    expect(enMessages.inhabitant.context_by_rank.Q).toMatch(/met before/)
    expect(frMessages.inhabitant.context_by_rank.Q).toMatch(/déjà rencontré/)
  })
})
