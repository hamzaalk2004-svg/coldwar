import { useEffect, useRef, useState } from 'react'
import { flash } from './flash'

const alea = (a, b) => a + Math.random() * (b - a)

function trace(a, b, niveaux, chaos = 0.17) {
  if (niveaux === 0) return [a, b]
  const dx = b[0] - a[0], dy = b[1] - a[1], k = alea(-chaos, chaos)
  const m = [(a[0] + b[0]) / 2 - dy * k, (a[1] + b[1]) / 2 + dx * k]
  return [...trace(a, m, niveaux - 1, chaos), ...trace(m, b, niveaux - 1, chaos).slice(1)]
}

function ligne(g, pts) {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
}

function branche(g, pts, largeur, force) {
  g.shadowColor = '#ff1024'
  g.shadowBlur = largeur * 9
  g.strokeStyle = `rgba(200, 20, 35, ${force * 0.7})`
  g.lineWidth = largeur * 1.6
  ligne(g, pts)
  g.shadowBlur = 0
  g.strokeStyle = `rgba(255, 238, 236, ${force})`
  for (let i = 1; i < pts.length; i++) {
    g.lineWidth = largeur * (1 - (i / pts.length) * 0.75)
    ligne(g, [pts[i - 1], pts[i]])
  }
}

function dessiner(W, H) {
  const image = document.createElement('canvas')
  image.width = W
  image.height = H
  const g = image.getContext('2d')
  g.lineCap = 'round'
  const proche = alea(0.4, 1)
  const x = W * alea(0.12, 0.88)
  const haut = [x, H * alea(0.02, 0.14)]
  const bas = [x + W * alea(-0.14, 0.14), H * alea(0.43, 0.47)]

  const halo = g.createRadialGradient(...haut, 0, ...haut, H * 0.3)
  halo.addColorStop(0, `rgba(255, 90, 95, ${0.3 * proche})`)
  halo.addColorStop(1, 'rgba(120, 0, 10, 0)')
  g.fillStyle = halo
  g.fillRect(0, 0, W, H)

  const tronc = trace(haut, bas, 8)
  branche(g, tronc, 3.6 * proche, proche)

  for (let i = 0; i < 9; i++) {
    const depart = tronc[Math.floor(alea(0.05, 0.75) * tronc.length)]
    const long = H * alea(0.04, 0.17)
    const angle = Math.PI / 2 + (Math.random() < 0.5 ? -1 : 1) * alea(0.4, 1.2)
    const fin = [depart[0] + Math.cos(angle) * long, depart[1] + Math.sin(angle) * long]
    const pts = trace(depart, fin, 6, 0.24)
    branche(g, pts, 1.2 * proche, 0.55 * proche)
    if (i % 2 === 0) {
      const p = pts[Math.floor(pts.length / 2)]
      branche(g, trace(p, [p[0] + alea(-40, 40), p[1] + alea(15, 60)], 4, 0.25),
        0.6 * proche, 0.35 * proche)
    }
  }
  return { image, proche, bas }
}

export default function Foudre() {
  const ref = useRef()
  const [flashs, setFlashs] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const actif = useRef(flashs)
  actif.current = flashs

  useEffect(() => {
    const canvas = ref.current
    const g = canvas.getContext('2d')
    let eclair = null, debut = 0, prochain = performance.now() + 1500, id

    function boucle(now) {
      id = requestAnimationFrame(boucle)
      const W = canvas.clientWidth, H = canvas.clientHeight
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
        eclair = null
      }
      if (now > prochain) {
        eclair = dessiner(W, H)
        debut = now
        prochain = now + alea(3500, 8500)
      }
      g.clearRect(0, 0, W, H)
      flash.value = 0
      if (!eclair) return

      const t = now - debut
      let force, visible = 1
      if (t < 110) { force = 0.25; visible = t / 110 }
      else if (t < 190) force = 1
      else if (t < 290) force = 0.2
      else if (t < 350) force = actif.current ? 0.75 : 0.2
      else force = 0.5 * Math.exp(-(t - 350) / 160)
      if (force < 0.01) { eclair = null; return }

      g.save()
      g.beginPath()
      g.rect(0, 0, W, eclair.bas[1] * visible + 4)
      g.clip()
      g.globalAlpha = force
      g.drawImage(eclair.image, 0, 0)
      g.restore()
      if (actif.current && t >= 110) flash.value = force * eclair.proche
    }

    const frappe = () => (prochain = 0)
    addEventListener('eclair', frappe)
    id = requestAnimationFrame(boucle)
    return () => {
      cancelAnimationFrame(id)
      removeEventListener('eclair', frappe)
    }
  }, [])

  return (
    <>
      <canvas ref={ref} className="foudre" style={{ mixBlendMode: 'screen' }} />
      <button className="flashs" onClick={() => setFlashs(!flashs)}>
        {flashs ? 'Couper les flashs' : 'Activer les flashs'}
      </button>
    </>
  )
}
