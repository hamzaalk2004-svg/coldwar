import { useEffect, useRef } from 'react'
import { MORCEAUX } from './morceaux'
import { choix } from './flash'

// Titres écrits sur les plaques des tableaux (cachés si le tableau est hors de l'écran)
export default function Etiquettes() {
  const refs = useRef([])
  useEffect(() => {
    let id
    const boucle = () => {
      id = requestAnimationFrame(boucle)
      choix.rects.forEach((r, i) => {
        const el = refs.current[i]
        if (!el || !r) return
        el.style.transform = `translate(${r.x}px, ${r.ly}px) translate(-50%, -50%)`
        el.style.width = `${r.w * 0.8}px`
        el.style.fontSize = `${Math.min(14, Math.max(8, r.w * 0.06))}px`
        el.style.letterSpacing = '0.08em'
        el.style.whiteSpace = 'nowrap'
        el.style.display = r.ok && r.x > 30 && r.x < innerWidth - 30 ? '' : 'none'
      })
    }
    id = requestAnimationFrame(boucle)
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div className="etiquettes">
      {MORCEAUX.map((m, i) => (
        <div key={m.id} ref={el => (refs.current[i] = el)} className="etiquette">
          <b>0{i + 1}</b>
          {m.nom}
        </div>
      ))}
    </div>
  )
}