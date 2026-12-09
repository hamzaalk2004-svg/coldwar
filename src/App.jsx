import { Canvas, useFrame } from '@react-three/fiber'
import Ocean from './Ocean'
import Sky from './Sky'
import Foudre from './Foudre'
import Pluie from './Pluie'
import { Suspense } from 'react'
import Bateau from './Bateau'

function Houle() {
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime
    camera.position.y = 4 + Math.sin(t * 0.7) * 0.5
    camera.lookAt(0, 3, 0)
    camera.rotation.z = Math.sin(t * 0.45) * 0.025
  })
  return null
}

export default function App() {
  return (
    <main className="scene">
      <Canvas camera={{ position: [0, 4, 16], fov: 55 }} dpr={[1, 1.5]}>
        <Sky />
        <Ocean />
        <Pluie />
        <Suspense fallback={null}>
  <Bateau />
</Suspense>
        <Houle />
      </Canvas>
      <Foudre />
      <div className="titre">
        <h1>Coldwar</h1>
        <p>H2V</p>
      </div>
    </main>
  )
}