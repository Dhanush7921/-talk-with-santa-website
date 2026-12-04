import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { globalInput } from './pointer'

const vert = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uBox;
uniform float uScroll;
uniform float uWind;
uniform vec3 uOrigin;
attribute vec3 aSeed;   // x: fall speed, y: phase, z: size
varying float vAlpha;
varying float vSoft;
varying float vRot;
void main() {
  vec3 p = position;
  float t = uTime;
  // continuous fall + scroll parallax, wrapped inside the volume
  p.y = mod(p.y - t * aSeed.x + uScroll * (0.6 + aSeed.x * 0.4) + uBox.y * 0.5, uBox.y) - uBox.y * 0.5;
  // wind drift + gentle sway
  p.x += sin(t * 0.55 * (0.6 + aSeed.y) + aSeed.y * 6.2831 + p.y * 0.3) * 0.45;
  p.x = mod(p.x + t * uWind * (0.4 + aSeed.x * 0.5) + uBox.x * 0.5, uBox.x) - uBox.x * 0.5;
  p.z += cos(t * 0.4 + aSeed.y * 4.0) * 0.25;
  // keep the volume wrapped around uOrigin (lets a moving camera fly through world-fixed snow)
  vec3 rel = p - uOrigin;
  rel = mod(rel + uBox * 0.5, uBox) - uBox * 0.5;
  p = rel + uOrigin;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  gl_PointSize = uSize * aSeed.z * uPixelRatio * (12.0 / max(depth, 0.5));
  vSoft = smoothstep(5.0, 1.8, depth);                       // foreground → soft focus
  vAlpha = smoothstep(32.0, 10.0, depth) * smoothstep(0.6, 1.6, depth); // depth-based opacity
  vRot = aSeed.y * 6.2831 + t * (aSeed.y - 0.5) * 1.6;      // natural rotation
}
`

const frag = /* glsl */ `
uniform float uOpacity;
uniform float uPlain;
varying float vAlpha;
varying float vSoft;
varying float vRot;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float cs = cos(vRot), sn = sin(vRot);
  c = mat2(cs, -sn, sn, cs) * c;
  float d = length(c);
  float ang = atan(c.y, c.x);
  float arms = pow(abs(cos(ang * 3.0)), 10.0);
  float crisp = smoothstep(0.5, 0.0, d) * (0.45 + 0.55 * arms) + smoothstep(0.18, 0.0, d);
  float soft = smoothstep(0.5, 0.05, d) * 0.75;
  float shape = mix(clamp(crisp, 0.0, 1.0), soft, clamp(vSoft + 0.35, 0.0, 1.0));
  shape = mix(shape, smoothstep(0.5, 0.15, d), uPlain);
  if (shape < 0.01) discard;
  // white core with a cool grey rim so flakes read on white pages
  vec3 col = mix(vec3(0.66, 0.72, 0.83), vec3(1.0), smoothstep(0.42, 0.08, d));
  gl_FragColor = vec4(col, shape * vAlpha * uOpacity);
}
`

type Props = {
  count: number
  box?: [number, number, number]
  size?: number
  opacity?: number
  frozen?: boolean
  scrollParallax?: boolean
  cameraParallax?: boolean
  plain?: boolean
  /** called each frame to place the snow volume (e.g. around a flying camera) */
  origin?: (out: THREE.Vector3, camera: THREE.Camera) => void
}

/** GPU particle snowfall with real XYZ positions and perspective. */
/** small seeded PRNG so particle layouts are deterministic per mount */
function prng(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
}

const DEFAULT_BOX: [number, number, number] = [34, 26, 26]

export function SnowPoints({ count, box = DEFAULT_BOX, size = 1, opacity = 1, frozen = false, scrollParallax = true, cameraParallax = true, plain = false, origin }: Props) {
  const ref = useRef<THREE.Points>(null)
  const { geometry, material } = useMemo(() => {
    const rnd = prng(count * 31 + 7)
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * box[0]
      pos[i * 3 + 1] = (rnd() - 0.5) * box[1]
      pos[i * 3 + 2] = -box[2] * 0.7 + rnd() * box[2] // mostly behind, some in front of the camera plane
      seed[i * 3] = 0.35 + rnd() * 0.9
      seed[i * 3 + 1] = rnd()
      seed[i * 3 + 2] = 0.55 + Math.pow(rnd(), 2.2) * 1.6
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4)
    const m = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: rnd() * 100 },
        uPixelRatio: { value: 1 },
        uSize: { value: 9 * size },
        uBox: { value: new THREE.Vector3(...box) },
        uScroll: { value: 0 },
        uWind: { value: 0.35 },
        uOpacity: { value: opacity },
        uPlain: { value: plain ? 1 : 0 },
        uOrigin: { value: new THREE.Vector3() },
      },
    })
    return { geometry: g, material: m }
  }, [count, box, size, opacity, plain])

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame((state, dt) => {
    const u = material.uniforms
    u.uPixelRatio.value = state.gl.getPixelRatio()
    if (!frozen) u.uTime.value += Math.min(dt, 0.05)
    if (scrollParallax) u.uScroll.value = globalInput.scroll * 0.004
    if (origin) origin(u.uOrigin.value, state.camera)
    if (!cameraParallax) return
    // camera parallax from pointer
    const cam = state.camera
    cam.position.x = THREE.MathUtils.damp(cam.position.x, globalInput.x * 0.6, 2, dt)
    cam.position.y = THREE.MathUtils.damp(cam.position.y, globalInput.y * 0.35, 2, dt)
    cam.lookAt(0, 0, -6)
  })

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />
}
