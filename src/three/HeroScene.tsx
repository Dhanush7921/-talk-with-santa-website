import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { deviceTier } from '../lib/device'
import { useTheme } from '../lib/theme'
import { GiftBox } from './GiftBox'
import { createMaterials, disposeMaterials, type Mats } from './materials'
import { bindGlobalInput, globalInput } from './pointer'
import { Santa, type SantaCtl } from './Santa'
import { Forest, House, SnowGround, type TreeSpot } from './Scenery'

export function useMats() {
  const mats = useMemo(() => createMaterials(), [])
  useEffect(() => () => disposeMaterials(mats), [mats])
  return mats
}

export function StudioLights({ shadows }: { shadows: boolean }) {
  const dark = useTheme() === 'dark'
  return (
    <>
      <hemisphereLight args={dark ? ['#7f9cd6', '#1b2a4a', 0.55] : ['#fff6f7', '#f1d6dc', 0.7]} />
      <directionalLight
        position={[3.5, 6, 4.5]} intensity={dark ? 1.25 : 2.1} color={dark ? '#cfdcff' : '#fff1e6'} castShadow={shadows}
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={4} shadow-camera-bottom={-1} shadow-bias={-0.0004} shadow-normalBias={0.02}
      />
      {/* warm rim + cool fill for cinematic separation */}
      <directionalLight position={[-4, 3, -3]} intensity={dark ? 2 : 1.4} color={dark ? '#5cf0c0' : '#ffc9a3'} />
      <pointLight position={[2.5, 2.2, 2.2]} intensity={dark ? 9 : 6} distance={8} color={dark ? '#ffc070' : '#ffd9c2'} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 4, 3]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#ffd6dc" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#ffe2b8" position={[5, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} />
        <Lightformer form="ring" intensity={1} color="#ffffff" position={[0, 2, -5]} scale={3} />
      </Environment>
    </>
  )
}

const HERO_TREES: TreeSpot[] = [
  { x: -2.6, z: -1.6, s: 1.15 }, { x: -3.6, z: -3.2, s: 1.4 }, { x: 2.9, z: -2.2, s: 1.25 },
  { x: 4.2, z: -4.2, s: 1.6 }, { x: -5.5, z: -6, s: 1.8 }, { x: 6.2, z: -7, s: 2 }, { x: 0.8, z: -8.5, s: 1.7 }, { x: -2, z: -9.5, s: 2.1 },
]

function Decor({ mats }: { mats: Mats }) {
  return (
    <group>
      <SnowGround mats={mats} />
      <Forest mats={mats} trees={HERO_TREES} />
      <House mats={mats} position={[-3.2, 0, -6.5]} rotation={[0, 0.5, 0]} scale={1.1} />
      <House mats={mats} position={[3.6, 0.1, -8.5]} rotation={[0, -0.4, 0]} scale={1.25} />
      <GiftBox mats={mats} variant="red" scale={0.34} position={[-0.95, 0, 0.55]} rotation={[0, 0.5, 0]} />
      <GiftBox mats={mats} variant="gold" scale={0.24} position={[-0.62, 0, 0.95]} rotation={[0, -0.3, 0]} />
      <GiftBox mats={mats} variant="red" scale={0.22} position={[0.95, 0, 0.75]} rotation={[0, -0.6, 0]} />
    </group>
  )
}

function CameraRig({ base, intro }: { base: THREE.Vector3; intro: MutableRefObject<number> }) {
  const { camera, size } = useThree()
  const target = useMemo(() => new THREE.Vector3(0, 1.08, 0), [])
  useFrame((_, dt) => {
    intro.current = Math.min(1, intro.current + dt * 0.55)
    const e = 1 - Math.pow(1 - intro.current, 3)
    const p = THREE.MathUtils.clamp(globalInput.scroll / Math.max(1, window.innerHeight), 0, 1.2)
    const narrow = size.width < 640
    const z = base.z + (1 - e) * 2.4 + p * 1.6 + (narrow ? 0.9 : 0)
    camera.position.x = THREE.MathUtils.damp(camera.position.x, base.x + p * 1.1 + globalInput.x * 0.18, 3, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, base.y + p * 0.5 + (1 - e) * 0.6, 3, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 3, dt)
    target.y = 1.08 + p * 0.25
    camera.lookAt(target)
  })
  return null
}

const HERO_CAM = new THREE.Vector3(0, 1.35, 7.2)

export default function HeroScene({ ctl, onPoke }: { ctl: MutableRefObject<SantaCtl>; onPoke: () => void }) {
  const mats = useMats()
  const [tier] = useState(deviceTier)
  const intro = useRef(0)
  const dark = useTheme() === 'dark'
  useEffect(bindGlobalInput, [])
  const { gl } = useThree()
  useEffect(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05 }, [gl])
  return (
    <>
      <fog attach="fog" args={[dark ? '#0f1f3d' : '#fff1f4', 9, 24]} />
      <StudioLights shadows={tier === 'high'} />
      <CameraRig base={HERO_CAM} intro={intro} />
      <Santa mats={mats} ctl={ctl} detail={tier === 'low' ? 'low' : 'high'} onPoke={onPoke} />
      <Decor mats={mats} />
    </>
  )
}
