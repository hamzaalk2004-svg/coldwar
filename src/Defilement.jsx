import { useEffect } from 'react'
import { etat, defile, choix } from './flash'
import { POS_X } from './morceaux'

// Lit la molette, le doigt et le clavier : avance dans le voyage, et fait défiler les tableaux sur téléphone
export default function Defilement() {
  useEffect(() => {
    const libre = () => etat.debut && performance.now() - etat.debut > 6000 && choix.actif < 0
        const bouge = d => {
      if (libre()) defile.cible = Math.min(1, Math.max(0, defile.cible + d))
    }
    const roue = e => bouge(e.deltaY / 3500)

    let px = 0, py = 0, x0 = 0, y0 = 0, mode = null
    const debut = e => {
      px = x0 = e.touches[0].clientX
      py = y0 = e.touches[0].clientY
      mode = null
    }
    const touche = e => {
      const t = e.touches[0]
      if (!mode && Math.hypot(t.clientX - x0, t.clientY - y0) > 8) {
        mode = Math.abs(t.clientX - x0) > Math.abs(t.clientY - y0) ? 'h' : 'v'
      }
      const carrousel = defile.lisse > 0.95 && choix.actif < 0 && innerHeight > innerWidth
      if (mode === 'h' && carrousel) {
        choix.cx = Math.min(6, Math.max(-6, choix.cx - (t.clientX - px) * (3.45 / innerWidth)))
      } else if (mode === 'v') {
        bouge((py - t.clientY) / (innerHeight * 2.5))
      }
      px = t.clientX
      py = t.clientY
    }
    const fin = () => {
      if (mode === 'h' && defile.lisse > 0.95 && choix.actif < 0) {
        // se cale sur le tableau le plus proche
        choix.cx = POS_X.reduce((m, x) => (Math.abs(x - choix.cx) < Math.abs(m - choix.cx) ? x : m), POS_X[0])
      }
      mode = null
    }
    const clavier = e => {
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) bouge(0.08)
      if (['ArrowUp', 'PageUp'].includes(e.key)) bouge(-0.08)
    }
    addEventListener('wheel', roue, { passive: true })
    addEventListener('touchstart', debut, { passive: true })
    addEventListener('touchmove', touche, { passive: true })
    addEventListener('touchend', fin, { passive: true })
    addEventListener('keydown', clavier)
    return () => {
      removeEventListener('wheel', roue)
      removeEventListener('touchstart', debut)
      removeEventListener('touchmove', touche)
      removeEventListener('touchend', fin)
      removeEventListener('keydown', clavier)
    }
  }, [])
  return null
}