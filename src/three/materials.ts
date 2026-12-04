import * as THREE from 'three'

/** Deterministic 3D hash noise so duplicated seam vertices move identically. */
function hash3(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}
function vnoise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const xf = x - xi, yf = y - yi, zf = z - zi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf)
  const l = (a: number, b: number, t: number) => a + (b - a) * t
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz)
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  )
}

/** Displace a geometry along its normals with soft noise → fluffy fur / beard look. */
export function fluffify<T extends THREE.BufferGeometry>(geo: T, amount = 0.03, freq = 9): T {
  geo.computeVertexNormals()
  const p = geo.attributes.position as THREE.BufferAttribute
  const n = geo.attributes.normal as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const d = (vnoise(x * freq, y * freq, z * freq) * 0.7 + vnoise(x * freq * 2.3, y * freq * 2.3, z * freq * 2.3) * 0.3 - 0.35) * amount
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d)
  }
  p.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

export function createMaterials() {
  return {
    velvet: new THREE.MeshPhysicalMaterial({
      color: '#9e0f26', roughness: 0.68, metalness: 0,
      sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color('#ff6f86'), clearcoat: 0.08, clearcoatRoughness: 0.8,
    }),
    velvetDark: new THREE.MeshPhysicalMaterial({
      color: '#8d1024', roughness: 0.75, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff6b80'),
    }),
    fur: new THREE.MeshPhysicalMaterial({
      color: '#fbf6f0', roughness: 1, sheen: 1, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffffff'),
    }),
    beard: new THREE.MeshPhysicalMaterial({
      color: '#ffffff', roughness: 0.95, sheen: 0.8, sheenRoughness: 0.6, sheenColor: new THREE.Color('#fff4f6'),
    }),
    skin: new THREE.MeshPhysicalMaterial({
      color: '#f7c9ad', roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#ff9a8a'), clearcoat: 0.15, clearcoatRoughness: 0.6,
    }),
    cheek: new THREE.MeshPhysicalMaterial({ color: '#f38a86', roughness: 0.5, transparent: true, opacity: 0.9 }),
    teeth: new THREE.MeshPhysicalMaterial({ color: '#fffaf2', roughness: 0.25, clearcoat: 0.6 }),
    tongue: new THREE.MeshStandardMaterial({ color: '#d9506a', roughness: 0.5 }),
    embroidery: new THREE.MeshStandardMaterial({ color: '#e8c25e', roughness: 0.3, metalness: 0.9, emissive: '#3a2a00', emissiveIntensity: 0.25 }),
    nose: new THREE.MeshPhysicalMaterial({ color: '#f29a8c', roughness: 0.35, clearcoat: 0.6, sheen: 0.5, sheenColor: new THREE.Color('#ffb0a0') }),
    eyeWhite: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 1 }),
    pupil: new THREE.MeshPhysicalMaterial({ color: '#2a1810', roughness: 0.1, clearcoat: 1 }),
    mouth: new THREE.MeshStandardMaterial({ color: '#7a1b25', roughness: 0.6 }),
    boot: new THREE.MeshPhysicalMaterial({ color: '#1c1414', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.2 }),
    belt: new THREE.MeshPhysicalMaterial({ color: '#221615', roughness: 0.45, clearcoat: 0.6 }),
    gold: new THREE.MeshStandardMaterial({ color: '#e6c25a', roughness: 0.25, metalness: 0.8 }),
    glove: new THREE.MeshPhysicalMaterial({ color: '#fdfbf8', roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#ffffff') }),
    giftRed: new THREE.MeshPhysicalMaterial({ color: '#c81732', roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    giftGold: new THREE.MeshPhysicalMaterial({ color: '#f0c95c', roughness: 0.32, metalness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
    ribbon: new THREE.MeshPhysicalMaterial({ color: '#d4af37', roughness: 0.3, metalness: 0.7, sheen: 1, sheenColor: new THREE.Color('#fff1b8') }),
    ribbonRed: new THREE.MeshPhysicalMaterial({ color: '#b3112b', roughness: 0.35, sheen: 1, sheenColor: new THREE.Color('#ff8fa0') }),
    snow: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92 }),
    pine: new THREE.MeshStandardMaterial({ color: '#1f5c45', roughness: 0.85 }),
    pineDark: new THREE.MeshStandardMaterial({ color: '#174a37', roughness: 0.9 }),
    wood: new THREE.MeshStandardMaterial({ color: '#7a4a2e', roughness: 0.8 }),
    wall: new THREE.MeshStandardMaterial({ color: '#f3e1d2', roughness: 0.9 }),
    windowGlow: new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb340', emissiveIntensity: 1.6 }),
    ornamentRed: new THREE.MeshPhysicalMaterial({ color: '#d61f3c', roughness: 0.15, clearcoat: 1, emissive: '#5a0010', emissiveIntensity: 0.2 }),
    ornamentGold: new THREE.MeshStandardMaterial({ color: '#e7c35a', roughness: 0.18, metalness: 1, emissive: '#5a4300', emissiveIntensity: 0.25 }),
    lightBulb: new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd36b', emissiveIntensity: 2.2 }),
  }
}
export type Mats = ReturnType<typeof createMaterials>

export function disposeMaterials(m: Mats) {
  Object.values(m).forEach((mat) => mat.dispose())
}
