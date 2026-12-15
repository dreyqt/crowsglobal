import { useContext, useEffect, useRef, useState } from 'react'
import { families, familyIconImage } from './data'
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
  const [family,setFamily]=useState(initial)
  const [weapon,setWeapon]=useState(0)
  const [stage,setStage]=useState(0)
  const [skill,setSkill]=useState(0)
  const [editing,setEditing]=useState(false)
  const current=families[family] ?? families[0]
  const path=current.weapons[weapon] ?? current.weapons[0]
  const skillLabels=['Weapon attack','Precision','Sweep','Guard','Surge','Impact','Awakening']
  const skills: {icon:string;image?:string;label:string}[]=path.skillImages?.length
    ? path.skillImages.map((image,i)=>({icon:'spark',image,label:`Skill ${String(i+1).padStart(2,'0')}`}))
    : [path.icon,...motifs].map((icon,i)=>({icon,label:skillLabels[i]}))
  const weaponIcon=(name:string)=>`weapon:${current.art}:${name}`
  const skillIcon=(i:number)=>`skill:${current.art}:${path.name}:${i}`
  const stageLabel=(i:number)=>i===4?t('Awakening'):`${t('Stage')} 0${i+1}`
  const targets=[
    {id:familyIcon(current.art),icon:current.icon,image:familyIconImage(current),label:`${t('Class')} · ${current.name}`},
    {id:weaponIcon(path.name),icon:path.icon,image:path.image,label:`${t('Weapon')} · ${path.name}`},
    {id:skillIcon(skill),icon:skills[skill].icon,image:skills[skill].image??(skill===0?path.image:undefined),label:`${t('Skill')} · ${t(skills[skill].label)}`},
  ]
  function changeFamily(index:number) {setFamily(index);setWeapon(0);setStage(0);setSkill(0)}
  function changeWeapon(index:number) {setWeapon(index);setStage(0);setSkill(0)}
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
        <ol aria-label={t('Progression')} className="mt-4 grid gap-2 sm:grid-cols-5">{path.stages.map((s,i)=><li key={s}><button onClick={()=>{setStage(i);setSkill(i===4?skills.length-1:0)}} aria-pressed={stage===i} className={`flex min-h-20 w-full flex-col items-start justify-center gap-1.5 border px-3 py-2.5 text-left ${i===4?'text-gold':''} ${stage===i?'border-gold bg-[#292116]':i===4?'border-[#80663c] bg-[#201a12]':'border-line bg-panel hover:border-gold'}`}><span className="flex items-center gap-1.5 text-xs font-semibold tracking-widest text-gold uppercase"><Icon name={i===4?'spark':'chevron'} asset={path.stageImages?.[i]} size={18}/>{stageLabel(i)}</span><span lang="en" translate="no" className="font-semibold leading-tight">{s}</span></button></li>)}</ol>
      </div>
      <div key={`${path.name}-${stage}`} className="mt-7 grid animate-enter items-stretch gap-5 md:grid-cols-[minmax(230px,0.7fr)_minmax(0,1.5fr)]">
        <div className="relative min-h-[380px] overflow-hidden border border-[#80663c] bg-panel md:min-h-[450px]"><Art name={current.art} alt={`${current.name} · ${t('Artwork')}`} className="absolute inset-0 h-full w-full object-cover object-[center_34%]"/><div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"/><div className="absolute inset-2 border border-gold/40" aria-hidden="true"/><div className="absolute inset-x-4 bottom-5 text-center"><p className="text-sm font-semibold tracking-widest text-gold uppercase">{t(current.role)}</p><p lang="en" translate="no" className="mt-1 font-display text-2xl font-bold">{current.name}</p></div></div>
        <div className={pane}><Eyebrow><Icon name="spark" asset={path.stageImages?.[stage]} size={20}/>{stageLabel(stage)} / <span lang="en" translate="no">{path.name}</span></Eyebrow><h2 lang="en" translate="no" className="mt-3 font-display text-3xl leading-tight font-bold sm:text-4xl">{path.stages[stage]}</h2><p className="mt-4 max-w-xl leading-7 text-muted">{t(current.description)}</p><p className="mt-2 text-sm text-muted">{t('Concept artwork and illustrative skill previews.')}</p>
          <div className="mt-6 border-t border-line pt-5"><h3 className="font-display text-xl font-bold">{t('Skills & skill preview')}</h3><div aria-label={t('Skills & skill preview')} className="mt-3 flex flex-wrap gap-2">{skills.map((item,i)=><button key={`${item.label}-${i}`} onClick={()=>setSkill(i)} aria-label={t(item.label)} aria-pressed={i===skill} title={t(item.label)} className={`grid size-12 place-items-center border ${i===skill?'border-gold bg-[#372b1b] text-gold':'border-line bg-ink text-muted hover:border-gold hover:text-gold'}`}><Icon name={item.icon} custom={skillIcon(i)} asset={item.image??(i===0?path.image:undefined)} size={25}/></button>)}</div>
          <div key={`${path.name}-${skill}`} aria-live="polite" className="mt-4 flex animate-enter flex-wrap items-start gap-4 border border-line bg-ink p-4"><div className="grid size-14 place-items-center border border-line bg-[#251e16] text-gold"><Icon name={skills[skill].icon} custom={skillIcon(skill)} asset={skills[skill].image??(skill===0?path.image:undefined)} size={32}/></div><div className="min-w-[140px] flex-1"><span className="text-xs font-semibold tracking-widest text-gold uppercase">{t('Illustrative preview')}</span><h4 className="mt-1 font-display text-lg font-bold">{t(skills[skill].label)}</h4><p lang="en" translate="no" className="mt-1 leading-6 text-muted">{path.name} · {path.stages[stage]}</p><p className="mt-1 leading-6 text-muted">{t('Official skill footage and effects are not yet available.')}</p></div></div>
          </div>
        </div>
      </div>
    </div>{editing&&<IconEditor targets={targets} close={()=>setEditing(false)}/>}
  </>
}
