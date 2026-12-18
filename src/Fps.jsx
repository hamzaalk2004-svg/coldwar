import { useEffect, useState } from 'react'

// Compteur d'images par seconde : visible seulement si l'adresse finit par ?fps
export default function Fps() {
  const [fps, setFps] = useState(0)
  const actif = location.search.includes('fps')
  useEffect(() => {
    if (!actif) return
    let id, n = 0, t0 = performance.now()
    const boucle = now => {
      id = requestAnimationFrame(boucle)
      n++
      if (now - t0 >= 1000) {
        setFps(Math.round((n * 1000) / (now - t0)))
        n = 0
        t0 = now
      }
    }
    id = requestAnimationFrame(boucle)
    return () => cancelAnimationFrame(id)
  }, [actif])
  if (!actif) return null
  return <div className="fps">{fps} FPS</div>
}