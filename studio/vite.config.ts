import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, searchForWorkspaceRoot } from 'vite'

const studioRoot = fileURLToPath(new URL('.', import.meta.url))
const componentDiagram = fileURLToPath(new URL('../docs/phase-1/components.svg', import.meta.url))

export default defineConfig({
  plugins: [react()],
  server: {
    fs: { allow: [searchForWorkspaceRoot(studioRoot), componentDiagram] },
  },
})
