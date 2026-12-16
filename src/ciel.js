export const ciel = `
uniform float uTime;
uniform float uFlash;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= 0.5;
  }
  return v;
}
vec3 ciel(vec3 d) {
  vec2 uv = d.xz / (max(d.y, 0.0) + 0.14);
  float w = fbm(uv * 0.9 - uTime * 0.015);
  float c = fbm(uv * 1.1 + w * 1.8 + uTime * 0.025);
  vec3 col = mix(vec3(0.015, 0.019, 0.025), vec3(0.2, 0.22, 0.25), smoothstep(0.3, 0.75, c));
  col += vec3(0.22, 0.24, 0.27) * pow(smoothstep(0.55, 0.85, w), 2.0) * 0.6;
  float lueur = pow(max(dot(d, normalize(vec3(-0.35, 0.08, -1.0))), 0.0), 18.0);
  col += vec3(0.25, 0.27, 0.3) * lueur * (1.0 - c * 0.7);
  col = mix(vec3(0.11, 0.125, 0.14), col, smoothstep(0.0, 0.16, d.y));
  return col + uFlash * vec3(0.4, 0.09, 0.09) * c;
}
`
