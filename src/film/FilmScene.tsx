import { Sparkles } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createMaterials, disposeMaterials } from '../three/materials'
import { Santa, makeSantaCtl } from '../three/Santa'
import { Forest, House, SnowGround, type TreeSpot } from '../three/Scenery'
import { SnowPoints } from '../three/Snow'

/**
 * Offline-rendered cinematic intro (night, northern lights).
 * Timeline (seconds): 0 mountains · 2.2 forest flythrough · 5.6 village · 7.4 Santa reveal ·
 * 8.8 gift opening · 9.9 branding (DOM overlay) · 11.0 end.
 */
export const FILM_DURATION = 11

const ease = (x: number) => x * x * (3 - 2 * x)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 } }

// camera keyframes [time, position, target]
const KEYS: [number, [number, number, number], [number, number, number]][] = [
  [0.0, [6, 16, 92], [0, 10, -70]],
  [2.2, [2, 7, 66], [0, 4, -40]],
  [3.9, [-1.2, 2.6, 42], [0, 2.2, 0]],
  [5.6, [1.4, 2.4, 19], [0, 1.9, 0]],
  [7.0, [-5.5, 3.4, 10], [0, 1.6, 0]],
  [8.3, [-1.4, 1.95, 4.4], [0, 1.4, 0]],
  [9.4, [0.75, 1.85, 3.25], [0.15, 1.3, 0.5]],
  [11.0, [0.2, 2.7, 7.2], [0, 2.35, 0]],
]
const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[1])), false, 'centripetal')
const tgtCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[2])), false, 'centripetal')
function keyU(t: number) {
  for (let i = 0; i < KEYS.length - 1; i++) {
    if (t <= KEYS[i + 1][0]) return (i + clamp01((t - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0]))) / (KEYS.length - 1)
  }
  return 1
}

/* ── sky dome with gradient + stars ── */
function Sky() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {},
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){
        float y = clamp(vP.y, -0.2, 1.0);
        vec3 horizon = vec3(0.16,0.17,0.34), mid = vec3(0.05,0.10,0.24), zen = vec3(0.012,0.025,0.075);
        vec3 c = mix(horizon, mid, smoothstep(0.0, 0.25, y));
        c = mix(c, zen, smoothstep(0.25, 0.9, y));
        c += vec3(0.35,0.12,0.22) * pow(1.0 - abs(y), 14.0) * 0.35; // warm glow on the horizon
        vec3 q = floor(vP * 420.0);
        float s = step(0.9965, h(q)) * smoothstep(0.05, 0.4, y);
        c += vec3(s) * (0.6 + 0.4 * h(q + 3.0));
        gl_FragColor = vec4(c, 1.0);
      }`,
  }), [])
  useEffect(() => () => mat.dispose(), [mat])
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[400, 48, 24]} /></mesh>
}

/* ── animated northern lights curtains ── */
function Aurora({ timeRef }: { timeRef: React.MutableRefObject<number> }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uT: { value: 0 } },
    vertexShader: `uniform float uT; varying vec2 vUv;
      void main(){ vUv = uv; vec3 p = position;
        p.z += sin(p.x * 0.035 + uT * 0.35) * 14.0 + sin(p.x * 0.011 - uT * 0.2) * 22.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
    fragmentShader: `uniform float uT; varying vec2 vUv;
      float n(float x){ return sin(x) * 0.5 + 0.5; }
      void main(){
        float rays = n(vUv.x * 60.0 + uT * 1.3) * 0.5 + n(vUv.x * 23.0 - uT * 0.8) * 0.35 + n(vUv.x * 140.0 + uT * 2.0) * 0.15;
        float base = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.25, 1.0, vUv.y));
        float edge = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
        vec3 green = vec3(0.15, 1.0, 0.62), violet = vec3(0.55, 0.32, 1.0), pink = vec3(1.0, 0.3, 0.6);
        vec3 col = mix(green, violet, smoothstep(0.35, 0.95, vUv.y));
        col = mix(col, pink, smoothstep(0.75, 1.0, vUv.x) * 0.4);
        float a = base * edge * (0.35 + rays * 0.9) * 0.55;
        gl_FragColor = vec4(col * a, a);
      }`,
  }), [])
  useEffect(() => () => mat.dispose(), [mat])
  useFrame(() => { mat.uniforms.uT.value = timeRef.current })
  return (
    <group>
      <mesh material={mat} position={[-20, 70, -170]} rotation={[0.15, 0.25, -0.08]}><planeGeometry args={[320, 90, 120, 1]} /></mesh>
      <mesh material={mat} position={[60, 85, -210]} rotation={[0.1, -0.35, 0.05]}><planeGeometry args={[260, 80, 100, 1]} /></mesh>
    </group>
  )
}

