import { useEffect } from 'react'
import { etat, defile } from './flash'

// Lit la molette, le doigt et le clavier pour faire avancer la caméra (0 à 1)
export default function Defilement() {
  useEffect(() => {
    const libre = () => etat.debut && performance.now() - etat.debut > 6000
    const bouge = d => {
      if (libre()) defile.cible = Math.min(1, Math.max(0, defile.cible + d))
    }
    const roue = e => bouge(e.deltaY / 3500)
    let y0 = null
    const debut = e => (y0 = e.touches[0].clientY)
    const touche = e => {
      const y = e.touches[0].clientY
      if (y0 !== null) bouge((y0 - y) / (innerHeight * 2.5))
      y0 = y
    }
    const clavier = e => {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) bouge(0.08)
      if (['ArrowUp', 'PageUp'].includes(e.key)) bouge(-0.08)
    }
    addEventListener('wheel', roue, { passive: true })
    addEventListener('touchstart', debut, { passive: true })
    addEventListener('touchmove', touche, { passive: true })
    addEventListener('keydown', clavier)
    return () => {
      removeEventListener('wheel', roue)
      removeEventListener('touchstart', debut)
      removeEventListener('touchmove', touche)
      removeEventListener('keydown', clavier)
    }
  }, [])
  return null
}
