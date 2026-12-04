import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { act } from 'react-dom/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { closeTopOverlay } from '../base/overlayStack.js'
import { ImagePreview } from './ImagePreview.js'
import { closeImagePreview, openImagePreview, useImagePreview } from './imagePreviewState.js'

// jsdom 没有 matchMedia；Tooltip 链上的 useIsMobile 会读取它
vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
})

let container: HTMLDivElement
let root: ReturnType<typeof createRoot>

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  closeImagePreview()
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  closeImagePreview()
})

const render = () => {
  act(() => {
    root.render(createElement(ImagePreview))
  })
}

describe('ImagePreview', () => {
  it('shows the image and closes when it is clicked', () => {
    openImagePreview('blob:https://localhost/a', 'a.png')
    render()

    const dialog = document.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    const image = dialog?.querySelector('img')
    expect(image?.getAttribute('src')).toBe('blob:https://localhost/a')
    expect(image?.getAttribute('alt')).toBe('a.png')

    act(() => {
      image?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(useImagePreview.getState().image).toBeNull()
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('closes through the overlay stack used by the Android back button', () => {
    openImagePreview('blob:https://localhost/a', 'a.png')
    render()

    expect(closeTopOverlay()).toBe(true)
    expect(useImagePreview.getState().image).toBeNull()
  })

  it('closes on Escape', () => {
    openImagePreview('blob:https://localhost/a', 'a.png')
    render()

    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(useImagePreview.getState().image).toBeNull()
  })
})