/* ── jagged snowy mountain range (vertex-coloured, flat shaded) ── */
function Mountains() {
  const geo = useMemo(() => {
    const r = rng(41)
    const parts: THREE.BufferGeometry[] = []
    const peak = (x: number, z: number, h: number, rad: number) => {
      const g = new THREE.ConeGeometry(rad, h, 11, 8).toNonIndexed()
      const p = g.attributes.position as THREE.BufferAttribute
      const col = new Float32Array(p.count * 3)
      const snow = new THREE.Color('#e9f0fb'), rock = new THREE.Color('#283a63'), rock2 = new THREE.Color('#1b2a4b')
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) + h / 2, k = y / h
        const j = Math.sin(p.getX(i) * 0.9 + p.getZ(i) * 1.3) * 0.5 + Math.sin(p.getX(i) * 2.7) * 0.25
        if (k > 0.02 && k < 0.98) p.setXYZ(i, p.getX(i) + j * rad * 0.06, p.getY(i) + j * h * 0.03, p.getZ(i) + j * rad * 0.05)
        const c = k + j * 0.12 > 0.52 ? snow : (k > 0.3 ? rock : rock2)
        col.set([c.r, c.g, c.b], i * 3)
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3))
      g.translate(x, h / 2 - 1, z)
      parts.push(g)
    }
    for (let i = 0; i < 16; i++) {
      const a = -1.25 + (i / 15) * 2.5
      const d = 85 + r() * 50
      peak(Math.sin(a) * d * 1.5, -Math.cos(a) * d - 20, 38 + r() * 42, 22 + r() * 18)
    }
    for (let i = 0; i < 10; i++) peak(-90 + i * 20 + r() * 8, -60 - r() * 12, 18 + r() * 16, 14 + r() * 8)
    let count = 0
    parts.forEach((g) => (count += g.attributes.position.count))
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3)
    let o = 0
    parts.forEach((g) => { pos.set(g.attributes.position.array as Float32Array, o * 3); col.set(g.attributes.color.array as Float32Array, o * 3); o += g.attributes.position.count; g.dispose() })
    const merged = new THREE.BufferGeometry()
    merged.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    merged.setAttribute('color', new THREE.BufferAttribute(col, 3))
    merged.computeVertexNormals()
    return merged
  }, [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }), [])
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  return <mesh geometry={geo} material={mat} />
}

/* ── warm glow points for windows, string lights and lamps (one draw call) ── */
function Glows({ points }: { points: { p: [number, number, number]; c: string; s: number }[] }) {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points.flatMap((x) => x.p)), 3))
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(points.flatMap((x) => new THREE.Color(x.c).toArray())), 3))
    g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(points.map((x) => x.s)), 1))
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uScale: { value: 1 } },
      vertexShader: 'attribute float size; attribute vec3 color; varying vec3 vC; uniform float uScale; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * uScale * 300.0 / -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); float a = pow(smoothstep(0.5, 0.0, d), 2.2); a += smoothstep(0.12, 0.0, d); gl_FragColor = vec4(vC * a, a); }',
    })
    return { geo: g, mat: m }
  }, [points])
  const { size } = useThree()
  useFrame(() => { mat.uniforms.uScale.value = size.height / 1080 })
  useEffect(() => () => { geo.dispose(); mat.dispose() }, [geo, mat])
  return <points geometry={geo} material={mat} frustumCulled={false} />
}

const LIGHT_COLS = ['#ffd36b', '#ff5a6e', '#7ff0c5', '#fff3c4', '#ff9f43']

