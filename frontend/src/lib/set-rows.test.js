import { describe, expect, it } from 'vitest'
import { setCells, entrySummary } from './set-rows.js'
import { EXDB } from './exercises-data.js'

const lift = EXDB.find(e => e.bp !== 'cardio' && e.eq === 'barbell').id
const reps = { mode: 'reps' }
const set = (w, r, more = {}) => ({ w, r, done: true, ...more })
const sum = (sets, target = reps, id = lift) => entrySummary({ id, target, sets }, { unit: 'kg', speedUnit: 'kmh' })

describe('setCells', () => {
  it('splits weight and reps, without the effort', () => {
    expect(setCells(lift, set(87.5, 8, { rir: 3.5 }), reps)).toEqual({ weight: '87.5', reps: '8' })
  })
  it('says nothing for a weight that was never entered', () => {
    expect(setCells(lift, set(0, 8), reps)).toEqual({ weight: '–', reps: '8' })
  })
  it('body-weight work has only reps, and an added weight keeps its plus', () => {
    const bw = { mode: 'reps', bodyweight: true }
    expect(setCells(lift, set(0, 12), bw)).toEqual({ reps: '12' })
    expect(setCells(lift, set(10, 12), bw)).toEqual({ weight: '+10', reps: '12' })
  })
  it('keeps what is not weight × reps in one piece', () => {
    expect(setCells(lift, set(100, 8, { type: 'dropset', drops: [{ w: 80, r: 6 }] }), reps)).toEqual({ label: '100×8 ↘ 80×6' })
    expect(setCells(lift, { sec: 45, done: true }, { mode: 'time' })).toEqual({ label: '0:45' })
    const sided = { sides: { L: { w: 15, r: 8, done: true }, R: { w: 15, r: 7, done: true } } }
    expect(setCells(lift, sided, reps)).toEqual({ label: 'L 15×8 · R 15×7' })
  })
})

describe('entrySummary', () => {
  it('adds up the work sets and names the heaviest weight', () => {
    expect(sum([set(40, 5, { phase: 'warmup' }), set(85, 8), set(87.5, 8), set(87.5, 8), set(80, 8), { w: 80, r: 8 }])).toBe('4 sets · 32 reps · 87.5 kg')
  })
  it('falls back to the warm-ups when nothing else was done', () => {
    expect(sum([set(40, 5, { phase: 'warmup' })])).toBe('1 set · 5 reps · 40 kg')
  })
  it('counts holds in time and keeps them apart from reps', () => {
    expect(sum([{ sec: 45, done: true }, { sec: 30, done: true }], { mode: 'time' })).toBe('2 sets · 1:15')
    expect(sum([set(60, 5), { w: 60, sec: 20, done: true }])).toBe('2 sets · 5 reps · 0:20 · 60 kg')
  })
  it('a single run keeps its speed', () => {
    expect(sum([{ min: 20, speed: 8, done: true }], { mode: 'cardio' })).toContain('20 min @ 8')
  })
  it('is empty when no set was done', () => {
    expect(sum([{ w: 60, r: 5 }])).toBe('')
  })
})
