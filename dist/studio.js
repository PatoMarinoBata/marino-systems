const $=q=>document.querySelector(q),all=q=>document.querySelectorAll(q),root=document.documentElement,panel=$('dialog'),page=document.body.dataset.page
function keep(k,v){try{localStorage.setItem(k,v)}catch{}}
function read(k){try{return localStorage.getItem(k)}catch{}}
const nav=$('#nav'),trigger=$('#menu')
const groups=[...all('.group')]
function disclosure(group,open){
 const toggle=group.querySelector('button')
 toggle.setAttribute('aria-expanded',String(open))
 document.getElementById(toggle.getAttribute('aria-controls')).hidden=!open
}
function collapse(except){
 groups.forEach(g=>{if(g!==except) disclosure(g,false)})
}
function menu(open){
 collapse()
 nav.classList.toggle('open',open)
 trigger.setAttribute('aria-expanded',String(open))
 if(open)nav.querySelector('a').focus()
}
trigger.onclick=()=>menu(!nav.classList.contains('open'))
groups.forEach(g=>{
 const button=g.querySelector('button')
 button.onclick=()=>{
  collapse(g)
  disclosure(g,button.getAttribute('aria-expanded')!=='true')
 }
 button.onkeydown=e=>{
  if(e.key!=='ArrowDown')return
  e.preventDefault()
  collapse(g)
  disclosure(g,true)
  g.querySelector('a').focus()
 }
})
function outside(e){
 if(trigger.contains(e.target))return
 if(!nav.contains(e.target))menu(false)
 else collapse(e.target.closest('.group'))
}
document.addEventListener('click',outside)
document.addEventListener('focusin',outside)
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||panel.open)return
 const opened=nav.querySelector('.group button[aria-expanded=true]')
 if(opened){collapse();opened.focus()}
 else if(nav.classList.contains('open')){menu(false);trigger.focus()}
})
const routes={'':'/en/',servicios:'/en/services','como-trabajamos':'/en/what-we-do',clientes:'/en/examples',acc:'/en/acc',nosotros:'/en/about-us','impacto-social':'/en/social-impact',contacto:'/en/contact'}
const topics={auditoria:'audit',mejoras:'improvements',desarrollo:'custom-software',ong:'nonprofit',trabajo:'careers',colaborar:'partnership',acc:'acc',otro:'other'}
function topicES(params){
 return params.get('tema')||Object.keys(topics).find(k=>topics[k]===params.get('topic'))
}
function localizedURL(input,english){
 const url=new URL(input,location.href)
 const key=Object.keys(routes).find(k=>url.pathname==='/'+k||url.pathname===routes[k])
 if(key===undefined)return input
 url.pathname=english?routes[key]:'/'+key
 const topic=topicES(url.searchParams)
 if(key==='contacto'&&topic&&Object.hasOwn(topics,topic)){
  url.searchParams.delete(english?'tema':'topic')
  url.searchParams.set(english?'topic':'tema',english?topics[topic]:topic)
 }
 if(key==='impacto-social'&&['#trabajo','#careers'].includes(url.hash))url.hash=english?'careers':'trabajo'
 return url.pathname+url.search+url.hash
}
function localizeLinks(english){
 all('a[href^="/"]').forEach(a=>a.setAttribute('href',localizedURL(a.href,english)))
 const url=new URL(location.href)
 url.pathname='/'+page
 const next=localizedURL(url,english)
 if(location.pathname+location.search+location.hash!==next)history.replaceState(history.state,'',next)
}
const currentLink=[...nav.querySelectorAll('a')].find(a=>localizedURL(a.href,false)==='/'+page)
currentLink.setAttribute('aria-current','page')
currentLink.closest('.group')?.classList.add('active')
const quick=$('.fast')
function openACC(shortcuts=false){
 quick.open=shortcuts
 panel.showModal()
 document.dispatchEvent(new Event('ms:acc-open'))
 panel.scrollTop=0
 if(shortcuts)quick.querySelector('summary').focus()
}
$('#acc').onclick=()=>openACC()
$('#skipACC').onclick=()=>openACC(true)
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()})
quick.addEventListener('keydown',e=>{
 if(!quick.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||! /^[1-9]$/.test(e.key))return
 const a=quick.querySelector('[aria-keyshortcuts="'+e.key+'"]')
 if(a){e.preventDefault();a.click()}
})
quick.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 panel.close()
 if(!a.hash)return
 const target=document.getElementById(a.hash.slice(1))
 if(!target)return
 e.preventDefault()
 if(location.hash!==a.hash)location.hash=a.hash
 jump(target)
})
function jump(target){
 if(target.matches('details'))target.open=true
 const focus=target.matches('input,textarea,select')?target:target.querySelector('summary,a,button,input')||target
 if(focus===target&&!focus.matches('input,textarea,select'))focus.tabIndex=-1
 target.scrollIntoView({block:'start'})
 focus.focus({preventScroll:true})
 const rect=focus.getBoundingClientRect()
 if(rect.bottom>innerHeight||rect.top<0)focus.scrollIntoView({block:'center'})
}
const en=()=>root.lang==='en'
function language(english){
 localizeLinks(english)
 root.lang=english?'en':'es'
 all('[data-en]').forEach(el=>{el.dataset.es??=el.textContent;el.textContent=el.dataset[root.lang]})
 all('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.lang===root.lang))
 const desc=$('meta[name=description]')
 desc.dataset.es??=desc.content
 desc.content=english?desc.dataset.english:desc.dataset.es
 document.title=(english?document.body.dataset.english:document.body.dataset.title)+' | Marino Systems'
 const canonical=$('link[rel="canonical"]')
 if(canonical){
  canonical.href='https://marinosystems.org'+(english?routes[page]:'/'+page)
  for(const [key,value] of Object.entries({title:document.title,description:desc.content,url:canonical.href}))$('meta[property="og:'+key+'"]').content=value
 }
 $('#close').ariaLabel=english?'Close':'Cerrar'
 trigger.ariaLabel=english?'Menu':'Menú'
 $('#acc').ariaLabel=english?'ACC · Accessibility':'ACC · Accesibilidad'
 nav.ariaLabel=english?'Main navigation':'Navegación principal'
 all('[data-alt-es]').forEach(img=>img.alt=english?img.dataset.altEn:img.dataset.altEs)
 if($('#phone'))$('#phone').ariaLabel=english?'ACC phone demo':'Demostración de ACC en un teléfono'
 if($('.lab'))$('.lab').ariaLabel=english?'Accessibility comparison':'Comparación de accesibilidad'
 keep('lang',root.lang)
 updateDemo()
}
all('#lang button').forEach(b=>b.onclick=()=>language(b.lang==='en'))
const size=$('#size'),opts=['dark','contrast','links','space','quiet','captions'].filter(k=>$('#'+k))
function apply(){
 root.style.fontSize=size.value+'%'
 fitLayout()
 $('dialog output').textContent=size.value+'%'
 size.setAttribute('aria-valuetext',size.value+'%')
 keep('size',size.value)
 for(const k of opts){let on=$('#'+k).checked;root.classList.toggle(k,on);keep(k,on)}
}
size.value=read('size')||100
opts.forEach(k=>$('#'+k).checked=read(k)==='true')
panel.oninput=({target})=>{
 if(target.checked&&target.id==='contrast')$('#dark').checked=false
 if(target.checked&&target.id==='dark')$('#contrast').checked=false
 apply()
}
$('#reset').onclick=()=>{opts.forEach(k=>$('#'+k).checked=false);size.value=100;apply()}
apply()
// Watch browser font changes independently of ACC and viewport resize.
const textProbe=document.createElement('div')
textProbe.className='measure-rem'
textProbe.setAttribute('aria-hidden','true')
document.body.append(textProbe)
if('ResizeObserver' in window)new ResizeObserver(fitLayout).observe(textProbe)
addEventListener('resize',fitLayout)
function fitLayout(){
 const rem=parseFloat(getComputedStyle(root).fontSize)
 const room=innerWidth/rem
 const enlarged=rem>18||+size.value>110
 root.classList.toggle('large',enlarged&&room<64)
 const folded=innerWidth<=1240||room<72
 if(root.classList.contains('folded')!==folded)menu(false)
 root.classList.toggle('folded',folded)
}
all('[data-pref]').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',$('.glass').classList.toggle(b.dataset.pref)))
const scale=$('#scale')
function updateDemo(){
 if(!scale)return
 scale.setAttribute('aria-valuetext',scale.value+'%')
 $('#pct').textContent=scale.value+'%'
 const lab=$('.lab')
 lab.style.setProperty('--demo-scale',scale.value/100)
 if($('#slots:not([hidden])')){
  const before=lab.classList.contains('before')
  const hint=before?['¿Qué turno está libre? Probá quitar el color.','Which time is available? Try removing the color.']:['El turno de las 10:30 está disponible. Podés identificarlo incluso sin color.','The 10:30 appointment is available. You can tell even without color.']
  const msg=hint[en()?1:0]
  if($('#result').textContent!==msg)$('#result').textContent=msg
  return
 }
 const note=$('#delivery:not([hidden]) .note')
 const action=$('.sampleAction')
 const clipped=note&&note.scrollHeight>note.clientHeight+1
 const split=!note&&action.clientHeight>parseFloat(getComputedStyle(action).lineHeight)*2.2
 const msg=note
  ?clipped?['El mensaje se corta antes del final.','The last part of the message is cut off.']:['Se lee el mensaje completo, incluido el código de retiro.','The whole message fits, including the pickup code.']
  :split?['La palabra «Cambiar» se parte en varias líneas.','The word “Change” breaks across lines.']:['La palabra «Cambiar» se lee completa.','The word “Change” fits on one line.']
 const result=msg[en()?1:0]
 if($('#result').textContent!==result)$('#result').textContent=result
}
if(scale){
 scale.oninput=updateDemo
 if($('#gray'))$('#gray').onchange=e=>$('#slots').classList.toggle('mono',e.target.checked)
 all('[data-mode]').forEach(b=>b.onclick=()=>{
  all('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el===b))
  $('.lab').classList.toggle('before',b.dataset.mode==='before')
  updateDemo()
 })
 all('[data-case]').forEach(b=>b.onclick=()=>{
  all('[data-case]').forEach(el=>el.setAttribute('aria-pressed',el===b))
  $('#subscription').hidden=b.dataset.case!=='plan'
  $('#slots').hidden=b.dataset.case!=='slots'
  $('#delivery').hidden=b.dataset.case!=='delivery'
  updateDemo()
 })
 if('ResizeObserver' in window){
  const observer=new ResizeObserver(updateDemo)
  all('.sampleAction,.note,.plan').forEach(el=>observer.observe(el))
 }
 document.fonts.ready.then(updateDemo)
}
language(root.lang==='en'||(location.pathname==='/'&&read('lang')==='en'))
if (page === 'como-trabajamos') {
  const steps = [...document.querySelectorAll('.process details')]
  const expand = $('#expand')
  function refreshLabel() {
    const allOpen = steps.every(step => step.open)
    expand.children[0].hidden = allOpen
    expand.children[1].hidden = !allOpen
  }
  expand.hidden = false
  expand.onclick = () => {
    const show = steps.some(step => !step.open)
    steps.forEach(step => step.open = show)
    refreshLabel()
  }
  steps.forEach(step => step.addEventListener('toggle', refreshLabel))
  function revealStep() {
    const target = steps.find(step => '#' + step.id === location.hash)
    if (!target) return
    steps.forEach(step => step.open = step === target)
    target.querySelector('summary').focus({preventScroll:true})
    target.scrollIntoView({block:'start'})
  }
  addEventListener('hashchange', revealStep)
  revealStep()
  refreshLabel()
}

const tryACC = $('#tryACC')
if (tryACC) tryACC.onclick = () => openACC()
function follow(){
 const el=document.getElementById(location.hash==='#careers'?'trabajo':location.hash.slice(1))
 if(el&&location.hash==='#careers')el.scrollIntoView()
 if(el?.matches('details'))el.open=true
}
follow()
addEventListener('hashchange',follow)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const motion=()=>!reduce.matches&&!root.classList.contains('quiet')
if('IntersectionObserver' in window && motion()){
 const ob=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  ob.unobserve(target)
  if(motion())target.classList.add('arrive')
 }),{rootMargin:'0px 0px -3%'})
 all('.copy,.scene .wrap,.block h2,.photo img,.quote,.end .wrap,.direct,.reach h1,.lab,.device').forEach(el=>ob.observe(el))
}
const visuals=all('.photo img,.stagePhone')
let pending=false
function drift(){
 pending=false
 for(const el of visuals){
  const r=el.getBoundingClientRect()
  const pos=Math.max(-1,Math.min(1,(r.top+r.height/2-innerHeight/2)/innerHeight))
  el.style.setProperty('--shift',(-pos*23).toFixed(1)+'px')
 }
}
addEventListener('scroll',()=>{if(!pending&&motion()){pending=true;requestAnimationFrame(drift)}},{passive:true})

