import { useContext, useEffect, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { AccountForm } from './Accounts'
import { RankingPreview } from './Rankings'
import Classes from './Classes'
import HeroScene from './HeroScene'
import TiltCard from './TiltCard'
import LazyVideo from './LazyVideo'
import Look from './Look'
import Features from './Features'
import Showcase from './Showcase'
import { familyIconImage, featuredWeaponByFamily, locales } from './data'
import Pages from './Pages'
import { isPublicUrl, readSiteContent, SiteContentContext, type SiteContent } from './site-content'
import { reducedMotion, smoothly } from './transitions'
import { Art, Eyebrow, Icon, IconPreferences, Locale, Logo, SectionHead, familyIcon, goldLink, primary, secondary, shell, useText } from './ui'

type NavLink = { name:string; to:string; icon:string }
type NavEntry = NavLink | { name:string; links:readonly NavLink[] }
const headerNav: readonly NavEntry[] = [
  {name:'About the Game',links:[{name:'Game',to:'/game',icon:'shield'},{name:'Guides',to:'/guides',icon:'spark'}]},
  {name:'Classes',to:'/classes',icon:'blades'},
  {name:'Ranking',links:[{name:'Level Ranking',to:'/rankings/level',icon:'target'},{name:'Growth Rate Ranking',to:'/rankings/growth-rate',icon:'spark'},{name:'PvP Ranking',to:'/rankings/pvp',icon:'flame'}]},
  {name:'News',links:[{name:'News',to:'/news',icon:'mail'},{name:'Events',to:'/events',icon:'calendar'}]},
  {name:'Support',to:'/support',icon:'user'},
]

function Header({path,locale,setLocale,onDownload}: {path:string;locale:string;setLocale:(s:string)=>void;onDownload:(showDetails:boolean)=>void}) {
  const [open,setOpen]=useState(false)
  const [popup,setPopup]=useState<string|null>(null)
  const [scrolled,setScrolled]=useState(()=>window.scrollY>0)
  const header=useRef<HTMLElement>(null)
  const mobileToggle=useRef<HTMLButtonElement>(null)
  const languageToggle=useRef<HTMLButtonElement>(null)
  const t=useText()
  const languages=popup==='language'
  const isHome=path==='/'
  const active=(to:string)=>path===to||(to!=='/'&&(path.startsWith(`${to}/`)||path.startsWith(`${to}?`)))
  const closePopup=(id:string)=>setPopup(current=>current===id?null:current)
  useEffect(()=>{
    const updateScroll=()=>setScrolled(window.scrollY>0)
    window.addEventListener('scroll',updateScroll,{passive:true})
    return ()=>window.removeEventListener('scroll',updateScroll)
  },[])
  useEffect(()=>{setOpen(false);setPopup(null)},[path])
  useEffect(()=>{
    const dismiss=(event:PointerEvent)=>{
      if(!(event.target instanceof Node)||header.current?.contains(event.target))return
      setOpen(false);setPopup(null)
    }
    document.addEventListener('pointerdown',dismiss)
    return ()=>document.removeEventListener('pointerdown',dismiss)
  },[])
  function renderNav(mobile:boolean) {
    const items: readonly NavEntry[]=mobile?[{name:'Home',to:'/',icon:'shield'},...headerNav]:headerNav
    const itemClass=mobile
      ? 'flex min-h-12 w-full items-center justify-between gap-2 border-b border-line px-3 py-2 text-start font-semibold'
      : 'relative flex h-full min-h-11 items-center gap-1.5 py-2 text-center font-semibold whitespace-nowrap uppercase transition hover:text-gold'
    const activeClass='text-gold min-[1100px]:after:absolute min-[1100px]:after:inset-x-0 min-[1100px]:after:bottom-0 min-[1100px]:after:h-px min-[1100px]:after:bg-gold'
    return items.map((item,index)=>{
      if('to' in item)return <a href={item.to} key={item.to} aria-current={active(item.to)?'page':undefined} onClick={()=>{setPopup(null);if(mobile){setOpen(false);if(path===item.to)mobileToggle.current?.focus()}}} className={`${itemClass} ${active(item.to)?activeClass:'text-muted hover:text-ivory'}`}><span>{t(item.name)}</span>{mobile&&<Icon name="chevron" size={15}/>}</a>
      const id=`${mobile?'mobile':'desktop'}-group-${index}`
      const expanded=popup===id
      const groupActive=item.links.some(({to})=>active(to))
      return <div key={id} className="relative"
        onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))closePopup(id)}}
        onKeyDown={e=>{if(e.key==='Escape'&&expanded){e.stopPropagation();closePopup(id);e.currentTarget.querySelector('button')?.focus()}}}>
        <button type="button" aria-expanded={expanded} aria-controls={id} onClick={()=>setPopup(expanded?null:id)} className={`${itemClass} ${groupActive?activeClass:expanded?'text-ivory':'text-muted'}`}>
          {t(item.name)}<Icon name="down" size={13} className={`text-gold transition-transform ${expanded?'rotate-180':''}`}/>
        </button>
        <ul id={id} hidden={!expanded} className={mobile?'unfold border-b border-line bg-panel px-2 py-1':'popup absolute top-full left-0 z-30 min-w-52 border border-[#625139] border-t-gold bg-panel p-1.5 shadow-xl'}>
          {item.links.map(link=><li key={link.to}><a href={link.to} aria-current={active(link.to)?'page':undefined} onClick={e=>{
            if(path===link.to){if(mobile)mobileToggle.current?.focus();else e.currentTarget.closest('ul')?.parentElement?.querySelector('button')?.focus()}
            setPopup(null);if(mobile)setOpen(false)
          }} className={`group flex min-h-11 items-center gap-3 px-3 py-2 font-medium hover:bg-[#292116] hover:text-ivory ${active(link.to)?'bg-[#292116] text-gold':'text-muted'}`}><span className="grow">{t(link.name)}</span></a></li>)}
        </ul>
      </div>
    })
  }
  return <header ref={header} className={`site-header ${isHome?'fixed inset-x-0 top-0':'sticky top-0'} z-50 border-b transition-colors duration-200 ${open||scrolled?'border-[#89714b38] bg-[#0c0c0d]':`border-transparent ${isHome?'bg-gradient-to-b from-black/85 to-transparent bg-origin-border':'bg-transparent'}`}`}>
    <div className={`${shell} flex min-h-[74px] items-center justify-between gap-4 max-[360px]:gap-2 max-[360px]:px-3`}>
      <Logo/>
      <nav aria-label={t('Navigation')} className="hidden items-stretch justify-center gap-[clamp(0.75rem,1.6vw,2.25rem)] self-stretch min-[1100px]:flex">{renderNav(false)}</nav>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="relative" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))closePopup('language')}} onKeyDown={e=>{if(e.key==='Escape'&&languages){closePopup('language');e.currentTarget.querySelector('button')?.focus()}}}>
          <button ref={languageToggle} type="button" aria-label={t('Select language')} aria-expanded={languages} aria-controls="header-languages" onClick={()=>setPopup(languages?null:'language')} className="flex min-h-11 items-center gap-1.5 px-1 text-sm font-semibold text-muted hover:text-gold"><Icon name="globe" size={16}/><span className="sm:hidden">{locale.slice(0,2).toUpperCase()}</span><span className="hidden sm:inline">{locales.find(([id])=>id===locale)?.[1] ?? 'EN'}</span><Icon name="down" size={12}/></button>
          <div id="header-languages" hidden={!languages} className="popup absolute top-full right-0 z-30 w-44 border border-line border-t-gold bg-panel p-1.5 shadow-xl">{locales.map(([id,label])=><button key={id} lang={id} aria-pressed={locale===id} onClick={()=>{smoothly(()=>{setLocale(id);closePopup('language')});languageToggle.current?.focus()}} className={`flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left hover:bg-[#292116] ${locale===id?'bg-[#292116] text-gold':'text-ivory'}`}><span>{label}</span>{locale===id&&<Icon name="check" size={15}/>}</button>)}</div>
        </div>
        <a href="/webshop" aria-label={t('Webshop')} title={t('Webshop')} className="grid size-11 place-items-center text-muted hover:text-gold"><Icon name="cart" size={20}/></a>
        <a href="/login" className="hidden min-h-11 items-center text-sm font-semibold text-ivory uppercase hover:text-gold sm:inline-flex">{t('Login')}</a>
        <button type="button" onClick={()=>onDownload(false)} className="hidden min-h-11 items-center border border-[#947a50] px-3 text-center text-sm font-bold text-gold uppercase hover:bg-gold hover:text-ink sm:inline-flex">{t('Download')}</button>
        <button ref={mobileToggle} type="button" className="grid size-11 place-items-center border border-line text-gold min-[1100px]:hidden" aria-label={t('Navigation')} aria-expanded={open} aria-controls="mobile-nav" onClick={()=>{setOpen(!open);setPopup(null)}}><Icon name={open?'close':'menu'}/></button>
      </div>
    </div>
    <nav hidden={!open} id="mobile-nav" aria-label={t('Navigation')} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);setPopup(null);mobileToggle.current?.focus()}}} className={`${shell} unfold border-t border-line py-3 min-[1100px]:hidden`}>
      {renderNav(true)}
      <div className="mt-3 flex flex-wrap gap-2 sm:hidden">
        <a href="/login" onClick={()=>{setOpen(false);setPopup(null);if(path==='/login')mobileToggle.current?.focus()}} className={secondary}>{t('Login')}</a>
        <button type="button" onClick={()=>{setOpen(false);setPopup(null);mobileToggle.current?.focus();onDownload(false)}} className={primary}>{t('Download')}</button>
      </div>
    </nav>
  </header>
}

