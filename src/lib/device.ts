let webglCache: boolean | null = null
let softwareGL = false

export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache
  try {
    if (new URLSearchParams(location.search).has('nowebgl')) return (webglCache = false)
    const c = document.createElement('canvas')
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null
    webglCache = !!gl
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).toLowerCase()
      softwareGL = /swiftshader|llvmpipe|software|basic render/.test(r)
    }
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webglCache = false
  }
  return webglCache
}

export type Tier = 'high' | 'mid' | 'low'

export function deviceTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency || 4
  const mem = nav.deviceMemory || 4
  const small = window.innerWidth < 768
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const forced = new URLSearchParams(location.search).get('quality')
  if (forced === 'high' || forced === 'mid' || forced === 'low') return forced
  hasWebGL()
  if (softwareGL || cores <= 2 || mem <= 2) return 'low'
  if (small || coarse || cores <= 4 || mem <= 4) return 'mid'
  return 'high'
}

export const maxDpr = (tier: Tier) => (tier === 'high' ? 1.75 : tier === 'mid' ? 1.5 : 1)
