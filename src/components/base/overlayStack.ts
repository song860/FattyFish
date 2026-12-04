/**
 * 浮层栈：按打开顺序记录可被返回键关闭的浮层（下拉框、弹窗），
 * 一次返回只关闭最上层，全部关闭后返回键才会回退页面或最小化应用。
 */
type Overlay = { close: () => void }

const overlays = new Map<symbol, Overlay>()

export type OverlayHandle = {
  /** 关闭或卸载时移除；重复调用无副作用 */
  remove: () => void
  /** 是否仍是最上层 */
  isTop: () => boolean
}

export const pushOverlay = (close: () => void): OverlayHandle => {
  const id = Symbol('overlay')
  overlays.set(id, { close })
  return {
    remove: () => {
      overlays.delete(id)
    },
    isTop: () => {
      let top: symbol | undefined
      for (const key of overlays.keys()) {
        top = key
      }
      return top === id
    },
  }
}

/** 关闭最上层浮层；没有浮层时返回 false */
export const closeTopOverlay = (): boolean => {
  let top: [symbol, Overlay] | undefined
  for (const entry of overlays) {
    top = entry
  }
  if (!top) {
    return false
  }
  overlays.delete(top[0])
  top[1].close()
  return true
}
