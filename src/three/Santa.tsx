import { useFrame, type ThreeElements, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { GiftBox } from './GiftBox'
import { fluffify, type Mats } from './materials'
import { globalInput } from './pointer'

/**
 * Original procedural 3D Santa Claus (no external model).
 * Built from real geometry with a hierarchical joint rig
 * (root → torso → shoulders → elbows → hands, neck → head → eyes/brows/mouth/hat).
 * Animation is procedural on those joints: breathing, idle sway, waving,
 * head tracking, blinking, brow/mouth expressions and secondary hat motion.
 */

export type SantaCtl = {
  waveUntil: number
  talkUntil: number
  /** extra yaw added by the parent (e.g. scroll camera choreography) */
  yaw: number
  /** 0..1 lid for the gift Santa holds */
  giftOpen: number
  autoWave: boolean
  follow: boolean
}

export const makeSantaCtl = (): SantaCtl => ({ waveUntil: 0, talkUntil: 0, yaw: 0, giftOpen: 0, autoWave: true, follow: true })

type Props = {
  mats: Mats
  ctl: MutableRefObject<SantaCtl>
  animate?: boolean
  detail?: 'high' | 'low'
  onPoke?: () => void
} & ThreeElements['group']

const damp = THREE.MathUtils.damp
const segHigh = (n: number) => Math.max(6, n)
const segLow = (n: number) => Math.max(6, Math.round(n * 0.6))

export function Santa({ mats, ctl, animate = true, detail = 'high', onPoke, ...rest }: Props) {
  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const eyes = useRef<THREE.Group>(null)
  const pupils = useRef<THREE.Group>(null)
  const browL = useRef<THREE.Mesh>(null)
  const browR = useRef<THREE.Mesh>(null)
  const mouth = useRef<THREE.Mesh>(null)
  const jaw = useRef<THREE.Group>(null)
  const hat = useRef<THREE.Group>(null)
  const rShoulder = useRef<THREE.Group>(null)
  const rElbow = useRef<THREE.Group>(null)
  const rHand = useRef<THREE.Group>(null)
  const lShoulder = useRef<THREE.Group>(null)
  const lElbow = useRef<THREE.Group>(null)
  const beardRef = useRef<THREE.InstancedMesh>(null)
  const giftOpen = useRef(0)
  const state = useRef({ wave: 0, blinkAt: 2, blink: 0, yaw: 0, pitch: 0, headYaw: 0, nextAutoWave: 3 })

  const s = detail === 'high' ? segHigh : segLow

  const geo = useMemo(() => {
    const bodyProfile = [
      [0, 0.55], [0.42, 0.56], [0.53, 0.66], [0.585, 0.82], [0.575, 1.0], [0.525, 1.18], [0.445, 1.33], [0.3, 1.44], [0.14, 1.5], [0, 1.51],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    const body = new THREE.LatheGeometry(bodyProfile, s(56))

    const hatCone = new THREE.CylinderGeometry(0.025, 0.285, 0.62, s(40), 16, true)
    hatCone.translate(0, 0.31, 0)
    const hp = hatCone.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < hp.count; i++) {
      const y = hp.getY(i), t = Math.min(1, Math.max(0, y / 0.62))
      hp.setXYZ(i, hp.getX(i) + 0.5 * Math.pow(t, 2.1), y * (1 - 0.38 * t), hp.getZ(i))
    }
    hatCone.computeVertexNormals()

    const furRing = (R: number, r: number, amt = 0.035) => fluffify(new THREE.TorusGeometry(R, r, s(14), s(56)), amt, 11)
    return {
      body,
      hatCone,
      hatBand: furRing(0.295, 0.08, 0.04),
      coatTrim: furRing(0.475, 0.08),
      cuff: furRing(0.112, 0.048, 0.025),
      pantCuff: furRing(0.15, 0.05, 0.025),
      pom: fluffify(new THREE.IcosahedronGeometry(0.095, detail === 'high' ? 3 : 2), 0.04, 14),
      stripe: fluffify(new THREE.CapsuleGeometry(0.075, 0.72, 6, s(16)), 0.025, 12),
      mustache: fluffify(new THREE.SphereGeometry(0.1, s(24), s(16)), 0.03, 16),
      brow: fluffify(new THREE.CapsuleGeometry(0.026, 0.085, 4, 10), 0.012, 20),
      beardCore: fluffify(new THREE.SphereGeometry(0.26, s(32), s(24)), 0.05, 9),
      hair: fluffify(new THREE.SphereGeometry(0.13, s(20), s(14)), 0.04, 12),
      beardPuff: new THREE.SphereGeometry(1, detail === 'high' ? 12 : 8, detail === 'high' ? 10 : 6),
      buckle: new THREE.TorusGeometry(0.1, 0.022, 8, 4),
      glassRing: new THREE.TorusGeometry(0.074, 0.007, 8, 32),
      goldBand: new THREE.TorusGeometry(1, 0.012, 6, s(64)),
      curl: fluffify(new THREE.SphereGeometry(0.07, 12, 10), 0.03, 18),
    }
  }, [detail, s])

  useEffect(() => () => { Object.values(geo).forEach((g) => g.dispose()) }, [geo])

  // fluffy beard: instanced puffs filling a teardrop volume under the face
  const beardCount = detail === 'high' ? 340 : 170
  useLayoutEffect(() => {
    const mesh = beardRef.current
    if (!mesh) return
    let seed = 7
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3()
    const c = new THREE.Color()
    for (let i = 0; i < beardCount; i++) {
      const h = Math.pow(rnd(), 0.85)
      const th = (rnd() * 2 - 1) * 1.8
      const r = 0.32 * (1 - 0.5 * h) * (0.9 + rnd() * 0.14)
      let y = -0.07 - h * 0.5
      if (Math.abs(th) < 0.6 && h < 0.16) y -= 0.09 // keep the smile visible
      p.set(r * Math.sin(th), y, r * Math.cos(th) * 0.95 + 0.03 + h * 0.07)
      const size = 0.078 * (1 - 0.45 * h) * (0.7 + rnd() * 0.6)
      sc.set(size, size * (1.05 + rnd() * 0.3), size)
      q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3))
      m.compose(p, q, sc)
      mesh.setMatrixAt(i, m)
      c.setHSL(0.08, 0.25, 0.94 + rnd() * 0.06)
      mesh.setColorAt(i, c)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [beardCount])

  useFrame((st, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = st.clock.elapsedTime
    const c = ctl.current
    const S = state.current
    if (!animate) return

    // auto wave rhythm
    if (c.autoWave && t > S.nextAutoWave) {
      c.waveUntil = t + 2.6
      S.nextAutoWave = t + 8 + Math.random() * 3
    }
    const waving = t < c.waveUntil
    S.wave = damp(S.wave, waving ? 1 : 0, 3.2, dt)
    const talking = t < c.talkUntil

    // breathing
    const br = Math.sin(t * 1.7) * 0.5 + 0.5
    if (torso.current) {
      torso.current.scale.set(1 + br * 0.014, 1 + br * 0.01, 1 + br * 0.018)
      torso.current.position.y = br * 0.008
    }

    // body yaw follows cursor + parent yaw
    const px = c.follow ? globalInput.x : 0
    const py = c.follow ? globalInput.y : 0
    S.yaw = damp(S.yaw, px * 0.32 + Math.sin(t * 0.45) * 0.05 + c.yaw, 2.5, dt)
    if (root.current) {
      root.current.rotation.y = S.yaw
      root.current.rotation.z = Math.sin(t * 0.9) * 0.012
    }

    // head tracking
    S.headYaw = damp(S.headYaw, px * 0.38 + Math.sin(t * 0.7) * 0.06, 4, dt)
    S.pitch = damp(S.pitch, -py * 0.18 + (talking ? Math.sin(t * 9) * 0.03 : 0), 4, dt)
    if (head.current) {
      head.current.rotation.y = S.headYaw
      head.current.rotation.x = S.pitch
      head.current.rotation.z = Math.sin(t * 1.1) * 0.035 + S.wave * 0.08
    }
    if (pupils.current) pupils.current.position.set(px * 0.012, py * 0.01, 0)

    // blinking
    if (t > S.blinkAt) { S.blink = 1; S.blinkAt = t + 2.2 + Math.random() * 3 }
    S.blink = Math.max(0, S.blink - dt * 7)
    if (eyes.current) eyes.current.scale.y = 1 - Math.sin(S.blink * Math.PI) * 0.92

    // expressions: brows lift while waving / talking
    const lift = S.wave * 0.025 + (talking ? 0.015 : 0)
    if (browL.current) { browL.current.position.y = 0.165 + lift; browL.current.rotation.z = -0.22 - S.wave * 0.12 }
    if (browR.current) { browR.current.position.y = 0.165 + lift; browR.current.rotation.z = 0.22 + S.wave * 0.12 }
    const open = talking ? 0.35 + Math.abs(Math.sin(t * 11)) * 0.65 : 0.28 + S.wave * 0.35
    if (mouth.current) mouth.current.scale.y = damp(mouth.current.scale.y, open, 12, dt)
    if (jaw.current) jaw.current.position.y = -mouth.current!.scale.y * 0.02

    // hat secondary motion
    if (hat.current) {
      hat.current.rotation.z = -S.headYaw * 0.25 + Math.sin(t * 1.3) * 0.04
      hat.current.rotation.x = -S.pitch * 0.4
    }

    // right arm: rest ↔ wave
    const w = S.wave
    if (rShoulder.current) {
      rShoulder.current.rotation.z = THREE.MathUtils.lerp(-0.28, -2.55, w) + Math.sin(t * 1.3) * 0.02
      rShoulder.current.rotation.x = THREE.MathUtils.lerp(0.05, -0.35, w)
    }
    if (rElbow.current) rElbow.current.rotation.z = THREE.MathUtils.lerp(0.18, 0.45 + Math.sin(t * 7.5) * 0.45, w)
    if (rHand.current) rHand.current.rotation.y = w * 0.6

    // left arm: holds the gift, bobbing gently
    if (lShoulder.current) {
      lShoulder.current.rotation.x = -0.95 + Math.sin(t * 1.7) * 0.02
      lShoulder.current.rotation.z = 0.32
    }
    if (lElbow.current) lElbow.current.rotation.x = -0.75
    giftOpen.current = damp(giftOpen.current, c.giftOpen, 3, dt)
  })

  const poke = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onPoke?.() }

  const arm = (side: 1 | -1) => {
    const isRight = side === -1
    return (
      <group ref={isRight ? rShoulder : lShoulder} position={[0.43 * side, 1.31, 0]}>
        <mesh castShadow material={mats.velvet} position={[0, -0.17, 0]}>
          <capsuleGeometry args={[0.115, 0.24, 6, s(18)]} />
        </mesh>
        <group ref={isRight ? rElbow : lElbow} position={[0, -0.36, 0]}>
          <mesh castShadow material={mats.velvet} position={[0, -0.13, 0]}>
            <capsuleGeometry args={[0.103, 0.2, 6, s(18)]} />
          </mesh>
          <mesh geometry={geo.cuff} material={mats.fur} position={[0, -0.29, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <mesh geometry={geo.goldBand} material={mats.embroidery} position={[0, -0.225, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.108, 0.108, 1]} />
          <group ref={isRight ? rHand : undefined} position={[0, -0.39, 0]}>
            <mesh castShadow material={mats.glove} scale={[1, 1.12, 0.78]}>
              <sphereGeometry args={[0.1, s(22), s(16)]} />
            </mesh>
            <mesh castShadow material={mats.glove} position={[0.075 * -side, 0.02, 0.03]} rotation={[0, 0, 0.6 * side]}>
              <capsuleGeometry args={[0.034, 0.06, 4, 10]} />
            </mesh>
          </group>
        </group>
      </group>
    )
  }

  return (
    <group {...rest}>
      <group ref={root} onClick={poke} onPointerOver={() => (document.body.style.cursor = onPoke ? 'pointer' : '')} onPointerOut={() => (document.body.style.cursor = '')}>
        {/* legs + boots */}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[0.2 * sd, 0, 0]}>
            <mesh castShadow material={mats.velvetDark} position={[0, 0.4, 0]}>
              <cylinderGeometry args={[0.14, 0.15, 0.34, s(20)]} />
            </mesh>
            <mesh geometry={geo.pantCuff} material={mats.fur} position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} />
            <mesh castShadow material={mats.boot} position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.135, 0.14, 0.18, s(20)]} />
            </mesh>
            <mesh castShadow material={mats.boot} position={[0, 0.075, 0.07]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1, 0.75]}>
              <capsuleGeometry args={[0.13, 0.16, 6, s(18)]} />
            </mesh>
          </group>
        ))}

        <group ref={torso}>
          <mesh castShadow receiveShadow geometry={geo.body} material={mats.velvet} />
          <mesh geometry={geo.coatTrim} material={mats.fur} position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 1.06, 1]} />
          <mesh geometry={geo.goldBand} material={mats.embroidery} position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.54, 0.54, 1]} />
          <mesh geometry={geo.stripe} material={mats.fur} position={[0, 1.0, 0.555]} rotation={[-0.16, 0, 0]} scale={[1, 1, 0.5]} />
          {/* belt + gold buckle */}
          <mesh castShadow material={mats.belt} position={[0, 0.84, 0]}>
            <cylinderGeometry args={[0.592, 0.592, 0.13, s(56)]} />
          </mesh>
          <mesh geometry={geo.buckle} material={mats.gold} position={[0, 0.84, 0.6]} rotation={[0, 0, Math.PI / 4]} scale={[1.15, 1, 1]} />
          {/* shoulders fur collar */}
          <mesh material={mats.fur} position={[0, 1.42, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.07, s(12), s(40)]} />
          </mesh>

          {arm(-1)}
          {arm(1)}

          {/* gift held in front */}
          <GiftBox mats={mats} openRef={giftOpen} variant="gold" glow scale={0.36} position={[0.2, 0.86, 0.74]} rotation={[0.05, -0.35, 0]} />

          {/* head */}
          <group ref={head} position={[0, 1.66, 0.03]}>
            <mesh castShadow material={mats.skin}>
              <sphereGeometry args={[0.3, s(40), s(32)]} />
            </mesh>
            {/* hair */}
            <mesh geometry={geo.hair} material={mats.beard} position={[-0.25, -0.02, -0.06]} />
            <mesh geometry={geo.hair} material={mats.beard} position={[0.25, -0.02, -0.06]} />
            <mesh geometry={geo.hair} material={mats.beard} position={[0, 0.0, -0.2]} scale={1.6} />
            {[[-0.3, -0.1, 0.02], [0.3, -0.1, 0.02], [-0.29, 0.05, -0.08], [0.29, 0.05, -0.08], [-0.24, -0.18, 0.08], [0.24, -0.18, 0.08]].map((p, i) => (
              <mesh key={i} geometry={geo.curl} material={mats.beard} position={p as [number, number, number]} />
            ))}
            {/* cheeks + nose */}
            <mesh material={mats.cheek} position={[-0.165, -0.045, 0.215]}><sphereGeometry args={[0.072, 16, 12]} /></mesh>
            <mesh material={mats.cheek} position={[0.165, -0.045, 0.215]}><sphereGeometry args={[0.072, 16, 12]} /></mesh>
            <mesh castShadow material={mats.nose} position={[0, -0.015, 0.305]}><sphereGeometry args={[0.068, 20, 16]} /></mesh>
            {/* eyes */}
            <group ref={eyes} position={[0, 0.065, 0]}>
              {[-1, 1].map((sd) => (
                <group key={sd} position={[0.105 * sd, 0, 0.262]}>
                  <mesh material={mats.eyeWhite} scale={[1, 1.15, 0.6]}><sphereGeometry args={[0.058, 20, 16]} /></mesh>
                </group>
              ))}
              <group ref={pupils}>
                {[-1, 1].map((sd) => (
                  <group key={sd} position={[0.105 * sd, -0.004, 0.293]}>
                    <mesh material={mats.pupil} scale={[1, 1.1, 0.7]}><sphereGeometry args={[0.034, 16, 12]} /></mesh>
                    <mesh material={mats.eyeWhite} position={[0.012, 0.014, 0.022]}><sphereGeometry args={[0.01, 8, 6]} /></mesh>
                  </group>
                ))}
              </group>
            </group>
            {/* gold spectacles */}
            <mesh geometry={geo.glassRing} material={mats.gold} position={[-0.105, 0.065, 0.315]} />
            <mesh geometry={geo.glassRing} material={mats.gold} position={[0.105, 0.065, 0.315]} />
            <mesh material={mats.gold} position={[0, 0.075, 0.32]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.006, 0.006, 0.07, 6]} />
            </mesh>
            {/* brows */}
            <mesh ref={browL} geometry={geo.brow} material={mats.beard} position={[-0.11, 0.165, 0.27]} rotation={[0, 0, -0.22]} />
            <mesh ref={browR} geometry={geo.brow} material={mats.beard} position={[0.11, 0.165, 0.27]} rotation={[0, 0, 0.22]} />
            {/* mouth */}
            <group ref={jaw}>
              <mesh ref={mouth} material={mats.mouth} position={[0, -0.15, 0.255]} scale={[1.25, 0.3, 0.5]}>
                <sphereGeometry args={[0.06, 20, 14]} />
              </mesh>
              <mesh material={mats.teeth} position={[0, -0.133, 0.282]} scale={[1, 0.32, 0.4]}><sphereGeometry args={[0.052, 16, 10]} /></mesh>
              <mesh material={mats.tongue} position={[0, -0.168, 0.278]} scale={[1, 0.35, 0.4]}><sphereGeometry args={[0.04, 14, 10]} /></mesh>
            </group>
            {/* beard */}
            <mesh geometry={geo.beardCore} material={mats.beard} position={[0, -0.24, 0.05]} scale={[1, 1.15, 0.82]} />
            <instancedMesh ref={beardRef} args={[geo.beardPuff, mats.beard, beardCount]} castShadow />
            {/* mustache */}
            <mesh geometry={geo.mustache} material={mats.beard} position={[-0.088, -0.085, 0.29]} rotation={[0, -0.25, 0.38]} scale={[1.3, 0.56, 0.62]} />
            <mesh geometry={geo.mustache} material={mats.beard} position={[0.088, -0.085, 0.29]} rotation={[0, 0.25, -0.38]} scale={[1.3, 0.56, 0.62]} />
            {/* hat */}
            <group position={[0, 0.16, -0.01]} rotation={[-0.12, 0, 0]}>
              <mesh geometry={geo.hatBand} material={mats.fur} rotation={[Math.PI / 2, 0, 0]} />
              <mesh geometry={geo.goldBand} material={mats.embroidery} position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.27, 0.27, 1]} />
              <group ref={hat}>
                <group rotation={[0, 2.5, 0]}>
                  <mesh castShadow geometry={geo.hatCone} material={mats.velvet} />
                  <mesh geometry={geo.pom} material={mats.fur} position={[0.5, 0.39, 0]} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}
