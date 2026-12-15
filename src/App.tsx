import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Classes from './Classes'
import { events, families, familyIconImage, guides, locales, navigation, news, translate } from './data'
import Pages from './Pages'
import { Art, Eyebrow, Icon, IconPreferences, Locale, Logo, Raven, SectionHead, StoryCard, familyIcon, goldLink, primary, secondary, shell, useText } from './ui'

type NavLink = { name:string; to:string; icon:string }
type NavEntry = NavLink | { name:string; links:readonly NavLink[] }
const headerNav: readonly NavEntry[] = [
  {name:'About the Game',links:[{name:'Game',to:'/game',icon:'shield'},{name:'Guides',to:'/guides',icon:'spark'}]},
  {name:'Classes',to:'/classes',icon:'blades'},
  {name:'Ranking',links:[{name:'Level Ranking',to:'/rankings/level',icon:'target'},{name:'Growth Rate Ranking',to:'/rankings/growth-rate',icon:'spark'},{name:'PvP Ranking',to:'/rankings/pvp',icon:'flame'}]},
  {name:'News',links:[{name:'News',to:'/news',icon:'mail'},{name:'Events',to:'/events',icon:'calendar'}]},
  {name:'Support',to:'/support',icon:'user'},
]

function Header({path,locale,setLocale}: {path:string;locale:string;setLocale:(s:string)=>void}) {
  const [open,setOpen]=useState(false)
  const [popup,setPopup]=useState<string|null>(null)
  const header=useRef<HTMLElement>(null)
  const mobileToggle=useRef<HTMLButtonElement>(null)
  const languageToggle=useRef<HTMLButtonElement>(null)
  const t=useText()
  const languages=popup==='language'
  const active=(to:string)=>path===to||(to!=='/'&&(path.startsWith(`${to}/`)||path.startsWith(`${to}?`)))
  const closePopup=(id:string)=>setPopup(current=>current===id?null:current)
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
      : 'relative flex h-full min-h-11 items-center gap-1.5 py-2 text-center font-semibold uppercase transition hover:text-gold'
    const activeClass='text-gold min-[1100px]:after:absolute min-[1100px]:after:inset-x-0 min-[1100px]:after:bottom-0 min-[1100px]:after:h-px min-[1100px]:after:bg-gold'
    return items.map((item,index)=>{
      if('to' in item)return <a href={item.to} key={item.to} aria-current={active(item.to)?'page':undefined} onClick={()=>{setPopup(null);if(mobile){setOpen(false);if(path===item.to)mobileToggle.current?.focus()}}} className={`${itemClass} ${active(item.to)?activeClass:'text-muted hover:text-ivory'}`}><span className="flex items-center gap-2">{item.to==='/download'&&<Icon name="download" size={16} className="text-gold"/>}{t(item.name)}</span>{mobile&&<Icon name="chevron" size={15}/>}</a>
      const id=`${mobile?'mobile':'desktop'}-group-${index}`
      const expanded=popup===id
      const groupActive=item.links.some(({to})=>active(to))
      return <div key={id} className="relative"
        onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))closePopup(id)}}
        onKeyDown={e=>{if(e.key==='Escape'&&expanded){e.stopPropagation();closePopup(id);e.currentTarget.querySelector('button')?.focus()}}}>
        <button type="button" aria-expanded={expanded} aria-controls={id} onClick={()=>setPopup(expanded?null:id)} className={`${itemClass} ${groupActive?activeClass:expanded?'text-ivory':'text-muted'}`}>
          {t(item.name)}<Icon name="down" size={13} className={`text-gold transition-transform ${expanded?'rotate-180':''}`}/>
        </button>
        <ul id={id} hidden={!expanded} className={mobile?'border-b border-line bg-panel px-2 py-1':'absolute top-full left-0 z-30 min-w-52 border border-[#625139] border-t-gold bg-panel p-1.5 shadow-xl'}>
          {item.links.map(link=><li key={link.to}><a href={link.to} aria-current={active(link.to)?'page':undefined} onClick={e=>{
            if(path===link.to){if(mobile)mobileToggle.current?.focus();else e.currentTarget.closest('ul')?.parentElement?.querySelector('button')?.focus()}
            setPopup(null);if(mobile)setOpen(false)
          }} className={`group flex min-h-11 items-center gap-3 px-3 py-2 font-medium hover:bg-[#292116] hover:text-ivory ${active(link.to)?'bg-[#292116] text-gold':'text-muted'}`}><Icon name={link.icon} size={17} className="text-gold"/><span className="grow">{t(link.name)}</span><Icon name="chevron" size={13} className="text-gold"/></a></li>)}
        </ul>
      </div>
    })
  }
  return <header ref={header} className="relative z-20 border-b border-[#89714b38] bg-[#0c0c0deF]">
    <div className={`${shell} flex min-h-[74px] items-center justify-between gap-4 max-[360px]:gap-2 max-[360px]:px-3`}>
      <Logo/>
      <nav aria-label={t('Navigation')} className="hidden items-stretch justify-center gap-[clamp(1rem,2vw,2.25rem)] self-stretch min-[1100px]:flex">{renderNav(false)}</nav>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="relative" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))closePopup('language')}} onKeyDown={e=>{if(e.key==='Escape'&&languages){closePopup('language');e.currentTarget.querySelector('button')?.focus()}}}>
          <button ref={languageToggle} type="button" aria-label={t('Select language')} aria-expanded={languages} aria-controls="header-languages" onClick={()=>setPopup(languages?null:'language')} className="flex min-h-11 items-center gap-1.5 px-1 text-sm font-semibold text-muted hover:text-gold"><Icon name="globe" size={16}/>{locales.find(([id])=>id===locale)?.[1] ?? 'EN'}<Icon name="down" size={12}/></button>
          <div id="header-languages" hidden={!languages} className="absolute top-full right-0 z-30 w-44 border border-line border-t-gold bg-panel p-1.5 shadow-xl">{locales.map(([id,label])=><button key={id} lang={id} aria-pressed={locale===id} onClick={()=>{setLocale(id);closePopup('language');languageToggle.current?.focus()}} className={`flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left hover:bg-[#292116] ${locale===id?'bg-[#292116] text-gold':'text-ivory'}`}><span>{label}</span>{locale===id&&<Icon name="check" size={15}/>}</button>)}</div>
        </div>
        <a href="/login" className="hidden min-h-11 items-center text-sm font-semibold text-ivory uppercase hover:text-gold sm:inline-flex">{t('Login')}</a>
        <a href="/register" className="hidden min-h-11 items-center border border-[#947a50] px-3 text-center text-sm font-bold text-gold uppercase hover:bg-gold hover:text-ink sm:inline-flex">{t('Register')}</a>
        <button ref={mobileToggle} type="button" className="grid size-11 place-items-center border border-line text-gold min-[1100px]:hidden" aria-label={t('Navigation')} aria-expanded={open} aria-controls="mobile-nav" onClick={()=>{setOpen(!open);setPopup(null)}}><Icon name={open?'close':'menu'}/></button>
      </div>
    </div>
    <nav hidden={!open} id="mobile-nav" aria-label={t('Navigation')} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);setPopup(null);mobileToggle.current?.focus()}}} className={`${shell} border-t border-line py-3 min-[1100px]:hidden`}>
      {renderNav(true)}
      <div className="mt-3 flex flex-wrap gap-2 sm:hidden">
        <a href="/login" onClick={()=>{setOpen(false);setPopup(null);if(path==='/login')mobileToggle.current?.focus()}} className={secondary}>{t('Login')}</a>
        <a href="/register" onClick={()=>{setOpen(false);setPopup(null);if(path==='/register')mobileToggle.current?.focus()}} className={primary}>{t('Register')}</a>
      </div>
    </nav>
  </header>
}

