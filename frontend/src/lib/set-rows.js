// How a saved exercise reads: one short line on the workout ("4 sets · 32 reps · 87.5 kg") and,
// one tap deeper, a table with a set per line (components/SetTable.jsx).
import { setLabel, modeOf, isBw, fmtSec, fmtMetres, doneUnits, completedRepsOf } from './history.js'
import { isSideSet, isWarmupRow, hasCompletedWork } from './workout-model.js'
import { setBandsOf } from './bands.js'
import { dbLoadOf, bellsIn } from './dumbbells.js'
import { isAssisted } from './exercises.js'
import { fmtNum, fmtWeight } from './format.js'
import { isoRun, stripBidi } from './bidi.js'
import { t, tn } from './i18n.js'

const num = v => Math.max(0, Number(v) || 0)

/** The weight and reps of one set as table cells, or `label` when it is not simply weight × reps. */
export function setCells(id, s, cfg, speedUnit) {
  const label = setLabel(id, isSideSet(s) ? s : { ...s, rir: undefined, rpe: undefined }, cfg, speedUnit)
  if (isSideSet(s) || setBandsOf(s).length) return { label }
  const parts = stripBidi(label).split('×').map(p => p.trim())
  if (parts.length === 2) return { weight: isoRun(parts[0] === '0' ? '–' : parts[0]), reps: isoRun(parts[1]) }
  return parts.length === 1 && /^\d+$/.test(parts[0]) ? { reps: isoRun(parts[0]) } : { label }
}

/** One done entry in a line: its work sets, what they add up to, and the heaviest weight. */
export function entrySummary(e, { unit, speedUnit } = {}) {
  const all = (e.sets || []).filter(hasCompletedWork)
  const work = all.filter(s => !isWarmupRow(s))
  const sets = work.length ? work : all
  if (!sets.length) return ''
  const cfg = { ...e.target, id: e.id }
  const mode = modeOf(cfg)
  // A run or a ride says its speed or its pace, which a sum would lose.
  if (sets.length === 1 && mode === 'cardio' && !num(sets[0].r)) return setLabel(e.id, sets[0], e.target, speedUnit)
  const sum = { reps: 0, time: 0, distance: 0, cardio: 0 }
  let top = 0
  for (const s of sets) {
    const got = { reps: completedRepsOf(s), time: num(s.sec), distance: num(s.m), cardio: num(s.min) }
    const kind = got[mode] > 0 ? mode : Object.keys(got).find(k => got[k] > 0)
    if (kind) sum[kind] += got[kind]
    for (const row of isSideSet(s) ? [s.sides.L, s.sides.R].filter(x => x.done) : [s]) {
      const w = num(row.w)
      if (w > 0) top = top > 0 && isAssisted(e.id) ? Math.min(top, w) : Math.max(top, w)
    }
  }
  const bw = isBw(cfg)
  const meaning = !bw && bellsIn(cfg) === 2 ? dbLoadOf(e.target?.dbLoad) : null
  const weight = top > 0 && fmtWeight(top, unit)
  const n = sets.reduce((a, s) => a + doneUnits(s), 0)
  return [
    tn('{0} set', '{0} sets', n),
    sum.reps > 0 && tn('{0} rep', '{0} reps', sum.reps),
    sum.time > 0 && fmtSec(sum.time),
    sum.distance > 0 && fmtMetres(sum.distance),
    sum.cardio > 0 && t('{0} min', fmtNum(sum.cardio)),
    weight && (bw ? isoRun('+' + stripBidi(weight)) : meaning === 'each' ? t('{0} each', weight) : meaning === 'total' ? t('{0} total', weight) : weight),
  ].filter(Boolean).join(' · ')
}
