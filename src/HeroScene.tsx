import { useEffect, useRef } from 'react'
import { useSiteContent } from './site-content'
import { Art } from './ui'

// How far each layer moves with the pointer (px) and how much it grows while scrolling away.
const depth = {
  background: { move: 6, zoom: 0.05 },
  sky: { move: 12, zoom: 0.12 },
  character: { move: 20, zoom: 0.3 },
  front: { move: 36, zoom: 0.6 },
}
type LayerName = keyof typeof depth
const layerNames = Object.keys(depth) as LayerName[]

type Ember = { x: number; y: number; speed: number; size: number; phase: number }
type Crow = { x: number; y: number; speed: number; size: number; phase: number }

const makeEmbers = (count: number, size: number): Ember[] => Array.from({ length: count }, () => ({
  x: Math.random(), y: Math.random(), speed: 0.03 + Math.random() * 0.06, size: size * (0.6 + Math.random()), phase: Math.random() * 6,
}))
const makeCrows = (count: number): Crow[] => Array.from({ length: count }, () => ({
  x: Math.random() * 1.4, y: 0.08 + Math.random() * 0.4, speed: 0.02 + Math.random() * 0.025, size: 8 + Math.random() * 15, phase: Math.random() * 6,
}))

function drawEmbers(g: CanvasRenderingContext2D, embers: Ember[], width: number, height: number, time: number, color: string) {
  g.fillStyle = color
  for (const ember of embers) {
    const y = 1 - ((ember.y + time * ember.speed) % 1)
    const x = ember.x * width + Math.sin(time * 0.8 + ember.phase) * 26
    g.globalAlpha = Math.min(1, y * 1.5) * (0.6 + 0.4 * Math.sin(time * 3 + ember.phase))
    g.beginPath()
    g.ellipse(x, y * height, ember.size * 0.7, ember.size * 1.3, 0.4, 0, Math.PI * 2)
    g.fill()
  }
  g.globalAlpha = 1
}

function drawCrow(g: CanvasRenderingContext2D, crow: Crow, width: number, height: number, time: number) {
  const flap = Math.sin(time * 7 + crow.phase) * 0.75
  g.save()
  g.translate((((crow.x + time * crow.speed) % 1.4) - 0.2) * width, (crow.y + Math.sin(time * 0.6 + crow.phase) * 0.02) * height)
  g.scale(crow.size, crow.size)
  g.fillStyle = '#09090a'
  // body, tail and near wing
  g.beginPath()
  g.moveTo(1, -0.05)
  g.quadraticCurveTo(0.6, -0.25, 0.3, -0.12)
  g.quadraticCurveTo(0.1, -0.5 * flap - 0.2, -0.35, -1.25 * flap)
  g.lineTo(-0.45, -0.95 * flap)
  g.lineTo(-0.65, -0.9 * flap)
  g.quadraticCurveTo(-0.35, -0.2, -0.3, 0)
  g.lineTo(-0.95, 0.02)
  g.lineTo(-0.85, 0.2)
  g.quadraticCurveTo(0, 0.32, 0.6, 0.08)
  g.closePath()
  g.fill()
  // far wing
  g.beginPath()
  g.moveTo(0.3, -0.05)
  g.quadraticCurveTo(0.5, -0.5 * flap, 0.3, -1.1 * flap)
  g.lineTo(0.1, -0.8 * flap)
  g.lineTo(-0.15, 0.05)
  g.fill()
  g.restore()
}

