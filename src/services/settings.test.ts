import { beforeEach, describe, expect, it, vi } from 'vitest'

beforeEach(() => {
  localStorage.clear()
  vi.resetModules()
})

describe('prompt template setting', () => {
  it('persists the selected prompt template', async () => {
    const s = await import('./settings.js')
    s.setPromptTemplateId('academic')
    expect(localStorage.getItem('chat-demo:prompt-template')).toBe('academic')
    expect(s.useSettings.getState().promptTemplateId).toBe('academic')
  })

  it('restores the saved template on load', async () => {
    localStorage.setItem('chat-demo:prompt-template', 'writing')
    const s = await import('./settings.js')
    expect(s.useSettings.getState().promptTemplateId).toBe('writing')
  })

  it('defaults to general when nothing is saved', async () => {
    const s = await import('./settings.js')
    expect(s.useSettings.getState().promptTemplateId).toBe('general')
  })

  it('falls back to general for unknown template ids', async () => {
    localStorage.setItem('chat-demo:prompt-template', 'removed-template')
    const s = await import('./settings.js')
    expect(s.useSettings.getState().promptTemplateId).toBe('general')
  })
})

describe('custom instructions setting', () => {
  it('persists custom instructions', async () => {
    const s = await import('./settings.js')
    s.setCustomInstructions('回答尽量短。')
    expect(localStorage.getItem('chat-demo:custom-instructions')).toBe('回答尽量短。')
    expect(s.useSettings.getState().customInstructions).toBe('回答尽量短。')
  })

  it('defaults to an empty string when nothing is saved', async () => {
    const s = await import('./settings.js')
    expect(s.useSettings.getState().customInstructions).toBe('')
  })
})

describe('reasoning effort setting', () => {
  it('persists reasoning effort', async () => {
    const s = await import('./settings.js')
    s.setReasoningEffort('max')
    expect(localStorage.getItem('chat-demo:reasoning-effort')).toBe('max')
    expect(s.useSettings.getState().reasoningEffort).toBe('max')
  })

  it('defaults to high when nothing is saved', async () => {
    const s = await import('./settings.js')
    expect(s.useSettings.getState().reasoningEffort).toBe('high')
  })

  it('falls back to high for unknown effort values', async () => {
    localStorage.setItem('chat-demo:reasoning-effort', 'ultra')
    const s = await import('./settings.js')
    expect(s.useSettings.getState().reasoningEffort).toBe('high')
  })
})
