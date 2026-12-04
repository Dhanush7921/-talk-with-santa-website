import { RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { Mats } from './materials'

type Props = {
  mats: Mats
  /** 0 = closed, 1 = fully open. Read every frame from a ref so animation never re-renders React. */
  openRef?: MutableRefObject<number>
  variant?: 'red' | 'gold'
  glow?: boolean
} & ThreeElements['group']

/** Premium gift box: hinged lid, wrapped ribbons, looped bow and warm interior light. */
export function GiftBox({ mats, openRef, variant = 'red', glow = false, ...rest }: Props) {
  const lid = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  const halo = useRef<THREE.Sprite>(null)
  const body = variant === 'red' ? mats.giftRed : mats.giftGold
  const band = variant === 'red' ? mats.ribbon : mats.ribbonRed

  const haloMat = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    grd.addColorStop(0, 'rgba(255,236,170,1)'); grd.addColorStop(0.35, 'rgba(255,205,100,.55)'); grd.addColorStop(1, 'rgba(255,190,80,0)')
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128)
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
    return new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  }, [])
  const bowGeo = useMemo(() => new THREE.TorusGeometry(0.17, 0.052, 12, 32), [])
  const tailGeo = useMemo(() => new THREE.BoxGeometry(0.1, 0.32, 0.02), [])

  useEffect(() => () => { haloMat.map?.dispose(); haloMat.dispose(); bowGeo.dispose(); tailGeo.dispose() }, [haloMat, bowGeo, tailGeo])

  useFrame(() => {
    const o = THREE.MathUtils.clamp(openRef?.current ?? 0, 0, 1)
    if (lid.current) {
      lid.current.rotation.x = -o * 1.95
      lid.current.position.y = Math.sin(o * Math.PI) * 0.12
    }
    if (light.current) light.current.intensity = glow ? o * 3.2 : 0
    if (halo.current) {
      haloMat.opacity = glow ? o * 0.85 : 0
      halo.current.scale.setScalar(0.4 + o * 1.6)
    }
  })

  return (
    <group {...rest}>
      {/* box body */}
      <RoundedBox args={[1, 0.8, 1]} radius={0.05} smoothness={3} castShadow receiveShadow position={[0, 0.4, 0]} material={body} />
      {/* wrapped ribbons */}
      <mesh position={[0, 0.4, 0]} material={band}><boxGeometry args={[0.17, 0.805, 1.012]} /></mesh>
      <mesh position={[0, 0.4, 0]} material={band}><boxGeometry args={[1.012, 0.805, 0.17]} /></mesh>
      {/* inner glow */}
      <sprite ref={halo} position={[0, 1.05, 0]} material={haloMat} />
      <pointLight ref={light} position={[0, 1.1, 0]} color="#ffcf6a" intensity={0} distance={6} decay={1.6} />
      {/* hinged lid (pivot on back edge) */}
      <group position={[0, 0.8, -0.54]}>
        <group ref={lid} position={[0, 0, 0]}>
          <group position={[0, 0, 0.54]}>
            <RoundedBox args={[1.08, 0.2, 1.08]} radius={0.05} smoothness={3} castShadow position={[0, 0.1, 0]} material={body} />
            <mesh position={[0, 0.1, 0]} material={band}><boxGeometry args={[0.18, 0.205, 1.09]} /></mesh>
            <mesh position={[0, 0.1, 0]} material={band}><boxGeometry args={[1.09, 0.205, 0.18]} /></mesh>
            {/* bow */}
            <group position={[0, 0.24, 0]}>
              <mesh castShadow geometry={bowGeo} material={band} position={[-0.15, 0.08, 0]} rotation={[0.2, 0.5, 0.95]} scale={[1, 1, 0.9]} />
              <mesh castShadow geometry={bowGeo} material={band} position={[0.15, 0.08, 0]} rotation={[0.2, -0.5, -0.95]} scale={[1, 1, 0.9]} />
              <mesh material={band} position={[0, 0.04, 0]}><sphereGeometry args={[0.075, 16, 12]} /></mesh>
              <mesh geometry={tailGeo} material={band} position={[-0.1, -0.06, 0.18]} rotation={[1.2, 0, 0.5]} />
              <mesh geometry={tailGeo} material={band} position={[0.1, -0.06, 0.18]} rotation={[1.2, 0, -0.5]} />
            </group>
          </group>
        </group>
      </group>
    </group>
  )
}
