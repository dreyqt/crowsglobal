import type { CSSProperties } from 'react'
import { useState } from 'react'
import LazyVideo from './LazyVideo'
import Look from './Look'
import Particles from './Particles'
import { useSiteContent } from './site-content'
import { reducedMotion } from './transitions'
import { Icon, SectionHead, goldLink, shell, useText } from './ui'

// The most striking of each weapon's three clips.
const bestClip: Record<string, number> = { 'One-handed Sword': 2, 'Twin Sword': 2, Gauntlet: 2, Bow: 1, Staff: 1, Wand: 1, Orb: 1 }

/** 3D carousel with one combat clip per weapon. It moves on when a clip ends, until paused. */
export default function Showcase() {
  const t = useText()
  const { classes } = useSiteContent()
  const clips = classes.flatMap((family, familyIndex) => family.weapons.flatMap(weapon => {
    const clip = weapon.skillPreviews?.[bestClip[weapon.name] ?? 0]
    return clip ? [{ clip, weapon: weapon.name, icon: weapon.image, family: family.name, familyIndex }] : []
  }))
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(() => !reducedMotion())
  if (!clips.length) return null
  const current = clips[active] ?? clips[0]
  const move = (step: number) => setActive(index => (index + step + clips.length) % clips.length)
  const arrow = 'grid size-12 place-items-center border border-[#766344] bg-black/60 text-gold transition hover:border-gold hover:bg-[#2c251b]'
  return <Look aria-label={t('Combat showcase')} className="relative isolate overflow-hidden border-t border-line bg-[radial-gradient(ellipse_at_50%_60%,#3a1410_0%,#120a09_45%,#0b0b0c_75%)] py-12 sm:py-16">
    <div className={shell}><SectionHead label="Power in motion" title="Combat showcase"/></div>
    <div className="reel">
      {clips.map((item, index) => {
        let offset = index - active
        if (offset > clips.length / 2) offset -= clips.length
        if (offset < -clips.length / 2) offset += clips.length
        const near = Math.abs(offset) <= 2
        return <div key={item.clip} aria-hidden={offset !== 0} onClick={() => { if (offset) setActive(index) }} className={`reel-card ${offset ? 'cursor-pointer' : 'reel-active'}`}
          style={{ '--offset': offset, '--distance': Math.abs(offset), opacity: near ? 1 : 0, pointerEvents: near ? undefined : 'none', zIndex: 10 - Math.abs(offset) } as CSSProperties}>
          {near && <LazyVideo src={item.clip} still={1.4} loop={!playing || clips.length === 1} playing={offset === 0 && playing} onEnded={() => move(1)} aria-label={`${item.weapon} · ${item.family}`} className="size-full origin-[50%_62%] scale-120 object-cover"/>}
        </div>
      })}
    </div>
    <Particles count={50}/>
    <div className={`${shell} relative z-20 mt-6 flex flex-wrap items-center justify-between gap-4`}>
      <div key={current.clip} className="flex min-w-0 animate-enter items-center gap-4">
        {current.icon && <img src={current.icon} alt="" width={48} height={48}/>}
        <div><p lang="en" translate="no" className="font-display text-2xl font-bold sm:text-3xl">{current.weapon}</p>
          <a href={`/classes?family=${current.familyIndex}`} className={goldLink}><span lang="en" translate="no">{current.family}</span> · {t('Explore class')} <Icon name="arrow" size={15}/></a></div>
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-2 text-sm text-muted tabular-nums">{active + 1} / {clips.length}</span>
        <button type="button" aria-label={t('Previous')} onClick={() => move(-1)} className={arrow}><Icon name="left"/></button>
        <button type="button" aria-label={t(playing ? 'Pause' : 'Play')} onClick={() => setPlaying(!playing)} className={arrow}><Icon name={playing ? 'pause' : 'play'}/></button>
        <button type="button" aria-label={t('Next')} onClick={() => move(1)} className={arrow}><Icon name="arrow"/></button>
      </div>
    </div>
  </Look>
}