function LayeredScene() {
  const root = useRef<HTMLDivElement>(null)
  const layers = useRef<Partial<Record<LayerName, HTMLDivElement | null>>>({})
  const backCanvas = useRef<HTMLCanvasElement>(null)
  const frontCanvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = root.current
    const section = element?.parentElement
    const back = backCanvas.current?.getContext('2d')
    const front = frontCanvas.current?.getContext('2d')
    if (!element || !section || !back || !front) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const small = window.innerWidth < 700
    const strength = small ? 0.55 : 1
    const crows = makeCrows(small ? 4 : 7)
    const backEmbers = makeEmbers(small ? 25 : 55, 1.4)
    const frontEmbers = makeEmbers(small ? 8 : 18, 3)
    let width = 0
    let height = 0
    let frame = 0
    let previous = 0
    let time = 10
    let lastPointer = -Infinity
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }

    const resize = () => {
      width = back.canvas.clientWidth
      height = back.canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      for (const g of [back, front]) {
        g.canvas.width = width * ratio
        g.canvas.height = height * ratio
        g.setTransform(ratio, 0, 0, ratio, 0, 0)
      }
    }
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const box = section.getBoundingClientRect()
      target.x = ((event.clientX - box.left) / box.width) * 2 - 1
      target.y = ((event.clientY - box.top) / box.height) * 2 - 1
      lastPointer = performance.now()
    }
    const draw = (now: number) => {
      const step = previous ? Math.min(0.05, (now - previous) / 1000) : 0
      previous = now
      time += step
      // Drift gently when nobody is moving the pointer, and on phones.
      if (now - lastPointer > 2500) {
        target.x = Math.sin(time * 0.5) * 0.6
        target.y = Math.cos(time * 0.4) * 0.4
      }
      const ease = 1 - Math.exp(-4 * step)
      current.x += (target.x - current.x) * ease
      current.y += (target.y - current.y) * ease
      const scroll = Math.min(1, Math.max(0, window.scrollY / section.clientHeight))
      for (const name of layerNames) {
        const layer = layers.current[name]
        const { move, zoom } = depth[name]
        if (layer) layer.style.transform = `translate3d(${-current.x * move * strength}px,${-current.y * move * 0.5 * strength}px,0) scale(${1 + scroll * zoom})`
      }
      back.clearRect(0, 0, width, height)
      for (const crow of crows) drawCrow(back, crow, width, height, time)
      drawEmbers(back, backEmbers, width, height, time, '#ffb060')
      front.clearRect(0, 0, width, height)
      drawEmbers(front, frontEmbers, width, height, time, '#ff9340')
      frame = requestAnimationFrame(draw)
    }

    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(element)
    // Stop all work while the hero is off screen.
    const viewObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      previous = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    viewObserver.observe(element)
    section.addEventListener('pointermove', onPointer)
    return () => {
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      viewObserver.disconnect()
      section.removeEventListener('pointermove', onPointer)
    }
  }, [])

  const layer = (name: LayerName) => (node: HTMLDivElement | null) => { layers.current[name] = node }
  return <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-30 overflow-hidden bg-ink">
    <div ref={layer('background')} className="hero-layer">
      <img src="/art/hero-background.webp" alt="" className="hero-frame"/>
    </div>
    <div ref={layer('sky')} className="hero-layer"><canvas ref={backCanvas} className="size-full"/></div>
    <div ref={layer('character')} className="hero-layer">
      <div className="hero-frame hero-breathe">
        <img src="/art/hero-character.webp" alt="" className="size-full max-w-none"/>
        <span className="hero-eye left-[73.4%] top-[22.3%]"/>
        <span className="hero-eye left-[80%] top-[20.5%]"/>
        <span className="hero-sword"/>
      </div>
    </div>
    <div ref={layer('front')} className="hero-layer">
      <span className="hero-fog"/><span className="hero-fog hero-fog-far"/>
      <canvas ref={frontCanvas} className="absolute inset-0 size-full"/>
    </div>
  </div>
}

export default function HeroScene() {
  const { siteImages } = useSiteContent()
  // Artwork uploaded in the admin dashboard is a single flat image, so show it as before.
  if (siteImages.hero) return <Art name="hero" className="absolute inset-0 -z-30 size-full object-cover object-[62%_25%] md:object-[center_17%]"/>
  return <LayeredScene/>
}
