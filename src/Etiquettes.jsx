import { useEffect, useRef } from 'react'
import { MORCEAUX } from './morceaux'
import { choix } from './flash'

// Titres écrits sur les plaques des tableaux
export default function Etiquettes() {
  const refs = useRef([])
  useEffect(() => {
    let id
    const boucle = () => {
      id = requestAnimationFrame(boucle)
      choix.rects.forEach((r, i) => {
        const el = refs.current[i]
        if (!el || !r) return
        const marge = 60
        const x = Math.min(Math.max(r.x, marge), innerWidth - marge)
        el.style.transform = `translate(${x}px, ${r.ly}px) translate(-50%, -50%)`
        el.style.width = `${r.w * 0.8}px`
        el.style.fontSize = `${Math.min(14, Math.max(8, r.w * 0.06))}px`
        el.style.letterSpacing = '0.08em'
        el.style.whiteSpace = 'nowrap'
        el.style.display = r.ok ? '' : 'none'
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