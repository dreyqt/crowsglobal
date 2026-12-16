import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Label } from './Accounts'
import { isPublicUrl, siteArtwork, type ManagedStory, type ShopProduct, type SiteContent } from './site-content'
import type { ClassFamily, Weapon } from './data'
import { Icon, Eyebrow, field, pane, primary, secondary, shell, useText } from './ui'

type Props = {
  content: SiteContent
  saveContent: (next: SiteContent) => boolean
  loadWarning: string
  saveError: string
}
type Tab = 'news' | 'events' | 'downloads' | 'webshop' | 'classes' | 'artwork' | 'settings'

const tabs: { id: Tab; label: string }[] = [
  { id: 'news', label: 'News & Events' },
  { id: 'events', label: 'Events' },
  { id: 'downloads', label: 'Download links' },
  { id: 'webshop', label: 'Webshop' },
  { id: 'classes', label: 'Classes' },
  { id: 'artwork', label: 'Site artwork' },
  { id: 'settings', label: 'Site settings' },
]
const classIcons = ['shield','sword','spear','blades','bow','fist','dagger','staff','wand','orb','cannon','target','wave','bolt','flame','spark']
const freshStory = (tab: 'news' | 'events'): ManagedStory => ({
  slug: '',
  category: tab === 'news' ? 'Announcements' : 'Upcoming',
  title: '',
  summary: '',
  art: 'citadel',
})
const freshProduct = (): ShopProduct => ({ id: '', name: '', description: '', price: '' })
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function ImagePicker({ image, setImage, label='Photo' }: { image?: string; setImage: (image?: string) => void; label?:string }) {
  const t = useText()
  const [error, setError] = useState('')
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    if (file.size > 1_000_000) {
      setError('Choose an image smaller than 1 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result)
        setError('')
      } else {
        setError('The selected image could not be read.')
      }
    }
    reader.onerror = () => setError('The selected image could not be read.')
    reader.readAsDataURL(file)
  }
  return <div className="grid gap-3">
    <label className="grid gap-2 text-sm font-semibold text-ivory">
      {t(label)}
      <input type="file" accept="image/*" onChange={choose} className={`${field} file:mr-3 file:border-0 file:bg-[#30291e] file:px-3 file:py-2 file:text-gold`}/>
    </label>
    {image&&<div className="flex items-center gap-3"><img src={image} alt="" className="size-20 border border-line object-cover"/><button type="button" className={secondary} onClick={()=>setImage(undefined)}>{t('Remove photo')}</button></div>}
    {error&&<p role="alert" className="text-sm text-red-300">{error}</p>}
  </div>
}

function Field({label,children}: {label:string;children:ReactNode}) {
  return <Label name={label}>{children}</Label>
}

