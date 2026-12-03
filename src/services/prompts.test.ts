import { describe, expect, it } from 'vitest'
import {
  BASE_SYSTEM_PROMPT,
  PROMPT_TEMPLATES,
  composeSystemPrompt,
  getPromptTemplate,
} from './prompts.js'

describe('prompts', () => {
  it('always keeps the base identity', () => {
    expect(
      composeSystemPrompt({ templateId: 'general', customInstructions: '' }),
    ).toContain(BASE_SYSTEM_PROMPT)
  })

  it('appends the selected template after the base', () => {
    const text = composeSystemPrompt({ templateId: 'academic', customInstructions: '' })
    expect(text.indexOf(BASE_SYSTEM_PROMPT)).toBeLessThan(text.indexOf('academic'))
  })

  it('provides six distinct templates', () => {
    expect(PROMPT_TEMPLATES.map((template) => template.id)).toEqual([
      'general',
      'academic',
      'warm',
      'concise',
      'writing',
      'roleplay',
    ])
  })

  it('appends custom instructions last', () => {
    const text = composeSystemPrompt({
      templateId: 'general',
      customInstructions: '回答尽量短。',
    })
    expect(text.trim().endsWith('回答尽量短。')).toBe(true)
    expect(text).toContain('## 用户自定义指令')
  })

  it('ignores whitespace-only custom instructions', () => {
    const text = composeSystemPrompt({ templateId: 'general', customInstructions: '   ' })
    expect(text).not.toContain('## 用户自定义指令')
  })

  it('uses custom instructions instead of the template', () => {
    const text = composeSystemPrompt({
      templateId: 'academic',
      customInstructions: '回答尽量短。',
    })
    expect(text).not.toContain('academic terminology')
    expect(text.trim().endsWith('回答尽量短。')).toBe(true)
  })

  it('falls back to general for unknown template ids', () => {
    expect(getPromptTemplate('removed-template').id).toBe('general')
  })
})
