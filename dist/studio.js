const $=q=>document.querySelector(q),all=q=>document.querySelectorAll(q),root=document.documentElement,panel=$('dialog'),page=document.body.dataset.page
function keep(k,v){try{localStorage.setItem(k,v)}catch{}}
function read(k){try{return localStorage.getItem(k)}catch{}}
const nav=$('#nav'),trigger=$('#menu')
function menu(open){
 nav.classList.toggle('open',open)
 trigger.setAttribute('aria-expanded',open)
 if(open)nav.querySelector('a').focus()
}
trigger.onclick=()=>menu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!trigger.contains(e.target))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);trigger.focus()}})
document.addEventListener('focusin',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!trigger.contains(e.target))menu(false)})
nav.querySelector('[href="/'+page+'"]').setAttribute('aria-current','page')
$('#acc').onclick=()=>panel.showModal()
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()})
const en=()=>root.lang==='en'
function language(english){
 root.lang=english?'en':'es'
 all('[data-en]').forEach(el=>{el.dataset.es??=el.textContent;el.textContent=el.dataset[root.lang]})
 all('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.lang===root.lang))
 const desc=$('meta[name=description]')
 desc.dataset.es??=desc.content
 desc.content=english?desc.dataset.english:desc.dataset.es
 document.title=(english?document.body.dataset.english:document.body.dataset.title)+' | Marino Systems'
 $('#close').ariaLabel=english?'Close':'Cerrar'
 trigger.ariaLabel=english?'Menu':'Menú'
 $('#acc').ariaLabel=english?'ACC · Accessibility':'ACC · Accesibilidad'
 keep('lang',root.lang)
 updateDemo()
}
all('#lang button').forEach(b=>b.onclick=()=>language(b.lang==='en'))
const size=$('#size'),opts=['dark','contrast','links','space','quiet']
function apply(){
 root.style.fontSize=size.value+'%'
 root.classList.toggle('large',+size.value>110)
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
all('[data-pref]').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',$('.glass').classList.toggle(b.dataset.pref)))
const scale=$('#scale')
function updateDemo(){
 if(!scale)return
 const before=$('.lab').classList.contains('before')
 const big=+scale.value>=150; $('.bill').classList.toggle('crowded',big)
 $('.bill').style.setProperty('--factor',scale.value/100)
 $('#pct').textContent=scale.value+'%'
 $('#result').textContent=(before&&big?(en()?'The label breaks into fragments.':'La palabra queda partida.'):en()?'The full label stays readable.':'La palabra se lee completa.')
}
if(scale){
 scale.oninput=updateDemo
 all('[data-mode]').forEach(b=>b.onclick=()=>{
  all('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el===b))
  $('.lab').classList.toggle('before',b.dataset.mode==='before')
  updateDemo()
 })
}
language(read('lang')==='en')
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
if (tryACC) tryACC.onclick = () => panel.showModal()
function follow(){
 const el=document.getElementById(location.hash.slice(1))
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
