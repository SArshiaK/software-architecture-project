import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, searchForWorkspaceRoot } from 'vite'

const studioRoot = fileURLToPath(new URL('.', import.meta.url))
const componentDiagram = fileURLToPath(new URL('../docs/phase-1/components.svg', import.meta.url))
const classDiagrams = fileURLToPath(new URL('../docs/phase-2/diagrams', import.meta.url))

// Project Pages live at https://<user>.github.io/software-architecture-project/
const pagesBase = '/software-architecture-project/'

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_ACTIONS ? pagesBase : '/',
  server: {
    fs: { allow: [searchForWorkspaceRoot(studioRoot), componentDiagram, classDiagrams] },
  },
})
