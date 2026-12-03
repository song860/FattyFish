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
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
})
