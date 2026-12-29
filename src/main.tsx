import '@fontsource-variable/signika'
import '@fontsource/sansita/800.css'
import '@fontsource-variable/sansita-swashed'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import './styles.css'

createRoot(document.getElementById('app')!).render(<App />)
