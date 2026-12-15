import { useContext, useEffect, useState } from 'react'
import { AccountForm, Dashboard } from './Accounts'
import RankingsPage from './Rankings'
import { features, guides, type Story } from './data'
import { defaultDiscordUrl, isPublicUrl, useSiteContent, type SiteContent } from './site-content'
import { Art, Eyebrow, Filters, Icon, Lightbox, Locale, PageTop, SectionHead, StoryCard, goldLink, pane, primary, secondary, shell, useText } from './ui'

const archives: Record<string,{title:string;description:string;art:string;categories?:string[]}> = {
  news:{title:'News & Events', description:'Announcements, game updates, maintenance information, and event news from the realm.',art:'citadel'},
  events:{title:'Events & Rewards',description:'Discover official event announcements, schedules, and rewards.',art:'battle',categories:['Current','Upcoming','Ended']},
  guides:{title:'Guides & Encyclopedia',description:'Browse the class compendium, portal tutorials, and the reference library.',art:'citadel'},
}
function eventStatus(item:Story,now:number) {
  const start=Date.parse(item.startsAt ?? '')
  const end=Date.parse(item.endsAt ?? '')
  if(!Number.isFinite(start)||start>now)return 'Upcoming'
  return Number.isFinite(end)&&end<=now?'Ended':'Current'
}
function EventSchedule({item}: {item:Story}) {
  const t=useText()
  const locale=useContext(Locale)
  const [now,setNow]=useState(Date.now)
  const start=Date.parse(item.startsAt ?? '')
  const end=Date.parse(item.endsAt ?? '')
  const target=start>now?start:end>now?end:NaN
  useEffect(()=>{
    if(!Number.isFinite(target))return
    const timer=window.setInterval(()=>setNow(Date.now()),1000)
    return ()=>window.clearInterval(timer)
  },[target])
  const seconds=Math.max(0,Math.ceil((target-now)/1000))
  const days=new Intl.NumberFormat(locale,{style:'unit',unit:'day',unitDisplay:'short'}).format(Math.floor(seconds/86400))
  const countdown=[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
  return <><dl className="mt-6 grid gap-3 sm:grid-cols-3">{[['Schedule',Number.isFinite(start)?new Date(start).toLocaleString(locale):t('Not announced')],['Participation',t(item.requirements ?? 'Not announced')],['Rewards',t(item.rewards ?? 'Not announced')]].map(([label,value])=><div className={pane} key={label}><dt className="font-semibold text-gold">{t(label)}</dt><dd className="mt-2 text-muted">{value}</dd></div>)}</dl>
    {Number.isFinite(target)&&<p className="mt-4 text-gold tabular-nums">{t(start>now?'Starts in':'Ends in')} {days} {countdown}</p>}</>
}
function Archive({folder,slug,content,onDownload}: {folder:string;slug?:string;content:SiteContent;onDownload:(showDetails:boolean)=>void}) {
  const config=archives[folder]
  const items=folder==='news'?content.news:folder==='events'?content.events:guides
  const data={...config,items}
  const [category,setCategory]=useState('All')
  const [query,setQuery]=useState('')
  const now=Date.now()
  const t=useText()
  const item=items.find(s=>s.slug===slug)
  if(slug&&!item)return <Missing onDownload={onDownload}/>
  if(item)return <><PageTop kicker={item.category} title={item.title} description={item.summary} art={item.art}/><article className={`${shell} max-w-5xl py-9`}>
    <a href={`/${folder}`} className={goldLink}><Icon name="left" size={16}/>{t(data.title)}</a>
    {item.image?<img src={item.image} alt={item.title} className="mt-3 max-h-[430px] w-full border border-line object-cover object-[center_35%]"/>:<Art name={item.art} alt={t(item.title)} className="mt-3 max-h-[430px] w-full border border-line object-cover object-[center_35%]"/>}
    {item.date&&<time dateTime={item.date} className="mt-5 block text-muted">{item.date}</time>}
    {folder==='events'?<EventSchedule item={item}/>:<p className="mt-6 text-base leading-7 text-muted">{t(item.summary)}</p>}
    {(folder==='guides'||item.slug==='choose-your-path')&&<a className={`${primary} mt-5`} href="/classes">{t('Explore classes')} <Icon name="arrow" size={16}/></a>}
  </article></>
  const filtered=items.map(s=>folder==='events'?{...s,category:eventStatus(s,now)}:s).filter(s=>(category==='All'||s.category===category)&&`${s.title} ${s.summary} ${s.category} ${t(s.title)} ${t(s.summary)}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <><PageTop kicker={folder==='news'?'The latest from the realm':'Realm resources'} title={data.title} description={data.description} art={data.art}/><section className={`${shell} py-10`}><Filters options={['All',...(data.categories ?? Array.from(new Set(data.items.map(s=>s.category))))]} value={category} setValue={setCategory} query={query} setQuery={setQuery}/>
    {folder==='news'&&items[0]&&category==='All'&&!query.trim()&&<a href={`/news/${items[0].slug}`} className="group relative isolate mb-6 flex min-h-60 flex-col justify-end overflow-hidden border border-line p-6 hover:border-gold sm:p-9">{items[0].image?<img src={items[0].image} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[center_32%]"/>:<Art name={items[0].art} className="absolute inset-0 -z-20 size-full object-cover object-[center_32%]"/>}<div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/65 to-black/15"/><Eyebrow>{t('Featured announcement')}</Eyebrow><h2 className="mt-3 font-display text-3xl font-bold">{t(items[0].title)}</h2><span className={`${goldLink} mt-2`}>{t('Read more')} <Icon name="arrow" size={15}/></span></a>}
    {filtered.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(story=><StoryCard key={story.slug} story={story} folder={folder}/>)}</div>:<p role="status" className={pane}>{folder==='news'?'No news has been published yet.':category==='Current'&&!query?'No current events are confirmed.':'No entries match your selection.'}</p>}
  </section></>
}
const gameTopics=[
  ['Game overview','Start with the class compendium to see the confirmed weapon paths and Awakening stages.'],
  ['World & lore','Official world history, locations and lore will be added once provided.'],
  ['World exploration','Region and exploration details are awaiting official information.'],
  ['Combat system','Official combat mechanics and skill effects have not been published here.'],
  ['Character progression','The class compendium lists the supplied five-stage progression for each weapon.'],
  ['Multiplayer experience','Official multiplayer modes, group sizes and requirements are not available yet.'],
  ['PvP & PvE','Official mode rules and schedules will be added once confirmed.'],
  ['Guild & cooperative gameplay','Guild mechanics and cooperative activities are awaiting official details.'],
]
function Game() {
  const t=useText()
  return <><PageTop kicker="Beyond the gates" title="The World of Crows" description="Explore the game overview, the class compendium, and a first look at the world through original concept art."/><section className={`${shell} py-11`}>
    <div className="grid items-center gap-6 md:grid-cols-2"><Art name="citadel" alt={t('Citadel in the mist')} className="max-h-[460px] w-full border border-line object-cover object-[center_32%]"/><div><Eyebrow>{t('Game overview')}</Eyebrow><h2 className="mt-3 font-display text-3xl font-bold">{t('Find your place in the realm')}</h2><p className="mt-3 leading-7 text-muted">{t('Five class families. Twelve weapon paths. Discover every stage on the road to Awakening.')}</p><a className={`${primary} mt-5`} href="/classes">{t('Explore classes')} <Icon name="arrow" size={16}/></a></div></div>
    <div className="my-10 grid gap-3 sm:grid-cols-2">{gameTopics.map(([label,text])=><details className="border border-line bg-panel px-4" key={label}><summary className="min-h-12 py-3.5 font-semibold text-gold">{t(label)}</summary><p className="pb-4 leading-6 text-muted">{t(text)}</p></details>)}</div>
    <SectionHead label="Explore the game" title="Game features"/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{features.map(([title,art])=><article className="overflow-hidden border border-line bg-panel" key={title}><Art name={art} className="aspect-video w-full object-cover object-[center_36%]"/><div className="p-4"><h3 className="font-display text-lg font-bold">{t(title==='Character Progression'?'Character progression':title)}</h3><p className="mt-2 leading-6 text-muted">{t(title==='Character Progression'?'The class compendium lists the supplied five-stage progression for each weapon.':'Official feature details are not yet available.')}</p>{title==='Character Progression'&&<a className={goldLink} href="/classes">{t('Explore classes')} <Icon name="arrow" size={15}/></a>}</div></article>)}</div>
  </section></>
}
const gallery=[['hero','The Raven Knight'],['citadel','Citadel in the mist'],['battle','Clash of steel'],['dragon','Beneath the citadel']]
function Media() {
  const t=useText()
  const {classes}=useSiteContent()
  const [filter,setFilter]=useState('All')
  const [selected,setSelected]=useState<{art:string;title:string;image?:string}|null>(null)
  const classGallery=classes.map(family=>({art:family.art,title:family.name,image:family.image}))
  const items:{art:string;title:string;image?:string}[]=[...gallery.map(([art,title])=>({art,title})),...classGallery]
  const caption=(title:string)=>classes.some(f=>f.name===title)?title:t(title)
  return <><PageTop kicker="Media vault" title="Media" description="Original concept art and a home for future trailers, gameplay footage, and screenshots." art="hero"/><section className={`${shell} py-10`}><div className="mb-6 flex flex-wrap gap-2" aria-label={t('Filter by category')}>{['All','Artwork','Screenshots','Trailers','Gameplay'].map(tab=><button key={tab} aria-pressed={tab===filter} className={`${tab===filter?primary:secondary} min-h-11`} onClick={()=>setFilter(tab)}>{t(tab)}</button>)}</div>
    {(filter==='All'||filter==='Artwork')?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(({art,title,image})=><button key={art} onClick={()=>setSelected({art,title,image})} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden border border-line p-4 text-left hover:border-gold"><Art name={art} image={image} className="absolute inset-0 -z-20 size-full object-cover object-[center_33%] transition duration-500 group-hover:scale-105"/><div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/20 to-transparent"/><span className="flex w-full items-end justify-between gap-3"><span><span className="block text-sm font-semibold text-gold">{t('Artwork')}</span><span className="font-display text-lg font-bold">{caption(title)}</span></span><Icon name="image" className="text-gold"/></span></button>)}</div>:<div className={pane}><Icon name={filter==='Screenshots'?'image':'play'} size={30} className="text-gold"/><h2 className="mt-3 font-display text-xl font-bold">{t(filter)}</h2><p className="mt-2 text-muted">{t('Approved media will appear here once supplied.')}</p></div>}
    {selected&&<Lightbox name={selected.art} image={selected.image} label={caption(selected.title)} close={()=>setSelected(null)}/>}
  </section></>
}

function Community() {
  const t=useText()
  return <><PageTop kicker="Stand together" title="Community" description="A space for players, creators, and official community updates." art="battle" imageKey="community" image="/art/community-background.jpg"/><section className={`${shell} py-10`}><SectionHead label="Around the realm" title="Community channels"/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[
    ['Official social channels','globe','Official channel links have not been supplied.'],['Featured streamers','play','Streamer profiles and livestream previews will appear here when verified.'],['Creator spotlight','spark','Creator features and community highlights will be published once confirmed.'],
  ].map(([title,icon,text])=><article key={title} className={pane}><Icon name={icon} size={28} className="text-gold"/><h2 className="mt-3 font-display text-xl font-bold">{t(title)}</h2><p className="mt-2 leading-6 text-muted">{t(text)}</p></article>)}</div><a className={`${secondary} mt-6`} href="/news">{t('View all news')} <Icon name="arrow" size={16}/></a></section></>
}
function Webshop({products}: {products:SiteContent['products']}) {
  const t=useText()
  return <><PageTop kicker="Webshop" title="The CROWS GLOBAL shop" description="Browse official CROWS GLOBAL merchandise and digital goods." art="hero"/>
    <section className={`${shell} py-10 sm:py-14`}>
      <SectionHead label="Official store" title="Webshop"/>
      {products.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map(product=><article key={product.id} className="overflow-hidden border border-line bg-panel">
        {product.image?<img src={product.image} alt={product.name} className="aspect-[4/3] w-full object-cover"/>:<Art name="citadel" alt={product.name} className="aspect-[4/3] w-full object-cover"/>}
        <div className="p-5"><div className="flex items-start justify-between gap-3"><h2 className="font-display text-xl font-bold uppercase">{product.name}</h2>{product.price&&<span className="shrink-0 font-semibold text-gold">{product.price}</span>}</div><p className="mt-3 leading-6 text-muted">{product.description}</p></div>
      </article>)}</div>:<div className={pane}><p className="text-muted">{t('No products have been listed yet.')}</p></div>}
    </section>
  </>
}
const faqs=[
  ['How do I create my account?','Account registration will be available when official account services launch. This preview does not create an account.'],
  ['I forgot my password. What now?','Password recovery is not connected to an email service yet. Official recovery instructions will be shared when accounts are available.'],
  ['Is the game free?','Pricing and access details have not been announced. Please check the official community channels for updates.'],
  ['The launcher does not open or is blocked.','The official launcher and troubleshooting guide are not available yet. Check back when the client is released.'],
  ['Will my PC run the game?','Minimum and recommended PC requirements have not been published yet.'],
  ['I found a bug or a cheater.','Official reporting instructions have not been announced. The contact links below can be used to reach the team.'],
]
function Support() {
  const t=useText()
  const {discordUrl}=useSiteContent()
  const discordHref=isPublicUrl(discordUrl)?discordUrl:defaultDiscordUrl
  const externalDiscord=isPublicUrl(discordHref)
  return <><PageTop kicker="We're here to help" title="Support" description="Find answers about accounts, setup, and game support."/><section className="bg-[#eee9de] text-[#171615]">
    <div className={`${shell} py-12 sm:py-16`}>
      <div className="mx-auto max-w-[820px]">
        <div className="mb-6 text-center"><p className="text-xs font-bold tracking-[.2em] text-[#9a6b22] uppercase">{t('Help center')}</p><h2 className="mt-2 font-condensed text-3xl font-extrabold tracking-wide uppercase sm:text-4xl">{t('Frequently asked questions')}</h2></div>
        <div className="border-y border-[#cfc7b8] bg-[#f7f3ea]">
          {faqs.map(([question,answer],index)=><details key={question} className="group border-b border-[#d5cdbf] last:border-0">
            <summary className="flex min-h-[68px] list-none items-center gap-4 px-4 py-4 marker:content-none [&::-webkit-details-marker]:hidden sm:px-6">
              <span className="w-7 shrink-0 font-mono text-xs font-semibold tracking-wider text-[#a9792b]">{String(index+1).padStart(2,'0')}</span>
              <span className="min-w-0 flex-1 font-condensed text-lg font-extrabold italic uppercase leading-tight sm:text-xl">{t(question)}</span>
              <span aria-hidden="true" className="ml-3 shrink-0 font-sans text-2xl font-normal transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 pl-16 pr-6 leading-6 text-[#5b564e]">{t(answer)}</p>
          </details>)}
        </div>
        <div className="mt-12">
          <h2 className="mb-4 font-condensed text-3xl font-extrabold italic uppercase sm:text-4xl">{t('Contact')}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href="mailto:contact@crowsgloba.com" className="flex min-h-[76px] items-center gap-4 border border-[#d5ccbd] bg-[#f7f3ea] px-5 py-4 transition hover:border-[#ad7b2c]">
              <Icon name="mail" size={23} className="text-[#a9792b]"/>
              <span><span className="block text-xs tracking-[.18em] text-[#6d665c] uppercase">{t('Email')}</span><span className="mt-1 block font-medium">contact@crowsgloba.com</span></span>
            </a>
            <a href={discordHref} target={externalDiscord?'_blank':undefined} rel={externalDiscord?'noreferrer':undefined} className="flex min-h-[76px] items-center gap-4 border border-[#d5ccbd] bg-[#f7f3ea] px-5 py-4 transition hover:border-[#ad7b2c]">
              <Icon name="discord" size={23} className="text-[#a9792b]"/>
              <span><span className="block text-xs tracking-[.18em] text-[#6d665c] uppercase">{t('Discord')}</span><span className="mt-1 block font-medium">{t('Talk to the team')}</span></span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section></>
}
function Missing({onDownload}:{onDownload:(showDetails:boolean)=>void}) {
  const t=useText()
  useEffect(()=>{
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    return ()=>{document.body.style.overflow=previous}
  },[])
  return <section aria-labelledby="not-found-title" className="fixed inset-0 z-[60] isolate grid min-h-screen place-items-center overflow-hidden bg-ink px-5">
    <Art name="hero" className="absolute inset-0 -z-20 size-full object-cover object-[center_30%]"/>
    <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,#0b0b0cd9_0%,#0b0b0cf5_52%,#0b0b0c_100%)]"/>
    <div className="relative max-w-xl text-center">
      <p className="font-display text-3xl font-extrabold tracking-wider text-ivory uppercase sm:text-5xl">CROWS GLOBAL</p>
      <p className="mt-3 font-display text-7xl font-extrabold tracking-widest text-gold sm:text-8xl">404</p>
      <div aria-hidden="true" className="mx-auto mt-3 h-px w-24 bg-gold/60"/>
      <h1 id="not-found-title" className="mt-5 font-display text-xl font-bold tracking-wider text-ivory uppercase">{t('Page not found')}</h1>
      <p className="mx-auto mt-4 max-w-sm leading-6 text-muted">{t('The page you are looking for does not exist or is not available right now.')}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <a href="/" className={`${primary} min-w-36 uppercase`}>{t('Back to home')}</a>
        <button type="button" onClick={()=>onDownload(false)} className={`${secondary} min-w-36 uppercase`}>{t('Download')}</button>
      </div>
    </div>
  </section>
}
export default function Pages({path,session,setSession,go,content,onDownload}: {path:string;session:string;setSession:(s:string)=>void;go:(to:string)=>void;content:SiteContent;onDownload:(showDetails:boolean)=>void}) {
  const t=useText()
  const [,folder,slug,...extra]=path.split('/')
  if(extra.length)return <Missing onDownload={onDownload}/>
  if(folder in archives)return <Archive folder={folder} slug={slug} content={content} onDownload={onDownload}/>
  if(folder==='rankings'&&slug){
    const categories:Record<string,string>={level:'Level','growth-rate':'Growth Rate',pvp:'PvP'}
    return categories[slug]?<RankingsPage initialCategory={categories[slug]}/>:<Missing onDownload={onDownload}/>
  }
  if(folder==='account'||path==='/characters')return <Dashboard {...{path,session,setSession,go}}/>
  if(slug)return <Missing onDownload={onDownload}/>
  switch(path){
    case '/game':return <Game/>
    case '/rankings':return <RankingsPage/>
    case '/media':return <Media/>
    case '/community':return <Community/>
    case '/webshop':return <Webshop products={content.products}/>
    case '/support':return <Support/>
    case '/login':case '/forgot-password':return <AccountForm {...{path,setSession,go}}/>
    case '/terms':case '/privacy':return <><PageTop kicker="Portal information" title={path==='/terms'?'Terms of Service':'Privacy Policy'} description="Official legal text is awaiting publication."/><section className={`${shell} py-10`}><div className={pane}><p className="leading-7 text-muted">{t(path==='/terms'?'This preview does not provide a game account, downloadable client, or game services. Acceptance in the registration demo is for testing the form only.':'Language and icon preferences stay in this browser. Demo account names stay in memory for the current session. Credentials and support submissions are not sent to a server.')}</p></div></section></>
    default:return <Missing onDownload={onDownload}/>
  }
}
