import { create } from 'zustand'

/** 应用内图片预览：点缩略图打开，点图片/关闭按钮/返回键关闭，不触发 WebView 导航 */
export type ImagePreviewItem = { url: string; name: string }

export const useImagePreview = create<{ image: ImagePreviewItem | null }>(() => ({ image: null }))

export const openImagePreview = (url: string, name: string) =>
  useImagePreview.setState({ image: { url, name } })

export const closeImagePreview = () => useImagePreview.setState({ image: null })
