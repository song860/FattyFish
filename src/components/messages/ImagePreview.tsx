import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useTranslate } from '../../i18n/index.js'
import { IconCloseOutline16 } from '../base/icons.js'
import { IconButton } from '../base/IconButton.js'
import { pushOverlay } from '../base/overlayStack.js'
import { closeImagePreview, useImagePreview } from './imagePreviewState.js'
import styles from './ImagePreview.module.css'

/**
 * 全屏图片预览：点图片、关闭按钮、Esc 或 Android 返回键都关闭。
 * 不用 blob 链接在新窗口打开——Capacitor 的 WebView 会就地导航，返回时应用被重载。
 */
export const ImagePreview = () => {
  const t = useTranslate()
  const image = useImagePreview((state) => state.image)
  const open = image !== null

  useEffect(() => {
    if (!open) {
      return
    }
    const overlay = pushOverlay(closeImagePreview)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && overlay.isTop()) {
        closeImagePreview()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      overlay.remove()
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!image) {
    return null
  }

  return createPortal(
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={image.name}
      onClick={closeImagePreview}
    >
      <IconButton
        className={styles.close}
        size="m"
        icon={<IconCloseOutline16 />}
        aria-label={t('close')}
        onClick={closeImagePreview}
      />
      <img
        className={styles.image}
        src={image.url}
        alt={image.name}
        draggable={false}
        onClick={closeImagePreview}
      />
    </div>,
    document.body
  )
}
