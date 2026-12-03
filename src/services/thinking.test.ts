import { describe, expect, it } from 'vitest'
import { resolveEffort, toThinkingConfig } from './thinking.js'

describe('toThinkingConfig', () => {
  it('disables thinking without output_config', () => {
    expect(toThinkingConfig(false, 'max')).toEqual({
      thinking: { type: 'disabled' },
    })
  })

  it('enables thinking and passes low', () => {
    expect(toThinkingConfig(true, 'low')).toEqual({
      thinking: { type: 'enabled' },
      output_config: { effort: 'low' },
    })
  })

  it('passes high and max unchanged', () => {
    expect(toThinkingConfig(true, 'high').output_config).toEqual({ effort: 'high' })
    expect(toThinkingConfig(true, 'max').output_config).toEqual({ effort: 'max' })
  })
})

describe('resolveEffort', () => {
  it('prefers the previous snapshot', () => {
    expect(resolveEffort('low', 'max')).toBe('low')
  })

  it('falls back to the current setting', () => {
    expect(resolveEffort(undefined, 'max')).toBe('max')
  })
})
