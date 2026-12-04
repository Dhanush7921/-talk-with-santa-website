import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { deviceTier } from '../lib/device'
import { GiftBox } from './GiftBox'
import { StudioLights, useMats } from './HeroScene'
import { Santa, makeSantaCtl } from './Santa'
import { Forest, House, SnowGround, type TreeSpot } from './Scenery'
import { SnowPoints } from './Snow'

/** Values driven by the GSAP intro timeline (mutated, never re-rendered). */
export type IntroState = { camZ: number; camX: number; camY: number; gift: number; lid: number; santa: number; wave: number; light: number }
export const makeIntroState = (): IntroState => ({ camZ: 22, camX: -2.5, camY: 3.2, gift: 0, lid: 0, santa: 0, wave: 0, light: 0 })

const INTRO_BOX: [number, number, number] = [30, 20, 40]

export default function IntroScene({ s }: { s: MutableRefObject<IntroState> }) {
  const mats = useMats()
  const [tier] = useState(deviceTier)
  const { camera, gl } = useThree()
  const giftGroup = useRef<THREE.Group>(null)
  const santaGroup = useRef<THREE.Group>(null)
  const lid = useRef(0)
  const glow = useRef<THREE.PointLight>(null)
  const ctl = useRef({ ...makeSantaCtl(), autoWave: false, follow: false })

  useEffect(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1 }, [gl])

  const trees = useMemo<TreeSpot[]>(() => {
    const out: TreeSpot[] = []
    let seed = 3
    const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    for (let i = 0; i < (tier === 'low' ? 26 : 46); i++) {
      const side = i % 2 ? 1 : -1
      out.push({ x: side * (2.2 + r() * 7), z: 4 - r() * 24, s: 0.9 + r() * 1.1 })
    }
    return out
  }, [tier])

  useFrame((st) => {
    const v = s.current
    camera.position.set(v.camX, v.camY, v.camZ)
    camera.lookAt(0, 1 + v.santa * 0.2, -1)
    lid.current = v.lid
    if (giftGroup.current) {
      giftGroup.current.scale.setScalar(Math.max(0.0001, v.gift) * 0.9)
      giftGroup.current.rotation.y = (1 - v.gift) * 2.5 + Math.sin(st.clock.elapsedTime * 0.8) * 0.05
    }
    if (santaGroup.current) {
      const e = v.santa
      santaGroup.current.scale.setScalar(Math.max(0.0001, e) * 0.62)
      santaGroup.current.position.y = 0.55 + e * 0.15
      santaGroup.current.visible = e > 0.01
    }
    if (v.wave > 0.5 && ctl.current.waveUntil < st.clock.elapsedTime) {
      ctl.current.waveUntil = st.clock.elapsedTime + 3
      ctl.current.talkUntil = st.clock.elapsedTime + 1.2
    }
    if (glow.current) glow.current.intensity = v.light * 14
  })

  return (
    <>
      <color attach="background" args={['#fff6f8']} />
      <fog attach="fog" args={['#fff3f6', 6, 30]} />
      <StudioLights shadows={false} />
      <SnowGround mats={mats} radius={40} />
      <Forest mats={mats} trees={trees} />
      <House mats={mats} position={[-5, 0, -12]} rotation={[0, 0.6, 0]} scale={1.4} />
      <House mats={mats} position={[5.5, 0, -15]} rotation={[0, -0.5, 0]} scale={1.6} />
      <House mats={mats} position={[0.5, 0, -20]} scale={1.8} />
      <group position={[0, 0, -1]}>
        <group ref={giftGroup}>
          <GiftBox mats={mats} openRef={lid} variant="red" glow />
        </group>
        <pointLight ref={glow} position={[0, 1.6, 0.4]} color="#ffcf6a" intensity={0} distance={7} />
        <group ref={santaGroup}>
          <Santa mats={mats} ctl={ctl} detail={tier === 'low' ? 'low' : 'high'} />
        </group>
      </group>
      <SnowPoints count={tier === 'high' ? 1400 : 700} box={INTRO_BOX} cameraParallax={false} scrollParallax={false} />
    </>
  )
}
