import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import { flash } from './flash'

const TAILLE = 6       // longueur du bateau
const ROTATION = 0.6   // orientation
const ENFONCE = 0.3    // profondeur dans l'eau
const X = 2.5, Z = 3   // position

// mêmes vagues que Ocean.jsx
function hauteur(x, z, t) {
  let y = 0, len = 46
  for (let i = 0; i < 9; i++) {
    const angle = 1.35 + Math.sin(i * 2.4) * 0.9
    const k = 6.28318 / len
    const f = k * (Math.cos(angle) * x + Math.sin(angle) * z - Math.sqrt(9.8 / k) * t) + i * 1.7
    y += (0.1 / k) * Math.sin(f)
    len *= 0.74
  }
  return y
}

export default function Bateau() {
  const ref = useRef()
  const eclairage = useRef()
  const { scene } = useGLTF('/models/bateau.glb')

  const { echelle, decalage } = useMemo(() => {
    const boite = new Box3().setFromObject(scene)
    const taille = boite.getSize(new Vector3())
    const centre = boite.getCenter(new Vector3())
    return {
      echelle: TAILLE / Math.max(taille.x, taille.z),
      decalage: [-centre.x, -boite.min.y, -centre.z],
    }
  }, [scene])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime, b = ref.current
    b.position.y = hauteur(X, Z, t) - ENFONCE
    b.rotation.x = Math.atan((hauteur(X, Z - 2, t) - hauteur(X, Z + 2, t)) / 4) * 0.8
    b.rotation.z = Math.atan((hauteur(X + 2, Z, t) - hauteur(X - 2, Z, t)) / 4) * 0.8
    eclairage.current.intensity = flash.value * 4
  })

  return (
    <>
      <hemisphereLight args={['#8d9bab', '#050809', 0.7]} />
      <directionalLight position={[-6, 5, -8]} color="#aebccb" intensity={1.2} />
      <directionalLight ref={eclairage} position={[0, 10, -10]} color="#ff4050" />
      <group ref={ref} position={[X, 0, Z]}>
        <group rotation-y={ROTATION} scale={echelle}>
          <primitive object={scene} position={decalage} />
        </group>
        <pointLight position={[0, 2, 0]} color="#c2a35c" intensity={8} distance={7} />
      </group>
    </>
  )
}
