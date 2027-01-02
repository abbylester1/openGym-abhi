import { describe, expect, it } from 'vitest'
import { readLegacyPlan } from './plan-share.js'

describe('plans written by openGym', () => {
  it('reads the old format key as ours, and leaves our own alone', () => {
    expect(readLegacyPlan({ opengym_plan: 1 }).gymos_plan).toBe(1)
    const ours = { gymos_plan: 1 }
    expect(readLegacyPlan(ours)).toBe(ours)
    expect(readLegacyPlan(null)).toBe(null)
  })
})
