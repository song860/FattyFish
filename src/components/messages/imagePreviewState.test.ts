import { beforeEach, describe, expect, it } from 'vitest'
import { closeImagePreview, openImagePreview, useImagePreview } from './imagePreviewState.js'

beforeEach(() => {
  closeImagePreview()
})

describe('image preview state', () => {
  it('opens with the given url and name', () => {
    openImagePreview('blob:https://localhost/a', 'a.png')
    expect(useImagePreview.getState().image).toEqual({
      url: 'blob:https://localhost/a',
      name: 'a.png',
    })
  })

  it('closes the preview', () => {
    openImagePreview('blob:https://localhost/a', 'a.png')
    closeImagePreview()
    expect(useImagePreview.getState().image).toBeNull()
  })
})
