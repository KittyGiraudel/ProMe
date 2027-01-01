import { _Translator } from 'next-intl'
import { randomCard, roll2D6, rollD6 } from '@/lib/random/rng'
import type {
  AgeBand,
  Faction,
  Gender,
  Personality,
  PlayingCard,
  Rank,
} from '@/lib/types'
import { lookupName } from './data/namesByFaction'
import {
  ageBandFromSuit,
  canonicalFactionDie,
  canonicalGenderDie,
  factionFromD6,
  genderFromD6,
  personalityFromRank,
  rankFromPersonality,
  suitFromAgeBand,
} from './maps'

export type InhabitantRerollPart =
  | 'faction'
  | 'nameDice'
  | 'ageCard'
  | 'personalityCard'
  | 'contextCard'
  | 'gender'
  | 'contextSevenDie'
  | 'contextSpokenNameDice'

export type InhabitantRoll = {
  factionDie: number
  faction: Faction
  /** Suit → age band (book: one draw for age). */
  ageCard: PlayingCard
  /** Rank → personality (book: one draw for personality). */
  personalityCard: PlayingCard
  contextCard: PlayingCard
  nameDice: [number, number]
  name: string
  contextText: string
  genderDie: number
  gender: Gender
  contextSevenDie?: number
  contextSpokenNameDice?: [number, number]
  contextSpokenName?: string
}

/** Map type offered by the cartographer context (rank 7). */
export function mapKindFromContextSevenDie(
  die: number
): 'localisation' | 'biome' {
  return die >= 1 && die <= 3 ? 'localisation' : 'biome'
}

/**
 * Rank of the calling-a-name context, which asks for a name from the page 60 table.
 * English and French rulebooks place that event on different ranks.
 */
export function spokenNameContextRank(t: _Translator): Rank {
  return String(
    t('inhabitant.context_by_rank.9', { name: '', gender: 'man' })
  ).includes('page 60')
    ? '9'
    : '10'
}

function rollContextFollowups(
  roll: Pick<InhabitantRoll, 'faction' | 'contextCard'>,
  t: _Translator,
  rng: () => number
): Pick<
  InhabitantRoll,
  'contextSevenDie' | 'contextSpokenNameDice' | 'contextSpokenName'
> {
  const rank = roll.contextCard.rank
  if (rank === '7') {
    const contextSevenDie = rollD6(rng)
    return { contextSevenDie }
  }
  if (rank === spokenNameContextRank(t)) {
    const contextSpokenNameDice = roll2D6(rng)
    const contextSpokenName = lookupName(
      roll.faction,
      contextSpokenNameDice[0],
      contextSpokenNameDice[1]
    )
    return { contextSpokenNameDice, contextSpokenName }
  }
  return {}
}

function rollInhabitantRoll(
  factionDie: number,
  faction: Faction,
  t: _Translator,
  rng: () => number
): InhabitantRoll {
  const ageCard = randomCard(rng)
  const personalityCard = randomCard(rng)
  const contextCard = randomCard(rng)
  const nameDice = roll2D6(rng)
  const name = lookupName(faction, nameDice[0], nameDice[1])
  const genderDie = rollD6(rng)
  const gender = genderFromD6(genderDie)
  const follow = rollContextFollowups({ faction, contextCard }, t, rng)
  const contextParams: { name: string; gender: string; type?: string } = {
    name,
    gender,
    type: undefined,
  }
  if (contextCard.rank === '7')
    contextParams.type = !follow?.contextSevenDie
      ? ''
      : follow.contextSevenDie <= 3
        ? 'localisation'
        : 'biome'

  const contextText = t(
    `inhabitant.context_by_rank.${contextCard.rank}`,
    contextParams
  )

  return {
    factionDie,
    faction,
    ageCard,
    personalityCard,
    contextCard,
    nameDice,
    name,
    contextText,
    genderDie,
    gender,
    ...follow,
  }
}

export function generateInhabitantWithFaction(
  faction: Faction,
  t: _Translator,
  rng: () => number = Math.random
): InhabitantRoll {
  return rollInhabitantRoll(canonicalFactionDie(faction), faction, t, rng)
}

export function generateInhabitant(
  t: _Translator,
  rng: () => number = Math.random
): InhabitantRoll {
  const factionDie = rollD6(rng)
  const faction = factionFromD6(factionDie)
  return rollInhabitantRoll(factionDie, faction, t, rng)
}

