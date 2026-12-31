import '@fontsource-variable/signika'
import '@fontsource/sansita/800.css'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { watchKeyboard } from './lib/keyboard.ts'
import './styles.css'

watchKeyboard()

// Hra počká na písma, jinak by nápisy nejdřív problikly náhradním písmem. Když se nestáhnou včas, začne i bez nich.
const fonts = ['800 20px Sansita', '500 17px "Signika Variable"'].map((f) => document.fonts.load(f, 'Pepík ěščř'))
void Promise.race([Promise.allSettled(fonts), new Promise((r) => setTimeout(r, 2000))]).then(() => createRoot(document.getElementById('app')!).render(<App />))
