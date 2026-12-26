import { useEffect, useRef, useState, type ReactNode } from 'react'
import LazyVideo from './LazyVideo'
import Look from './Look'
import Particles from './Particles'
import { useSiteContent } from './site-content'
import { reducedMotion } from './transitions'
import { Icon, primary, useText } from './ui'

const slideTime = 7000

function Arrow({ back = false }: { back?: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" className={`size-11 ${back ? '-scale-x-100' : ''}`}>
    <path d="M26 8 40 24 26 40M20 14l9 10-9 10M4 24h24"/><path d="m15 18 2 5 5 1-5 1-2 5-2-5-5-1 5-1Z" fill="currentColor" stroke="none"/>
  </svg>
}

/** A small "?" that names the source of the scene on show. Opens on hover, focus or tap. */
function Credit({ source }: { source: string }) {
  const t = useText()
  const [open, setOpen] = useState(false)
  return <div className="group absolute top-3 right-3 z-20 md:top-auto md:right-6 md:bottom-4" onMouseLeave={() => setOpen(false)}
    onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>
    <button type="button" aria-label={t('Credits')} aria-expanded={open} aria-describedby="feature-credit" onClick={() => setOpen(!open)} onBlur={() => setOpen(false)} className="grid size-11 place-items-center">
      <span className="grid size-6 place-items-center rounded-full border border-[#e9cb92]/60 bg-black/50 text-xs font-bold text-[#e9cb92] opacity-80 transition group-hover:border-gold group-hover:opacity-100">?</span>
    </button>
    <div id="feature-credit" role="tooltip" className={`absolute top-full right-0 w-60 border border-line bg-[#0b0b0cf2] px-4 py-3 text-left transition duration-200 group-hover:visible group-hover:opacity-100 group-has-focus-visible:visible group-has-focus-visible:opacity-100 md:top-auto md:bottom-full ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}>
      <p className="text-[11px] font-semibold tracking-[.16em] text-gold uppercase">{t(source)}</p>
      <p className="mt-1 text-sm font-semibold text-ivory">NIGHT CROWS</p>
      <p className="mt-1 text-xs leading-5 text-muted">© WEMADE · MADNGINE<br/>{t('All rights belong to their respective owners.')}</p>
    </div>
  </div>
}

/** Full-width slider: a moving scene behind a centred title. Scenes move; the text only fades. */
export default function Features() {
  const t = useText()
  const { classes } = useSiteContent()
  const section = useRef<HTMLDivElement>(null)
  const swipe = useRef<number | null>(null)
  const [active, setActive] = useState(0)
  const [previous, setPrevious] = useState(0)
  const [playing, setPlaying] = useState(() => !reducedMotion())
  const [visible, setVisible] = useState(false)

  const awakened = classes.flatMap(family => {
    const weapon = family.weapons.at(-1)
    const video = weapon?.stageCharacterVideos?.[weapon.stages.length - 1]
    return video ? [{ video, poster: weapon.stageCharacterImages?.[weapon.stages.length - 1] }] : []
  })
  const slides: { title: string; body: string; cta: string; to: string; time?: number; source?: string; scene: (playing: boolean) => ReactNode }[] = [
    { title: 'World', time: 11000, body: 'Snowy peaks, deep caverns and quiet lakes. A vast world is waiting for you.', cta: 'Explore the game', to: '/game', scene: on => <LazyVideo src="/art/world.mp4" poster="/art/world.jpg" still={1} playing={on} className="feature-clip"/> },
    { title: 'Classes', time: 12800, body: 'Five class families. Twelve weapon paths. Discover every stage on the road to Awakening.', cta: 'Explore classes', to: '/classes', scene: on => <LazyVideo src="/art/classes.mp4" poster="/art/classes.jpg" still={0.8} playing={on} className="feature-clip"/> },
    { title: 'Combat', time: 10000, body: 'Every weapon fights in its own way. See the skills before you choose yours.', cta: 'Explore classes', to: '/classes', scene: on => <LazyVideo src="/art/combat.mp4" poster="/art/combat.jpg" still={1.2} playing={on} className="feature-clip"/> },
    ...(awakened.length ? [{ title: 'Awakening', source: 'Character art', body: 'Reach the final stage of your weapon and let its true form ignite.', cta: 'Explore classes', to: '/classes', scene: (on: boolean) => <div className="feature-awakening">{[awakened[0], awakened.at(-2)].map((item, index) => item && <LazyVideo key={index} src={item.video} poster={item.poster} playing={on}/>)}</div> }] : []),
    { title: 'World Bosses', time: 8600, body: 'Something ancient wakes beneath the forest. Do not face it alone.', cta: 'Explore the game', to: '/game', scene: on => <LazyVideo src="/art/bosses.mp4" poster="/art/bosses.jpg" still={6} playing={on} className="feature-clip"/> },
    { title: 'PvP', time: 7500, body: 'Steel against steel. Defeat your rivals and carve your name into the rankings.', cta: 'View full rankings', to: '/rankings/pvp', scene: on => <LazyVideo src="/art/pvp.mp4" poster="/art/pvp.jpg" still={3.3} playing={on} className="feature-clip"/> },
  ]
  const count = slides.length
  const show = (index: number) => {
    const next = (index + count) % count
    if (next === active) return
    setPrevious(active)
    setActive(next)
  }

  useEffect(() => {
    if (!section.current) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 })
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!playing || !visible) return
    const timer = setTimeout(() => { setPrevious(active); setActive((active + 1) % count) }, slides[active].time ?? slideTime)
    return () => clearTimeout(timer)
  }, [active, playing, visible, count])

  const arrow = 'absolute z-20 grid size-14 place-items-center text-[#e9cb92] opacity-80 transition hover:scale-110 hover:opacity-100 active:scale-95 max-md:bottom-3 md:top-1/2 md:-mt-7'
  return <Look aria-label={t('Game features')} className="border-t border-line">
    <div ref={section} className="relative isolate h-[620px] touch-pan-y overflow-hidden bg-black md:h-[min(780px,88vh)] md:min-h-[540px]"
      onPointerDown={event => { swipe.current = event.pointerType === 'mouse' ? null : event.clientX }}
      onPointerCancel={() => { swipe.current = null }}
      onPointerUp={event => {
        const distance = swipe.current === null ? 0 : event.clientX - swipe.current
        swipe.current = null
        if (Math.abs(distance) > 50) show(active + (distance < 0 ? 1 : -1))
      }}>
      {slides.map((slide, index) => {
        const on = index === active
        // The next scene is mounted early so that it is already loaded when its turn comes.
        const mounted = on || index === previous || (visible && index === (active + 1) % count)
        return <div key={slide.title} aria-hidden="true" className={`feature-scene ${on ? 'feature-on' : ''}`}>{mounted && slide.scene(on)}</div>
      })}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_52%_44%_at_50%_48%,#000a,#0004_70%,#0001),linear-gradient(#0b0b0c,transparent_14%,transparent_80%,#0b0b0c)]"/>
      <Particles count={55} className="-z-10"/>
      <div className="grid h-full place-items-center px-6 pb-16 text-center md:px-24">
        {slides.map((slide, index) => <div key={slide.title} inert={index !== active} className={`feature-text ${index === active ? 'feature-on' : ''}`}>
          <h2 className="feature-title font-display text-[clamp(2.25rem,5.4vw,4.75rem)] font-extrabold uppercase">{t(slide.title)}</h2>
          <p className="mx-auto mt-4 max-w-lg text-balance text-base leading-7 text-ivory sm:text-lg sm:leading-8">{t(slide.body)}</p>
          <div className="mt-7"><a href={slide.to} className={`${primary} feature-button`}>{t(slide.cta)}</a></div>
        </div>)}
      </div>
      <Credit source={slides[active].source ?? 'Game footage'}/>
      <button type="button" aria-label={t('Previous')} onClick={() => show(active - 1)} className={`${arrow} left-2 md:left-6`}><Arrow back/></button>
      <button type="button" aria-label={t('Next')} onClick={() => show(active + 1)} className={`${arrow} right-2 md:right-6`}><Arrow/></button>
      <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-center">
        {slides.map((slide, index) => <button key={slide.title} type="button" aria-label={t(slide.title)} aria-current={index === active || undefined} onClick={() => show(index)} className="feature-marker"><span/></button>)}
        <button type="button" aria-label={t(playing ? 'Pause' : 'Play')} onClick={() => setPlaying(!playing)} className="grid size-11 place-items-center text-[#e9cb92] opacity-80 transition hover:opacity-100"><Icon name={playing ? 'pause' : 'play'} size={16}/></button>
      </div>
    </div>
  </Look>
}
