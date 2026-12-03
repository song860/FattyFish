import { describe, expect, it } from 'vitest'
import type { Session } from '../types.js'
import { readSessionFile } from './schema.js'
import { toSessionFile } from './toArchive.js'
import { toLocalSession } from './toLocal.js'

const createdAt = Date.UTC(2026, 0, 1, 12)

const session: Session = {
  id: 'session-1',
  title: 'Effort snapshot',
  createdAt,
  updatedAt: createdAt + 1000,
  rootMessageId: 'u1',
  messages: [
    {
      id: 'u1',
      parentId: null,
      selectedChildId: 'a1',
      role: 'user',
      content: 'hi',
      files: [],
      createdAt,
    },
    {
      id: 'a1',
      parentId: 'u1',
      role: 'assistant',
      createdAt: createdAt + 1000,
      model: 'deepseek-flash',
      thinking: true,
      effort: 'max',
      search: false,
      prefix: true,
      status: 'done',
      stopReason: 'end_turn',
      blocks: [{ type: 'text', text: 'hello' }],
    },
  ],
}

const exported = () => toSessionFile(session, () => null)

describe('reasoning effort in chat archive', () => {
  it('writes the assistant effort next to thinking_enabled', () => {
    const reply = exported().messages.find((message) => message.role === 'ASSISTANT')
    expect(reply?.reasoning_effort).toBe('max')
  })

  it('round-trips the effort through the reader and local conversion', () => {
    const parsed = readSessionFile(JSON.parse(JSON.stringify(exported())))
    const reply = parsed.messages.find((message) => message.role === 'ASSISTANT')
    expect(reply?.reasoning_effort).toBe('max')

    const local = toLocalSession(parsed).session
    const localReply = local.messages.find((message) => message.role === 'assistant')
    expect(localReply?.role === 'assistant' ? localReply.effort : undefined).toBe('max')
  })

  it('drops unknown effort values without failing the import', () => {
    const raw = JSON.parse(JSON.stringify(exported())) as {
      messages: { role: string; reasoning_effort?: unknown }[]
    }
    const reply = raw.messages.find((message) => message.role === 'ASSISTANT')
    if (reply) {
      reply.reasoning_effort = 'ultra'
    }
    const parsed = readSessionFile(raw)
    const parsedReply = parsed.messages.find((message) => message.role === 'ASSISTANT')
    expect(parsedReply && 'reasoning_effort' in parsedReply).toBeFalsy()
  })

  it('accepts older archives without the optional field', () => {
    const raw = JSON.parse(JSON.stringify(exported())) as {
      messages: { role: string; reasoning_effort?: unknown }[]
    }
    for (const message of raw.messages) {
      delete message.reasoning_effort
    }
    const parsed = readSessionFile(raw)
    const reply = parsed.messages.find((message) => message.role === 'ASSISTANT')
    expect(reply && 'reasoning_effort' in reply).toBeFalsy()
  })
})
