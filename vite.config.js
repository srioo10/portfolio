import { defineConfig } from 'vite'

// The built page may load its own files and nothing else, and it can't open a connection to anywhere.
const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'"
const lock = { name: 'lock', apply: 'build', transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' }] }

export default defineConfig({ base: '/portfolio/', plugins: [lock], build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 } })
