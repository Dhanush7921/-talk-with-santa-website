import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { Mats } from './materials'

export type TreeSpot = { x: number; z: number; s: number; r?: number }

/**
 * Instanced snowy forest: 7 draw calls regardless of tree count.
 * Each tree = trunk + 3 pine tiers + 3 snow caps + optional ornaments.
 */
export function Forest({ mats, trees, ornaments = true }: { mats: Mats; trees: TreeSpot[]; ornaments?: boolean }) {
  const n = trees.length
  const refs = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const caps = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)]
  const trunk = useRef<THREE.InstancedMesh>(null)
  const orn = useRef<THREE.InstancedMesh>(null)
  const ornPer = 7

  const geos = useMemo(() => ({
    tier: [new THREE.ConeGeometry(0.85, 1.1, 9), new THREE.ConeGeometry(0.66, 0.95, 9), new THREE.ConeGeometry(0.45, 0.8, 9)],
    cap: [new THREE.ConeGeometry(0.5, 0.42, 9), new THREE.ConeGeometry(0.4, 0.38, 9), new THREE.ConeGeometry(0.3, 0.36, 9)],
    trunk: new THREE.CylinderGeometry(0.11, 0.14, 0.5, 7),
    orn: new THREE.SphereGeometry(0.065, 10, 8),
  }), [])
  useLayoutEffect(() => () => { geos.tier.forEach((g) => g.dispose()); geos.cap.forEach((g) => g.dispose()); geos.trunk.dispose(); geos.orn.dispose() }, [geos])

  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3()
    const tierY = [0.85, 1.45, 1.98], capY = [1.2, 1.78, 2.27]
    const col = new THREE.Color()
    trees.forEach((t, i) => {
      q.setFromEuler(e.set(0, t.r ?? i * 1.7, 0))
      sc.setScalar(t.s)
      for (let k = 0; k < 3; k++) {
        v.set(t.x, tierY[k] * t.s, t.z); m.compose(v, q, sc); refs[k].current?.setMatrixAt(i, m)
        v.set(t.x, capY[k] * t.s, t.z); m.compose(v, q, sc); caps[k].current?.setMatrixAt(i, m)
      }
      v.set(t.x, 0.25 * t.s, t.z); m.compose(v, q, sc); trunk.current?.setMatrixAt(i, m)
      if (orn.current) {
        for (let j = 0; j < ornPer; j++) {
          const a = j * 2.4 + i, h = 0.55 + (j / ornPer) * 1.45, rad = (0.82 - (h - 0.55) * 0.45) * t.s
          v.set(t.x + Math.cos(a) * rad, h * t.s, t.z + Math.sin(a) * rad)
          m.compose(v, q, sc.setScalar(t.s)); orn.current.setMatrixAt(i * ornPer + j, m)
          orn.current.setColorAt(i * ornPer + j, col.set(j % 3 === 0 ? '#e7c35a' : j % 3 === 1 ? '#d61f3c' : '#fff3c4'))
        }
      }
      sc.setScalar(1)
    })
    ;[...refs, ...caps, trunk, orn].forEach((r) => {
      if (!r.current) return
      r.current.instanceMatrix.needsUpdate = true
      if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true
      r.current.computeBoundingSphere()
    })
  }, [trees]) // eslint-disable-line react-hooks/exhaustive-deps -- refs are stable

  return (
    <group>
      {geos.tier.map((g, k) => <instancedMesh key={`t${k}`} ref={refs[k]} args={[g, k === 1 ? mats.pineDark : mats.pine, n]} castShadow receiveShadow />)}
      {geos.cap.map((g, k) => <instancedMesh key={`c${k}`} ref={caps[k]} args={[g, mats.snow, n]} />)}
      <instancedMesh ref={trunk} args={[geos.trunk, mats.wood, n]} />
      {ornaments && <instancedMesh ref={orn} args={[geos.orn, mats.ornamentRed, n * ornPer]} />}
    </group>
  )
}

/** Snow-covered cottage with glowing windows. */
export function House({ mats, ...rest }: { mats: Mats } & JSX_GroupProps) {
  const roof = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.85, 0.85, 1.6, 3, 1)
    g.rotateZ(Math.PI / 2)
    return g
  }, [])
  useLayoutEffect(() => () => roof.dispose(), [roof])
  return (
    <group {...rest}>
      <mesh castShadow receiveShadow material={mats.wall} position={[0, 0.5, 0]}><boxGeometry args={[1.4, 1, 1.2]} /></mesh>
      <mesh castShadow geometry={roof} material={mats.velvetDark} position={[0, 1.38, 0]} scale={[1, 0.62, 1]} />
      <mesh geometry={roof} material={mats.snow} position={[0, 1.47, 0]} scale={[1.03, 0.56, 1.05]} />
      <mesh material={mats.windowGlow} position={[-0.35, 0.55, 0.605]}><planeGeometry args={[0.3, 0.32]} /></mesh>
      <mesh material={mats.windowGlow} position={[0.35, 0.55, 0.605]}><planeGeometry args={[0.3, 0.32]} /></mesh>
      <mesh material={mats.wood} position={[0, 0.3, 0.605]}><planeGeometry args={[0.3, 0.6]} /></mesh>
      <mesh material={mats.wall} position={[0.45, 1.75, -0.2]}><boxGeometry args={[0.2, 0.5, 0.2]} /></mesh>
    </group>
  )
}
type JSX_GroupProps = { position?: [number, number, number]; rotation?: [number, number, number]; scale?: number | [number, number, number] }

/** Rolling snow ground with soft hills. */
export function SnowGround({ mats, radius = 30 }: { mats: Mats; radius?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(radius * 2, radius * 2, 90, 90)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z)
      const hill = d > 3.5 ? (Math.sin(x * 0.45) * Math.cos(z * 0.38) * 0.35 + 0.2) * Math.min(1, (d - 3.5) / 4) : 0
      p.setY(i, hill)
    }
    g.computeVertexNormals()
    return g
  }, [radius])
  useLayoutEffect(() => () => geo.dispose(), [geo])
  return <mesh geometry={geo} material={mats.snow} receiveShadow />
}
