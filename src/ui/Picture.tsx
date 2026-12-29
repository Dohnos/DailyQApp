import { useEffect, useRef } from 'react'
import type { Gear, Slot } from '../../shared/shop.ts'
import type { LandmarkId } from '../../shared/types.ts'
import { drawShadow, onPortraits } from '../scene/badge.ts'
import type { Season } from '../scene/kit.ts'
import { PepikStage, snapshot } from '../scene/PepikStage.ts'

/** Obrázky se kreslí po jednom, aby se dlouhá tabulka při otevření nezasekla. */
let queue = Promise.resolve()
export function Picture({ gear, season, view = 'tvar', size = 200 }: { gear: Gear; season: Season; view?: Slot | 'tvar'; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), key = JSON.stringify(gear)
  useEffect(() => {
    let off = false
    queue = queue.then(() => new Promise((ok) => setTimeout(ok))).then(() => {
      const c = ref.current
      if (off || !c) return
      const img = snapshot(JSON.parse(key) as Gear, season, view, size)
      if (img) { c.width = c.height = size; c.getContext('2d')!.drawImage(img, 0, 0) }
    })
    return () => { off = true }
  }, [key, season, view, size])
  return <canvas ref={ref} width={size} height={size} className="pic" aria-hidden="true" />
}

export function Stage({ gear, season, look, cheer = 0 }: { gear: Gear; season: Season; look?: Slot; cheer?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<PepikStage | null>(null), key = JSON.stringify(gear)
  useEffect(() => {
    try { stage.current = new PepikStage(canvas.current!, season) } catch { return }
    return () => { stage.current?.dispose(); stage.current = null }
  }, [season])
  useEffect(() => { stage.current?.wear(JSON.parse(key) as Gear) }, [key, season])
  useEffect(() => { stage.current?.look(look) }, [look, key])
  useEffect(() => { if (cheer) stage.current?.cheer() }, [cheer])
  return <canvas ref={canvas} className="stage" aria-hidden="true" />
}

export function Shadow({ landmark }: { landmark: LandmarkId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const draw = () => { if (ref.current) drawShadow(ref.current, landmark) }; draw(); return onPortraits(draw) }, [landmark])
  return <canvas ref={ref} width="420" height="420" aria-hidden="true" />
}
