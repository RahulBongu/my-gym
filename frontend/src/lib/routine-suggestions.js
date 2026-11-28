// First-exercise suggestions for a brand-new empty routine. A pure read over the profile: the
// exercises you already favourited, then the ones you logged most recently, then a small
// full-body starter set so a fresh profile is never staring at an empty list.
//
// This only feeds the "add your first exercise" shortcuts in the routine editor. It never decides
// sets, reps or weight — pickedExerciseConfig (lib/history.js) still owns that.
import { EXIDX } from './exercises.js'
import { exAvailable } from './equipment.js'
import { buildStarterPlan } from './starter.js'

export function firstExerciseSuggestions(S, n = 3) {
  if (!S) return []
  const out = []
  const seen = new Set()
  const add = id => {
    const ex = EXIDX[id]
    if (!ex || seen.has(id) || !exAvailable(S, ex)) return
    seen.add(id)
    out.push(ex)
  }

  for (const id of S?.favEx || []) add(id)
  if (out.length < n) {
    // Workouts are stored oldest first. Walk backwards so the newest session wins.
    for (const w of [...(S?.workouts || [])].reverse()) {
      for (const entry of w.entries || []) {
        for (const set of entry.sets || []) add(set.id)
      }
      if (out.length >= n) break
    }
  }
  if (!out.length) {
    for (const routine of buildStarterPlan('full-body')?.routines || []) {
      for (const slot of routine.ex || []) add(slot.id)
    }
  }
  return out.slice(0, n)
}
