/// <reference types="vite/client" />
declare module '@fontsource-variable/signika'
/** Verze z package.json, doplní ji Vite. */
declare const __VERSION__: string
interface ImportMetaEnv { readonly VITE_PREVIEW?: string; readonly VITE_BACKEND?: string }
