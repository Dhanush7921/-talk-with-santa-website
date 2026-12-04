import { useEffect, useRef, useState } from 'react'

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export function useInView<T extends Element>(opts: IntersectionObserverInit & { once?: boolean } = {}) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)
  const { once = true, threshold = 0.15, rootMargin = '0px 0px -8% 0px' } = opts
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { const id = setTimeout(() => setInView(true)); return () => clearTimeout(id) }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); if (once) io.disconnect() }
      else if (!once) setInView(false)
    }, { threshold, rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [once, threshold, rootMargin])
  return [ref, inView] as const
}

/** Adds `.in-view` to every `.reveal`, `.ln`, `.sheen` element as it scrolls in. */
export function useGlobalReveal() {
  useEffect(() => {
    const els = () => document.querySelectorAll('.reveal:not(.in-view), .ln:not(.in-view), .sheen:not(.in-view), [data-reveal]:not(.in-view)')
    if (!('IntersectionObserver' in window)) { els().forEach((e) => e.classList.add('in-view')); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target) } })
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })
    const scan = () => els().forEach((e) => io.observe(e))
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}

export function usePageVisible() {
  const [visible, setVisible] = useState(() => typeof document === 'undefined' || !document.hidden)
  useEffect(() => {
    const on = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  return visible
}

/** True while a full-screen overlay (intro, lightbox) locks the page — used to pause background 3D. */
export function useOverlayOpen() {
  const [open, setOpen] = useState(() => typeof document !== 'undefined' && document.body.classList.contains('no-scroll'))
  useEffect(() => {
    const mo = new MutationObserver(() => setOpen(document.body.classList.contains('no-scroll')))
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] })
    return () => mo.disconnect()
  }, [])
  return open
}
