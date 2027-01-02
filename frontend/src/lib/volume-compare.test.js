import { describe, expect, it } from 'vitest'
import { volumeCompare } from './volume-compare.js'

const w = (d, kg) => ({ id: d, d, start: +new Date(d + 'T18:00:00'), end: +new Date(d + 'T19:00:00'), entries: [{ id: 'x', target: { mode: 'reps' }, sets: [{ w: kg, r: 10, done: true }] }] })
const S = (...workouts) => ({ unit: 'kg', workouts })

describe('volumeCompare', () => {
  it('splits the log at the period, first and last day included', () => {
    const r = volumeCompare(S(w('2026-11-03', 50), w('2026-12-03', 50), w('2026-12-04', 60), w('2027-01-02', 60)), 30, '2027-01-02')
    expect([r.cur.from, r.cur.to, r.prev.from, r.prev.to]).toEqual(['2026-12-04', '2027-01-02', '2026-11-04', '2026-12-03'])
    expect([r.cur.volume, r.prev.volume, r.pct]).toEqual([1200, 500, 140])
    expect(r.cur.points.at(-1).y).toBe(1200)
    expect(r.prev.points.map(p => p.t)).toEqual(r.cur.points.map(p => p.t))
  })
  it('gives no percentage when the log does not reach over the earlier period', () => {
    expect(volumeCompare(S(w('2026-12-01', 50), w('2026-12-20', 60)), 30, '2027-01-02').pct).toBeNull()
  })
  it('holds with an empty log', () => {
    expect(volumeCompare(S(), 90, '2027-01-02')).toMatchObject({ pct: null, cur: { volume: 0 }, prev: { volume: 0 } })
  })
})