export function setInhabitantFaction(
  roll: InhabitantRoll,
  faction: Faction
): InhabitantRoll {
  const factionDie = canonicalFactionDie(faction)
  const name = lookupName(faction, roll.nameDice[0], roll.nameDice[1])
  const contextSpokenName = roll.contextSpokenNameDice
    ? lookupName(
        faction,
        roll.contextSpokenNameDice[0],
        roll.contextSpokenNameDice[1]
      )
    : roll.contextSpokenName
  return { ...roll, factionDie, faction, name, contextSpokenName }
}

export function setInhabitantNameDice(
  roll: InhabitantRoll,
  nameDice: [number, number]
): InhabitantRoll {
  const name = lookupName(roll.faction, nameDice[0], nameDice[1])
  return { ...roll, nameDice, name }
}

export function setInhabitantAgeBand(
  roll: InhabitantRoll,
  ageBand: AgeBand
): InhabitantRoll {
  return {
    ...roll,
    ageCard: { ...roll.ageCard, suit: suitFromAgeBand(ageBand) },
  }
}

export function setInhabitantPersonality(
  roll: InhabitantRoll,
  personality: Personality
): InhabitantRoll {
  return {
    ...roll,
    personalityCard: {
      ...roll.personalityCard,
      rank: rankFromPersonality(personality),
    },
  }
}

export function setInhabitantGender(
  roll: InhabitantRoll,
  gender: Gender
): InhabitantRoll {
  const genderDie = canonicalGenderDie(gender)
  return { ...roll, genderDie, gender }
}

export function rerollInhabitantPart(
  roll: InhabitantRoll,
  part: InhabitantRerollPart,
  t: _Translator,
  rng: () => number = Math.random
): InhabitantRoll {
  switch (part) {
    case 'faction': {
      const factionDie = rollD6(rng)
      const faction = factionFromD6(factionDie)
      const name = lookupName(faction, roll.nameDice[0], roll.nameDice[1])
      const contextSpokenName = roll.contextSpokenNameDice
        ? lookupName(
            faction,
            roll.contextSpokenNameDice[0],
            roll.contextSpokenNameDice[1]
          )
        : roll.contextSpokenName
      return { ...roll, factionDie, faction, name, contextSpokenName }
    }
    case 'nameDice': {
      const nameDice = roll2D6(rng)
      const name = lookupName(roll.faction, nameDice[0], nameDice[1])
      return { ...roll, nameDice, name }
    }
    case 'ageCard': {
      return { ...roll, ageCard: randomCard(rng) }
    }
    case 'personalityCard': {
      return { ...roll, personalityCard: randomCard(rng) }
    }
    case 'contextCard': {
      const contextCard = randomCard(rng)
      const contextText = t(`inhabitant.context_by_rank.${contextCard.rank}`, {
        name: roll.name,
        gender: roll.gender,
      })
      const follow = rollContextFollowups(
        { faction: roll.faction, contextCard },
        t,
        rng
      )
      return {
        ...roll,
        contextCard,
        contextText,
        contextSevenDie: undefined,
        contextSpokenNameDice: undefined,
        contextSpokenName: undefined,
        ...follow,
      }
    }
    case 'contextSevenDie': {
      if (roll.contextCard.rank !== '7') return roll
      return { ...roll, contextSevenDie: rollD6(rng) }
    }
    case 'contextSpokenNameDice': {
      if (roll.contextCard.rank !== spokenNameContextRank(t)) return roll
      const contextSpokenNameDice = roll2D6(rng)
      const contextSpokenName = lookupName(
        roll.faction,
        contextSpokenNameDice[0],
        contextSpokenNameDice[1]
      )
      return { ...roll, contextSpokenNameDice, contextSpokenName }
    }
    case 'gender': {
      const genderDie = rollD6(rng)
      const gender = genderFromD6(genderDie)
      return { ...roll, genderDie, gender }
    }
    default: {
      const _exhaustive: never = part
      return _exhaustive
    }
  }
}

export function getAgeBand(roll: InhabitantRoll) {
  return ageBandFromSuit(roll.ageCard.suit)
}

export function getPersonality(roll: InhabitantRoll) {
  return personalityFromRank(roll.personalityCard.rank)
}