export default function AdminDashboard({content,saveContent,loadWarning,saveError}: Props) {
  const t = useText()
  const [tab,setTab] = useState<Tab>('news')
  const [story,setStory] = useState<ManagedStory>(freshStory('news'))
  const [editingStory,setEditingStory] = useState('')
  const [product,setProduct] = useState<ShopProduct>(freshProduct())
  const [editingProduct,setEditingProduct] = useState('')
  const [downloadLinks,setDownloadLinks] = useState(content.downloadLinks)
  const [settings,setSettings] = useState(content)
  const [classFamilies,setClassFamilies] = useState(content.classes)
  const [selectedFamily,setSelectedFamily] = useState(0)
  const [selectedWeapon,setSelectedWeapon] = useState(0)
  const [siteImages,setSiteImages] = useState(content.siteImages)
  const [notice,setNotice] = useState('')
  const [error,setError] = useState('')
  const messages = [loadWarning,saveError,error].filter(Boolean)
  const activeFamily=classFamilies[selectedFamily]??classFamilies[0]
  const activeWeapon=activeFamily?.weapons[selectedWeapon]??activeFamily?.weapons[0]

  function persist(next: SiteContent, success: string) {
    if (!saveContent(next)) {
      setNotice('')
      return false
    }
    setError('')
    setNotice(success)
    return true
  }
  function changeTab(next: Tab) {
    setTab(next)
    setNotice('')
    setError('')
    if (next === 'news' || next === 'events') {
      setStory(freshStory(next))
      setEditingStory('')
    }
    if (next === 'webshop') {
      setProduct(freshProduct())
      setEditingProduct('')
    }
  }
  function saveStory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (tab !== 'news' && tab !== 'events') return
    const list = content[tab]
    const baseSlug = slugify(story.title)
    if (!baseSlug) {
      setError('Add a title before saving.')
      return
    }
    const slug = editingStory || (list.some(item => item.slug === baseSlug) ? `${baseSlug}-${Date.now()}` : baseSlug)
    const entry = { ...story, slug, category: story.category.trim() || (tab === 'news' ? 'Announcements' : 'Upcoming') }
    const nextList = editingStory ? list.map(item => item.slug === editingStory ? entry : item) : [entry,...list]
    const next = { ...content, [tab]: nextList }
    if (persist(next, editingStory ? 'Content updated.' : 'Content published.')) {
      setStory(freshStory(tab))
      setEditingStory('')
    }
  }
  function editStory(item: ManagedStory) {
    setStory({ ...item })
    setEditingStory(item.slug)
    setNotice('')
    setError('')
  }
  function deleteStory(slug: string) {
    if (tab !== 'news' && tab !== 'events') return
    if (!window.confirm('Delete this item from the website?')) return
    persist({ ...content, [tab]: content[tab].filter(item => item.slug !== slug) }, 'Content deleted.')
  }
  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const baseId = slugify(product.name)
    if (!baseId) {
      setError('Add a product name before saving.')
      return
    }
    const id = editingProduct || (content.products.some(item => item.id === baseId) ? `${baseId}-${Date.now()}` : baseId)
    const entry = { ...product, id }
    const products = editingProduct
      ? content.products.map(item => item.id === editingProduct ? entry : item)
      : [entry,...content.products]
    if (persist({ ...content, products }, editingProduct ? 'Product updated.' : 'Product added to the webshop.')) {
      setProduct(freshProduct())
      setEditingProduct('')
    }
  }
  function saveDownloads(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    for (const [platform,url] of Object.entries(downloadLinks)) {
      if (url && !isPublicUrl(url)) {
        setError(`${platform.toUpperCase()} download links must use http or https.`)
        return
      }
    }
    persist({ ...content, downloadLinks }, 'Download links updated.')
  }
  function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (settings.discordEnabled && !isPublicUrl(settings.discordUrl)) {
      setError('Enter a valid http or https Discord invite URL.')
      return
    }
    persist({ ...content, rates: settings.rates, discordUrl: settings.discordUrl, discordEnabled: settings.discordEnabled }, 'Site settings updated.')
  }
  function updateFamily(patch:Partial<ClassFamily>) {
    setClassFamilies(previous=>previous.map((family,index)=>index===selectedFamily?{...family,...patch}:family))
  }
  function updateWeapon(patch:Partial<Weapon>) {
    setClassFamilies(previous=>previous.map((family,index)=>index===selectedFamily?{
      ...family,
      weapons:family.weapons.map((weapon,index)=>index===selectedWeapon?{...weapon,...patch}:weapon),
    }:family))
  }
  function updateStage(index:number,value:string) {
    if(!activeWeapon)return
    updateWeapon({stages:activeWeapon.stages.map((stage,stageIndex)=>stageIndex===index?value:stage)})
  }
  function updateStageImage(index:number,image?:string) {
    if(!activeWeapon)return
    const stageImages=Array.from({length:activeWeapon.stages.length},(_,stageIndex)=>activeWeapon.stageImages?.[stageIndex])
    stageImages[index]=image
    updateWeapon({stageImages})
  }
  function updateSkill(index:number,patch:{name?:string;image?:string}) {
    if(!activeWeapon?.skills)return
    updateWeapon({skills:activeWeapon.skills.map((skill,skillIndex)=>skillIndex===index?{...skill,...patch}:skill)})
  }
  function saveClasses(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if(!classFamilies.every(family=>family.name.trim()&&family.weapons.length&&family.weapons.every(weapon=>weapon.name.trim()&&weapon.stages.length===5&&weapon.stages.every(stage=>stage.trim())&&weapon.skills?.every(skill=>skill.name.trim())))) {
      setError('Complete every class, weapon, progression, and skill name before saving.')
      return
    }
    persist({...content,classes:classFamilies},'Class content updated.')
  }
  function updateSiteImage(id:string,image?:string) {
    setSiteImages(previous=>{
      const next={...previous}
      if(image)next[id]=image
      else delete next[id]
      return next
    })
  }
  function saveArtwork(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    persist({...content,siteImages},'Site artwork updated.')
  }
  const storyList = tab === 'news' ? content.news : tab === 'events' ? content.events : []
  return <div>
    <section className="border-b border-line bg-panel"><div className={`${shell} py-10 sm:py-14`}><Eyebrow>Site management</Eyebrow><h1 className="mt-3 font-display text-3xl font-bold uppercase sm:text-5xl">{t('Admin Dashboard')}</h1><p className="mt-3 max-w-2xl leading-7 text-muted">Manage news, events, downloads, webshop items, class details, site artwork, server rates, and the community link.</p><p className="mt-4 border border-[#7c633e] bg-[#241d14] px-4 py-3 text-sm leading-6 text-gold">Preview mode: edits are saved only in this browser. This dashboard has no sign-in or server storage and is not secure for production use.</p></div></section>
    <section className={`${shell} py-8`}>
      <div role="tablist" aria-label="Dashboard sections" className="mb-6 flex flex-wrap gap-2">{tabs.map(item=><button type="button" role="tab" aria-selected={tab===item.id} key={item.id} onClick={()=>changeTab(item.id)} className={`${tab===item.id?'border-gold bg-gold text-ink':'border-line bg-panel text-muted hover:text-ivory'} min-h-11 border px-4 font-semibold`}>{t(item.label)}</button>)}</div>
      {messages.map(message=><p key={message} role="alert" className={`${pane} mb-4 border-red-900 text-red-200`}>{message}</p>)}
      {notice&&<p role="status" className={`${pane} mb-4 border-gold text-gold`}>{t(notice)}</p>}
      {(tab === 'news' || tab === 'events')&&<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,.8fr)]">
        <form onSubmit={saveStory} className={`${pane} grid gap-4`}>
          <h2 className="font-display text-xl font-bold uppercase">{editingStory?'Edit':'Add'} {tab === 'news'?'news item':'event'}</h2>
          <Field label="Title"><input className={field} required maxLength={120} value={story.title} onChange={event=>setStory({...story,title:event.target.value})}/></Field>
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Category"><input className={field} value={story.category} onChange={event=>setStory({...story,category:event.target.value})}/></Field><Field label="Date"><input className={field} type={tab==='events'?'datetime-local':'date'} value={tab==='events'?story.startsAt ?? '':story.date ?? ''} onChange={event=>setStory(tab==='events'?{...story,startsAt:event.target.value}:{...story,date:event.target.value})}/></Field></div>
          {tab==='events'&&<Field label="End date and time"><input className={field} type="datetime-local" value={story.endsAt ?? ''} onChange={event=>setStory({...story,endsAt:event.target.value})}/></Field>}
          <Field label="Description"><textarea className={`${field} min-h-28`} required maxLength={2000} value={story.summary} onChange={event=>setStory({...story,summary:event.target.value})}/></Field>
          {tab==='events'&&<div className="grid gap-4 sm:grid-cols-2"><Field label="Requirements"><input className={field} value={story.requirements ?? ''} onChange={event=>setStory({...story,requirements:event.target.value})}/></Field><Field label="Rewards"><input className={field} value={story.rewards ?? ''} onChange={event=>setStory({...story,rewards:event.target.value})}/></Field></div>}
          <ImagePicker image={story.image} setImage={image=>setStory({...story,image})}/>
          <div className="flex flex-wrap gap-2"><button className={primary}>{editingStory?'Save changes':'Publish'}</button>{editingStory&&<button type="button" className={secondary} onClick={()=>{setStory(freshStory(tab));setEditingStory('')}}>Cancel</button>}</div>
        </form>
        <section className={`${pane} grid gap-3`}><h2 className="font-display text-xl font-bold uppercase">Published {tab}</h2>
          {storyList.length?storyList.map(item=><article key={item.slug} className="flex gap-3 border-b border-line pb-3 last:border-0">
            {item.image&&<img src={item.image} alt="" className="size-16 shrink-0 object-cover"/>}
            <div className="min-w-0 grow"><h3 className="font-semibold">{item.title}</h3><p className="mt-1 line-clamp-2 text-sm text-muted">{item.summary}</p><div className="mt-2 flex gap-2"><button type="button" className={secondary} onClick={()=>editStory(item)}>Edit</button><button type="button" className={secondary} onClick={()=>deleteStory(item.slug)}>Delete</button></div></div>
          </article>):<p className="text-muted">No {tab} have been published yet.</p>}
        </section>
      </div>}
      {tab==='downloads'&&<form onSubmit={saveDownloads} className={`${pane} grid max-w-3xl gap-4`}>
        <h2 className="font-display text-xl font-bold uppercase">Download destinations</h2>
        <p className="text-sm leading-6 text-muted">Add an http or https link for each platform. The modal buttons will use these links when saved.</p>
        <Field label="PC download URL"><input className={field} type="url" placeholder="https://..." value={downloadLinks.pc} onChange={event=>setDownloadLinks({...downloadLinks,pc:event.target.value})}/></Field>
        <Field label="Mobile download URL"><input className={field} type="url" placeholder="https://..." value={downloadLinks.mobile} onChange={event=>setDownloadLinks({...downloadLinks,mobile:event.target.value})}/></Field>
        <button className={`${primary} justify-self-start`}>Save download links</button>
      </form>}
      {tab==='webshop'&&<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,.8fr)]">
        <form onSubmit={saveProduct} className={`${pane} grid gap-4`}>
          <h2 className="font-display text-xl font-bold uppercase">{editingProduct?'Edit':'Add'} webshop item</h2>
          <Field label="Product name"><input className={field} required maxLength={120} value={product.name} onChange={event=>setProduct({...product,name:event.target.value})}/></Field>
          <Field label="Description"><textarea className={`${field} min-h-28`} required maxLength={2000} value={product.description} onChange={event=>setProduct({...product,description:event.target.value})}/></Field>
          <Field label="Price"><input className={field} maxLength={40} placeholder="Optional" value={product.price} onChange={event=>setProduct({...product,price:event.target.value})}/></Field>
          <ImagePicker image={product.image} setImage={image=>setProduct({...product,image})}/>
          <div className="flex flex-wrap gap-2"><button className={primary}>{editingProduct?'Save changes':'Add product'}</button>{editingProduct&&<button type="button" className={secondary} onClick={()=>{setProduct(freshProduct());setEditingProduct('')}}>Cancel</button>}</div>
        </form>
        <section className={`${pane} grid gap-3`}><h2 className="font-display text-xl font-bold uppercase">Webshop items</h2>
          {content.products.length?content.products.map(item=><article key={item.id} className="flex gap-3 border-b border-line pb-3 last:border-0">
            {item.image&&<img src={item.image} alt="" className="size-16 shrink-0 object-cover"/>}
            <div className="min-w-0 grow"><h3 className="font-semibold">{item.name}</h3><p className="text-sm text-muted">{item.price}</p><p className="mt-1 line-clamp-2 text-sm text-muted">{item.description}</p><div className="mt-2 flex gap-2"><button type="button" className={secondary} onClick={()=>{setProduct({...item});setEditingProduct(item.id)}}>Edit</button><button type="button" className={secondary} onClick={()=>{if(window.confirm('Remove this item from the webshop?'))persist({...content,products:content.products.filter(product=>product.id!==item.id)},'Product removed.')}}>Delete</button></div></div>
          </article>):<p className="text-muted">No products have been added yet.</p>}
        </section>
      </div>}
      {tab==='classes'&&activeFamily&&activeWeapon&&<form onSubmit={saveClasses} className="grid items-start gap-5">
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <section className={`${pane} grid gap-4`}>
            <h2 className="font-display text-xl font-bold uppercase">Class family</h2>
            <Field label="Choose class"><select className={field} value={selectedFamily} onChange={event=>{setSelectedFamily(Number(event.target.value));setSelectedWeapon(0)}}>{classFamilies.map((family,index)=><option key={family.art} value={index}>{family.name}</option>)}</select></Field>
            <Field label="Class name"><input className={field} required maxLength={60} value={activeFamily.name} onChange={event=>updateFamily({name:event.target.value})}/></Field>
            <Field label="Class role"><input className={field} maxLength={80} value={activeFamily.role} onChange={event=>updateFamily({role:event.target.value})}/></Field>
            <Field label="Class description"><textarea className={`${field} min-h-24`} maxLength={500} value={activeFamily.description} onChange={event=>updateFamily({description:event.target.value})}/></Field>
            <Field label="Class symbol"><select className={field} value={activeFamily.icon} onChange={event=>updateFamily({icon:event.target.value})}>{classIcons.map(icon=><option key={icon} value={icon}>{icon}</option>)}</select></Field>
            <ImagePicker label="Class photo" image={activeFamily.image} setImage={image=>updateFamily({image})}/>
            <ImagePicker label="Class icon image" image={activeFamily.iconImage} setImage={iconImage=>updateFamily({iconImage})}/>
          </section>
          <section className={`${pane} grid gap-4`}>
            <h2 className="font-display text-xl font-bold uppercase">Weapon and progression</h2>
            <Field label="Weapon specialization"><select className={field} value={selectedWeapon} onChange={event=>setSelectedWeapon(Number(event.target.value))}>{activeFamily.weapons.map((weapon,index)=><option key={`${weapon.name}-${index}`} value={index}>{weapon.name}</option>)}</select></Field>
            <Field label="Weapon name"><input className={field} required maxLength={80} value={activeWeapon.name} onChange={event=>updateWeapon({name:event.target.value})}/></Field>
            <Field label="Weapon symbol"><select className={field} value={activeWeapon.icon} onChange={event=>updateWeapon({icon:event.target.value})}>{classIcons.map(icon=><option key={icon} value={icon}>{icon}</option>)}</select></Field>
            <ImagePicker label="Weapon icon image" image={activeWeapon.image} setImage={image=>updateWeapon({image})}/>
            <div className="grid gap-3">
              <h3 className="font-semibold text-gold">Five progression names and icons</h3>
              {activeWeapon.stages.map((stage,index)=><div key={index} className="grid gap-2 border-t border-line pt-3 sm:grid-cols-[1fr_1fr]">
                <Field label={`Progression ${index+1} name`}><input className={field} required maxLength={100} value={stage} onChange={event=>updateStage(index,event.target.value)}/></Field>
                <ImagePicker label={`Progression ${index+1} icon`} image={activeWeapon.stageImages?.[index]} setImage={image=>updateStageImage(index,image)}/>
              </div>)}
            </div>
          </section>
        </div>
        <section className={`${pane} grid gap-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-xl font-bold uppercase">Skills</h2><p className="mt-1 text-sm text-muted">Edit each displayed skill name and icon image for this weapon.</p></div><button type="button" className={secondary} onClick={()=>updateWeapon({skills:[...(activeWeapon.skills??[]),{name:`Skill ${(activeWeapon.skills?.length??0)+1}`} ]})}>Add skill</button></div>
          {activeWeapon.skills?.map((skill,index)=><div key={index} className="grid items-end gap-3 border-t border-line pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
            <Field label={`Skill ${index+1} name`}><input className={field} required maxLength={100} value={skill.name} onChange={event=>updateSkill(index,{name:event.target.value})}/></Field>
            <ImagePicker label={`Skill ${index+1} icon image`} image={skill.image} setImage={image=>updateSkill(index,{image})}/>
            <button type="button" disabled={(activeWeapon.skills?.length??0)<=1} className={secondary} onClick={()=>updateWeapon({skills:activeWeapon.skills?.filter((_,skillIndex)=>skillIndex!==index)})}>Remove skill</button>
          </div>)}
        </section>
        <button className={`${primary} justify-self-start`}>Save class changes</button>
      </form>}
      {tab==='artwork'&&<form onSubmit={saveArtwork} className="grid max-w-4xl gap-5">
        <section className={`${pane} grid gap-4`}>
          <div><h2 className="font-display text-xl font-bold uppercase">Website artwork</h2><p className="mt-2 leading-6 text-muted">Upload a replacement image for each artwork area. Images are saved in this browser and shared by every page using that artwork.</p></div>
          {siteArtwork.map(item=><div key={item.id} className="grid gap-2 border-t border-line pt-4"><h3 className="font-semibold">{item.label}</h3><ImagePicker label={item.label} image={siteImages[item.id]} setImage={image=>updateSiteImage(item.id,image)}/></div>)}
        </section>
        <button className={`${primary} justify-self-start`}>Save site artwork</button>
      </form>}
      {tab==='settings'&&<form onSubmit={saveSettings} className={`${pane} grid max-w-3xl gap-4`}>
        <h2 className="font-display text-xl font-bold uppercase">Homepage and community</h2>
        <p className="text-sm leading-6 text-muted">These values are displayed on the homepage. Use TBA until official server rates are confirmed.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Experience rate"><input className={field} maxLength={40} value={settings.rates.experience} onChange={event=>setSettings({...settings,rates:{...settings.rates,experience:event.target.value}})}/></Field>
          <Field label="Drop rate"><input className={field} maxLength={40} value={settings.rates.drop} onChange={event=>setSettings({...settings,rates:{...settings.rates,drop:event.target.value}})}/></Field>
          <Field label="Gold rate"><input className={field} maxLength={40} value={settings.rates.gold} onChange={event=>setSettings({...settings,rates:{...settings.rates,gold:event.target.value}})}/></Field>
          <Field label="Weapon mastery"><input className={field} maxLength={40} value={settings.rates.weaponMastery} onChange={event=>setSettings({...settings,rates:{...settings.rates,weaponMastery:event.target.value}})}/></Field>
        </div>
        <label className="flex items-center gap-3 border border-line bg-panel px-4 py-3">
          <input type="checkbox" checked={settings.discordEnabled} onChange={event=>setSettings({...settings,discordEnabled:event.target.checked})}/>
          <span><span className="block font-semibold">Discord link enabled</span><span className="mt-1 block text-xs text-muted">Turn this on when the invite is ready to share.</span></span>
        </label>
        <Field label="Discord invite URL"><input className={field} type="url" placeholder="https://discord.gg/..." value={settings.discordUrl} onChange={event=>setSettings({...settings,discordUrl:event.target.value})}/></Field>
        <button className={`${primary} justify-self-start`}>Save site settings</button>
      </form>}
    </section>
  </div>
}
