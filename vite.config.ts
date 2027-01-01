import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import pkg from './package.json' with { type: 'json' }

// `--mode ukazka` vyrobí jediný HTML soubor s volbou libovolného dne na zkoušku.
export default defineConfig(({ mode }) => ({
  define: { __VERSION__: JSON.stringify(pkg.version) },
  plugins: [react(), ...(mode === 'ukazka' ? [viteSingleFile()] : [])],
  build: {
    outDir: mode === 'ukazka' ? 'dist-ukazka' : 'dist', chunkSizeWarningLimit: 900,
    rolldownOptions: { input: mode === 'ukazka' ? ['index.html'] : ['index.html', 'o-hre/index.html', 'osobni-udaje/index.html', 'obec/index.html', '404.html'] },
  },
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
}))
