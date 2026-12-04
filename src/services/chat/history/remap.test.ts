import { describe, expect, it } from 'vitest'
import { createAttachmentIdMapper, remapSession } from './remap.js'
import type { Session } from '../types.js'

const session = (): Session => ({
  id: 'original-session',
  title: '标题',
  createdAt: 1,
  updatedAt: 2,
  rootMessageId: '1',
  messages: [
    {
      id: '1',
      role: 'user',
      createdAt: 1,
      content: '你好',
      files: [
        { id: 'file-a', serverId: null, name: 'a.png', size: 1, isImage: true, mimeType: 'image/png' },
        { id: 'missing', serverId: null, name: 'b.pdf', size: 2, isImage: false, mimeType: '' },
      ],
    },
    {
      id: '2',
      role: 'assistant',
      createdAt: 2,
      model: null,
      thinking: false,
      search: false,
      prefix: false,
      status: 'done',
      blocks: [{ type: 'text', text: '你好' }],
    },
  ],
})

describe('remapSession', () => {
  it('replaces the session id and keeps metadata, message ids and branches', () => {
    const mapped = remapSession(session(), 'local-session', (id) => `local-${id}`)
    expect(mapped.id).toBe('local-session')
    expect(mapped.title).toBe('标题')
    expect(mapped.createdAt).toBe(1)
    expect(mapped.updatedAt).toBe(2)
    expect(mapped.rootMessageId).toBe('1')
    expect(mapped.messages.map((message) => message.id)).toEqual(['1', '2'])
  })

  it('remaps user attachment ids only', () => {
    const mapped = remapSession(session(), 'local-session', (id) => `local-${id}`)
    const [user, assistant] = mapped.messages
    expect(user.role === 'user' && user.files.map((file) => file.id)).toEqual([
      'local-file-a',
      'local-missing',
    ])
    expect(user.role === 'user' && user.files[1].name).toBe('b.pdf')
    expect(assistant).not.toHaveProperty('files')
  })

  it('does not mutate the original session', () => {
    const original = session()
    remapSession(original, 'local-session', (id) => `local-${id}`)
    expect(original.id).toBe('original-session')
    const user = original.messages[0]
    expect(user.role === 'user' && user.files[0].id).toBe('file-a')
  })

  it('shares one new id per original attachment id', () => {
    const map = createAttachmentIdMapper(() => crypto.randomUUID())
    expect(map('file-a')).toBe(map('file-a'))
    expect(map('file-a')).not.toBe(map('file-b'))
  })

  it('calls createId once per original id', () => {
    let calls = 0
    const map = createAttachmentIdMapper(() => `new-${++calls}`)
    map('file-a')
    map('file-a')
    map('file-b')
    expect(calls).toBe(2)
  })
})
