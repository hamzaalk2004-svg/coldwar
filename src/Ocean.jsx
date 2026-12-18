import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ciel } from './ciel'
import { flash } from './flash'
import { MOBILE } from './appareil'

const vertex = `
uniform float uTime;
varying vec3 vPos;
varying vec3 vN;
void main() {
  vec2 q = position.xy / 200.0;
  q = q * abs(q) * 0.8 + q * 0.2;
  vec3 pos = vec3(q.x * 200.0, 0.0, -q.y * 200.0);
  vec2 p = pos.xz;
  vec3 tg = vec3(1, 0, 0), bn = vec3(0, 0, 1);
  float len = 46.0;
  for (int i = 0; i < 9; i++) {
    float angle = 1.35 + sin(float(i) * 2.4) * 0.9;
    vec2 d = vec2(cos(angle), sin(angle));
    float k = 6.28318 / len, s = 0.1;
    float f = k * (dot(d, p) - sqrt(9.8 / k) * uTime) + float(i) * 1.7;
    float a = s / k;
    pos += vec3(d.x * a * cos(f), a * sin(f), d.y * a * cos(f));
    tg += vec3(-d.x * d.x * s * sin(f), d.x * s * cos(f), -d.x * d.y * s * sin(f));
    bn += vec3(-d.x * d.y * s * sin(f), d.y * s * cos(f), -d.y * d.y * s * sin(f));
    len *= 0.74;
  }
  vN = normalize(cross(bn, tg));
  vPos = pos;
  gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
}`

const fragment = ciel + `
varying vec3 vPos;
varying vec3 vN;
float rides(vec2 p) {
  return noise(p * 0.8 + uTime * 0.9) * 0.5 + noise(p * 1.9 - uTime * 1.3) * 0.25
       + noise(p * 4.3 + uTime * 1.8) * 0.1;
}
void main() {
  vec2 p = vPos.xz;
  float dist = length(cameraPosition - vPos);
  float h = rides(p), e = 0.08;
  vec2 g = vec2(rides(p + vec2(e, 0)) - h, rides(p + vec2(0, e)) - h) / e;
  vec3 n = normalize(vN - vec3(g.x, 0.0, g.y) * 0.55 / (1.0 + dist * 0.035));
  vec3 v = normalize(cameraPosition - vPos);
  float fresnel = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  vec3 r = reflect(-v, n);
  r.y = abs(r.y);
  vec3 col = mix(vec3(0.006, 0.018, 0.022), ciel(r), fresnel);
  col += vec3(0.01, 0.055, 0.052) * max(vPos.y, 0.0) * 0.35;
  float ecume = smoothstep(1.2, 2.8, vPos.y) * smoothstep(0.35, 0.65, fbm(p * 1.4 + uTime * 0.3));
  col = mix(col, vec3(0.5, 0.54, 0.56), ecume * 0.75);
  col += uFlash * vec3(0.12, 0.02, 0.02) * fresnel;
  vec3 horizon = ciel(normalize(vec3(-v.x, 0.0, -v.z)));
  col = mix(col, horizon, smoothstep(45.0, 180.0, dist));
  gl_FragColor = vec4(col, 1.0);
}`

export default function Ocean() {
  const mat = useRef()
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uFlash: { value: 0 } }), [])
  useFrame(({ clock }) => {
    mat.current.uniforms.uTime.value = clock.elapsedTime
    mat.current.uniforms.uFlash.value = flash.value
  })
  return (
    <mesh frustumCulled={false}>
<planeGeometry args={[400, 400, MOBILE ? 128 : 256, MOBILE ? 128 : 256]} />      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex}
        fragmentShader={fragment} />
    </mesh>
  )
}
