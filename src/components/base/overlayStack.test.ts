import { beforeEach, describe, expect, it, vi } from 'vitest'
import { closeTopOverlay, pushOverlay } from './overlayStack.js'

describe('overlay stack', () => {
  beforeEach(() => {
    while (closeTopOverlay()) {
      // 清空上一个用例可能残留的浮层
    }
  })

  it('returns false when no overlay is open', () => {
    expect(closeTopOverlay()).toBe(false)
  })

  it('closes only the most recently opened overlay', () => {
    const first = vi.fn()
    const second = vi.fn()
    const lower = pushOverlay(first)
    pushOverlay(second)

    expect(closeTopOverlay()).toBe(true)
    expect(second).toHaveBeenCalledTimes(1)
    expect(first).not.toHaveBeenCalled()
    expect(lower.isTop()).toBe(true)

    lower.remove()
  })

  it('removes an overlay without closing it', () => {
    const close = vi.fn()
    const overlay = pushOverlay(close)
    overlay.remove()

    expect(closeTopOverlay()).toBe(false)
    expect(close).not.toHaveBeenCalled()
  })

  it('does not close an overlay twice', () => {
    const close = vi.fn()
    const overlay = pushOverlay(close)
    expect(closeTopOverlay()).toBe(true)
    expect(closeTopOverlay()).toBe(false)
    expect(close).toHaveBeenCalledTimes(1)
    overlay.remove()
  })
})
