import { useEffect, useRef, useState } from 'react'
import { etat, son } from './flash'

const alea = (a, b) => a + Math.random() * (b - a)
const hash = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
function bruit(x, y, p) {
  const ix = Math.floor(x), iy = Math.floor(y)
  let fx = x - ix, fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  const h = (i, j) => hash(((i % p) + p) % p, j)
  return (h(ix, iy) * (1 - fx) + h(ix + 1, iy) * fx) * (1 - fy) +
         (h(ix, iy + 1) * (1 - fx) + h(ix + 1, iy + 1) * fx) * fy
}
function fbm(u, v) {
  let r = 0, a = 0.5
  for (let i = 0; i < 5; i++) {
    const f = 2 ** i
    r += a * bruit(u * 6 * f, v * 3.5 * f, 6 * f)
    a *= 0.5
  }
  const c = Math.min(Math.max((r / 0.97 - 0.35) / 0.5, 0), 1)
  return c * c * (3 - 2 * c)
}
function nuages(W, H) {
  const faire = () => {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    return c
  }
  const froid = faire(), rouge = faire()
  const gf = froid.getContext('2d'), gr = rouge.getContext('2d')
  const imf = gf.createImageData(W, H), imr = gr.createImageData(W, H)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = fbm(x / W, y / H), i = (y * W + x) * 4
      imf.data.set([c * 230, c * 245, c * 255, 255], i)
      imr.data.set([c * 255, c * 80, c * 90, 255], i)
    }
  }
  gf.putImageData(imf, 0, 0)
  gr.putImageData(imr, 0, 0)
  return { froid, rouge }
}
function arc(a, b, n, e) {
  if (n === 0) return [a, b]
  const m = [(a[0] + b[0]) / 2 + (Math.random() - 0.5) * e, (a[1] + b[1]) / 2 + (Math.random() - 0.5) * e * 0.5]
  return [...arc(a, m, n - 1, e / 2), ...arc(m, b, n - 1, e / 2).slice(1)]
}

export default function Entree() {
  const [ouvert, setOuvert] = useState(false)
  const [pret, setPret] = useState(false)
  const deja = useRef(false), fin = useRef(false), canvas = useRef()

  function entrer() {
    if (deja.current) return
    deja.current = true
    setOuvert(true)
    etat.debut = performance.now()
    window.dispatchEvent(new Event('eclair'))
    const intro = new Audio('/audio/intro.mp3')
    intro.loop = true
    intro.play().catch(() => {})
    son.intro = intro
    setTimeout(() => (fin.current = true), 3500)
  }

  useEffect(() => {
    const id = setTimeout(() => setPret(true), 3600)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    const c = canvas.current, g = c.getContext('2d')
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
    const { froid, rouge } = nuages(360, 160)
    let id, debut = -1e9, prochain = performance.now() + 700, bolts = []

    function boucle(now) {
      id = requestAnimationFrame(boucle)
      if (fin.current) return cancelAnimationFrame(id)
      if (c.width !== innerWidth || c.height !== innerHeight) {
        c.width = innerWidth
        c.height = innerHeight
      }
      const W = c.width, H = c.height
      if (!calme && now > prochain) {
        debut = now
        prochain = now + alea(2200, 4800)
        bolts = []
        const n = Math.random() < 0.3 ? 2 : 1
        for (let k = 0; k < n; k++) {
          const x = alea(W * 0.12, W * 0.88)
          const tronc = arc([x, H * alea(0.03, 0.1)], [x + alea(-W * 0.1, W * 0.1), H * alea(0.3, 0.5)], 7, H * 0.14)
          bolts.push({ pts: tronc, w: 2 })
          for (let b = 0; b < 3; b++) {
            const p = tronc[Math.floor(alea(0.1, 0.7) * tronc.length)]
            bolts.push({ pts: arc(p, [p[0] + alea(-120, 120), p[1] + alea(40, 120)], 5, 40), w: 1 })
          }
        }
      }
      const t = now - debut
      let f
      if (t < 60) f = (0.6 * t) / 60
      else if (t < 120) f = 0.25
      else if (t < 180) f = 0.25 + (0.75 * (t - 120)) / 60
      else f = Math.exp(-(t - 180) / 300)
      f = Math.max(0, f) * 1.1

      g.globalAlpha = 1
      g.fillStyle = '#000'
      g.fillRect(0, 0, W, H)
      const hc = H * 0.62, tw = hc * 2 // la tuile garde ses proportions, même en portrait
const dec = (now * 0.006) % tw
for (let X = -dec; X < W; X += tw) {
  g.globalAlpha = 0.3 + f * 0.3
  g.drawImage(froid, X, 0, tw, hc)
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = Math.min(f * 0.9, 1)
  g.drawImage(rouge, X, 0, tw, hc)
  g.globalCompositeOperation = 'source-over'
}
      g.globalAlpha = 1
      const bas = g.createLinearGradient(0, H * 0.1, 0, H * 0.62)
      bas.addColorStop(0, 'rgba(0,0,0,0)')
      bas.addColorStop(1, '#000')
      g.fillStyle = bas
      g.fillRect(0, 0, W, H)

      if (f > 0.05) {
        g.lineCap = 'round'
        for (const { pts, w } of bolts) {
          g.beginPath()
          pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
          g.shadowColor = '#ff1024'
          g.shadowBlur = 22
          g.strokeStyle = `rgba(210, 25, 40, ${Math.min(f, 1)})`
          g.lineWidth = w * 2.4
          g.stroke()
          g.shadowBlur = 0
          g.strokeStyle = `rgba(255, 245, 243, ${Math.min(f, 1)})`
          g.lineWidth = w * 0.8
          g.stroke()
        }
      }
    }
    id = requestAnimationFrame(boucle)
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div className={'entree' + (ouvert ? ' ouvert' : '')}>
      <canvas ref={canvas} className="loin" />
      <h1 className="marque">H2V</h1>
      <button className={'entrer' + (pret ? ' pret' : '')} onClick={entrer}>
        Entrer
      </button>
    </div>
  )
}
