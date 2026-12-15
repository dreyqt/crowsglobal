import { useContext, useEffect, useRef, useState } from 'react'
import { familyIconImage, featuredWeaponByFamily, type ClassFamily } from './data'
import { useSiteContent } from './site-content'
import { Art, Eyebrow, Icon, IconPreferences, PageTop, familyIcon, field, pane, primary, secondary, SectionHead, shell, useText } from './ui'

const motifs = ['target','wave','shield','bolt','flame','spark']
const choices = ['shield','sword','spear','blades','bow','fist','dagger','staff','wand','orb','cannon',...motifs.filter(name=>name!=='shield')]
type IconTarget = { id:string; icon:string; image?:string; label:string }
function IconEditor({targets,close}: {targets:IconTarget[];close:()=>void}) {
  const t=useText()
  const {icons,save}=useContext(IconPreferences)
  const dialog=useRef<HTMLDialogElement>(null)
  const [active,setActive]=useState(0)
  const [draft,setDraft]=useState(icons[targets[0].id] ?? '')
  const [message,setMessage]=useState('')
  const [loading,setLoading]=useState(false)
  const target=targets[active]
  useEffect(()=>{
    const node=dialog.current
    const previous=document.activeElement
    node?.showModal()
    return ()=>{node?.close();if(previous instanceof HTMLElement)previous.focus()}
  },[])
  async function upload(file?:File) {
    if(!file)return
    if(!['image/png','image/webp','image/svg+xml'].includes(file.type)||file.size>200*1024){setMessage('Choose a PNG, WebP, or SVG under 200 KB.');return}
    const reader=new FileReader()
    setLoading(true)
    reader.onload=()=>{setDraft(String(reader.result));setMessage('');setLoading(false)}
    reader.onerror=()=>{setMessage('Could not read the image.');setLoading(false)}
    reader.readAsDataURL(file)
  }
  return <dialog ref={dialog} aria-labelledby="icon-editor-title" onCancel={e=>{e.preventDefault();close()}} className="m-auto max-h-[90dvh] w-[min(94vw,580px)] overflow-auto border border-[#80663c] bg-panel p-5 text-ivory backdrop:bg-black/80 sm:p-7">
    <div className="flex items-center justify-between gap-2"><h2 id="icon-editor-title" className="font-display text-2xl font-bold">{t('Customize icons')}</h2><button type="button" aria-label={t('Close')} onClick={close} className="grid size-11 shrink-0 place-items-center text-gold"><Icon name="close"/></button></div>
    <p className="mt-1 leading-6 text-muted">{t('Icon changes are saved in this browser.')}</p>
    <label className="mt-5 grid gap-2 font-medium">{t('Icon to change')}<select disabled={loading} value={active} className={field} onChange={e=>{const i=Number(e.target.value);setActive(i);setDraft(icons[targets[i].id]??'');setMessage('')}}>{targets.map((item,i)=><option key={item.id} value={i}>{item.label}</option>)}</select></label>
    <div className="mt-4 flex items-center gap-3"><span className="grid size-14 place-items-center border border-gold bg-ink text-gold"><Icon name={draft||target.icon} custom={draft?undefined:target.id} asset={draft?undefined:target.image} size={30}/></span><span>{t('Icon preview')}</span></div>
    <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8">{choices.map((name,i)=><button disabled={loading} type="button" key={name} aria-label={`${t('Icon')} ${i+1}`} aria-pressed={(draft||target.icon)===name} onClick={()=>{setDraft(name);setMessage('')}} className={`grid min-h-11 place-items-center border ${(draft||target.icon)===name?'border-gold bg-[#372b1b] text-gold':'border-line bg-ink text-muted hover:text-gold'}`}><Icon name={name} size={22}/></button>)}</div>
    <label className="relative mt-5 flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border border-line px-3 py-2.5 font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold"><Icon name="image" size={17} className="text-gold"/>{t('Upload an icon')}<span className="text-muted">PNG / WebP / SVG · 200 KB</span><input key={active} type="file" accept=".svg,.png,.webp" disabled={loading} onChange={e=>void upload(e.target.files?.[0])} className="absolute inset-0 size-full cursor-pointer opacity-0"/></label>
    {message&&<p role="alert" className="mt-3 text-[#ffa995]">{t(message)}</p>}
    <div className="mt-5 flex flex-wrap gap-2"><button disabled={loading} type="button" onClick={()=>{if(save(target.id,draft))close();else setMessage('Icon could not be saved in this browser.')}} className={primary}>{t('Save icon')}</button><button disabled={loading} type="button" onClick={()=>{setDraft('');setMessage('')}} className={secondary}>{t('Use default')}</button></div>
  </dialog>
}
export default function Classes({initial=0}: {initial?:number}) {
  const t=useText()
  const {classes:families}=useSiteContent()
  const weaponIndexFor=(item:ClassFamily)=>Math.max(0,item.weapons.findIndex(path=>path.name===featuredWeaponByFamily[item.name]))
  const [family,setFamily]=useState(initial)
  const [weapon,setWeapon]=useState(()=>weaponIndexFor(families[initial] ?? families[0]))
  const [stage,setStage]=useState(0)
  const [editing,setEditing]=useState(false)
  const current=families[family] ?? families[0]
  const path=current.weapons[weapon] ?? current.weapons[0]
  const weaponIcon=(name:string)=>`weapon:${current.art}:${name}`
  const targets=[
    {id:familyIcon(current.art),icon:current.icon,image:familyIconImage(current),label:`${t('Class')} · ${current.name}`},
    {id:weaponIcon(path.name),icon:path.icon,image:path.image,label:`${t('Weapon')} · ${path.name}`},
  ]
  function changeFamily(index:number) {setFamily(index);setWeapon(weaponIndexFor(families[index] ?? families[0]));setStage(0)}
  function changeWeapon(index:number) {setWeapon(index);setStage(0)}
  return <>
    <PageTop kicker="The class compendium" title="Classes" description="Choose a class family, discover its weapons, and follow your path to Awakening." art="battle"/>
    <div className={`${shell} py-9 sm:py-12`}>
      <SectionHead label="01 / Class Family" title="Choose your class"><button type="button" onClick={()=>setEditing(true)} className={secondary}><Icon name="image" size={17}/>{t('Customize icons')}</button></SectionHead>
      <div aria-label={t('Class Family')} className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">{families.map((f,i)=><button onClick={()=>changeFamily(i)} key={f.name} aria-pressed={i===family} className={`relative grid min-h-25 place-content-center justify-items-center gap-2 border px-2 py-3 text-center transition ${i===family?'border-gold bg-[#292116] text-gold':'border-line bg-panel text-muted hover:border-gold hover:text-ivory'}`}><Icon name={f.icon} custom={familyIcon(f.art)} asset={familyIconImage(f)} size={30}/><span lang="en" translate="no" className="font-display text-sm font-bold tracking-wider">{f.name}</span>{i===family&&<span aria-hidden="true" className="absolute -bottom-[3px] left-1/2 size-[5px] -translate-x-1/2 rotate-45 bg-gold"/>}</button>)}</div>
      <div key={current.name} className="mt-10 animate-enter">
        <Eyebrow>02 / {t('Weapon specialization')}</Eyebrow>
        <div aria-label={t('Weapons')} className="mt-4 grid max-w-4xl grid-cols-1 gap-2.5 sm:grid-cols-3">{current.weapons.map((w,i)=><button key={w.name} onClick={()=>changeWeapon(i)} aria-pressed={weapon===i} className={`flex min-h-14 items-center gap-3 border px-4 py-2.5 text-left font-semibold transition ${weapon===i?'border-gold bg-gold text-ink':'border-line bg-panel text-muted hover:text-ivory'}`}><Icon name={w.icon} custom={weaponIcon(w.name)} asset={w.image} size={23}/><span lang="en" translate="no">{w.name}</span></button>)}</div>
      </div>
      <div className="mt-9">
        <Eyebrow>03 / {t('Progression')}</Eyebrow>
        <ol aria-label={t('Progression')} className="mt-4 grid gap-2 sm:grid-cols-5">{path.stages.map((s,i)=><li key={`${i}-${s}`}><button onClick={()=>setStage(i)} aria-pressed={stage===i} className={`flex min-h-20 w-full items-center gap-3 border px-3 py-2.5 text-left ${i===4?'text-gold':''} ${stage===i?'border-gold bg-[#292116]':i===4?'border-[#80663c] bg-[#201a12]':'border-line bg-panel hover:border-gold'}`}><Icon name={i===4?'spark':'chevron'} asset={path.stageImages?.[i]} size={34}/><span lang="en" translate="no" className="min-w-0 break-words font-semibold leading-tight">{s}</span></button></li>)}</ol>
      </div>
      <div key={`${path.name}-${stage}`} className="mt-7 grid animate-enter items-stretch gap-5 md:grid-cols-[minmax(230px,0.7fr)_minmax(0,1.5fr)]">
        <div className="relative min-h-[380px] overflow-hidden border border-[#80663c] bg-panel md:min-h-[450px]">{path.stageCharacterVideos?.[stage] ? <video key={path.stageCharacterVideos[stage]} autoPlay loop muted playsInline preload="metadata" poster={path.stageCharacterImages?.[stage] ?? current.image} aria-label={`${path.stages[stage]} · ${current.name}`} className="absolute inset-0 h-full w-full object-cover object-[center_34%]"><source src={path.stageCharacterVideos[stage]} type="video/webm"/><source src={path.stageCharacterVideos[stage]?.replace(/\.webm$/,'.mp4')} type="video/mp4"/></video> : <Art name={current.art} image={path.stageCharacterImages?.[stage] ?? current.image} alt={`${path.stages[stage]} · ${current.name}`} className="absolute inset-0 h-full w-full object-cover object-[center_34%]"/>}<div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"/><div className="absolute inset-2 border border-gold/40" aria-hidden="true"/><div className="absolute inset-x-4 bottom-5 text-center"><p lang="en" translate="no" className="font-display text-2xl font-bold sm:text-3xl">{path.stages[stage]}</p></div></div>
        <div className={pane}><Eyebrow><Icon name="spark" asset={path.stageImages?.[stage]} size={20}/><span lang="en" translate="no">{path.name}</span></Eyebrow><h2 lang="en" translate="no" className="mt-3 font-display text-3xl leading-tight font-bold sm:text-4xl">{path.stages[stage]}</h2><p className="mt-4 max-w-xl leading-7 text-muted">{t(current.description)}</p>
          <div className="mt-6 border-t border-line pt-5">
            <h3 className="font-display text-xl font-bold">{t('Skill Preview')}</h3>
            <div aria-label={t('Skill Preview')} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{path.skillPreviews?.map((preview,index)=><article key={preview} className="overflow-hidden border border-line bg-ink transition hover:border-gold">
              <video autoPlay loop muted playsInline preload="metadata" poster={path.stageCharacterImages?.[stage] ?? current.image} aria-label={`${path.name} skill preview ${index+1}`} className="aspect-video size-full object-cover"><source src={preview} type="video/webm"/><source src={preview.replace(/\.webm$/,'.mp4')} type="video/mp4"/></video>
            </article>)}</div>
          </div>
        </div>
      </div>
    </div>{editing&&<IconEditor targets={targets} close={()=>setEditing(false)}/>}
  </>
}
