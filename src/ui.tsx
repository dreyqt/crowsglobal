import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { autoTranslate, translate, type Story } from './data'
import { useSiteContent } from './site-content'
import { smoothly } from './transitions'
import ArtScene, { artScenes } from './ArtScene'
import Look from './Look'
import Particles from './Particles'

export const Locale = createContext('en')
export const useText = () => {
  const locale = useContext(Locale)
  const [automatic,setAutomatic]=useState<Record<string,string>>({})
  const pending=new Set<string>()
  useEffect(()=>{
    let active=true
    pending.forEach(value=>{void autoTranslate(locale,value).then(result=>{
      if(active&&result!==value)setAutomatic(previous=>({...previous,[`${locale}:${value}`]:result}))
    })})
    return ()=>{active=false}
  })
  return (value: string) => {
    const manual=translate(locale,value)
    const cached=automatic[`${locale}:${value}`]
    if(manual===value&&!cached&&locale!=='en')pending.add(value)
    return manual!==value?manual:cached??value
  }
}

const paths: Record<string, string> = {
  pause:'M8 5v14M16 5v14', arrow:'M3 12h17m-6-6 6 6-6 6', left:'M21 12H4m6-6-6 6 6 6', chevron:'m9 5 7 7-7 7', down:'m6 9 6 6 6-6', download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z', cart:'M3 4h2l2.2 11h11.3l2.2-8H6m3 12a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z', monitor:'M3 4h18v13H3zM8 21h8m-4-4v4', phone:'M7 2h10v20H7zM11 18h2', menu:'M3 6h18M3 12h18M3 18h18', close:'m5 5 14 14M19 5 5 19', search:'M16 16l5 5m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z', play:'m9 5 11 7-11 7V5Z', shield:'M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6l-9-4ZM12 6v11m-4-7h8', sword:'m3 21 5-5m-5-3 8 8m-4-5 2-6L21 3l-7 12-6 2m2-3 7-7', spear:'m3 21 13-13m5-5-1 7-6-1 1-6 6 0Z', blades:'m3 21 15-15 3-3-1 6-13 13m-4-8 7 7m11 0-7-7M3 3l1 6 5 5m7 7 5-5M3 3l6 1 4 4', bow:'M4 4c10 0 16 6 16 16L4 4Zm0 0c1 8 8 15 16 16M6 18 18 6m-5 0h5v5', fist:'M6 19 3 13v-3l3-1 2 3V6l2-2 2 2 2-2 2 2 2 0 2 3v5l-4 5H6Zm1 0v3h9v-3', dagger:'m4 21 4-4m-4-4 7 7m-4-5 2-6 11-6-6 11-6 2', spark:'M12 2c0 7 3 10 10 10-7 0-10 3-10 10 0-7-3-10-10-10 7 0 10-3 10-10Zm5 3h4m-2-2v4', staff:'m4 22 11-15m-2-3 4-2 4 3-2 5-4-1-2-5Z', wand:'m4 20 11-11 3 3L7 23Zm12-17v3m5 0-3 2m4 6-3-1', orb:'M20 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-16 2c6 3 11 1 15-5M7 21h10m-7-3-1 3m5-3 1 3', cannon:'M2 11 18 4l3 6-15 7-4-6Zm5 5 3 4h7m-4-7 4 4m-1-11 3 6', target:'M12 2v5m0 10v5M2 12h5m10 0h5m-3 0a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z', flame:'M12 2c1 7 8 6 8 13a8 8 0 1 1-16 0c0-3 2-6 5-8-1 4 1 4 2 4 2-3 1-7 1-9Z', wave:'M2 15c5 0 7-8 12-8 3 0 6 3 8 3M2 20c5 0 7-8 12-8 3 0 6 3 8 3', eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z', check:'m4 12 5 5L20 6', image:'M3 3h18v18H3V3Zm0 15 5-5 4 3 4-6 5 6M8 8h.01', user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 22v-3c0-7 18-7 18 0v3', lock:'M5 10h14v12H5zm3 0V6a4 4 0 1 1 8 0v4', mail:'M2 5h20v14H2Zm0 0 10 8 10-8', calendar:'M3 5h18v16H3zm4-3v6m10-6v6M3 11h18', bolt:'m13 2-9 12h7l-1 8 10-12h-7l1-8Z',
}
const discordPath = 'M20.317 4.3698a19.7913 19.7913 0 0 0-4.8851-1.5152.0741.0741 0 0 0-.0785.0371c-.211.3753-.4447.8668-.6083 1.2585-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.4006-.4061-.8832-.6171-1.2585a.077.077 0 0 0-.0785-.037 19.7363 19.7363 0 0 0-4.8852 1.5152.07.07 0 0 0-.0321.0273C.5334 9.0458-.319 13.5799.099 18.0578a.0824.0824 0 0 0 .0312.0562c2.0303 1.5043 3.997 2.4182 5.9277 3.0205a.0781.0781 0 0 0 .0842-.0273c.4575-.6275.8641-1.2906 1.2155-1.9876a.076.076 0 0 0-.0418-.1057 13.032 13.032 0 0 1-1.8522-.8845.077.077 0 0 1-.0076-.1277c.1244-.0933.2488-.1906.3671-.288a.0743.0743 0 0 1 .0776-.0105c3.878 1.7703 8.071 1.7703 11.9038 0a.0743.0743 0 0 1 .0785.0095c.1183.0974.2427.1957.368.289a.077.077 0 0 1-.0066.1276c-.5888.3468-1.2033.6412-1.8532.8855a.077.077 0 0 0-.0409.1066c.3596.696.7663 1.3591 1.2146 1.9866a.077.077 0 0 0 .0842.0282c1.9409-.6023 3.9076-1.5162 5.9379-3.0205a.077.077 0 0 0 .0312-.0553c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 0 0-.0312-.0283ZM8.02 14.672c-1.183 0-2.157-.9999-2.157-2.2212 0-1.2214.9552-2.2213 2.157-2.2213 1.2111 0 2.1752 1.009 2.1562 2.2213 0 1.2213-.9551 2.2212-2.1562 2.2212Zm7.9753 0c-1.183 0-2.1569-.9999-2.1569-2.2212 0-1.2214.9551-2.2213 2.1569-2.2213 1.2112 0 2.1752 1.009 2.1562 2.2213 0 1.2213-.9457 2.2212-2.1562 2.2212Z'
export const IconPreferences = createContext<{ icons:Record<string,string>; save:(id:string,value:string)=>boolean }>({icons:{},save:()=>false})
export const familyIcon = (art:string) => `family:${art}`
export function Icon({name, size=20, className='', custom, asset}: {name:string; size?:number; className?:string; custom?:string; asset?:string}) {
  const {icons}=useContext(IconPreferences)
  const override=custom&&icons[custom]
  const current=override||name
  if(/^data:image\/(png|webp|svg\+xml);base64,/i.test(current))return <img alt="" width={size} height={size} src={current} className={`shrink-0 object-contain ${className}`}/>
  if(asset&&!override)return <img alt="" width={size} height={size} src={asset} className={`shrink-0 object-contain ${className}`}/>
  if(current==='discord')return <svg aria-hidden="true" width={size} height={size} className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="currentColor"><path d={discordPath}/></svg>
  return <svg aria-hidden="true" width={size} height={size} className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path d={paths[current] ?? paths[name] ?? paths.spark}/></svg>
}
export function Raven({className=''}: {className?:string}) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 60 48" fill="currentColor"><path d="M0 2 21 11l8 11 3-9 6-3 8 4-7 2-2 9L60 4 52 19l-9 5 6-1-5 7-13 9-1 8-5-7-10-7 8 2L9 24l10 4L5 15l12 6Z"/><path d="m25 15 4 3-2-9-8-5Z"/></svg>
}
export function Logo() {
  const t=useText()
  const {siteImages}=useSiteContent()
  return <a href="/" aria-label={`CROWSA · ${t('Home')}`} className="inline-flex shrink-0 items-center gap-2.5 text-gold">
    <img src={siteImages.logo||'/art/icons/crowsa.webp'} alt="CROWSA" className="h-auto w-[min(38vw,190px)] object-contain"/>
  </a>
}
export const shell = 'mx-auto w-full max-w-[1440px] px-5 sm:px-9 xl:px-14'
export const primary = 'inline-flex min-h-12 items-center justify-center gap-3 border border-gold bg-gold px-6 py-2.5 text-center text-sm font-bold text-ink transition hover:bg-[#e5c68c] active:scale-[.97]'
export const secondary = 'inline-flex min-h-12 items-center justify-center gap-3 border border-[#766344] bg-black/35 px-5 py-2.5 text-center text-sm font-semibold text-ivory transition hover:border-gold hover:bg-[#2c251b] active:scale-[.97]'
export const field = 'w-full min-h-12 border border-line bg-[#0e0e10] px-3.5 py-2.5 text-ivory placeholder:text-muted'
export const pane = 'border border-line bg-panel p-5 sm:p-7'
export const goldLink = 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold hover:text-ivory'
export function Eyebrow({children}: {children:ReactNode}) {
  return <div className="flex items-center gap-2.5 text-sm font-semibold tracking-[.17em] text-gold uppercase"><span aria-hidden="true" className="size-[6px] shrink-0 rotate-45 bg-gold"/>{children}</div>
}
export function Art({name, alt='', className='', image, imageKey=name}: {name:string; alt?:string; className?:string; image?:string; imageKey?:string}) {
  const [failed, setFailed] = useState(false)
  const {siteImages}=useSiteContent()
  const src=image||siteImages[imageKey]||`/art/${name}.webp`
  useEffect(() => { setFailed(false) }, [src])
  // An uploaded picture always wins over the built-in scene.
  if (!image && !siteImages[imageKey] && artScenes[name]) return <ArtScene scene={artScenes[name]} alt={alt} className={className}/>
  return failed ? <div role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`grid place-content-center bg-[#24201b] text-gold ${className}`}><Icon name="image" size={35}/></div> :
    <img src={src} alt={alt} onError={() => setFailed(true)} className={className} />
}
export function PageTop({kicker, title, description, art='citadel', imageKey=art, image}: {kicker:string; title:string; description:string; art?:string; imageKey?:string; image?:string}) {
  const t=useText()
  return <Look className="relative isolate overflow-hidden border-b border-line bg-panel">
    <Art name={art} image={image} imageKey={imageKey} className="look-back absolute inset-0 -z-20 h-full w-full object-cover object-[center_38%] md:object-[right_35%]"/>
    <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0b0b0c_4%,#0b0b0cd0_34%,transparent_66%),linear-gradient(0deg,#0b0b0c,transparent_38%)]"/>
    <Particles count={45} className="-z-10"/>
    <div className={`${shell} py-14 sm:py-19`}><Eyebrow>{t(kicker)}</Eyebrow><h1 className="mt-4 font-display text-4xl font-bold uppercase sm:text-6xl">{t(title)}</h1><p className="mt-4 max-w-xl text-base leading-7 text-muted">{t(description)}</p></div>
  </Look>
}
export function SectionHead({label,title,children}: {label:string;title:string;children?:ReactNode}) {
  const t=useText()
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3"><div><Eyebrow>{t(label)}</Eyebrow><h2 className="mt-2.5 font-display text-3xl font-bold uppercase sm:text-[40px] sm:leading-tight">{t(title)}</h2></div>{children}</div>
}
export function StoryCard({story, folder}: {story:Story;folder:string}) {
  const t=useText()
  return <a href={`/${folder}/${story.slug}`} className="group relative flex h-full flex-col overflow-hidden border border-line bg-panel transition hover:border-gold">
    <div className="relative aspect-[2/1] overflow-hidden bg-[#26211c]">{story.image?<img src={story.image} alt="" className="size-full object-cover object-[center_37%] transition duration-700 group-hover:scale-[1.045]"/>:<Art name={story.art} className="size-full object-cover object-[center_37%] transition duration-700 group-hover:scale-[1.045]"/>}<div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent"/><span className="absolute top-3.5 left-3.5 border border-[#8d7757] bg-ink px-2.5 py-1 text-xs font-semibold tracking-wider text-gold uppercase">{t(story.category)}</span></div>
    <div className="flex grow flex-col px-5 pt-5 pb-3"><h3 className="font-display text-xl font-bold">{t(story.title)}</h3>{story.date&&<time dateTime={story.date} className="mt-2 text-sm text-gold">{story.date}</time>}<p className="mt-2.5 grow leading-6 text-muted">{t(story.summary)}</p><span className={`${goldLink} mt-2 justify-between`}><span>{t('Read more')}</span><Icon name="arrow" size={16}/></span></div>
  </a>
}
export function Filters({options, value, setValue, query, setQuery, placeholder='Search'}: {options:string[]; value:string; setValue:(s:string)=>void; query:string; setQuery:(s:string)=>void; placeholder?:string}) {
  const t=useText()
  return <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
    <div aria-label={t('Filter by category')} className="flex flex-wrap gap-2">{options.map(option=><button key={option} aria-pressed={option===value} onClick={()=>smoothly(()=>setValue(option))} className={`min-h-11 border px-4 font-semibold transition ${option===value?'border-gold bg-gold text-ink':'border-line bg-panel text-muted hover:text-ivory'}`}>{t(option)}</button>)}</div>
    <label className="flex min-h-11 w-full items-center gap-2 border border-line bg-panel px-3 text-muted sm:w-64"><Icon name="search" size={17}/><input type="search" aria-label={t(placeholder)} placeholder={t(placeholder)} value={query} onChange={e=>setQuery(e.target.value)} className="min-h-11 w-full min-w-0 bg-transparent text-ivory placeholder:text-muted"/></label>
  </div>
}
export function Lightbox({name,label,close,image}: {name:string;label:string;close:()=>void;image?:string}) {
  const t=useText()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el=dialog.current
    const active=document.activeElement as HTMLElement | null
    el?.showModal()
    return () => {el?.close(); active?.focus()}
  }, [])
  return <dialog ref={dialog} aria-label={label} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} className="m-auto w-[min(94vw,1000px)] border border-line bg-ink text-ivory backdrop:bg-black/85">
    <div className="flex items-center justify-between gap-4 px-4 py-2"><h2 className="font-display text-lg font-bold">{label}</h2><button onClick={close} aria-label={t('Close')} className="grid size-11 place-items-center text-gold"><Icon name="close"/></button></div>
    <Art name={name} image={image} alt={label} className="max-h-[76vh] w-full object-contain"/>
  </dialog>
}
