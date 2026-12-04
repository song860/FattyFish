import type { Session } from '../types.js'

/** 同一批次内，同一原始附件 ID 只生成一次新 ID，保证共享附件的会话仍指向同一份原件。 */
export const createAttachmentIdMapper = (createId: () => string) => {
  const ids = new Map<string, string>()
  return (originalId: string) => {
    let id = ids.get(originalId)
    if (id === undefined) {
      id = createId()
      ids.set(originalId, id)
    }
    return id
  }
}

/**
 * 为追加导入分配新的会话 ID，并改写用户消息中的附件引用。
 * 消息 ID、父子分支、标题与时间戳原样保留；缺少原件的附件同样重映射引用。
 */
export const remapSession = (
  session: Session,
  sessionId: string,
  attachmentId: (originalId: string) => string
): Session => ({
  ...session,
  id: sessionId,
  messages: session.messages.map((message) =>
    message.role === 'user'
      ? {
          ...message,
          files: message.files.map((file) => ({ ...file, id: attachmentId(file.id) })),
        }
      : message
  ),
})
