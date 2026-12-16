import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { BackSide } from 'three'
import { MORCEAUX, POS_X } from './morceaux'
import { choix, choisir, defile } from './flash'

const pret = () => defile.lisse > 0.95

// Pièce provisoire : à remplacer plus tard par de vrais modèles 3D
export default function Bunker() {
  const ecrans = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ecrans.current.forEach((m, i) => {
      if (!m) return
      let v = 0.14 + 0.08 * Math.sin(t * 1.3 + i * 1.7)
      if (choix.survol === i) v += 0.22
      if (choix.actif === i) v = 0.5
      m.color.setRGB(v, v * 0.2, v * 0.25)
    })
  })
  return (
    <group position={[0, -22, -18]}>
      <mesh>
        <boxGeometry args={[16, 7, 14]} />
        <meshStandardMaterial color="#1b1e21" roughness={0.9} side={BackSide} />
      </mesh>
      {MORCEAUX.map((m, i) => (
        <group key={m.id} position={[POS_X[i], 0.4, -6.9]}>
          <mesh
            onPointerOver={e => {
              e.stopPropagation()
              if (!pret()) return
              choix.survol = i
              document.body.style.cursor = 'pointer'
            }}
            onPointerOut={() => {
              choix.survol = -1
              document.body.style.cursor = ''
            }}
            onClick={e => {
              e.stopPropagation()
              if (pret()) choisir(i)
            }}
          >
            <planeGeometry args={[2.4, 1.5]} />
            <meshBasicMaterial ref={el => (ecrans.current[i] = el)} />
          </mesh>
          <Html center position={[0, 0, 0.05]} zIndexRange={[1, 0]} style={{ pointerEvents: 'none' }}>
            <div className="etiquette">
              <b>0{i + 1}</b>
              {m.nom}
            </div>
          </Html>
        </group>
      ))}
      <pointLight position={[0, 2, -2]} color="#c4101f" intensity={40} distance={22} />
      <pointLight position={[0, -2, 2]} color="#8a99a8" intensity={6} distance={14} />
    </group>
  )
}
