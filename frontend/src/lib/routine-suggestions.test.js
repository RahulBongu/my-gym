import { describe, expect, it } from 'vitest'
import { firstExerciseSuggestions } from './routine-suggestions.js'
import { EXIDX } from './exercises.js'

// device-only, pure-profile fields; no store import so this stays a node test
const profile = over => ({
  favEx: [], workouts: [], equipFilterOn: false, equipProfiles: [], activeEquipId: null,
  ...over,
})

describe('firstExerciseSuggestions', () => {
  it('starts with favourites, then recent workouts, without duplicates or unknown ids', () => {
    const S = profile({
      favEx: ['missing', '0025', '0025'],
      workouts: [
        { d: '2026-01-01', entries: [{ sets: [{ id: '0043' }] }] },
        { d: '2026-01-02', entries: [{ sets: [{ id: '0027' }, { id: '0025' }] }] },
      ],
    })
    expect(firstExerciseSuggestions(S, 3).map(e => e.id)).toEqual(['0025', '0027', '0043'])
  })

  it('falls back to a full-body starter set when the profile has no history', () => {
    const got = firstExerciseSuggestions(profile({}), 3)
    expect(got).toHaveLength(3)
    expect(new Set(got.map(e => e.id)).size).toBe(3)
    for (const ex of got) expect(EXIDX[ex.id]).toBeTruthy()
  })

  it('never suggests an exercise the active equipment profile cannot do', () => {
    const S = profile({ favEx: ['0025'], equipFilterOn: true, equipProfiles: [{ id: 'g', name: 'Gym', equipment: ['body weight'] }], activeEquipId: 'g' })
    const got = firstExerciseSuggestions(S, 3)
    expect(got.map(e => e.id)).not.toContain('0025')
  })

  it('returns nothing for an empty profile that has no usable starter exercises', () => {
    expect(firstExerciseSuggestions(null)).toHaveLength(0)
  })
})
