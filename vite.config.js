import { defineConfig } from 'vite'
import { createHash } from 'crypto'
import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

/**
 * Custom Vite plugin to add Subresource Integrity (SRI) attributes
 * to <script> and <link> tags in the built HTML.
 *
 * Resolves ZAP alert: "Sub Resource Integrity Attribute Missing" (Medium risk)
 * Uses writeBundle hook to process HTML after all files are written to disk.
 */
function sriPlugin() {
  let rootDir = process.cwd()
  let outDir = 'dist'

  return {
    name: 'vite-plugin-sri',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist'
      rootDir = config.root || process.cwd()
    },
    writeBundle() {
      const htmlPath = join(rootDir, outDir, 'index.html')

      let html = readFileSync(htmlPath, 'utf-8')

      // Add SRI to <script src="/assets/...">
      html = html.replace(
        /<script([^>]*)\s+src="(\/assets\/[^"]+)"([^>]*)>/g,
        (match, before, src, after) => {
          if (match.includes('integrity=')) return match
          try {
            const content = readFileSync(join(rootDir, outDir, src))
            const hash = createHash('sha256').update(content).digest('base64')
            return `<script${before} src="${src}"${after} integrity="sha256-${hash}">`
          } catch (e) {
            console.warn(`[sri] Could not hash ${src}:`, e.message)
            return match
          }
        }
      )

      // Add SRI to <link href="/assets/...">
      html = html.replace(
        /<link([^>]*)\s+href="(\/assets\/[^"]+)"([^>]*)>/g,
        (match, before, href, after) => {
          if (match.includes('integrity=')) return match
          try {
            const content = readFileSync(join(rootDir, outDir, href))
            const hash = createHash('sha256').update(content).digest('base64')
            return `<link${before} href="${href}"${after} integrity="sha256-${hash}">`
          } catch (e) {
            console.warn(`[sri] Could not hash ${href}:`, e.message)
            return match
          }
        }
      )

      writeFileSync(htmlPath, html, 'utf-8')
      console.log('[sri] ✓ SRI hashes added to dist/index.html')
    },
  }
}

export default defineConfig({
  plugins: [sriPlugin()],
  build: {
    modulePreload: {
      polyfill: true,
    },
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
})
