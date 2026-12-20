import react from '@vitejs/plugin-react'
import { createReadStream, cpSync, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, searchForWorkspaceRoot, type Plugin } from 'vite'

const studioRoot = fileURLToPath(new URL('.', import.meta.url))
const componentDiagram = fileURLToPath(new URL('../docs/phase-1/components.svg', import.meta.url))
const docsRoot = fileURLToPath(new URL('../docs', import.meta.url))
const phase2Root = fileURLToPath(new URL('../docs/phase-2', import.meta.url))

// Project Pages live at https://<user>.github.io/software-architecture-project/
const pagesBase = '/software-architecture-project/'

const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.puml': 'text/plain; charset=utf-8',
  '.iuml': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.pdf': 'application/pdf',
}

function serveDocsFolder(mount: string, folder: string) {
  return (req: { url?: string }, res: { setHeader: (name: string, value: string) => void }, next: () => void) => {
    const raw = decodeURIComponent((req.url || '/').split('?')[0] || '/')
    const relative = raw === '/' ? '/index.html' : raw
    const root = resolve(folder)
    const file = normalize(join(root, relative))
    if (file !== root && !file.startsWith(root + sep)) {
      next()
      return
    }
    if (!existsSync(file) || !statSync(file).isFile()) {
      next()
      return
    }
    res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream')
    createReadStream(file).pipe(res)
  }
}

function servePhase2(): Plugin {
  return {
    name: 'serve-phase-2',
    configureServer(server) {
      server.middlewares.use('/phase-0', serveDocsFolder('/phase-0', join(docsRoot, 'phase-0')))
      server.middlewares.use('/phase-1', serveDocsFolder('/phase-1', join(docsRoot, 'phase-1')))
      server.middlewares.use('/phase-2', serveDocsFolder('/phase-2', phase2Root))
    },
    closeBundle() {
      const destination = resolve(studioRoot, 'dist/phase-2')
      cpSync(phase2Root, destination, {
        recursive: true,
        filter: (source) => !source.endsWith('.png'),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), servePhase2()],
  base: process.env.GITHUB_ACTIONS ? pagesBase : '/',
  server: {
    fs: { allow: [searchForWorkspaceRoot(studioRoot), componentDiagram, phase2Root] },
  },
})