const slides = [
  {art:'hero', kicker:'The dark fantasy MMORPG', first:'Rise from', last:'the shadows', body:'Enter a dark fantasy world of steel, shadow, and legend. Choose your weapon. Forge your legacy.', href:'/register', cta:'Register now'},
  {art:'battle', kicker:'The class compendium', first:'Choose your', last:'weapon', body:'Five class families. Twelve weapon paths. Discover every stage on the road to Awakening.', href:'/classes', cta:'Explore classes'},
  {art:'citadel', kicker:'Beyond the gates', first:'Enter the', last:'realm', body:'Explore the CROWS GLOBAL world preview, from shadowed citadels to the depths of forgotten dungeons.', href:'/game', cta:'Explore the game'},
]
function Home() {
  const [slide,setSlide]=useState(0)
  const t=useText()
  const item=slides[slide]
  return <>
    <section aria-label={t('Featured')} className="relative isolate overflow-hidden border-b border-[#695337]">
      <Art key={item.art} name={item.art} className={`absolute inset-0 -z-30 size-full object-cover ${slide===0?'object-[62%_25%] md:object-[center_17%]':'object-[center_41%]'}`}/>
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,#080808ed_0%,#090909cb_26%,#09090964_53%,#0c0b0b12_84%),linear-gradient(0deg,#0b0b0c_0%,#0b0b0c20_24%,transparent_63%,#0b0b0c45_100%)]"/>
      <div className={`${shell} relative flex min-h-[600px] flex-col justify-center pt-10 pb-30 sm:min-h-[644px] sm:pt-1 sm:pb-16`}>
        <div key={slide} className="animate-enter">
          <div className="flex items-center gap-3 text-sm font-semibold tracking-[.22em] text-gold uppercase"><span aria-hidden="true" className="h-px w-9 bg-gold"/>{t(item.kicker)}</div>
          <h1 className="mt-6 max-w-[850px] font-display text-[clamp(2.65rem,6.15vw,6.4rem)] leading-[.99] font-extrabold tracking-[-.04em] uppercase"><span className="block text-ivory">{t(item.first)}</span><span className="mt-1 block text-gold">{t(item.last)}</span></h1>
          <p className="mt-6 max-w-[430px] text-base leading-7 text-[#d4ccc0]">{t(item.body)}</p>
          <div className="mt-8 flex flex-wrap gap-3"><a href={item.href} className={`${primary} uppercase`}>{t(item.cta)}<Icon name="arrow" size={17}/></a><a href="/download" className={`${secondary} uppercase`}><Icon name="download" size={17}/>{t('Download game')}</a></div>
        </div>
        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-2 sm:inset-x-9 xl:inset-x-14">
          <a href="#latest" aria-label={t('Discover the realm')} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold tracking-wider text-muted uppercase hover:text-gold"><Icon name="down" size={15}/> <span className="hidden min-[370px]:inline">{t('Discover the realm')}</span></a>
          <div className="flex items-center gap-2"><span aria-live="polite" className="mr-1 whitespace-nowrap font-semibold text-gold">0{slide+1} <span className="text-muted">/ 03</span></span><button aria-label={t('Previous')} onClick={()=>setSlide((slide+2)%3)} className="grid size-11 place-items-center border border-[#6b5a43] bg-ink/70 text-gold hover:bg-[#372b1b]"><Icon name="left" size={17}/></button><button aria-label={t('Next')} onClick={()=>setSlide((slide+1)%3)} className="grid size-11 place-items-center border border-[#6b5a43] bg-ink/70 text-gold hover:bg-[#372b1b]"><Icon name="arrow" size={17}/></button></div>
        </div>
      </div>
    </section>
    <section id="latest" className={`${shell} scroll-mt-5 py-12 sm:py-15`}>
      <SectionHead label="The latest from the realm" title="News & Updates"><a className={`${secondary} uppercase`} href="/news">{t('View all news')}<Icon name="arrow" size={17}/></a></SectionHead>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{news.map(story=><StoryCard key={story.slug} story={story} folder="news"/>)}</div>
    </section>
    <section className="border-y border-line bg-[#101011]">
      <div className={`${shell} py-12 sm:py-16`}><SectionHead label="The class compendium" title="Forge your own path"><a className={goldLink} href="/classes">{t('Explore classes')} <Icon name="arrow" size={17}/></a></SectionHead>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{families.map((f,i)=><a href={`/classes?family=${i}`} key={f.name} className="group relative isolate flex min-h-[230px] items-end overflow-hidden border border-line px-2 py-4 hover:border-gold sm:min-h-[300px]"><Art name={f.art} className="absolute inset-0 -z-20 size-full object-cover object-[center_35%] transition duration-500 group-hover:scale-105"/><div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/15 to-transparent"/><span className="flex w-full flex-col items-center gap-2 text-center font-display text-base font-bold tracking-wider"><Icon name={f.icon} custom={familyIcon(f.art)} asset={familyIconImage(f)} size={25} className="text-gold"/>{f.name}</span></a>)}</div></div>
    </section>
    <section className={`${shell} py-12 sm:py-16`}><SectionHead label="From across the realm" title="Featured events"><a className={goldLink} href="/events">{t('View events')} <Icon name="arrow" size={17}/></a></SectionHead><div className="grid gap-4 sm:grid-cols-2">{events.map(story=><StoryCard key={story.slug} story={story} folder="events"/>)}</div></section>
    <section className={`${shell} grid gap-4 pb-14 sm:grid-cols-3`}>{[['game','The world','citadel','Explore the game and feature overview.'],['community','Community','battle','Find creator and community updates.'],['media','Media vault','dragon','Discover the original concept art gallery.']].map(([url,title,art,summary])=><a href={`/${url}`} key={url} className="group relative isolate flex min-h-[210px] flex-col justify-end border border-line p-5 hover:border-gold"><Art name={art} className="absolute inset-0 -z-20 size-full object-cover"/><div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/80 to-black/15"/><h3 className="font-display text-xl font-bold">{t(title)}</h3><p className="mt-2 text-muted">{t(summary)}</p><Icon name="arrow" size={17} className="mt-3 text-gold"/></a>)}</section>
  </>
}
function Footer() {
  const t=useText()
  const footerLinks:readonly NavLink[]=[
    {name:'Game',to:'/game',icon:'shield'},{name:'Guides',to:'/guides',icon:'spark'},
    {name:'Classes',to:'/classes',icon:'blades'},{name:'Level Ranking',to:'/rankings/level',icon:'target'},
    {name:'Growth Rate Ranking',to:'/rankings/growth-rate',icon:'spark'},{name:'PvP Ranking',to:'/rankings/pvp',icon:'flame'},
    {name:'News',to:'/news',icon:'mail'},{name:'Events',to:'/events',icon:'calendar'},
  ]
  return <footer className="border-t border-[#695337] bg-[#101011]"><div className={`${shell} grid gap-8 py-11 md:grid-cols-[1.4fr_1fr_1fr]`}>
    <div><Logo/><p className="mt-4 max-w-xs leading-7 text-muted">{t('The official portal for CROWS GLOBAL, a dark fantasy MMORPG. Choose your path and forge your legacy.')}</p></div>
    <div><p className="font-display font-bold text-gold uppercase">{t('Explore')}</p><div className="mt-2 grid grid-cols-2">{footerLinks.map(({name,to})=><a className={goldLink+' text-muted'} key={to} href={to}>{t(name)}</a>)}</div></div>
    <div><p className="font-display font-bold text-gold uppercase">{t('Stay connected')}</p><div className="mt-2 flex flex-col items-start"><a className={goldLink+' text-muted'} href="/community">{t('Official channels')} <Icon name="arrow" size={15}/></a><a className={goldLink+' text-muted'} href="/support">{t('Support')}</a></div></div>
  </div><div className="border-t border-line"><div className={`${shell} flex flex-wrap items-center justify-between gap-x-5 py-3 text-muted`}><p>© {new Date().getFullYear()} CROWS GLOBAL</p><Raven className="hidden w-6 text-gold lg:block"/><div className="flex flex-wrap gap-x-5"><a href="/terms" className={goldLink+' text-muted'}>{t('Terms of Service')}</a><a href="/privacy" className={goldLink+' text-muted'}>{t('Privacy Policy')}</a></div></div></div></footer>
}

function SkipLink() {
  const t=useText()
  return <a href="#main" className="fixed top-2 left-2 z-50 -translate-y-24 bg-gold p-3 font-semibold text-ink focus:translate-y-0">{t('Skip to content')}</a>
}
const routeTitle:Record<string,string>={
  ...Object.fromEntries(navigation.map(([label,to])=>[to,label])),
  '/rankings/level':'Level Ranking','/rankings/growth-rate':'Growth Rate Ranking','/rankings/pvp':'PvP Ranking',
  '/':'Official MMORPG Portal','/register':'Register','/login':'Login','/forgot-password':'Forgot password?',
  '/account':'My account','/account/security':'Account security','/account/password':'Password management',
  '/account/profile':'Player profile','/account/information':'Account information','/account/linked':'Linked accounts',
  '/account/settings':'Account settings','/characters':'Characters','/terms':'Terms of Service','/privacy':'Privacy Policy',
  ...Object.fromEntries(Object.entries({news,events,guides}).flatMap(([folder,stories])=>stories.map(story=>[`/${folder}/${story.slug}`,story.title]))),
}
export default function App() {
  const [location,setLocation]=useState(()=>window.location.pathname+window.location.search)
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
  const path=location.split('?')[0].replace(/\/+$/,'') || '/'
  useEffect(()=>{const listener=()=>setLocation(window.location.pathname+window.location.search);window.addEventListener('popstate',listener);return()=>window.removeEventListener('popstate',listener)},[])
  useEffect(()=>{document.documentElement.lang=locale;try{localStorage.setItem('crows.locale',locale)}catch{/* optional preferences */}},[locale])
  useEffect(()=>{const title=translate(locale,routeTitle[path] ?? 'Page not found');document.title=path==='/'?`CROWS GLOBAL — ${title}`:`${title} — CROWS GLOBAL`},[path,locale])
  function go(to:string) { if(to===location)return; window.history.pushState(null,'',to);setLocation(to);window.scrollTo(0,0);requestAnimationFrame(()=>document.querySelector<HTMLElement>('main')?.focus({preventScroll:true})) }
  function navigate(e:MouseEvent<HTMLDivElement>) {
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    const link=(e.target as HTMLElement).closest('a')
    const href=link?.getAttribute('href')
    if(!href?.startsWith('/')||href.startsWith('//')||link?.target||link?.hasAttribute('download'))return
    e.preventDefault();go(href)
  }
  return <Locale.Provider value={locale}><IconPreferences.Provider value={{icons,save:saveIcon}}><div onClick={navigate}>
    <SkipLink/>
    <Header path={location} locale={locale} setLocale={setLocale}/>
    <main id="main" tabIndex={-1} className="min-h-[62vh] outline-none" key={location}>{path==='/'?<Home/>:path==='/classes'?<Classes initial={Math.min(4,Math.max(0,Number(new URLSearchParams(location.split('?')[1]).get('family'))||0))}/>:<Pages path={path} session={session} setSession={setSession} go={go}/>}</main>
    <Footer/>
  </div></IconPreferences.Provider></Locale.Provider>
}
