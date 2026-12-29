import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contrast, mix } from './lib/accent.js'

const css = readFileSync(new URL('./gymos-theme.css', import.meta.url), 'utf8')
const block = sel => css.slice(css.indexOf(sel)).match(/\{([\s\S]*?)\n\}/)[1]
const light = block(':root,\n:root[data-theme="light"]')
const dark = block(':root[data-theme="dark"] {')
const token = (b, name) => b.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1]

describe('GymOS theme text', () => {
  it.each([['light', light, light], ['dark', dark, light]])('success words reach 4.5:1 in the %s theme, on cards and on their own tint', (_, b, base) => {
    const ink = token(b, '--green-ink'), green = token(b, '--green') || token(base, '--green')
    for (const s of ['--surface', '--surface-2']) {
      const ground = token(b, s)
      expect(contrast(ink, ground), s).toBeGreaterThanOrEqual(4.5)
      expect(contrast(ink, mix(ground, green, 0.16)), s + ' tint').toBeGreaterThanOrEqual(4.5)
    }
  })
  it('small captions and grey icon tiles read in both themes', () => {
    for (const b of [light, dark]) {
      expect(contrast(token(b, '--label-dim'), token(b, '--surface'))).toBeGreaterThanOrEqual(4.5)
      expect(contrast(token(b, '--label-2'), token(b, '--surface-3'))).toBeGreaterThanOrEqual(4.5)
    }
  })
  it('red words read on cards and on their own tint in both themes, and coral is not the delete colour', () => {
    for (const b of [light, dark]) {
      const ground = token(b, '--surface'), ink = token(b, '--red-ink'), red = token(b, '--red')
      expect(contrast(ink, ground)).toBeGreaterThanOrEqual(4.5)
      expect(contrast(ink, mix(ground, red, 0.16))).toBeGreaterThanOrEqual(4.5)
      expect(red).not.toBe(token(light, '--coral'))
    }
  })
  it('white reads on the accent in both themes, and the accent still shows on cards', () => {
    for (const b of [light, dark]) {
      expect(contrast(token(b, '--on-acc'), token(b, '--acc'))).toBeGreaterThanOrEqual(4.5)
      expect(contrast(token(b, '--acc'), token(b, '--surface'))).toBeGreaterThanOrEqual(3)
    }
    // the brand and sky presets restate the accent for dark
    const preset = css.match(/data-theme="dark"\]\[data-accent="sky"\] \{\s*--acc:(#\w{6})/)[1]
    expect(preset).toBe(token(dark, '--acc'))
  })
  it('the running clock under the coral button reads on the tab bar', () => {
    expect(contrast(token(light, '--coral-ink'), '#f9f9fb')).toBeGreaterThanOrEqual(4.5)
    expect(contrast(token(dark, '--coral-ink'), token(dark, '--bg-el'))).toBeGreaterThanOrEqual(4.5)
  })
})
