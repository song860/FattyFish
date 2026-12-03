import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vitest/config'

// TypeScript's NodeNext emits `./x.js` for `x.ts`; teach Vite the same mapping.
const tsFromJs: Plugin = {
  name: 'resolve-relative-js-to-ts',
  enforce: 'pre',
  resolveId(source, importer) {
    if (!importer || !source.startsWith('.') || !source.endsWith('.js')) return null
    const tsPath = resolve(dirname(importer), source.replace(/\.js$/, '.ts'))
    return existsSync(tsPath) ? tsPath : null
  },
}

export default defineConfig({
  plugins: [tsFromJs],
  // rspack 的 DefinePlugin 常量在测试环境不存在，补上与生产默认值一致的 API 地址。
  define: { __API_ORIGIN__: JSON.stringify('https://api.deepseek.com') },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
})
