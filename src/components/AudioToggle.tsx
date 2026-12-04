import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

/**
 * Optional background music — an ORIGINAL bell melody synthesised live with the
 * Web Audio API (no audio files, no licensed tracks). Muted by default; it only
 * starts after the visitor presses the toggle.
 */
const MELODY = [ // [semitones from A4, beats] — original composition
  [3, 1], [7, 1], [10, 1], [7, 1], [12, 2], [10, 1], [7, 1], [5, 2], [3, 1], [5, 1], [7, 2], [0, 2],
  [3, 1], [7, 1], [10, 1], [12, 1], [15, 2], [12, 1], [10, 1], [7, 2], [5, 1], [3, 1], [3, 4],
]
const BASS = [-21, -16, -14, -18]

function bell(ctx: AudioContext, out: AudioNode, freq: number, t: number, dur: number, vol: number) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(out)
  ;[[1, 1], [2.01, 0.35], [3.98, 0.12]].forEach(([mult, amp]) => {
    const o = ctx.createOscillator(), og = ctx.createGain()
    o.type = 'sine'; o.frequency.value = freq * mult; og.gain.value = amp
    o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.05)
  })
}

export default function AudioToggle() {
  const [on, setOn] = useState(false)
  const ctx = useRef<AudioContext | null>(null)
  const master = useRef<GainNode | null>(null)
  const timer = useRef<number>(0)
  const nextT = useRef(0)
  const step = useRef(0)

  const schedule = () => {
    const c = ctx.current!, m = master.current!
    const beat = 0.34
    while (nextT.current < c.currentTime + 1.2) {
      const [semi, beats] = MELODY[step.current % MELODY.length]
      const f = 440 * Math.pow(2, semi / 12)
      bell(c, m, f, nextT.current, beats * beat * 2.4, 0.16)
      if (step.current % 6 === 0) bell(c, m, 440 * Math.pow(2, BASS[(step.current / 6) % BASS.length | 0] / 12), nextT.current, 2.4, 0.09)
      nextT.current += beats * beat
      step.current++
    }
    timer.current = window.setTimeout(schedule, 300)
  }

  const toggle = async () => {
    if (!on) {
      if (!ctx.current) {
        const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        ctx.current = new C()
        master.current = ctx.current.createGain()
        master.current.gain.value = 0.5
        master.current.connect(ctx.current.destination)
      }
      await ctx.current.resume()
      nextT.current = ctx.current.currentTime + 0.1
      schedule()
      setOn(true)
    } else {
      window.clearTimeout(timer.current)
      await ctx.current?.suspend()
      setOn(false)
    }
  }

  useEffect(() => {
    const vis = () => { if (document.hidden && on) { window.clearTimeout(timer.current); ctx.current?.suspend(); setOn(false) } }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [on])
  useEffect(() => () => { window.clearTimeout(timer.current); ctx.current?.close() }, [])

  return (
    <button onClick={toggle} aria-pressed={on} aria-label={on ? 'Mute Christmas music' : 'Play Christmas music (original composition)'}
      className="glass fixed bottom-4 left-4 z-[46] hidden h-12 items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-royal transition hover:-translate-y-0.5 md:inline-flex">
      {on ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
      <span>{on ? 'Music on' : 'Music off'}</span>
    </button>
  )
}
