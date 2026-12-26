import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Art, Eyebrow, Icon, PageTop, field, goldLink, pane, primary, secondary, shell, useText } from './ui'

const disposableEmailDomains = new Set([
  '10minutemail.com','10minutemail.net','10minutemail.org','20minutemail.com','33mail.com','dispostable.com',
  'emailondeck.com','fakeinbox.com','getnada.com','guerrillamail.com','guerrillamail.net','guerrillamail.org',
  'inboxkitten.com','maildrop.cc','mailinator.com','mailnesia.com','mintemail.com','mohmal.com',
  'mytemp.email','sharklasers.com','temp-mail.org','tempail.com','tempmail.com','tempmail.net','tempmailo.com',
  'throwawaymail.com','trashmail.com','yopmail.com','yopmail.fr','yopmail.net',
])

export function Label({name,children}: {name:string;children:ReactNode}) {
  const t=useText()
  return <label className="grid gap-1.5 font-medium">{t(name)}{children}</label>
}
export function AccountForm({path,setSession,go,modal=false,onClose}: {path:string;setSession:(value:string)=>void;go:(to:string)=>void;modal?:boolean;onClose?:()=>void}) {
  const t=useText()
  const register=path==='/register'
  const reset=path==='/forgot-password'
  const title=register?'Register':reset?'Forgot password?':'Login'
  const dialog=useRef<HTMLDialogElement>(null)
  const [show,setShow]=useState(false)
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [success,setSuccess]=useState(false)
  useEffect(()=>{
    const element=dialog.current
    if(!modal||!element)return
    const previous=document.activeElement instanceof HTMLElement?document.activeElement:null
    element.showModal()
    return ()=>{element.close();previous?.focus()}
  },[modal,path])
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')
    const data=new FormData(e.currentTarget)
    const username=String(data.get('username') ?? '').trim()
    const email=String(data.get('email') ?? '').trim().toLowerCase()
    const password=String(data.get('password') ?? '')
    const domain=email.split('@').pop() ?? ''
    if(register && [...disposableEmailDomains].some(blocked=>domain===blocked||domain.endsWith(`.${blocked}`))) {
      setMessage('Please use a valid email address. Temporary email services are not accepted.')
      return
    }
    if(register && (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)||password!==data.get('confirm'))) {setMessage('Use at least 8 characters, including a letter and a number. The passwords must match.');return}
    if(!reset&&!username) {setMessage('Enter your username or email.');return}
    if(!reset&&!register&&password.length<8) {setMessage('A preview password must contain at least 8 characters.');return}
    setBusy(true)
    await new Promise(resolve=>setTimeout(resolve,400))
    setBusy(false)
    setSuccess(true)
    setMessage(reset?'Reset form validated. No email was sent.':register?'Registration form validated. No real account was created.':'Demo session ready. No credentials were checked against an account service.')
    if(!reset)setSession(username)
  }
  const formContent=<div className={`${pane} max-w-lg`}>
      <Eyebrow>{t('Account portal')} · {t('Demo')}</Eyebrow><h1 className="mt-3 font-display text-4xl font-bold">{t(title)}</h1>
      <p className="mt-3 leading-6 text-muted">{t('Use sample details. This preview does not affect real accounts.')}</p>
      {!success&&<form onSubmit={submit} onInvalid={e=>{const input=e.target as HTMLInputElement;input.setCustomValidity(t(input.validity.valueMissing?'Complete this field.':'Check this field.'));}} onInput={e=>(e.target as HTMLInputElement).setCustomValidity?.('')} className="mt-6 grid gap-4">
        {!reset&&<Label name={register?'Username':'Username or email'}><input className={field} name="username" autoComplete="username" required minLength={register?3:1} maxLength={80}/></Label>}
        {(register||reset)&&<Label name="Email address"><input className={field} type="email" name="email" autoComplete="email" required/></Label>}
        {!reset&&<><Label name="Password"><div className="flex"><input className={`${field} min-w-0`} type={show?'text':'password'} name="password" autoComplete={register?'new-password':'current-password'} required aria-describedby={register?'password-rules':undefined}/><button type="button" className="grid min-w-12 place-items-center border border-l-0 border-line text-gold" aria-pressed={show} aria-label={t(show?'Hide password':'Show password')} onClick={()=>setShow(!show)}><Icon name="eye"/></button></div></Label>{register&&<p className="-mt-2 text-muted" id="password-rules">{t('Use at least 8 characters, including a letter and a number.')}</p>}</>}
        {register&&<><Label name="Confirm password"><input className={field} type={show?'text':'password'} name="confirm" autoComplete="new-password" required/></Label><div className="flex flex-wrap items-center gap-2"><label className="flex min-h-11 items-center gap-2"><input className="size-5 accent-[#d2af72]" type="checkbox" required/>{t('I agree to the')}</label><a className={goldLink} href="/terms">{t('Terms of Service')}</a><span>{t('and have read the')}</span><a className={goldLink} href="/privacy">{t('Privacy Policy')}</a></div></>}
        {!register&&!reset&&<div className="flex flex-wrap justify-between gap-2"><label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="remember" className="size-5 accent-[#d2af72]"/>{t('Remember me')} ({t('Demo')})</label><a className={goldLink} href="/forgot-password">{t('Forgot password?')}</a></div>}
        <button disabled={busy} className={primary}>{t(busy?'Validating…':reset?'Send request':title)}<Icon name="arrow" size={16}/></button>
      </form>}
      {message&&<p role={success?'status':'alert'} className={`mt-5 border border-line p-3 ${success?'text-gold':'text-[#ffa995]'}`}>{t(message)}</p>}
      {success&&!reset&&<button onClick={()=>go('/account')} className={`${primary} mt-4`}>{t('Continue')} <Icon name="arrow" size={16}/></button>}
      <a href={register||reset?'/login':'/register'} className={`${goldLink} mt-3`}>{t(register||reset?'Login':'Register')} <Icon name="chevron" size={14}/></a>
    </div>
  if(modal)return <dialog ref={dialog} aria-label={t(title)} onCancel={event=>{event.preventDefault();onClose?.()}} onClick={event=>{if(event.target===event.currentTarget)onClose?.()}} className="m-auto max-h-[90vh] w-[min(92vw,560px)] overflow-y-auto border border-[#766344] bg-[#111113] p-0 text-ivory shadow-2xl backdrop:bg-black/80">
    <div className="flex justify-end border-b border-line px-3 py-2"><button type="button" onClick={onClose} aria-label={t('Close')} className="grid size-11 place-items-center text-gold hover:bg-[#292116]"><Icon name="close"/></button></div>
    <div className="p-5 sm:p-7">{formContent}</div>
  </dialog>
  return <section className="relative isolate min-h-[660px] overflow-hidden">
    <Art name="hero" className="absolute inset-0 -z-20 h-full w-full object-cover object-center"/>
    <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0b0b0cfa,#0b0b0cc2_55%,#0b0b0c59)]"/>
    <div className={`${shell} py-12 sm:py-16`}>{formContent}</div>
  </section>
}
const sections=[['Overview','/account','user'],['Player profile','/account/profile','shield'],['Account information','/account/information','mail'],['Account security','/account/security','lock'],['Password management','/account/password','lock'],['Linked accounts','/account/linked','globe'],['Account settings','/account/settings','spark'],['Characters','/characters','blades']]
export const accountPaths=sections.map(([,to])=>to)
export function Dashboard({path,session,setSession,go}: {path:string;session:string;setSession:(s:string)=>void;go:(to:string)=>void}) {
  const t=useText()
  const section=sections.find(([,to])=>to===path)
  const title=section?.[0] ?? 'Account'
  const [note,setNote]=useState('')
  if(!session)return <><PageTop kicker="Account portal" title={path==='/characters'?'Characters':'My account'} description="Sign in to open a local dashboard preview. This site is not connected to the game account service."/><div className={`${shell} py-10`}><a href="/login" className={primary}>{t('Open demo login')} <Icon name="arrow" size={16}/></a></div></>
  return <><PageTop kicker="Local session · Demo" title={title} description="Dashboard preview. No game account or character data is connected."/><section className={`${shell} grid gap-5 py-9 md:grid-cols-[240px_minmax(0,1fr)]`}>
    <nav aria-label={t('Account portal')} className={`${pane} flex flex-wrap content-start gap-2 self-start p-3 md:flex-col`}>{sections.map(([name,to,icon])=><a key={to} href={to} aria-current={path===to?'page':undefined} className={`flex min-h-11 items-center gap-2 px-2 ${path===to?'bg-[#292116] text-gold':'text-muted hover:text-ivory'}`}><Icon name={icon} size={16}/>{t(name)}</a>)}<button className={`${secondary} mt-2`} onClick={()=>{setSession('');go('/login')}}>{t('End demo session')}</button></nav>
    <div className={pane}><Eyebrow>{t(path==='/characters'?'Characters':'Account portal')}</Eyebrow><h2 className="mt-2 font-display text-2xl font-bold">{t(title)}</h2>
      {path==='/characters'?<div className="mt-5 flex flex-wrap items-center gap-5 border border-line bg-ink p-5"><Icon name="shield" size={45} className="text-gold"/><div><h3 className="text-lg font-semibold">{t('No characters connected')}</h3><p className="mt-2 leading-6 text-muted">{t('Character portraits, levels, servers, equipment and profile details will populate when an official game service is connected.')}</p></div></div>:
      path==='/account/security'||path==='/account/password'?<><p className="mt-4 text-muted">{t('Security settings and password changes require a connected account service.')}</p><a className={`${goldLink} mt-2`} href="/forgot-password">{t('Forgot password?')} <Icon name="arrow" size={15}/></a></>:
      path==='/account/linked'?<p className="mt-4 text-muted">{t('No linked providers. Account linking is not available in this preview.')}</p>:
      path==='/account/settings'?<><p className="mt-4 text-muted">{t('Change the portal language using the header. Game account settings are not connected.')}</p><button onClick={()=>setNote('Preview settings reset. No account settings were changed.')} className={`${secondary} mt-5`}>{t('Reset demo settings')}</button>{note&&<p role="status" className="mt-3 text-gold">{t(note)}</p>}</>:
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">{[['Session name',session],['Connection','Local preview'],['Player profile','Not connected'],['Character data','Unavailable']].map(([key,value])=><div className="min-w-0 border border-line bg-ink p-4" key={key}><dt className="text-muted">{t(key)}</dt><dd className="mt-1 font-semibold break-words text-ivory">{key==='Session name'?value:t(value)}</dd></div>)}</dl>}
    </div>
  </section></>
}
