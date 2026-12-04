/** Window-level pointer + scroll state shared by every 3D scene (no React re-renders). */
export const globalInput = { x: 0, y: 0, scroll: 0 }

let bound = false
export function bindGlobalInput() {
  if (bound || typeof window === 'undefined') return
  bound = true
  window.addEventListener('pointermove', (e) => {
    globalInput.x = (e.clientX / window.innerWidth) * 2 - 1
    globalInput.y = -((e.clientY / window.innerHeight) * 2 - 1)
  }, { passive: true })
  const onScroll = () => { globalInput.scroll = window.scrollY }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}
