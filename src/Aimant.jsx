import { useEffect, useRef } from 'react'
import { choix, choisir, defile } from './flash'

function arc(a, b, n, e) {
  if (n === 0) return [a, b]
  const m = [(a[0] + b[0]) / 2 + (Math.random() - 0.5) * e, (a[1] + b[1]) / 2 + (Math.random() - 0.5) * e]
  return [...arc(a, m, n - 1, e / 2), ...arc(m, b, n - 1, e / 2).slice(1)]
}

// Quand le curseur (ou le doigt) approche d'un tableau, l'éclair sort du tableau et l'attrape
export default function Aimant() {
  const cv = useRef()
  useEffect(() => {
    const c = cv.current, g = c.getContext('2d')
    let p = null, attire = null, id, depart = null, attente = -1
    const pret = () => defile.lisse > 0.95 && choix.actif < 0
    const proche = () => {
      let meilleur = -1, dmin = 150
      if (!p) return -1
      choix.rects.forEach((r, i) => {
        if (!r || !r.ok) return
        const dx = Math.max(Math.abs(p.x - r.x) - r.w / 2, 0)
        const dy = Math.max(Math.abs(p.y - r.y) - r.h / 2, 0)
        const dist = Math.hypot(dx, dy)
        if (dist < dmin) {
          dmin = dist
          meilleur = i
        }
      })
      return meilleur
    }
    const bouge = e => (p = { x: e.clientX, y: e.clientY, souris: e.pointerType === 'mouse' })
    const appuie = e => {
      bouge(e)
      depart = { x: e.clientX, y: e.clientY }
    }
    const relache = e => {
      bouge(e)
      const tactile = e.pointerType !== 'mouse'
      // un clic sur un bouton ou un lien ne doit pas ouvrir un tableau
      if (e.target.closest && e.target.closest('button, a')) {
        if (tactile) p = null
        return
      }
      // un glissement du doigt (carrousel) n'est pas un appui
      const glisse = depart && Math.hypot(e.clientX - depart.x, e.clientY - depart.y) > 12
      if (pret() && !glisse && attente < 0) {
        const i = proche()
        if (i >= 0) {
          if (tactile) {
            // sur téléphone : l'éclair attrape le doigt un instant avant d'ouvrir
            attente = i
            setTimeout(() => {
              choisir(i)
              attente = -1
              p = null
            }, 320)
            return
          }
          choisir(i)
        }
      }
      if (tactile && attente < 0) p = null
    }
    addEventListener('pointermove', bouge)
    addEventListener('pointerdown', appuie)
    addEventListener('pointerup', relache)

    function boucle() {
      id = requestAnimationFrame(boucle)
      if (c.width !== innerWidth || c.height !== innerHeight) {
        c.width = innerWidth
        c.height = innerHeight
      }
      g.clearRect(0, 0, c.width, c.height)
      const i = pret() ? (attente >= 0 ? attente : proche()) : -1
      choix.survol = i
      if (i < 0 || !p) {
        attire = null
        document.body.style.cursor = ''
        return
      }
      const r = choix.rects[i]
      if (!attire) attire = { x: p.x, y: p.y }
      attire.x += (p.x * 0.45 + r.x * 0.55 - attire.x) * 0.18
      attire.y += (p.y * 0.45 + r.y * 0.55 - attire.y) * 0.18
      document.body.style.cursor = p.souris ? 'none' : ''
      g.lineCap = 'round'
      for (let k = 0; k < 3; k++) {
        const dep = [r.x + (Math.random() - 0.5) * r.w, r.y + (Math.random() - 0.5) * r.h]
        const pts = arc(dep, [attire.x, attire.y], 5, 60)
        g.beginPath()
        pts.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y)))
        g.shadowColor = '#ff1024'
        g.shadowBlur = 18
        g.strokeStyle = '#c4101f'
        g.lineWidth = 3
        g.stroke()
        g.shadowBlur = 0
        g.strokeStyle = '#fff1ef'
        g.lineWidth = 1
        g.stroke()
      }
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(attire.x, attire.y, 4, 0, 7)
      g.fill()
    }
    id = requestAnimationFrame(boucle)
    return () => {
      cancelAnimationFrame(id)
      removeEventListener('pointermove', bouge)
      removeEventListener('pointerdown', appuie)
      removeEventListener('pointerup', relache)
      document.body.style.cursor = ''
    }
  }, [])

  return <canvas ref={cv} className="aimant" />
}