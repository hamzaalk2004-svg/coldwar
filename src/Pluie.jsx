import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { flash } from './flash'
import { MOBILE } from './appareil'

const N = MOBILE ? 1800 : 4000

const vertex = `
attribute vec3 seed;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float r = fract(sin(dot(seed.xy, vec2(12.9898, 78.233))) * 43758.5453);
  float vitesse = 20.0 + r * 12.0;
  vec3 p;
  p.y = mod(seed.y * 22.0 - uTime * vitesse, 22.0) - 3.0;
  float vent = 0.22 + sin(uTime * 0.5) * 0.08 + sin(uTime * 1.3) * 0.04;
  p.x = seed.x * 50.0 - 25.0 + p.y * vent;
  p.z = seed.z * 36.0 - 22.0;
  vec3 axe = normalize(vec3(vent, 1.0, 0.0));
  vec3 cote = normalize(cross(axe, cameraPosition - p));
  float longueur = 0.35 + r * 0.9;
  float largeur = 0.008 + r * 0.012;
  vec3 monde = p + axe * position.y * longueur + cote * position.x * largeur;
  float dist = distance(cameraPosition, p);
  vAlpha = (0.12 + r * 0.3) * smoothstep(2.0, 7.0, dist) * (1.0 - smoothstep(20.0, 40.0, dist));
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(monde, 1.0);
}`

const fragment = `
uniform float uFlash;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float bord = 1.0 - abs(vUv.x - 0.5) * 2.0;
  float bout = sin(vUv.y * 3.14159);
  vec3 col = mix(vec3(0.62, 0.69, 0.76), vec3(1.0, 0.55, 0.55), uFlash);
  gl_FragColor = vec4(col, bord * bout * vAlpha * (1.0 + uFlash * 1.5));
}`

export default function Pluie() {
  const mat = useRef()
  const seeds = useMemo(() => Float32Array.from({ length: N * 3 }, Math.random), [])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uFlash: { value: 0 } }), [])
  useFrame(({ clock }) => {
    mat.current.uniforms.uTime.value = clock.elapsedTime
    mat.current.uniforms.uFlash.value = flash.value
  })
  return (
    <instancedMesh args={[undefined, undefined, N]} frustumCulled={false}>
      <planeGeometry args={[1, 1]}>
        <instancedBufferAttribute attach="attributes-seed" args={[seeds, 3]} />
      </planeGeometry>
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex}
        fragmentShader={fragment} transparent depthWrite={false} />
    </instancedMesh>
  )
}
