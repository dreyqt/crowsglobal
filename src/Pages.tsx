import { useContext, useEffect, useState, type FormEvent } from 'react'
import { AccountForm, Dashboard, Label } from './Accounts'
import { events, families, familyIconImage, features, guides, news, type Story } from './data'
import { Art, Eyebrow, Filters, Icon, Lightbox, Locale, PageTop, SectionHead, StoryCard, familyIcon, field, goldLink, pane, primary, secondary, shell, useText } from './ui'

const archives: Record<string,{title:string;description:string;art:string;items:Story[];categories?:string[]}> = {
  news:{title:'News & Updates', description:'Announcements, game updates, maintenance information, and patch notes from the portal.',art:'citadel',items:news,categories:['Announcements','Updates','Maintenance','Patch Notes']},
  events:{title:'Events & Rewards',description:'Discover event announcements. Schedules, rules, and rewards will appear when officially confirmed.',art:'battle',items:events,categories:['Current','Upcoming']},
  guides:{title:'Guides & Encyclopedia',description:'Browse the class compendium, portal tutorials, and the reference library.',art:'citadel',items:guides},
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
function Archive({folder,slug}: {folder:string;slug?:string}) {
  const data=archives[folder]
  const [category,setCategory]=useState('All')
  const [query,setQuery]=useState('')
  const now=Date.now()
  const t=useText()
  const item=data.items.find(s=>s.slug===slug)
  if(slug&&!item)return <Missing/>
  if(item)return <><PageTop kicker={item.category} title={item.title} description={item.summary} art={item.art}/><article className={`${shell} max-w-5xl py-9`}>
    <a href={`/${folder}`} className={goldLink}><Icon name="left" size={16}/>{t(data.title)}</a>
    <Art name={item.art} alt={t(item.title)} className="mt-3 max-h-[430px] w-full border border-line object-cover object-[center_35%]"/>
    {item.date&&<time dateTime={item.date} className="mt-5 block text-muted">{item.date}</time>}
    {folder==='events'?<EventSchedule item={item}/>:<p className="mt-6 text-base leading-7 text-muted">{t(item.summary)}</p>}
    {(folder==='guides'||item.slug==='choose-your-path')&&<a className={`${primary} mt-5`} href="/classes">{t('Explore classes')} <Icon name="arrow" size={16}/></a>}
  </article></>
  const filtered=data.items.map(s=>folder==='events'?{...s,category:eventStatus(s,now)}:s).filter(s=>(category==='All'||s.category===category)&&`${s.title} ${s.summary} ${s.category} ${t(s.title)} ${t(s.summary)}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <><PageTop kicker={folder==='news'?'The latest from the realm':'Realm resources'} title={data.title} description={data.description} art={data.art}/><section className={`${shell} py-10`}><Filters options={['All',...(data.categories ?? Array.from(new Set(data.items.map(s=>s.category))))]} value={category} setValue={setCategory} query={query} setQuery={setQuery}/>
    {folder==='news'&&category==='All'&&!query.trim()&&<a href={`/news/${news[0].slug}`} className="group relative isolate mb-6 flex min-h-60 flex-col justify-end overflow-hidden border border-line p-6 hover:border-gold sm:p-9"><Art name="citadel" className="absolute inset-0 -z-20 size-full object-cover object-[center_32%]"/><div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/65 to-black/15"/><Eyebrow>{t('Featured announcement')}</Eyebrow><h2 className="mt-3 font-display text-3xl font-bold">{t(news[0].title)}</h2><span className={`${goldLink} mt-2`}>{t('Read more')} <Icon name="arrow" size={15}/></span></a>}
    {filtered.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(story=><StoryCard key={story.slug} story={story} folder={folder}/>)}</div>:<p role="status" className={pane}>{t(category==='Current'&&!query?'No current events are confirmed.':'No entries match your selection.')}</p>}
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
const ranked = [
  ['Ashveil','Obsidian Court',0,68,2290,18.6,'Raven'],['Nightglass','Veilbound',3,65,2390,15.2,'Raven'],['Vesper','Obsidian Court',2,67,2050,21.4,'Raven'],['Cinder','Iron Oath',4,63,2120,12.8,'Thorn'],['Duskmere','Iron Oath',1,69,2035,17.1,'Thorn'],['Sable','Veilbound',2,71,2410,23.7,'Thorn'],
] as const
function Rankings({initialCategory='Player'}:{initialCategory?:string}) {
  const t=useText()
  const locale=useContext(Locale)
  const [category,setCategory]=useState(initialCategory)
  const [server,setServer]=useState('All servers')
  const [query,setQuery]=useState('')
  const guild=category==='Guild'
  const rows=[...ranked].filter(r=>server==='All servers'||server===r[6]).sort((a,b)=>category==='PvP'?b[4]-a[4]:category==='Growth Rate'?b[5]-a[5]:b[3]-a[3])
  const tableRows = guild ? rows.filter((row,i)=>rows.findIndex(r=>r[1]===row[1])===i).map(r=>{const members=rows.filter(x=>x[1]===r[1]);return {name:r[1],detail:r[0],cls:r[2],level:r[3],points:members.reduce((sum,x)=>sum+x[4],0),growth:members.reduce((sum,x)=>sum+x[5],0)/members.length,server:r[6]}}).sort((a,b)=>b.points-a.points) : rows.map(r=>({name:r[0],detail:r[1],cls:r[2],level:r[3],points:r[4],growth:r[5],server:r[6]}))
  const filtered=tableRows.map((row,i)=>({...row,rank:i+1})).filter(r=>`${r.name} ${r.detail}`.toLowerCase().includes(query.trim().toLowerCase()))
  const title=category==='Level'?'Level Ranking':category==='Growth Rate'?'Growth Rate Ranking':category==='PvP'?'PvP Ranking':'Rankings'
  const showMetric=category!=='Level'
  const metricLabel=guild?'Guild points':category==='Growth Rate'?'Growth Rate':'PvP points'
  return <><PageTop kicker="Hall of distinction" title={title} description="Compare player, guild, level, growth-rate, and PvP standings in a clearly labeled leaderboard preview." art="battle"/><section className={`${shell} py-10`}><p className="mb-5 border border-[#7c633e] bg-[#241d14] px-4 py-3 font-semibold text-gold">{t('Demonstration data · Not connected to live servers')}</p>
    <Filters options={['Player','Guild','Level','Growth Rate','PvP']} value={category} setValue={setCategory} query={query} setQuery={setQuery} placeholder="Search player or guild"/>
    <div className="mb-5 max-w-xs"><Label name="Server"><select className={field} value={server} onChange={e=>setServer(e.target.value)}>{['All servers','Raven','Thorn'].map(s=><option key={s} value={s}>{s==='All servers'?t(s):s}</option>)}</select></Label></div>
    <div className="overflow-x-auto border border-line"><table className="w-full min-w-[560px] text-left"><caption className="sr-only">{t(title)} ({t('Demo')})</caption><thead className="border-b border-line bg-[#221c15] text-gold"><tr>{['Rank',guild?'Guild':'Character',guild?'Representative':'Guild','Class','Level','Server',...(showMetric?[metricLabel]:[])].map(h=><th scope="col" className="px-3 py-3 sm:px-5" key={h}>{t(h)}</th>)}</tr></thead><tbody>{filtered.map(r=><tr className="border-b border-line bg-panel last:border-b-0" key={r.name}><td className="px-3 py-4 font-bold text-gold sm:px-5">#{r.rank}</td><th scope="row" className="px-3 py-4 sm:px-5">{r.name}</th><td className="px-3 py-4 text-muted sm:px-5">{r.detail}</td><td className="px-3 py-4 sm:px-5"><span className="inline-flex items-center gap-2"><Icon name={families[r.cls].icon} custom={familyIcon(families[r.cls].art)} asset={familyIconImage(families[r.cls])} size={17} className="text-gold"/>{families[r.cls].name}</span></td><td className="px-3 py-4 sm:px-5">{r.level}</td><td className="px-3 py-4 sm:px-5">{r.server}</td>{showMetric&&<td className="px-3 py-4 sm:px-5">{category==='Growth Rate'?`${new Intl.NumberFormat(locale,{minimumFractionDigits:1,maximumFractionDigits:1}).format(r.growth)}%`:r.points.toLocaleString(locale)}</td>}</tr>)}</tbody></table>{!filtered.length&&<p role="status" className="p-5 text-muted">{t('No entries match your selection.')}</p>}</div>
  </section></>
}
const gallery=[['hero','The Raven Knight'],['citadel','Citadel in the mist'],['battle','Clash of steel'],['dragon','Beneath the citadel'],...families.map(f=>[f.art,f.name])]
function Media() {
  const t=useText()
  const [filter,setFilter]=useState('All')
  const [selected,setSelected]=useState<string[]|null>(null)
  const caption=(title:string)=>families.some(f=>f.name===title)?title:t(title)
  return <><PageTop kicker="Media vault" title="Media" description="Original concept art and a home for future trailers, gameplay footage, and screenshots." art="hero"/><section className={`${shell} py-10`}><div className="mb-6 flex flex-wrap gap-2" aria-label={t('Filter by category')}>{['All','Artwork','Screenshots','Trailers','Gameplay'].map(tab=><button key={tab} aria-pressed={tab===filter} className={`${tab===filter?primary:secondary} min-h-11`} onClick={()=>setFilter(tab)}>{t(tab)}</button>)}</div>
    {(filter==='All'||filter==='Artwork')?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{gallery.map(([art,title])=><button key={art} onClick={()=>setSelected([art,title])} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden border border-line p-4 text-left hover:border-gold"><Art name={art} className="absolute inset-0 -z-20 size-full object-cover object-[center_33%] transition duration-500 group-hover:scale-105"/><div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/20 to-transparent"/><span className="flex w-full items-end justify-between gap-3"><span><span className="block text-sm font-semibold text-gold">{t('Artwork')}</span><span className="font-display text-lg font-bold">{caption(title)}</span></span><Icon name="image" className="text-gold"/></span></button>)}</div>:<div className={pane}><Icon name={filter==='Screenshots'?'image':'play'} size={30} className="text-gold"/><h2 className="mt-3 font-display text-xl font-bold">{t(filter)}</h2><p className="mt-2 text-muted">{t('Approved media will appear here once supplied.')}</p></div>}
    {selected&&<Lightbox name={selected[0]} label={caption(selected[1])} close={()=>setSelected(null)}/>}
  </section></>
}

function Community() {
  const t=useText()
  return <><PageTop kicker="Stand together" title="Community" description="A space for players, creators, and official community updates." art="battle"/><section className={`${shell} py-10`}><SectionHead label="Around the realm" title="Community channels"/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[
    ['Official social channels','globe','Official channel links have not been supplied.'],['Featured streamers','play','Streamer profiles and livestream previews will appear here when verified.'],['Creator spotlight','spark','Creator features and community highlights will be published once confirmed.'],
  ].map(([title,icon,text])=><article key={title} className={pane}><Icon name={icon} size={28} className="text-gold"/><h2 className="mt-3 font-display text-xl font-bold">{t(title)}</h2><p className="mt-2 leading-6 text-muted">{t(text)}</p></article>)}</div><a className={`${secondary} mt-6`} href="/news">{t('View all news')} <Icon name="arrow" size={16}/></a></section></>
}
function Download() {
  const t=useText()
  const [noticed,setNoticed]=useState(false)
  return <><PageTop kicker="Prepare for the realm" title="Download" description="The official PC client, release information, and installation resources will be listed here once available." art="hero"/><section className={`${shell} grid gap-4 py-10 lg:grid-cols-[1.2fr_1fr]`}>
    <div className={pane}><Eyebrow>{t('PC client')}</Eyebrow><h2 className="mt-3 font-display text-3xl font-bold">{t('Download game')}</h2><p className="mt-3 leading-7 text-muted">{t('No official installer link or client version has been supplied.')}</p><button className={`${primary} mt-5`} onClick={()=>setNoticed(true)}><Icon name="download" size={17}/>{t('Check download availability')}</button>{noticed&&<p role="status" className="mt-4 text-gold">{t('The official PC download is not available yet.')}</p>}</div>
    <div className={pane}><h2 className="font-display text-xl font-bold">{t('System requirements')}</h2><p className="mt-2 text-muted">{t('Minimum and recommended hardware requirements are not yet published.')}</p><h2 className="mt-6 font-display text-xl font-bold">{t('Installation instructions')}</h2><p className="mt-2 text-muted">{t('The official installation guide will be added with the client.')}</p><a href="/support" className={`${goldLink} mt-2`}>{t('Installation issues')} <Icon name="arrow" size={16}/></a></div>
  </section></>
}

const faqs=[
  ['Account issues','Can I create a game account here?','Registration is a local form demo. No game account is created.'],
  ['Account issues','How can I reset my password?','The reset page is a preview and does not send email or change credentials.'],
  ['Installation issues','Where is the PC installer?','The download page will show the official installer once a link is supplied.'],
  ['Technical support','Are system requirements available?','Official system requirements have not been published here.'],
  ['Bug reports','Can I report an issue?','You can preview the form below. Reports are not transmitted or saved.'],
]
function Support() {
  const t=useText()
  const [filter,setFilter]=useState('All')
  const [query,setQuery]=useState('')
  const [status,setStatus]=useState('')
  const results=faqs.filter(([group,q,a])=>(filter==='All'||filter===group)&&`${group} ${q} ${a} ${t(group)} ${t(q)} ${t(a)}`.toLowerCase().includes(query.trim().toLowerCase()))
  function submit(e:FormEvent<HTMLFormElement>) {e.preventDefault();setStatus('Ticket preview validated. No message was sent or saved.');e.currentTarget.reset()}
  return <><PageTop kicker="We're here to help" title="Support" description="Find answers about accounts, setup, and game support. The ticket form is a local preview."/><section className={`${shell} py-10`}><SectionHead label="Help center" title="Frequently asked questions"/><Filters options={['All',...new Set(faqs.map(f=>f[0]))]} value={filter} setValue={setFilter} query={query} setQuery={setQuery} placeholder="Search the FAQ"/>
    <div className="grid gap-2">{results.length?results.map(([group,q,a])=><details key={q} className="border border-line bg-panel px-4"><summary className="min-h-12 py-3.5 font-semibold">{t(q)}</summary><p className="pb-4 leading-6 text-muted"><span className="text-gold">{t(group)}:</span> {t(a)}</p></details>):<p className={pane} role="status">{t('No entries match your selection.')}</p>}</div>
    <form onSubmit={submit} onInvalid={e=>{const input=e.target as HTMLInputElement;input.setCustomValidity(t(input.validity.valueMissing?'Complete this field.':'Check this field.'));}} onInput={e=>(e.target as HTMLInputElement).setCustomValidity?.('')} className={`${pane} mt-9 grid max-w-3xl gap-4`}><SectionHead label="Demo" title="Contact support"/><p className="-mt-5 text-muted">{t('Use sample details. This form does not send or store a support ticket.')}</p><div className="grid gap-4 sm:grid-cols-2"><Label name="Email address"><input className={field} type="email" required/></Label><Label name="Category"><select className={field} required>{Array.from(new Set(faqs.map(f=>f[0]))).map(f=><option key={f} value={f}>{t(f)}</option>)}</select></Label></div><Label name="Subject"><input className={field} minLength={3} required/></Label><Label name="Message"><textarea className={`${field} min-h-28`} minLength={10} required/></Label><button className={`${primary} justify-self-start`}>{t('Send ticket')} <Icon name="arrow" size={16}/></button>{status&&<p role="status" className="text-gold">{t(status)}</p>}</form>
  </section></>
}
function Missing(){const t=useText();return <><PageTop kicker="Beyond the map" title="Page not found" description="This page may have moved. Return to the portal to continue exploring."/><div className={`${shell} py-10`}><a className={primary} href="/">{t('Home')} <Icon name="arrow" size={16}/></a></div></>}
export default function Pages({path,session,setSession,go}: {path:string;session:string;setSession:(s:string)=>void;go:(to:string)=>void}) {
  const t=useText()
  const [,folder,slug,...extra]=path.split('/')
  if(extra.length)return <Missing/>
  if(folder in archives)return <Archive folder={folder} slug={slug}/>
  if(folder==='rankings'&&slug){
    const categories:Record<string,string>={level:'Level','growth-rate':'Growth Rate',pvp:'PvP'}
    return categories[slug]?<Rankings initialCategory={categories[slug]}/>:<Missing/>
  }
  if(folder==='account'||path==='/characters')return <Dashboard {...{path,session,setSession,go}}/>
  if(slug)return <Missing/>
  switch(path){
    case '/game':return <Game/>
    case '/rankings':return <Rankings/>
    case '/media':return <Media/>
    case '/community':return <Community/>
    case '/download':return <Download/>
    case '/support':return <Support/>
    case '/register':case '/login':case '/forgot-password':return <AccountForm {...{path,setSession,go}}/>
    case '/terms':case '/privacy':return <><PageTop kicker="Portal information" title={path==='/terms'?'Terms of Service':'Privacy Policy'} description="Official legal text is awaiting publication."/><section className={`${shell} py-10`}><div className={pane}><p className="leading-7 text-muted">{t(path==='/terms'?'This preview does not provide a game account, downloadable client, or game services. Acceptance in the registration demo is for testing the form only.':'Language and icon preferences stay in this browser. Demo account names stay in memory for the current session. Credentials and support submissions are not sent to a server.')}</p></div></section></>
    default:return <Missing/>
  }
}
