import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide } from 'three'

// Pièce provisoire : à remplacer plus tard par de vrais modèles 3D
export default function Bunker() {
  const ecrans = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ecrans.current.forEach((m, i) => {
      if (m) m.color.setRGB(0.14 + 0.08 * Math.sin(t * 1.3 + i * 1.7), 0.03, 0.04)
    })
  })
  return (
    <group position={[0, -22, -18]}>
      <mesh>
        <boxGeometry args={[16, 7, 14]} />
        <meshStandardMaterial color="#1b1e21" roughness={0.9} side={BackSide} />
      </mesh>
      {[-6, -3, 0, 3, 6].map((x, i) => (
        <mesh key={x} position={[x, 0.4, -6.9]}>
          <planeGeometry args={[2.4, 1.5]} />
          <meshBasicMaterial ref={el => (ecrans.current[i] = el)} />
        </mesh>
      ))}
      <pointLight position={[0, 2, -2]} color="#c4101f" intensity={40} distance={22} />
      <pointLight position={[0, -2, 2]} color="#8a99a8" intensity={6} distance={14} />
    </group>
  )
}