// Optional audience measurement. No third-party script until consent.
;(()=>{
 const id='G-H0ZXG13KYH', key='ms-analytics-v1'
 const allowedHost=['marinosystems.org','www.marinosystems.org'].includes(location.hostname)
 let choice=read(key), loaded=false
 const bar=document.createElement('aside'), copy=document.createElement('span')
 const yes=document.createElement('button'), no=document.createElement('button'), settings=document.createElement('button')
 bar.id='analytics-choice'
 bar.style.cssText='background:var(--paper);color:var(--ink);border-bottom:1px solid var(--line);padding:.7rem 4%;font-size:.94rem;line-height:1.5'
 const row=document.createElement('div')
 row.style.cssText='display:flex;align-items:center;gap:.65rem;flex-wrap:wrap;max-width:80rem;margin:auto'
 copy.style.cssText='flex:1 1 30rem;min-width:0'
 for(const b of [yes,no,settings]){
  b.type='button'
  b.style.cssText='max-width:100%;min-height:44px;color:var(--accent);padding:.45rem .9rem;border:1px solid currentColor;border-radius:1.4rem;white-space:normal;overflow-wrap:anywhere'
  b.setAttribute('aria-controls',bar.id)
 }
 settings.id='analytics-settings'
 settings.style.cssText+=';display:block;margin:0 auto 1rem;border:0;text-decoration:underline'
 row.append(copy,yes,no)
 bar.append(row)
 $('header').after(bar)
 $('footer').append(settings)
 function translate(){
  bar.setAttribute('aria-label',en()?'Analytics cookies':'Cookies de análisis')
  copy.textContent=en()?'May we use Google Analytics cookies to measure visits, ACC opens and successful inquiries? You can change your choice in the footer.':'¿Nos permitís usar cookies de Google Analytics para medir visitas, aperturas de ACC y consultas enviadas? Podés cambiar tu decisión al pie de la página.'
  yes.textContent=en()?'Accept':'Aceptar'
  no.textContent=en()?'Decline':'Rechazar'
  settings.textContent=en()?'Analytics cookies':'Cookies de análisis'
 }
 translate()
 new MutationObserver(translate).observe(root,{attributeFilter:['lang']})
 function tag(){window.dataLayer.push(arguments)}
 function start(){
  if(!allowedHost||loaded||choice!=='yes')return
  loaded=true
  window['ga-disable-'+id]=false
  window.dataLayer=window.dataLayer||[]
  window.gtag=tag
  tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
  tag('js',new Date())
  let ref=''
  try{ref=new URL(document.referrer).origin}catch{}
  tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,
   page_location:location.origin+location.pathname,page_referrer:ref,cookie_domain:'marinosystems.org'})
  const script=document.createElement('script')
  script.async=true
  script.src='https://www.googletagmanager.com/gtag/js?id='+id
  document.head.append(script)
 }
 function show(open){
  bar.hidden=!open
  settings.setAttribute('aria-expanded',String(open))
 }
 function choose(next){
  const fromFooter=choice==='yes'||choice==='no'
  choice=next
  keep(key,next)
  show(false)
  if(next==='yes'){window['ga-disable-'+id]=false;start()}
  else{
   window['ga-disable-'+id]=true
   if(allowedHost)for(const name of ['_ga','_ga_'+id.slice(2)]){
    document.cookie=name+'=; Max-Age=0; Path=/; Domain=marinosystems.org'
    document.cookie=name+'=; Max-Age=0; Path=/'
   }
  }
  if(fromFooter)settings.focus()
  else $('#main').focus({preventScroll:true})
 }
 yes.onclick=()=>choose('yes')
 no.onclick=()=>choose('no')
 settings.onclick=()=>{show(true);yes.focus();bar.scrollIntoView({block:'center'})}
 show(!['yes','no'].includes(choice))
 start()
 function measure(event){
  if(loaded&&choice==='yes')tag('event',event,{send_to:id})
 }
 document.addEventListener('ms:acc-open',()=>measure('acc_open'))
 document.addEventListener('ms:contact-sent',()=>measure('generate_lead'))
 addEventListener('storage',e=>{if(e.key===key&&e.newValue!==choice){
  choice=e.newValue
  window['ga-disable-'+id]=choice!=='yes'
  show(!choice)
  start()
 }})
})()