function DownloadModal({open,onClose,notice,setNotice,downloadLinks,showDetails}: {open:boolean;onClose:()=>void;notice:string;setNotice:(message:string)=>void;downloadLinks:SiteContent['downloadLinks'];showDetails:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const t=useText()
  useEffect(()=>{
    const element=dialog.current
    if(!open||!element)return
    const previous=document.activeElement instanceof HTMLElement?document.activeElement:null
    element.showModal()
    return ()=>{element.close();previous?.focus()}
  },[open])
  return <dialog ref={dialog} aria-labelledby="download-title" onCancel={event=>{event.preventDefault();onClose()}} onClick={event=>{if(event.target===event.currentTarget)onClose()}} className="m-auto max-h-[90vh] w-[min(92vw,680px)] overflow-y-auto border border-[#766344] bg-[#111113] p-0 text-ivory shadow-2xl backdrop:bg-black/80">
    <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
      <div><Eyebrow>{t('Prepare for the realm')}</Eyebrow><h2 id="download-title" className="mt-2 font-display text-2xl font-bold uppercase">{t('Download')}</h2></div>
      <button type="button" onClick={onClose} aria-label={t('Close')} className="grid size-11 place-items-center text-gold hover:bg-[#292116]"><Icon name="close"/></button>
    </div>
    <div className="grid gap-3 p-5 sm:grid-cols-2 sm:p-7">
      {[
        {platform:'PC',icon:'monitor',label:'Download for PC',notice:'The official PC download is not available yet.',url:downloadLinks.pc},
        {platform:'Mobile',icon:'phone',label:'Download for Mobile',notice:'The official mobile download is not available yet.',url:downloadLinks.mobile},
      ].map(({platform,icon,label,notice:message,url})=><section key={platform} className="flex min-h-48 flex-col items-start border border-line bg-[#171719] p-5">
        <Icon name={icon} size={30} className="text-gold"/>
        <h3 className="mt-4 font-display text-xl font-bold uppercase">{t(platform)}</h3>
        <p className="mt-1 grow text-sm leading-6 text-muted">{t('Official download links will appear here when available.')}</p>
        {isPublicUrl(url)?<a href={url} target="_blank" rel="noreferrer" className={`${secondary} mt-4 w-full uppercase`}><Icon name="download" size={16}/>{t(label)}</a>:<button type="button" onClick={()=>setNotice(message)} className={`${secondary} mt-4 w-full uppercase`}><Icon name="download" size={16}/>{t(label)}</button>}
      </section>)}
      {notice&&<p role="status" className="text-sm text-gold sm:col-span-2">{t(notice)}</p>}
    </div>
    {showDetails&&<section className="border-t border-line px-5 py-5 sm:px-7">
      <h3 className="font-display text-lg font-bold">{t('System requirements')}</h3>
      <p className="mt-1 leading-6 text-muted">{t('Minimum and recommended hardware requirements are not yet published.')}</p>
      <h3 className="mt-5 font-display text-lg font-bold">{t('Installation instructions')}</h3>
      <p className="mt-1 leading-6 text-muted">{t('The official installation guide will be added with the client.')}</p>
      <a href="/support" onClick={onClose} className={`${goldLink} mt-2`}>{t('Installation issues')} <Icon name="arrow" size={16}/></a>
    </section>}
  </dialog>
}

const homeSlide = {kicker:'The call of the crows', first:'Stand tall.', last:'Conquer all.', body:'Gather your allies, unleash your power, and shape the fate of a world forged through war. Your destiny begins in CROWSA.', cta:'Register now'}
function Home({onDownload,onRegister,content}: {onDownload:(showDetails:boolean)=>void;onRegister:()=>void;content:SiteContent}) {
  const features=useRef<HTMLDivElement>(null)
  const [tours,setTours]=useState(0)
  // Restart the feature slider on its first slide, World, and glide down to it.
  const tour=()=>{setTours(count=>count+1);features.current?.scrollIntoView({behavior:reducedMotion()?'instant':'smooth'})}
  const t=useText()
  const locale=useContext(Locale)
  const item=homeSlide
  const newsAndEvents=[
    ...content.news.map(story=>({...story,folder:'news',kind:'News',displayDate:story.date??story.category})),
    ...content.events.map(story=>({...story,folder:'events',kind:'Event',displayDate:story.startsAt?new Date(story.startsAt).toLocaleDateString(locale):story.category})),
  ].slice(0,3)
  const rates=[
    ['EXPERIENCE RATE',content.rates.experience],
    ['WEAPON MASTERY',content.rates.weaponMastery],
    ['DROP RATE',content.rates.drop],
    ['GOLD RATE',content.rates.gold],
  ]
  return <>
    <section aria-label={t('Featured')} className="relative isolate overflow-hidden border-b border-[#695337]">
      <HeroScene/>
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(0deg,#0b0b0c_0%,#0b0708d9_45%,#0b07084d_66%,transparent_80%)] md:hidden"/>
      <div className="absolute inset-0 -z-20 hidden md:block bg-[linear-gradient(90deg,#08060699_0%,#0a060666_30%,#0a060626_52%,transparent_70%),linear-gradient(0deg,#0b0b0c_0%,#0b0b0c40_22%,transparent_50%)]"/>
      <div className={`${shell} relative flex min-h-[820px] flex-col justify-end pt-20 pb-36 md:justify-center md:pb-32 sm:min-h-[min(860px,92vh)]`}>
        <div>
          <div className="flex items-center gap-3 text-sm font-semibold tracking-[.22em] text-gold uppercase"><span aria-hidden="true" className="h-px w-9 bg-gold"/>{t(item.kicker)}</div>
          <h1 className="hero-extrude mt-6 max-w-[850px] font-display text-[clamp(2.25rem,5vw,5rem)] leading-[.99] font-extrabold tracking-[-.04em] uppercase"><span className="block text-ivory">{t(item.first)}</span><span className="mt-1 block text-gold">{t(item.last)}</span></h1>
          <p className="mt-6 max-w-[430px] text-base leading-7 text-[#d4ccc0]">{t(item.body)}</p>
          <div className="mt-8 flex flex-wrap gap-3"><button type="button" onClick={onRegister} className={`${primary} uppercase`}>{t(item.cta)}<Icon name="arrow" size={17}/></button><button type="button" onClick={()=>onDownload(true)} className={`${secondary} uppercase`}><Icon name="download" size={17}/>{t('Download game')}</button></div>
        </div>
        <div className="absolute inset-x-5 bottom-20 sm:inset-x-9 xl:inset-x-14"><button type="button" onClick={tour} aria-label={t('Discover the realm')} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold tracking-wider text-muted uppercase hover:text-gold"><Icon name="down" size={15}/> <span className="hidden min-[370px]:inline">{t('Discover the realm')}</span></button></div>
      </div>
    </section>
    <section aria-label="Server Rate" className="relative z-10">
      <div className={`${shell} -mt-14 pb-12`}>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {rates.map(([label,value])=><TiltCard key={label}><div className="slab relative border border-[#766344] p-4 sm:p-5"><div className="tilt-front"><p className="text-xs font-semibold tracking-[.16em] text-gold uppercase">{t(label)}</p><p className="mt-2 font-display text-2xl font-bold sm:text-3xl">{value||'TBA'}</p></div></div></TiltCard>)}
        </div>
      </div>
    </section>
    <div ref={features} className="scroll-mt-[74px]"><Features key={tours}/></div>
    <section className="border-y border-line bg-[#101011]">
      <div className={`${shell} py-12 sm:py-16`}><SectionHead label="The class compendium" title="Classes"><a className={goldLink} href="/classes">{t('Explore classes')} <Icon name="arrow" size={17}/></a></SectionHead>
      <div className="rise-3d grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{content.classes.map((f,i)=>{
        const weapon=f.weapons.find(item=>item.name===featuredWeaponByFamily[f.name])??f.weapons[0]
        const video=weapon?.stageCharacterVideos?.[weapon.stages.length-1]
        const poster=weapon?.stageCharacterImages?.[weapon.stages.length-1]??f.image
        return <TiltCard key={f.name}><div className="pop-card group"><a href={`/classes?family=${i}`} aria-label={f.name} className="relative isolate flex h-full min-h-[280px] items-end overflow-hidden border border-line p-3 transition hover:border-gold sm:min-h-[340px] sm:p-4">
          {video?<LazyVideo src={video} poster={poster} aria-label={`${f.name} class preview`} className="tilt-back absolute inset-0 -z-20 size-full scale-105 object-cover object-[center_35%] transition duration-500 group-hover:scale-112"/>:<Art name={f.art} image={f.image} alt="" className="tilt-back absolute inset-0 -z-20 size-full scale-105 object-cover object-[center_35%] transition duration-500 group-hover:scale-112"/>}
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/35 to-transparent"/>
          <div className="tilt-shine absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"/>
          <span className="tilt-front w-full"><span className="flex items-center justify-center gap-2 text-center"><Icon name={f.icon} custom={familyIcon(f.art)} asset={familyIconImage(f)} size={25} className="shrink-0 text-gold"/><span className="font-display text-base font-bold tracking-wider sm:text-lg">{f.name}</span></span><span lang="en" translate="no" className="mt-2 block text-center text-xs leading-5 text-[#d4ccc0]">{f.weapons.map(weapon=>weapon.name).join(' · ')}</span><span className="mt-3 flex items-center justify-center gap-1 text-xs font-semibold tracking-wider text-gold uppercase">{t('Explore class')}<Icon name="arrow" size={14}/></span></span>
        </a>{f.image&&<img src={f.image} alt="" loading="lazy" className="pop-hero"/>}</div></TiltCard>
      })}</div></div>
    </section>
    <Showcase/>
    <section id="latest" className={`${shell} rise-3d grid gap-8 py-12 sm:py-16 lg:grid-cols-2`}>
      <div className="flex min-w-0 flex-col lg:border-r lg:border-line lg:pr-8">
        <SectionHead label="The latest from the realm" title="News & Events"/>
        {newsAndEvents.length?<ul className="mb-4 grid gap-3">{newsAndEvents.map(item=><li key={`${item.folder}-${item.slug}`}><TiltCard wide><a href={`/${item.folder}/${item.slug}`} className="group grid min-h-24 grid-cols-[88px_1fr] overflow-hidden border border-line bg-panel transition hover:border-gold">
          <div className="overflow-hidden bg-[#26211c]">{item.image?<img src={item.image} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105"/>:<Art name={item.art} className="size-full object-cover transition duration-500 group-hover:scale-105"/>}</div>
          <div className="min-w-0 p-3"><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold tracking-wider text-gold uppercase">{t(item.kind)} · {t(item.category)}</span><time className="shrink-0 text-xs text-muted">{item.displayDate}</time></div><h3 className="mt-2 truncate font-display font-bold group-hover:text-gold">{t(item.title)}</h3><p className="mt-1 line-clamp-2 text-sm text-muted">{t(item.summary)}</p></div>
        </a></TiltCard></li>)}</ul>:<p className="border border-line bg-panel p-5 text-muted">{t('No news or events have been published yet.')}</p>}
        <a className={`${secondary} mt-auto self-start uppercase`} href="/news">{t('View all news')} <Icon name="arrow" size={16}/></a>
      </div>
      <RankingPreview/>
    </section>
    <Look className="relative isolate overflow-hidden border-y border-line">
      <Art name="community" className="[--shift:55%] absolute inset-0 -z-20 size-full object-cover object-[center_35%]"/>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/45 to-black/40"/>
      <div className={`${shell} flex flex-wrap items-center justify-between gap-6 py-12 sm:py-16`}>
        <div><Eyebrow>{t('Stand together')}</Eyebrow><h2 className="mt-3 font-display text-3xl font-bold uppercase sm:text-4xl">{t('Community')}</h2><p className="mt-3 max-w-xl leading-7 text-muted">{t('Join the CROWSA community on Discord.')}</p></div>
        {content.discordEnabled && isPublicUrl(content.discordUrl)?<a href={content.discordUrl} target="_blank" rel="noreferrer" className={`${primary} uppercase`}>{t('Join our Discord')}<Icon name="arrow" size={17}/></a>:<button type="button" disabled className={`${secondary} cursor-not-allowed opacity-70`}>{t('Discord link coming soon')}</button>}
      </div>
    </Look>
  </>
}
function Footer({content,onDownload,onRegister}: {content:SiteContent;onDownload:(showDetails:boolean)=>void;onRegister:()=>void}) {
  const t=useText()
  const groups=[
    {title:'GAME',links:[{label:'Download'},{label:'Classes',to:'/classes'},{label:'Events',to:'/events'},{label:'Rankings',to:'/rankings'}]},
    {title:'Account',links:[{label:'Create an Account',to:'/register'},{label:'Log in',to:'/login'},{label:'Forgot Password',to:'/forgot-password'}]},
    {title:'HELP',links:[{label:'Support',to:'/support'},{label:'FAQ',to:'/support'},{label:'Terms of Use',to:'/terms'},{label:'Privacy',to:'/privacy'}]},
  ]
  const discordEnabled=content.discordEnabled && isPublicUrl(content.discordUrl)
  return <footer className="bg-[#101011]">
    <div className={`${shell} grid gap-7 py-11 sm:grid-cols-2 md:grid-cols-[minmax(0,3fr)_repeat(3,minmax(0,1fr))] md:gap-5`}>
      <div>
        <Logo/>
        <p className="mt-4 max-w-xs leading-7 text-muted">{t('Prepare for an unforgiving world of conquest. Strengthen your character, unite your allies, and dominate the battlefield in CROWSA.')}</p>
        {discordEnabled?<a href={content.discordUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-8 w-fit items-center gap-1.5 border border-[#766344] px-2.5 py-1 text-[10px] font-semibold text-gold transition hover:border-gold hover:bg-[#2c251b]">{t('Join our Discord Community')}<Icon name="arrow" size={12}/></a>:<button type="button" disabled className="mt-4 inline-flex min-h-8 w-fit cursor-not-allowed items-center gap-1.5 border border-line px-2.5 py-1 text-[10px] font-semibold text-muted opacity-70">{t('Discord link coming soon')}</button>}
      </div>
      {groups.map(group=><nav key={group.title} aria-label={t(group.title)}><h2 className="font-display font-bold text-gold uppercase">{t(group.title)}</h2><ul className="mt-2">{group.links.map(link=><li key={link.label}>{link.label==='Download'?<button type="button" onClick={()=>onDownload(false)} className={`${goldLink} text-muted`}>{t(link.label)}</button>:link.label==='Create an Account'?<button type="button" onClick={onRegister} className={`${goldLink} text-muted`}>{t(link.label)}</button>:<a href={link.to} className={`${goldLink} text-muted`}>{t(link.label)}</a>}</li>)}</ul></nav>)}
    </div>
    <div className="border-t border-line"><div className={`${shell} flex flex-wrap items-center justify-between gap-x-5 py-3 text-muted`}><p>© {new Date().getFullYear()} CROWSA</p><p className="text-xs leading-5">{t('NIGHT CROWS footage and character art © WEMADE · MADNGINE. All rights belong to their respective owners.')}</p></div></div>
  </footer>
}

function SkipLink() {
  const t=useText()
  return <a href="#main" className="fixed top-2 left-2 z-50 -translate-y-24 bg-gold p-3 font-semibold text-ink focus:translate-y-0">{t('Skip to content')}</a>
}
export default function App() {
  const [location,setLocation]=useState(()=>window.location.pathname+window.location.search)
  const [siteContent]=useState(()=>readSiteContent().content)
  const [locale,setLocale]=useState<string>(()=>{try{const saved=localStorage.getItem('crows.locale');return saved==='pt-PT'?'pt-BR':locales.find(([id])=>saved===id)?.[0]??'en'}catch{return 'en'}})
  const [icons,setIcons]=useState<Record<string,string>>(()=>{try{return JSON.parse(localStorage.getItem('crows.icons') ?? '{}') ?? {}}catch{return {}}})
  function saveIcon(id:string,value:string) {
    const next={...icons}
    if(value)next[id]=value
    else delete next[id]
    try{localStorage.setItem('crows.icons',JSON.stringify(next))}catch{return false}
    setIcons(next)
    return true
  }
  const [session,setSession]=useState('')
  const [accountModalPath,setAccountModalPath]=useState<string|null>(null)
  const [downloadOpen,setDownloadOpen]=useState(false)
  const [downloadNotice,setDownloadNotice]=useState('')
  const [downloadDetails,setDownloadDetails]=useState(false)
  const path=location.split('?')[0].replace(/\/+$/,'') || '/'
  // Remember the scroll position of each history entry, because the browser would restore it before the new page is drawn.
  useEffect(()=>{
    const restore=()=>window.scrollTo({top:window.history.state?.scroll??0,behavior:'instant'})
    let timer=0
    const remember=()=>{clearTimeout(timer);timer=window.setTimeout(()=>window.history.replaceState({scroll:window.scrollY},''),120)}
    const back=()=>{
      clearTimeout(timer)
      smoothly(()=>{flushSync(()=>{setAccountModalPath(null);setLocation(window.location.pathname+window.location.search)});restore()},true)
    }
    window.history.scrollRestoration='manual'
    restore()
    window.addEventListener('scroll',remember,{passive:true})
    window.addEventListener('popstate',back)
    return()=>{clearTimeout(timer);window.removeEventListener('scroll',remember);window.removeEventListener('popstate',back)}
  },[])
  useEffect(()=>{
    if(!['/register','/login','/forgot-password'].includes(path))return
    setAccountModalPath(path)
    window.history.replaceState(null,'','/')
    setLocation('/')
  },[path])
  useEffect(()=>{document.documentElement.lang=locale;try{localStorage.setItem('crows.locale',locale)}catch{/* optional preferences */}},[locale])
  // Name the browser tab after the page heading.
  useEffect(()=>{
    const heading=path==='/'?'':document.querySelector('main h1')?.textContent
    document.title=heading?`${heading} · CROWSA`:'CROWSA'
  },[path,locale])
  function go(to:string) {
    if(['/register','/login','/forgot-password'].includes(to)){openAccount(to);return}
    if(to===location){
      if(accountModalPath)openAccount(null)
      window.scrollTo({top:0,behavior:reducedMotion()?'instant':'smooth'})
      return
    }
    window.history.replaceState({scroll:window.scrollY},'')
    window.history.pushState(null,'',to)
    smoothly(()=>{
      flushSync(()=>{setAccountModalPath(null);setLocation(to)})
      window.scrollTo({top:0,behavior:'instant'})
      document.querySelector<HTMLElement>('main')?.focus({preventScroll:true})
    },true)
  }
  // The dialog animates its own opening; switching form or closing cross-fades.
  function openAccount(to:string|null) {
    if(accountModalPath)smoothly(()=>setAccountModalPath(to))
    else setAccountModalPath(to)
  }
  function openRegister(){openAccount('/register')}
  function openDownload(showDetails:boolean) {setDownloadNotice('');setDownloadDetails(showDetails);setDownloadOpen(true)}
  function navigate(e:MouseEvent<HTMLDivElement>) {
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    const link=(e.target as HTMLElement).closest('a')
    const href=link?.getAttribute('href')
    if(!href?.startsWith('/')||href.startsWith('//')||link?.target||link?.hasAttribute('download'))return
    if(['/register','/login','/forgot-password'].includes(href)){e.preventDefault();openAccount(href);return}
    e.preventDefault();go(href)
  }
  return <SiteContentContext.Provider value={siteContent}><Locale.Provider value={locale}><IconPreferences.Provider value={{icons,save:saveIcon}}><div onClick={navigate}>
    <SkipLink/>
    <Header path={location} locale={locale} setLocale={setLocale} onDownload={openDownload}/>
    <DownloadModal open={downloadOpen} onClose={()=>setDownloadOpen(false)} notice={downloadNotice} setNotice={setDownloadNotice} downloadLinks={siteContent.downloadLinks} showDetails={downloadDetails}/>
    {accountModalPath&&<AccountForm key={accountModalPath} path={accountModalPath} setSession={setSession} go={go} modal onClose={()=>openAccount(null)}/>}
    <main id="main" tabIndex={-1} className="min-h-[62vh] outline-none" key={location}>{path==='/'?<Home onDownload={openDownload} onRegister={openRegister} content={siteContent}/>:path==='/classes'?<Classes initial={Math.min(4,Math.max(0,Math.trunc(Number(new URLSearchParams(location.split('?')[1]).get('family')))||0))}/>:path==='/register'?null:<Pages path={path} session={session} setSession={setSession} go={go} content={siteContent} onDownload={openDownload}/>}</main>
    <Footer content={siteContent} onDownload={openDownload} onRegister={openRegister}/>
  </div></IconPreferences.Provider></Locale.Provider></SiteContentContext.Provider>
}
