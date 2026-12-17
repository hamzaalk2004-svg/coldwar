import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, CanvasTexture, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three'
import { MORCEAUX, POS_X } from './morceaux'
import { choix } from './flash'
import Objet from './Objet'

const SOL = -3.5 // sol du bunker

const c = new Vector3(), d = new Vector3(), h = new Vector3()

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

export default function Bunker() {
  const ecrans = useRef([])
  const [haut, setHaut] = useState(-0.7) // dessus du bureau, mesuré automatiquement
  const mur = useMemo(beton, [])

  useFrame(({ clock, camera, size }) => {
    const t = clock.elapsedTime
    ecrans.current.forEach((m, i) => {
      if (!m) return
      let v = 0.14 + 0.08 * Math.sin(t * 1.3 + i * 1.7)
      if (choix.survol === i) v += 0.22
      if (choix.actif === i) v = 0.5
      m.color.setRGB(v, v * 0.2, v * 0.25)
    })
    // position de chaque écran à l'écran (en pixels), pour l'effet aimant
    POS_X.forEach((x, i) => {
      c.set(x, -21.6, -24.9).project(camera)
      d.set(x + 1.2, -21.6, -24.9).project(camera)
      h.set(x, -20.85, -24.9).project(camera)
      choix.rects[i] = {
        x: (c.x * 0.5 + 0.5) * size.width,
        y: (-c.y * 0.5 + 0.5) * size.height,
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
          <mesh>
            <planeGeometry args={[2.4, 1.5]} />
            <meshBasicMaterial ref={el => (ecrans.current[i] = el)} />
          </mesh>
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
      {/* éclairage des murs */}
      <pointLight position={[-6, 2, -5]} color="#9fb0c0" intensity={35} distance={16} />
      <pointLight position={[6, 2, -5]} color="#9fb0c0" intensity={35} distance={16} />
      <pointLight position={[0, 3, 4]} color="#b9c3cc" intensity={25} distance={18} />
    </group>
  )
}