export default function FilmScene({ timeRef, portrait }: { timeRef: React.MutableRefObject<number>; portrait: boolean }) {
  const mats = useMemo(() => createMaterials(), [])
  useEffect(() => () => disposeMaterials(mats), [mats])
  const { camera, gl, scene } = useThree()
  const ctl = useRef({ ...makeSantaCtl(), autoWave: false, follow: false })
  const santaGroup = useRef<THREE.Group>(null)
  const burst = useRef<THREE.PointLight>(null)
  const villageLights = useRef<THREE.Group>(null)

  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = 1.15
    scene.fog = new THREE.FogExp2('#101c3c', 0.0085)
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = portrait ? 72 : 40
    cam.near = 0.05; cam.far = 900
    cam.updateProjectionMatrix()
  }, [gl, scene, camera, portrait])

  const forest = useMemo<TreeSpot[]>(() => {
    const r = rng(9), out: TreeSpot[] = []
    for (let i = 0; i < 230; i++) {
      const z = 14 + r() * 80, side = r() > 0.5 ? 1 : -1
      const x = side * (2.6 + Math.pow(r(), 0.7) * 26)
      out.push({ x, z, s: 1.1 + r() * 1.6 })
    }
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 17 + r() * 22; out.push({ x: Math.cos(a) * d, z: Math.sin(a) * d - 4, s: 1.2 + r() * 1.5 }) }
    return out
  }, [])
  const houses = useMemo(() => [
    [-6.5, -3, 0.7], [-3.5, -6.5, 0.35], [0.5, -8, 0], [4.5, -6.2, -0.4], [7, -2.5, -0.9],
    [-8.5, 2.5, 1.3], [8.8, 2, -1.4], [-4, -12, 0.2], [5, -12.5, -0.2],
  ] as const, [])
  const glows = useMemo(() => {
    const out: { p: [number, number, number]; c: string; s: number }[] = []
    houses.forEach(([x, z, ry]) => {
      const s = 1.25
      for (const wx of [-0.35, 0.35]) {
        const lx = wx * s, lz = 0.62 * s
        out.push({ p: [x + Math.cos(ry) * lx + Math.sin(ry) * lz, 0.55 * s, z - Math.sin(ry) * lx + Math.cos(ry) * lz], c: '#ffb347', s: 2.4 })
      }
    })
    // string lights zig-zagging across the plaza
    for (let k = 0; k < 3; k++) for (let i = 0; i <= 26; i++) {
      const t = i / 26, x = -7 + t * 14, z = -4 - k * 2.6
      out.push({ p: [x, 3.0 - Math.sin(t * Math.PI) * 0.7 - k * 0.15, z], c: LIGHT_COLS[(i + k) % 5], s: 0.85 })
    }
    // plaza tree lights
    for (let i = 0; i < 70; i++) { const h = i / 70, a = i * 2.4, rad = (1 - h) * 1.7 + 0.15; out.push({ p: [Math.cos(a) * rad, 0.5 + h * 4.6, -5.4 + Math.sin(a) * rad], c: LIGHT_COLS[i % 5], s: 0.7 }) }
    // lamp posts
    for (const [x, z] of [[-3, 2.5], [3.2, 2.2], [-2.5, 9], [2.8, 12], [-2.2, 20], [2.5, 26]]) out.push({ p: [x, 2.35, z], c: '#ffd890', s: 3.2 })
    // forest-path lanterns
    for (let i = 0; i < 18; i++) out.push({ p: [i % 2 ? 2.3 : -2.3, 0.6, 30 + i * 4], c: '#ffc466', s: 1.8 })
    return out
  }, [houses])

  useFrame(() => {
    const t = timeRef.current
    const u = keyU(t)
    camera.position.copy(posCurve.getPoint(u))
    camera.lookAt(tgtCurve.getPoint(u))
    // subtle handheld drift
    camera.rotation.z += Math.sin(t * 0.9) * 0.004
    const c = ctl.current
    c.waveUntil = t > 7.3 && t < 9.2 ? t + 1 : 0
    c.talkUntil = t > 7.6 && t < 8.6 ? t + 1 : 0
    c.giftOpen = t > 8.75 ? 1 : 0
    c.yaw = -0.15 + span(t, 7, 9) * 0.15
    if (santaGroup.current) santaGroup.current.position.y = 0
    if (burst.current) burst.current.intensity = ease(span(t, 8.8, 9.5)) * 5 * (1 - span(t, 10.4, 11) * 0.5)
    if (villageLights.current) villageLights.current.children.forEach((l, i) => { (l as THREE.PointLight).intensity = 4 + Math.sin(t * 3 + i) * 0.6 })
  })

  const snowOrigin = (out: THREE.Vector3, cam: THREE.Camera) => { out.set(0, 0, -10).applyQuaternion(cam.quaternion).add(cam.position) }

  return (
    <>
      <Sky />
      <Aurora timeRef={timeRef} />
      <hemisphereLight args={['#7f9cd6', '#1d2b4f', 0.75]} />
      <directionalLight position={[-30, 50, -60]} intensity={1.1} color="#a9c4ff" />
      <directionalLight position={[20, 15, 30]} intensity={0.55} color="#ffd0a0" />
      <Mountains />
      <SnowGround mats={mats} radius={160} />
      <Forest mats={mats} trees={forest} />
      {houses.map(([x, z, ry], i) => <House key={i} mats={mats} position={[x, 0, z]} rotation={[0, ry, 0]} scale={1.25} />)}
      <Forest mats={mats} trees={[{ x: 0, z: -5.4, s: 2.4 }]} />
      {/* lamp posts */}
      {[[-3, 2.5], [3.2, 2.2], [-2.5, 9], [2.8, 12], [-2.2, 20], [2.5, 26]].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.15, z]} material={mats.boot}><cylinderGeometry args={[0.05, 0.07, 2.3, 8]} /></mesh>
      ))}
      <group ref={villageLights}>
        <pointLight position={[0, 3, -4]} color="#ffb44d" intensity={4} distance={14} />
        <pointLight position={[-3, 2.4, 2.5]} color="#ffd890" intensity={4} distance={9} />
        <pointLight position={[3.2, 2.4, 2.2]} color="#ffd890" intensity={4} distance={9} />
      </group>
      <Glows points={glows} />
      <group ref={santaGroup}>
        <Santa mats={mats} ctl={ctl} detail="high" />
      </group>
      <pointLight ref={burst} position={[0.2, 1.5, 0.95]} color="#ffcf6a" intensity={0} distance={6} decay={1.4} />
      <Sparkles count={90} scale={[1.2, 1.4, 1.2]} position={[0.2, 1.55, 0.75]} size={5} speed={0.7} color="#ffd36b" />
      <SnowPoints count={5000} box={[36, 24, 40]} size={1.1} cameraParallax={false} scrollParallax={false} origin={snowOrigin} />
      <SnowPoints count={9000} box={[30, 20, 30]} size={0.35} plain cameraParallax={false} scrollParallax={false} origin={snowOrigin} />
    </>
  )
}
