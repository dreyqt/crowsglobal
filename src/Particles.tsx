import { useEffect, useRef } from 'react'
import { reducedMotion } from './transitions'

type Spark = { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; size: number }

/** Embers drifting through a 3D space. Increasing `burst` fires an explosion of sparks from the middle. */
export default function Particles({ color = '#ffab52', count = 60, burst = 0, className = '' }: { color?: string; count?: number; burst?: number; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const tint = useRef(color)
  const sparks = useRef<Spark[]>([])
  tint.current = color

  useEffect(() => {
    if (!burst || reducedMotion()) return
    for (let i = 0; i < 190; i++) {
      const angle = Math.random() * Math.PI * 2
      const lift = Math.random() * 2 - 1
      const speed = 0.35 + Math.random() * 1.3
      const flat = Math.sqrt(1 - lift * lift)
      sparks.current.push({ x: 0, y: 0, z: 0.55, vx: Math.cos(angle) * flat * speed, vy: lift * speed, vz: Math.sin(angle) * flat * speed * 0.5, life: 1, size: 1.2 + Math.random() * 2.4 })
    }
  }, [burst])

  useEffect(() => {
    const element = canvas.current
    const g = element?.getContext('2d')
    if (!element || !g || reducedMotion()) return
    const view = element.closest<HTMLElement>('.look')
    const total = window.innerWidth < 700 ? Math.ceil(count / 2) : count
    const embers = Array.from({ length: total }, () => ({ x: Math.random() * 2 - 1, y: Math.random(), z: Math.random(), speed: 0.03 + Math.random() * 0.07, phase: Math.random() * 6 }))
    let width = 0
    let height = 0
    let frame = 0
    let previous = 0
    let time = 0
    let turn = 0
    const dot = (x: number, y: number, z: number, size: number, alpha: number) => {
      const scale = 1 / (0.45 + z)
      const px = width / 2 + (x * scale - turn * scale * 0.05) * width * 0.6
      const py = height / 2 + y * scale * height * 0.6
      g.globalAlpha = Math.max(0, Math.min(1, alpha))
      g.beginPath()
      g.arc(px, py, size * scale, 0, Math.PI * 2)
      g.fill()
    }
    const draw = (now: number) => {
      const step = previous ? Math.min(0.05, (now - previous) / 1000) : 0
      previous = now
      time += step
      turn += (Number(view?.style.getPropertyValue('--look-x') || 0) - turn) * Math.min(1, step * 4)
      g.clearRect(0, 0, width, height)
      g.fillStyle = tint.current
      for (const ember of embers) {
        const rise = (ember.y + time * ember.speed) % 1
        dot(ember.x + Math.sin(time * 0.6 + ember.phase) * 0.04, 1 - rise * 2, ember.z, 1 + ember.phase * 0.22, Math.sin(rise * Math.PI) * (0.5 + 0.4 * Math.sin(time * 3 + ember.phase)))
      }
      sparks.current = sparks.current.filter(spark => spark.life > 0)
      for (const spark of sparks.current) {
        const drag = Math.exp(-1.6 * step)
        spark.vx *= drag; spark.vz *= drag
        spark.vy = spark.vy * drag + 0.35 * step
        spark.x += spark.vx * step; spark.y += spark.vy * step
        spark.z = Math.max(-0.2, spark.z + spark.vz * step)
        spark.life -= step / 1.9
        dot(spark.x, spark.y, spark.z, spark.size, spark.life * 1.4)
      }
      frame = requestAnimationFrame(draw)
    }
    const sizes = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = element.clientWidth
      height = element.clientHeight
      element.width = width * ratio
      element.height = height * ratio
      g.setTransform(ratio, 0, 0, ratio, 0, 0)
    })
    sizes.observe(element)
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      previous = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    visible.observe(element)
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); visible.disconnect() }
  }, [count])

  return <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${className}`}/>
}
