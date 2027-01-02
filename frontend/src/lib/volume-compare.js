// Weight lifted in the last N days against the N days before them (Stats → Volume).
import { sessionVolume, workoutDay } from './history.js'
import { isoOf, todayISO } from './format.js'

const noon = iso => new Date(iso + 'T12:00:00')
const plusDays = (iso, n) => { const d = noon(iso); d.setDate(d.getDate() + n); return isoOf(d) }

/**
 * { cur, prev, pct }. Each side is { from, to, volume, points }, its points the running total, both
 * on the current period's dates so the two lines lie over each other. pct is null unless the log
 * reaches back over the whole earlier period, so a new profile is not told it is up 900%.
 */
export function volumeCompare(S, days, today = todayISO()) {
  const from = plusDays(today, 1 - days), prevFrom = plusDays(from, -days)
  const sides = [from, prevFrom].map(start => ({ from: start, to: plusDays(start, days - 1), volume: 0, byDay: new Map() }))
  let first = null
  for (const w of S.workouts || []) {
    const day = workoutDay(w)
    if (!day) continue
    if (!first || day < first) first = day
    const side = sides.find(x => day >= x.from && day <= x.to)
    if (!side) continue
    const v = sessionVolume(w, S)
    side.volume += v
    side.byDay.set(day, (side.byDay.get(day) || 0) + v)
  }
  const step = Math.ceil(days / 10)
  const [cur, prev] = sides.map(({ byDay, ...side }) => {
    const points = []
    let total = 0
    for (let i = 0; i < days; i++) {
      total += byDay.get(plusDays(side.from, i)) || 0
      if (i % step === 0 || i === days - 1) points.push({ t: +noon(plusDays(from, i)), d: plusDays(from, i), y: total })
    }
    return { ...side, points }
  })
  const pct = first && first <= prevFrom && prev.volume > 0 ? Math.round((cur.volume / prev.volume - 1) * 100) : null
  return { cur, prev, pct }
}
