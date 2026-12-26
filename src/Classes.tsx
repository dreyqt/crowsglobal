import { useState, type CSSProperties } from 'react'
import { familyIconImage, featuredWeaponByFamily, type ClassFamily } from './data'
import LazyVideo from './LazyVideo'
import Look from './Look'
import Particles from './Particles'
import { useSiteContent } from './site-content'
import TiltCard from './TiltCard'
import { Art, Eyebrow, Icon, familyIcon, SectionHead, shell, useText } from './ui'

// Stage lighting for each class family. Awakening always turns the lights gold.
const accents: Record<string, string> = { warrior: '#e0993f', swordman: '#e4513a', hunter: '#9dbb58', witch: '#8f86ff', gunner: '#3fc1b5' }
const awakeningAccent = '#ffc85c'

export default function Classes({initial=0}: {initial?:number}) {
  const t=useText()
  const {classes:families}=useSiteContent()
  const weaponIndexFor=(item:ClassFamily)=>Math.max(0,item.weapons.findIndex(path=>path.name===featuredWeaponByFamily[item.name]))
  const [family,setFamily]=useState(initial)
  const [weapon,setWeapon]=useState(()=>weaponIndexFor(families[initial] ?? families[0]))
  // Open on the fourth stage, the strongest look before Awakening.
  const [stage,setStage]=useState(3)
  const [side,setSide]=useState(1)
  const [burst,setBurst]=useState(0)
  const current=families[family] ?? families[0]
  const path=current.weapons[weapon] ?? current.weapons[0]
  const awakening=path.stages.length-1
  const awakened=stage===awakening
  const accent=awakened?awakeningAccent:accents[current.art] ?? '#d2af72'
  const video=path.stageCharacterVideos?.[stage]
  const still=path.stageCharacterImages?.[stage]
  function changeFamily(index:number) {
    if(index===family)return
    setSide(index>family?1:-1);setFamily(index);setWeapon(weaponIndexFor(families[index] ?? families[0]))
    if(awakened)setStage(3)
  }
  function changeWeapon(index:number) {
    if(index===weapon)return
    setSide(index>weapon?1:-1);setWeapon(index)
    if(awakened)setStage(3)
  }
  function changeStage(index:number) {
    if(index===stage)return
    setSide(index>stage?1:-1);setStage(index)
    if(index===awakening)setBurst(count=>count+1)
  }
  const choice=(selected:boolean)=>`border transition ${selected?'border-(--accent) bg-[color-mix(in_srgb,var(--accent)_16%,#0b0b0c)] text-ivory shadow-[0_0_26px_-8px_var(--accent)]':'border-line bg-black/45 text-muted hover:border-(--accent) hover:text-ivory'}`
  return <>
    <Look className="class-stage relative isolate overflow-hidden border-b border-line" style={{'--accent':accent,'--side':side} as CSSProperties}>
      <div className={`${shell} relative z-10 py-8 lg:py-10`}>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><Eyebrow>{t('The class compendium')}</Eyebrow><h1 className="mt-2 font-display text-3xl font-bold uppercase sm:text-4xl">{t('Choose your class')}</h1></div>
          <div role="group" aria-label={t('Class Family')} className="grid w-full grid-cols-5 gap-1.5 sm:gap-2 lg:w-auto">{families.map((f,i)=><button key={f.art} onClick={()=>changeFamily(i)} aria-pressed={i===family} aria-label={f.name} className={`grid min-h-16 place-content-center justify-items-center gap-1 px-1 py-2 lg:w-28 ${choice(i===family)}`}><Icon name={f.icon} custom={familyIcon(f.art)} asset={familyIconImage(f)} size={28}/><span lang="en" translate="no" className="font-display text-[9px] font-bold sm:text-xs sm:tracking-wider">{f.name}</span></button>)}</div>
        </div>
        <div className="mt-6 grid gap-x-6 gap-y-7 md:grid-cols-2 xl:grid-cols-[270px_minmax(0,1fr)_270px] xl:items-center">
          <div className="order-2 xl:order-none">
            <div key={current.art} className="animate-enter">
              <p className="text-sm font-semibold tracking-[.17em] text-(--accent) uppercase">{t(current.role)}</p>
              <h2 lang="en" translate="no" className="mt-2 font-display text-4xl font-extrabold">{current.name}</h2>
              <p className="mt-3 leading-7 text-[#d4ccc0]">{t(current.description)}</p>
            </div>
            <h3 className="mt-6 text-sm font-semibold tracking-[.17em] text-gold uppercase">{t('Weapon specialization')}</h3>
            <div role="group" aria-label={t('Weapons')} className="mt-3 grid gap-2">{current.weapons.map((w,i)=><button key={w.name} onClick={()=>changeWeapon(i)} aria-pressed={weapon===i} className={`flex min-h-14 items-center gap-3 px-4 py-2 text-left font-semibold ${choice(weapon===i)}`}><Icon name={w.icon} custom={`weapon:${current.art}:${w.name}`} asset={w.image} size={32}/><span lang="en" translate="no">{w.name}</span></button>)}</div>
          </div>
          <div className="stage-view relative h-[430px] sm:h-[560px] md:col-span-2 xl:col-span-1 xl:h-[640px]">
            <div aria-hidden="true" className="stage-rays"/>
            <div aria-hidden="true" className="stage-floor"><span/><span/><span/></div>
            <div className="stage-hero"><div key={`${path.name}-${stage}`} className={awakened?'stage-awaken':'stage-enter'}>
              {video?<LazyVideo src={video} poster={still} aria-label={`${path.stages[stage]} · ${current.name}`} className="size-full object-cover"/>:<Art name={current.art} image={still ?? current.image} alt={`${path.stages[stage]} · ${current.name}`} className="size-full object-cover"/>}
            </div></div>
            {awakened&&<div key={burst} aria-hidden="true" className="stage-flash"/>}
            <div key={path.stages[stage]} className="absolute inset-x-0 bottom-0 z-10 animate-enter text-center">
              <p lang="en" translate="no" className="text-xs font-semibold tracking-[.2em] text-(--accent) uppercase">{path.name}</p>
              <p lang="en" translate="no" className="mt-1 font-display text-2xl font-extrabold drop-shadow-[0_3px_10px_#000] sm:text-4xl">{path.stages[stage]}</p>
            </div>
          </div>
          <div className="order-1 xl:order-none">
            <h3 className="text-sm font-semibold tracking-[.17em] text-gold uppercase">{t('Progression')}</h3>
            <ol aria-label={t('Progression')} className="mt-3 grid gap-2">{path.stages.map((s,i)=><li key={i}><button onClick={()=>changeStage(i)} aria-pressed={stage===i} className={`flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left xl:min-h-18 ${choice(stage===i)}`}><Icon name={i===awakening?'spark':'chevron'} asset={path.stageImages?.[i]} size={40}/><span lang="en" translate="no" className="min-w-0 grow break-words font-semibold leading-tight">{s}</span><span aria-hidden="true" className="font-display text-xs">{['I','II','III','IV','V'][i]}</span></button></li>)}</ol>
          </div>
        </div>
      </div>
      <Particles color={accent} count={80} burst={burst}/>
    </Look>
    {!!path.skillPreviews?.length&&<section className={`${shell} py-10 sm:py-14`}>
      <SectionHead label={path.name} title="Skill Preview"/>
      <div className="grid gap-4 md:grid-cols-3">{path.skillPreviews.map((preview,index)=><TiltCard key={preview} wide><div className="overflow-hidden border border-line bg-black"><LazyVideo src={preview} aria-label={`${path.name} skill preview ${index+1}`} className="aspect-video size-full object-cover"/></div></TiltCard>)}</div>
    </section>}
  </>
}
