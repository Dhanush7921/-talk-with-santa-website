import { useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'tws-theme'
const listeners = new Set<() => void>()

export function getTheme(): Theme {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function setTheme(t: Theme) {
  const root = document.documentElement
  root.classList.add('theme-switching')
  root.classList.toggle('dark', t === 'dark')
  root.dataset.theme = t
  try { localStorage.setItem(KEY, t) } catch { /* private mode */ }
  listeners.forEach((l) => l())
  window.setTimeout(() => root.classList.remove('theme-switching'), 700)
}

export function useTheme(): Theme {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, getTheme, () => 'light')
}
