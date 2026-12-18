import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Object3D } from 'three'
import { niveaux } from './audio'

const alea = (a, b) => a + Math.random() * (b - a)
const nuage = (n, largeur, hauteur, profondeur) =>
  Float32Array.from({ length: n * 3 }, (_, i) =>
    [(Math.random() - 0.5) * largeur, (Math.random() - 0.5) * hauteur, (Math.random() - 0.5) * profondeur][i % 3])

// Monde provisoire : un anneau rouge qui bat avec les graves, au milieu de poussière
export function Generique() {
  const anneau = useRef(), pts = useRef()
  const points = useMemo(() => nuage(700, 24, 14, 24), [])
  useFrame((_, dt) => {
    const n = niveaux()
    anneau.current.scale.setScalar(1 + n.bass * 0.7)
    anneau.current.rotation.z += dt * 0.2
    pts.current.rotation.y += dt * 0.04
  })
  return (
    <>
      <color attach="background" args={['#050304']} />
      <fog attach="fog" args={['#050304', 6, 20]} />
      <mesh ref={anneau}>
        <torusGeometry args={[2.2, 0.03, 16, 160]} />
        <meshBasicMaterial color="#c4101f" />
      </mesh>
      <points ref={pts}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#8d98a6" size={0.04} transparent opacity={0.6} />
      </points>
    </>
  )
}

// DERNIER SILENCE : une mer gelée sous la neige ; plus le morceau est calme, plus la neige tombe lentement
export function Silence() {
  const neige = useRef(), fil = useRef()
  const N = 1400
  const points = useMemo(() => nuage(N, 26, 16, 26), [])
  useFrame(({ camera, clock }, dt) => {
    const n = niveaux()
    const a = neige.current.geometry.attributes.position
    const vit = 0.25 + n.mid * 1.5
    for (let i = 0; i < N; i++) {
      let y = a.getY(i) - dt * vit * (0.5 + (i % 7) * 0.1)
      if (y < -3) y = 8
      a.setY(i, y)
    }
    a.needsUpdate = true
    fil.current.material.opacity = 0.35 + n.bass * 0.65
    camera.position.x = Math.sin(clock.elapsedTime * 0.1) * 0.6
    camera.lookAt(0, 1.2, 0)
  })
  return (
    <>
      <color attach="background" args={['#03060a']} />
      <fog attach="fog" args={['#03060a', 4, 18]} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -3, 0]}>
        <planeGeometry args={[80, 80]} />
        <meshBasicMaterial color="#0a131a" />
      </mesh>
      <mesh ref={fil} position={[0, 0.5, -4]}>
        <boxGeometry args={[0.04, 8, 0.04]} />
        <meshBasicMaterial color="#c4101f" transparent />
      </mesh>
      <points ref={neige}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#dfe6ee" size={0.05} transparent opacity={0.85} />
      </points>
    </>
  )
}

// SCHIZOPHRENIA : deux moitiés de lui-même, l'une rouge, l'autre blanche, qui se repoussent et se percutent
export function Schizo() {
  const g1 = useRef(), g2 = useRef(), eclats = useRef()
  const N = 160
  const fiche = useMemo(
    () => Array.from({ length: N }, (_, i) => ({ camp: i % 2, r: alea(1.6, 4.2), a: alea(0, 6.28), h: alea(-1.6, 1.6), v: alea(0.2, 0.9) })),
    [],
  )
  const o = useMemo(() => new Object3D(), [])
  useFrame(({ camera, clock }, dt) => {
    const t = clock.elapsedTime
    const n = niveaux()
    const ecart = 0.2 + (Math.sin(t * 0.6) * 0.5 + 0.5) * 1.8 + n.bass * 1.2
    g1.current.position.x = -ecart
    g2.current.position.x = ecart
    g1.current.rotation.y += dt * (0.4 + n.mid)
    g2.current.rotation.y -= dt * (0.4 + n.mid)
    g1.current.scale.setScalar(1 + n.bass * 0.35)
    g2.current.scale.setScalar(1 + n.bass * 0.35)
    fiche.forEach((f, i) => {
      const sens = f.camp ? 1 : -1
      const rr = f.r * (1 + n.bass * 0.5)
      o.position.set(sens * Math.abs(Math.cos(f.a + t * f.v * 0.4)) * rr, f.h + Math.sin(t * f.v + i) * 0.4, Math.sin(f.a + t * f.v * 0.4) * rr)
      o.rotation.set(t * f.v, t * 0.5, i)
      o.scale.setScalar(0.07 + n.high * 0.25)
      o.updateMatrix()
      eclats.current.setMatrixAt(i, o.matrix)
    })
    eclats.current.instanceMatrix.needsUpdate = true
    camera.position.set(Math.sin(t * 0.15) * 1.2 + (Math.random() - 0.5) * n.bass * 0.15, 0.4, 8)
    camera.lookAt(0, 0, 0)
  })
  return (
    <>
      <color attach="background" args={['#040304']} />
      <fog attach="fog" args={['#040304', 8, 22]} />
      <ambientLight intensity={0.35} />
      <pointLight position={[-4, 2, 3]} color="#ff2a3c" intensity={60} />
      <pointLight position={[4, 2, 3]} color="#ffffff" intensity={40} />
      <mesh ref={g1}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial color="#c4101f" flatShading roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh ref={g2}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial color="#e9e6df" flatShading roughness={0.4} metalness={0.3} />
      </mesh>
      <instancedMesh ref={eclats} args={[undefined, undefined, N]}>
        <tetrahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#b8b3aa" flatShading />
      </instancedMesh>
    </>
  )
}

// Un monde par morceau. Ceux qui ne sont pas encore faits utilisent le monde provisoire.
export const MONDES = {
  'dernier-silence': Silence,
  schizophrenia: Schizo,
}