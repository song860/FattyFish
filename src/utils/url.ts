/** 来自服务端或归档的链接会渲染成 href 或交给 window.open，只接受 HTTP / HTTPS。 */
export const isWebUrl = (value: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/**
 * 用临时 `<a target="_blank">` 打开链接：Web 开新标签页，Android WebView 交给系统浏览器。
 * Capacitor 的 WebView 没有实现 window.open 的新窗口回调，调用会静默失败。
 */
export const openWebUrl = (url: string) => {
  if (!isWebUrl(url)) {
    return false
  }
  const link = document.createElement('a')
  link.href = url
  link.target = '_blank'
  link.rel = 'noreferrer'
  link.click()
  return true
}
