import { useContext, useEffect, useState, type ReactNode } from 'react'
import { AccountForm, Dashboard } from './Accounts'
import RankingsPage from './Rankings'
import { features, guides, type Story } from './data'
import { isPublicUrl, useSiteContent, type SiteContent } from './site-content'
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
function MobileRequirements() {
  const t=useText()
  const requirements=[
    ['Operating system','Android 7 or above','iOS 16 or above'],
    ['Memory','4 GB','4 GB'],
    ['Processor','Snapdragon 820 (Adreno 530) or Exynos 8895 (Mali-G71)','A13 Bionic'],
    ['Phone','Galaxy S8 or above (Exynos 9)','iPhone 11 or above'],
    ['Tablet','Galaxy Tab S3 / Galaxy Tab A10.1','iPad (7th generation)'],
  ]
  return <div className="overflow-x-auto">
    <p className="mb-2 text-sm text-muted">{t('Recommended minimum specifications:')}</p>
    <table className="w-full min-w-[400px] border-collapse text-left text-xs">
      <thead><tr className="border-b border-line text-gold"><th scope="col" className="p-2">{t('Category')}</th><th scope="col" className="p-2">Android</th><th scope="col" className="p-2">iOS</th></tr></thead>
      <tbody>{requirements.map(([category,android,ios])=><tr key={category} className="border-b border-line last:border-0"><th scope="row" className="p-2 font-semibold text-ivory">{t(category)}</th><td className="p-2 leading-5 text-muted">{android}</td><td className="p-2 leading-5 text-muted">{ios}</td></tr>)}</tbody>
    </table>
  </div>
}
type SupportFaq={category:string;question:string;answer:string|ReactNode}
const faqs:SupportFaq[]=[
  {category:'Account',question:'How do I create my account?',answer:'Account registration will be available when official account services launch. This preview does not create an account.'},
  {category:'Account',question:'I forgot my password. What now?',answer:'Password recovery is not connected to an email service yet. Official recovery instructions will be shared when accounts are available.'},
  {category:'Game information',question:'Is the game free?',answer:'Pricing and access details have not been announced. Please check the official community channels for updates.'},
  {category:'Installation / Launch',question:'The launcher does not open or is blocked.',answer:'The official launcher and troubleshooting guide are not available yet. Check back when the client is released.'},
  {category:'System requirements',question:'Will my PC run the game?',answer:'Full PC system requirements have not been published yet. CROWS GLOBAL requires a 64-bit processor environment.'},
  {category:'Player reports',question:'I found a bug or a cheater.',answer:'Official reporting instructions have not been announced. The contact links below can be used to reach the team.'},
  {category:'System (PC)',question:'How do I turn off Sleep Mode?',answer:'Open Menu > Settings > Functions > Convenience, then turn Sleep Mode off.'},
  {category:'System (PC)',question:'How do I switch between fullscreen and windowed mode?',answer:'Press Alt + Enter to switch from fullscreen to windowed mode. You can also adjust the display under Menu > Environment > Graphic.'},
  {category:'Installation / Launch (PC)',question:'Where can I check my PC system information?',answer:'Open the Windows Start menu, select Settings > System > Information, and check your Windows version, processor, installed RAM, and system type. CROWS GLOBAL requires a 64-bit processor environment.'},
  {category:'Installation / Launch (PC)',question:'How do I install and play CROWS GLOBAL on PC?',answer:'Select Download, install the official launcher, and run the PC client that suits your system settings. An installation guide will be added here when available.'},
  {category:'Installation / Launch (Mobile)',question:'What are the recommended mobile settings for CROWS GLOBAL?',answer:<MobileRequirements/>},
]
function Support() {
  const t=useText()
  const {discordUrl,discordEnabled}=useSiteContent()
  return <><PageTop kicker="We're here to help" title="Support" description="Find answers about accounts, setup, and game support."/><section className="relative isolate overflow-hidden border-b border-line bg-ink">
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_12%_12%,#3b2b174d,transparent_38%),linear-gradient(135deg,#111113,#0b0b0c_62%)]"/>
    <div className={`${shell} py-10 sm:py-14`}>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <p className="flex items-center gap-2 text-xs font-semibold tracking-[.2em] text-gold uppercase"><Icon name="shield" size={17}/>{t('CROWS GLOBAL · Player care')}</p>
        <span className="font-mono text-xs tracking-widest text-muted">HELP DESK / 01</span>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,.75fr)]">
        <div>
          <div className="mb-5 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold tracking-[.18em] text-muted uppercase">{t('Quick answers')}</p><h2 className="mt-2 font-display text-2xl font-bold uppercase sm:text-3xl">{t('Frequently asked questions')}</h2></div><span className="hidden font-mono text-sm text-gold sm:block">{String(faqs.length).padStart(2,'0')} / FAQ</span></div>
          <div className="grid gap-3 sm:grid-cols-2">
            {faqs.map(({category,question,answer},index)=><details key={question} className="group border border-line bg-panel/80 transition hover:border-[#766344] open:border-[#766344]">
              <summary className="flex min-h-[82px] list-none items-center gap-3 px-3 py-3 marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="grid size-8 shrink-0 place-items-center border border-line bg-ink font-mono text-xs text-gold">{String(index+1).padStart(2,'0')}</span>
                <span className="min-w-0 flex-1"><span className="block text-[10px] font-semibold tracking-[.12em] text-gold uppercase">{t(category)}</span><span className="mt-1 block font-semibold leading-5">{t(question)}</span></span>
                <span aria-hidden="true" className="shrink-0 font-sans text-xl text-gold transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="border-t border-line px-4 py-4 pl-14 leading-6 text-muted">{typeof answer==='string'?<p>{t(answer)}</p>:answer}</div>
            </details>)}
          </div>
        </div>
        <aside className="relative overflow-hidden border border-[#766344] bg-[#171511] p-5 sm:p-7">
          <div aria-hidden="true" className="absolute -top-14 -right-12 size-48 rotate-12 border border-[#766344]/40"/>
          <div className="relative">
            <p className="text-xs font-semibold tracking-[.2em] text-gold uppercase">{t('Direct line')}</p>
            <h2 className="mt-3 font-display text-2xl font-bold uppercase">{t('Contact the team')}</h2>
            <p className="mt-3 leading-6 text-muted">{t('For help that is not covered above, reach our team through one of these channels.')}</p>
            <div className="mt-6 grid gap-3">
              <a href="mailto:contact@crowsglobal.com" className="group flex min-h-[76px] items-center gap-4 border border-line bg-ink px-4 py-3 transition hover:border-gold">
                <span className="grid size-11 shrink-0 place-items-center border border-line text-gold"><Icon name="mail" size={22}/></span>
                <span className="min-w-0"><span className="block text-xs tracking-[.16em] text-muted uppercase">{t('Email')}</span><span className="mt-1 block break-all font-semibold group-hover:text-gold">contact@crowsglobal.com</span></span>
              </a>
              {discordEnabled && isPublicUrl(discordUrl)?<a href={discordUrl} target="_blank" rel="noreferrer" className="group flex min-h-[76px] items-center gap-4 border border-line bg-ink px-4 py-3 transition hover:border-gold">
                <span className="grid size-11 shrink-0 place-items-center border border-line text-gold"><Icon name="discord" size={22}/></span>
                <span><span className="block text-xs tracking-[.16em] text-muted uppercase">{t('Discord')}</span><span className="mt-1 block font-semibold group-hover:text-gold">{t('Talk to the team')}</span></span>
              </a>:<button type="button" disabled className="group flex min-h-[76px] cursor-not-allowed items-center gap-4 border border-line bg-ink px-4 py-3 opacity-70">
                <span className="grid size-11 shrink-0 place-items-center border border-line text-gold"><Icon name="discord" size={22}/></span>
                <span><span className="block text-xs tracking-[.16em] text-muted uppercase">{t('Discord')}</span><span className="mt-1 block font-semibold">{t('Discord link coming soon')}</span></span>
              </button>}
            </div>
            <p className="mt-6 border-t border-line pt-4 font-mono text-xs tracking-wide text-muted">{t('CROWS GLOBAL SUPPORT · Here to help')}</p>
          </div>
        </aside>
      </div>
    </div>
  </section></>
}
const privacySections=[
  ['Information we collect','This website is currently a preview. Its login and registration forms do not create real accounts or send credentials to a CROWS GLOBAL account service, and this preview does not accept payments. Language, icon, and site-content preferences may be stored in your browser. The website host and Google Fonts may receive technical connection details such as your IP address and browser information when serving pages.'],
  ['How information is used','We use browser preferences to display the site as selected and technical connection data to deliver and protect the website. If official game accounts or purchases are introduced, account email and name, character or gameplay data, purchase records, IP addresses, and login or payment timestamps may be used to provide those services, recover accounts, fulfill purchases, and prevent fraud. We will update this notice before those services collect data.'],
  ['Cookies and third parties','This preview stores preferences in browser local storage; it does not use advertising or analytics cookies in the app. Google Fonts is loaded from Google, and email and Discord links open third-party services. Those providers handle information under their own privacy notices. Hosting providers may process technical request data to operate the site.'],
  ['Sharing and retention','We do not sell personal information. We may share limited technical data with providers needed to operate the website or when required by law. Browser preferences remain until you clear this site’s local storage. Records held by your email, Discord, or internet providers are subject to their own retention practices.'],
  ['Your choices and contact','You can remove saved site preferences by clearing this website’s storage in your browser. For privacy questions or requests concerning messages you send to us, contact contact@crowsglobal.com. Rights and response requirements depend on the law that applies to you.'],
]
const termsSections=[
  ['The service','The current CROWS GLOBAL website is a preview. Its login, registration, and password-recovery forms are demonstrations only; they do not create a game account, provide game access, or process purchases. These terms will be updated before real account or purchase services launch.'],
  ['Accounts and security','When official accounts are available, keep your password secure and do not share it. The team will never ask you to disclose your password. Multiple accounts are permitted only where the official server rules allow them.'],
  ['Fair play and conduct','When game services are available, cheats, bots, macros, modified game files, and exploiting bugs are prohibited. Harassment, threats, hate speech, and scams on official game channels are also prohibited. We may restrict or suspend access to protect players or the service, subject to applicable law.'],
  ['Items and purchases','The current preview does not sell or deliver game items. If purchases become available, prices, delivery, and applicable cancellation or refund terms will be shown before purchase. Virtual items, characters, and currency have no cash value outside the game and may only be used or transferred as the game rules allow. Nothing here removes rights that cannot be waived under applicable law.'],
  ['Availability and changes','The service may be unavailable for maintenance, updates, or technical issues. Progress may be reset during tests; we will provide notice where practical. We may update these terms by publishing a revised version here, and will provide any additional notice required by law.'],
  ['Contact','Questions about these terms can be sent to contact@crowsglobal.com. These terms do not limit any mandatory rights or protections available under the laws that apply to you.'],
]
function LegalPage({path}: {path:string}) {
  const t=useText()
  const privacy=path==='/privacy'
  const title=privacy?'Privacy Policy':'Terms of Service'
  const sections=privacy?privacySections:termsSections
  return <><PageTop kicker="Portal information" title={title} description={privacy?'How this website preview handles information and your choices.':'The rules for using the CROWS GLOBAL website preview and future game services.'}/><section className={`${shell} py-9 sm:py-12`}>
    <p className={`${pane} mb-5 leading-6 text-muted`}>{t('These terms describe the current website preview. The account, gameplay, and purchase sections apply only if those services are launched, and the policies will be updated to reflect their actual operation.')}</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {sections.map(([heading,body],index)=><article key={heading} className="border border-line bg-panel p-4 sm:p-5">
        <p className="font-mono text-xs tracking-widest text-gold">{String(index+1).padStart(2,'0')} / {t(privacy?'Privacy':'Terms')}</p>
        <h2 className="mt-2 font-display text-lg font-bold">{t(heading)}</h2>
        <p className="mt-2 leading-6 text-muted">{t(body)}</p>
      </article>)}
    </div>
    <p className="mt-5 text-xs text-muted">{t('Last updated')}: 16 December 2026</p>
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
    case '/terms':case '/privacy':return <LegalPage path={path}/>
    default:return <Missing onDownload={onDownload}/>
  }
}
