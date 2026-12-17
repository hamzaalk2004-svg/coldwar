import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, CanvasTexture, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { MORCEAUX, POS_X } from './morceaux'
import { choix } from './flash'
import Objet from './Objet'

const SOL = -3.5 // sol du bunker
const L = 2.2, H = 1.4, E = 0.22 // toile : largeur, hauteur ; épaisseur du cadre
const PLAQUE = -(H / 2 + E + 0.3) // hauteur de la plaque sous le cadre

const c = new Vector3(), d = new Vector3(), h = new Vector3(), p = new Vector3()

// Texture de béton : grain + joints entre les panneaux
function beton() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 512
  const g = cv.getContext('2d')
  g.fillStyle = '#4a5157'
  g.fillRect(0, 0, 512, 512)
  const img = g.getImageData(0, 0, 512, 512)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 40
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  g.putImageData(img, 0, 0)
  g.strokeStyle = '#101417'
  g.lineWidth = 6
  g.strokeRect(3, 3, 506, 506)
  const t = new CanvasTexture(cv)
  t.wrapS = t.wrapT = RepeatWrapping
  t.repeat.set(4, 2)
  t.colorSpace = SRGBColorSpace
  return t
}

// Générateur de hasard répétable : chaque tableau garde toujours le même visage
function prng(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Peinture à l'huile abstraite : coups de pinceau, craquelures, vernis
function toile(seed) {
  const r = prng(seed * 9973 + 7)
  const cv = document.createElement('canvas')
  cv.width = 512
  cv.height = 326
  const g = cv.getContext('2d')
  g.fillStyle = '#0b0507'
  g.fillRect(0, 0, 512, 326)
  const pal = ['#5a0a14', '#8f1420', '#c4101f', '#1c1215', '#3b2a2c', '#d8ccb4']
  const cx = 120 + r() * 270, cy = 90 + r() * 150
  const lueur = g.createRadialGradient(cx, cy, 10, cx, cy, 260)
  lueur.addColorStop(0, 'rgba(196,16,31,0.55)')
  lueur.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = lueur
  g.fillRect(0, 0, 512, 326)
  g.lineCap = 'round'
  for (let k = 0; k < 700; k++) {
    const x = r() * 512, y = r() * 326, a = r() * Math.PI * 2, l = 14 + r() * 70
    g.strokeStyle = pal[Math.floor(r() * pal.length)]
    g.globalAlpha = 0.05 + r() * 0.22
    g.lineWidth = 2 + r() * 9
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(
      x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 20,
      y + Math.sin(a) * l * 0.5 + (r() - 0.5) * 20,
      x + Math.cos(a) * l,
      y + Math.sin(a) * l,
    )
    g.stroke()
  }
  g.globalAlpha = 0.35
  g.strokeStyle = '#000'
  g.lineWidth = 0.8
  for (let k = 0; k < 40; k++) {
    let x = r() * 512, y = r() * 326
    g.beginPath()
    g.moveTo(x, y)
    for (let s = 0; s < 6; s++) {
      x += (r() - 0.5) * 40
      y += (r() - 0.5) * 40
      g.lineTo(x, y)
    }
    g.stroke()
  }
  g.globalAlpha = 1
  const v = g.createRadialGradient(256, 163, 100, 256, 163, 320)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0.65)')
  g.fillStyle = v
  g.fillRect(0, 0, 512, 326)
  const t = new CanvasTexture(cv)
  t.colorSpace = SRGBColorSpace
  return t
}

