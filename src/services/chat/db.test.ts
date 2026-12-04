import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Session } from './types.js'
import * as db from './db.js'

const makeSession = (id: string, title = id): Session => ({
  id,
  title,
  createdAt: 1,
  updatedAt: 2,
  rootMessageId: '1',
  messages: [
    {
      id: '1',
      role: 'user',
      createdAt: 1,
      content: title,
      files: [
        { id: `${id}-file`, serverId: null, name: 'a.png', size: 1, isImage: true, mimeType: 'image/png' },
      ],
    },
  ],
})

const clearAll = async () => {
  // 先让 db 模块按当前版本建库，再清空存储。
  await db.loadSessionSummaries()
  const connection = await openDB('chat-demo')
  const tx = connection.transaction(
    ['sessions', 'sessionSummaries', 'files', 'sessionsStaging', 'filesStaging'],
    'readwrite'
  )
  await Promise.all([
    tx.objectStore('sessions').clear(),
    tx.objectStore('sessionSummaries').clear(),
    tx.objectStore('files').clear(),
    tx.objectStore('sessionsStaging').clear(),
    tx.objectStore('filesStaging').clear(),
    tx.done,
  ])
  connection.close()
}

describe('appendStaging', () => {
  beforeEach(clearAll)
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('keeps local sessions and adds imported copies with new ids', async () => {
    const local = makeSession('same-id', '本地')
    await db.saveSession(local, [{ id: 'same-id-file', blob: new Blob(['local']) }])
    await db.addStagingSessions([makeSession('same-id', '副本')])
    await db.saveStagingFiles([{ id: 'same-id-file', blob: new Blob(['imported']) }])

    const summaries = await db.appendStaging()

    expect(summaries).toHaveLength(1)
    const all = await db.loadSessionSummaries()
    expect(all.map((summary) => summary.id)).toHaveLength(2)
    expect(all.some((summary) => summary.id === 'same-id')).toBe(true)
    const copyId = summaries[0].id
    expect(copyId).not.toBe('same-id')
    const copy = await db.loadSession(copyId)
    expect(copy?.title).toBe('副本')
    const copyFile = copy?.messages[0]
    expect(copyFile?.role === 'user' && copyFile.files[0].id).not.toBe('same-id-file')
    // jsdom 下 Blob 不能被 fake-indexeddb 结构化克隆，只验证记录存在与 ID 映射；
    // 图片内容是否互不覆盖由浏览器手动验证（Step 8）。
    expect(await db.loadFile('same-id-file')).toBeDefined()
    const newFileId = copyFile?.role === 'user' ? copyFile.files[0].id : ''
    expect(await db.loadFile(newFileId)).toBeDefined()
    expect(await db.loadSession('same-id')).toMatchObject({ title: '本地' })
  })

  it('rolls back the whole batch on a key conflict', async () => {
    const local = makeSession('00000000-0000-0000-0000-000000000000', '本地')
    await db.saveSession(local, [{ id: '00000000-0000-0000-0000-000000000000-file', blob: new Blob(['local']) }])
    const spy = vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue('00000000-0000-0000-0000-000000000000')
    await db.addStagingSessions([makeSession('other', '副本')])
    await db.saveStagingFiles([{ id: 'other-file', blob: new Blob(['imported']) }])

    await expect(db.appendStaging()).rejects.toThrow()
    spy.mockRestore()

    const all = await db.loadSessionSummaries()
    expect(all.map((summary) => summary.id)).toEqual(['00000000-0000-0000-0000-000000000000'])
    expect(await db.loadSession('00000000-0000-0000-0000-000000000000')).toMatchObject({ title: '本地' })
    expect(await db.loadFile('00000000-0000-0000-0000-000000000000-file')).toBeDefined()
  })
})

describe('commitStaging', () => {
  beforeEach(clearAll)

  it('still replaces all local sessions with the staging content', async () => {
    await db.saveSession(makeSession('local', '本地'))
    await db.addStagingSessions([makeSession('imported', '导入')])
    await db.saveStagingFiles([{ id: 'imported-file', blob: new Blob(['imported']) }])

    const summaries = await db.commitStaging()

    expect(summaries.map((summary) => summary.id)).toEqual(['imported'])
    expect(await db.loadSessionSummaries()).toEqual(summaries)
    expect(await db.loadSession('local')).toBeUndefined()
    expect(await db.loadFile('local-file')).toBeUndefined()
    expect(await db.loadFile('imported-file')).toBeDefined()
  })
})
