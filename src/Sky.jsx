import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide } from 'three'
import { ciel } from './ciel'
import { flash } from './flash'

const vertex = `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const fragment = ciel + `
varying vec3 vDir;
void main() { gl_FragColor = vec4(ciel(normalize(vDir)), 1.0); }`

export default function Sky() {
  const mat = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uFlash: { value: 0 } }), [])
  useFrame(({ clock }) => {
    mat.current.uniforms.uTime.value = clock.elapsedTime
    mat.current.uniforms.uFlash.value = flash.value
  })
  return (
    <mesh>
      <sphereGeometry args={[500, 32, 32]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex}
        fragmentShader={fragment} side={BackSide} depthWrite={false} />
    </mesh>
  )
}
