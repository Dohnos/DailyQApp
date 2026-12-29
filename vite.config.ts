import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `--mode ukazka` vyrobí jediný HTML soubor s volbou libovolného dne na zkoušku.
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'ukazka' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'ukazka' ? 'dist-ukazka' : 'dist', chunkSizeWarningLimit: 900 },
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
}))
