import { Sparkles } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'
import { deviceTier } from '../lib/device'
import { useTheme } from '../lib/theme'
import { GiftBox } from './GiftBox'
import { StudioLights, useMats } from './HeroScene'
import { globalInput } from './pointer'
import { SnowGround } from './Scenery'

/** Interactive 3D gift-box opening for the "Gifting Santa" section. */
export default function GiftScene({ open, reduced }: { open: MutableRefObject<number>; reduced: boolean }) {
  const mats = useMats()
  const lid = useRef(0)
  const group = useRef<THREE.Group>(null)
  const bow = useRef<THREE.Group>(null)
  const { gl, camera } = useThree()
  const [tier] = useState(deviceTier)
  const dark = useTheme() === 'dark'
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08 }, [gl])

  useFrame((st, dt) => {
    lid.current = THREE.MathUtils.damp(lid.current, open.current, reduced ? 50 : 2.4, dt)
    const t = st.clock.elapsedTime
    if (group.current) {
      group.current.rotation.y = reduced ? -0.5 : -0.5 + Math.sin(t * 0.35) * 0.35 + globalInput.x * 0.15
      group.current.position.y = reduced ? 0 : Math.sin(t * 1.2) * 0.03
    }
    if (bow.current) bow.current.scale.setScalar(1 + Math.sin(lid.current * Math.PI) * 0.08)
    const z = 5.6 - lid.current * 0.5
    camera.position.lerp(tmp.set(0, 2.0 + lid.current * 0.3, z), 1 - Math.exp(-dt * 2))
    camera.lookAt(0, 0.6 + lid.current * 0.2, 0)
  })

  return (
    <>
      <fog attach="fog" args={[dark ? '#0f1f3d' : '#fff3f5', 7, 18]} />
      <StudioLights shadows={tier === 'high'} />
      <SnowGround mats={mats} radius={12} />
      <group ref={group}>
        <group ref={bow}>
          <GiftBox mats={mats} openRef={lid} variant="red" glow scale={1} />
        </group>
        <GiftBox mats={mats} variant="gold" scale={0.45} position={[1.25, 0, 0.4]} rotation={[0, 0.6, 0]} />
        <GiftBox mats={mats} variant="red" scale={0.32} position={[-1.15, 0, 0.6]} rotation={[0, -0.4, 0]} />
      </group>
      {!reduced && <Sparkles count={tier === 'low' ? 25 : 60} scale={[2.2, 2.2, 2.2]} position={[0, 1.6, 0]} size={3.5} speed={0.5} color="#ffd36b" />}
    </>
  )
}
