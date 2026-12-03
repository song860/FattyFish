import { Browser } from '@capacitor/browser'
import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

export const isNative = () => Capacitor.isNativePlatform()

const blobToBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read blob'))
    reader.onload = () => {
      const result = reader.result
      if (typeof result !== 'string') {
        reject(new Error('Failed to read blob'))
        return
      }
      const comma = result.indexOf(',')
      resolve(comma === -1 ? result : result.slice(comma + 1))
    }
    reader.readAsDataURL(blob)
  })

const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** Web 直接下载；原生写入缓存目录后调起系统分享。 */
export async function saveOrShareBlob(blob: Blob, fileName: string): Promise<void> {
  if (!isNative()) {
    downloadBlob(blob, fileName)
    return
  }
  const data = await blobToBase64(blob)
  // 省略 encoding，Capacitor 才会把 data 当 base64 解码成二进制
  const { uri } = await Filesystem.writeFile({
    path: fileName,
    data,
    directory: Directory.Cache,
  })
  await Share.share({ files: [uri], title: fileName })
}

/** 原生用系统浏览器打开；Web 打开新窗口。 */
export async function openExternal(url: string): Promise<void> {
  if (isNative()) {
    await Browser.open({ url })
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}