// Cadre doré à deux niveaux
function Cadre() {
  const ext = [
    [0, H / 2 + E / 2, L + 2 * E, E],
    [0, -H / 2 - E / 2, L + 2 * E, E],
    [-L / 2 - E / 2, 0, E, H],
    [L / 2 + E / 2, 0, E, H],
  ]
  const int = [
    [0, H / 2 + 0.03, L + 0.06, 0.06],
    [0, -H / 2 - 0.03, L + 0.06, 0.06],
    [-L / 2 - 0.03, 0, 0.06, H],
    [L / 2 + 0.03, 0, 0.06, H],
  ]
  return (
    <group>
      {ext.map(([x, y, w, hh], k) => (
        <mesh key={'e' + k} position={[x, y, 0]}>
          <boxGeometry args={[w, hh, 0.14]} />
          <meshStandardMaterial color="#b08d3c" metalness={0.35} roughness={0.45} emissive="#3a2a08" emissiveIntensity={0.6} />
        </mesh>
      ))}
      {int.map(([x, y, w, hh], k) => (
        <mesh key={'i' + k} position={[x, y, 0.09]}>
          <boxGeometry args={[w, hh, 0.05]} />
          <meshStandardMaterial color="#d2b05a" metalness={0.4} roughness={0.4} emissive="#4a3810" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  )
}

// La toile : peinture générée, ou ta propre image si le titre a un champ « visuel »
function Toile({ i, m, matRef }) {
  const proc = useMemo(() => toile(i + 1), [i])
  const [tex, setTex] = useState(null)
  useEffect(() => {
    if (!m.visuel) return
    new TextureLoader().load(
      m.visuel,
      t => {
        t.colorSpace = SRGBColorSpace
        setTex(t)
      },
      undefined,
      () => {},
    )
  }, [m.visuel])
  const map = tex || proc
  return (
    <mesh>
      <planeGeometry args={[L, H]} />
      <meshStandardMaterial
        ref={matRef}
        map={map}
        emissive="#ffffff"
        emissiveMap={map}
        emissiveIntensity={0.18}
        roughness={0.6}
      />
    </mesh>
  )
}

export default function Bunker() {
  const toiles = useRef([])
  const [haut, setHaut] = useState(-0.7) // dessus du bureau, mesuré automatiquement
  const mur = useMemo(beton, [])

  useFrame(({ clock, camera, size }) => {
    const t = clock.elapsedTime
    toiles.current.forEach((m, i) => {
      if (!m) return
      let v = 0.16 + 0.04 * Math.sin(t * 1.3 + i * 1.7)
      if (choix.survol === i) v += 0.3
      if (choix.actif === i) v = 0.9
      m.emissiveIntensity = v
    })
    // position de chaque tableau et de sa plaque à l'écran (pixels), pour l'aimant et les titres
    POS_X.forEach((x, i) => {
      c.set(x, -21.6, -24.9).project(camera)
      d.set(x + 1.2, -21.6, -24.9).project(camera)
      h.set(x, -20.85, -24.9).project(camera)
      p.set(x, -21.6 + PLAQUE, -24.9).project(camera)
      choix.rects[i] = {
        x: (c.x * 0.5 + 0.5) * size.width,
        y: (-c.y * 0.5 + 0.5) * size.height,
        ly: (-p.y * 0.5 + 0.5) * size.height,
        w: Math.abs(d.x - c.x) * size.width,
        h: Math.abs(h.y - c.y) * size.height,
        ok: c.z < 1,
      }
    })
  })

  return (
    <group position={[0, -22, -18]}>
      <mesh>
        <boxGeometry args={[16, 7, 14]} />
        <meshStandardMaterial map={mur} roughness={0.85} side={BackSide} />
      </mesh>

      {MORCEAUX.map((m, i) => (
        <group key={m.id} position={[POS_X[i], 0.4, -6.9]}>
          <Toile i={i} m={m} matRef={el => (toiles.current[i] = el)} />
          <Cadre />
          {/* plaque de musée en laiton */}
          <mesh position={[0, PLAQUE, 0.03]}>
            <boxGeometry args={[2.0, 0.4, 0.04]} />
            <meshStandardMaterial color="#c9a24a" metalness={0.3} roughness={0.5} emissive="#4a3810" emissiveIntensity={0.7} />
          </mesh>
          {/* lampe de tableau */}
          <mesh position={[0, H / 2 + E + 0.12, 0.28]}>
            <boxGeometry args={[1.2, 0.07, 0.07]} />
            <meshStandardMaterial color="#c9a24a" metalness={0.3} roughness={0.5} emissive="#4a3810" emissiveIntensity={0.7} />
          </mesh>
          <mesh position={[0, H / 2 + E + 0.1, 0.15]}>
            <boxGeometry args={[0.04, 0.04, 0.3]} />
            <meshStandardMaterial color="#c9a24a" metalness={0.3} roughness={0.5} emissive="#4a3810" emissiveIntensity={0.7} />
          </mesh>
          <pointLight position={[0, H / 2 + E + 0.15, 0.7]} color="#ffd9a0" intensity={5} distance={4} />
        </group>
      ))}

      <Objet
        fichier="/models/bunker/bureau1.glb"
        taille={3}
        pos={[0, SOL, -4.6]}
        rot={0}
        onMesure={h => setHaut(SOL + h)}
      />
      <Objet fichier="/models/bunker/ashtray.glb" taille={0.5} pos={[0, haut, -4.6]} rot={0} />

      <pointLight position={[0.5, 0.8, -3.5]} color="#c2a35c" intensity={12} distance={8} />
      <pointLight position={[0, 2, -2]} color="#c4101f" intensity={60} distance={22} />
      <pointLight position={[0, -2, 2]} color="#8a99a8" intensity={6} distance={14} />
      <pointLight position={[0, 3, 4]} color="#b9c3cc" intensity={25} distance={18} />
    </group>
  )
}