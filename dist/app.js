const $=s=>document.querySelector(s),root=document.documentElement,panel=$("dialog[aria-labelledby=prefs]")
function keep(k,v){try{localStorage.setItem(k,v)}catch{}}
function read(k){try{return localStorage.getItem(k)}catch{}}
function menu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu(false);$('#menu').focus()}})
for (const button of document.querySelectorAll('#acc')) {
  button.onclick=()=>panel.showModal()
}
panel.onclick=e=>{if(e.target===panel&&!panel.matches(':hover'))panel.close()}
const page=document.body.dataset.page
function language(en){
root.lang=en?'en':'es'
document.querySelectorAll(".dismiss").forEach(x=>x.ariaLabel=en?"Close":"Cerrar")
document.title='Marino Systems | '+(en?'Digital accessibility':'Accesibilidad digital')
document.querySelectorAll('[data-en]').forEach(el=>{el.dataset.es??=el.textContent;el.textContent=el.dataset[root.lang]})
document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',String(b.lang===root.lang)))
const description=$('meta[name=description]')
description.content=en?'Accessibility audits and development for websites and apps.':'Auditoría y desarrollo de accesibilidad para sitios web y aplicaciones.'
if(page==='nosotros'){
 document.title='Marino Systems | '+(en?'About us':'Nosotros')
 description.content=en?'Marino Systems develops software, starting with digital accessibility audits, code fixes and ACC.':'En Marino Systems desarrollamos software. Empezamos por la accesibilidad digital, con auditorías, mejoras en código y ACC.'
}else if(page==='impacto-social'){
 document.querySelector('.socialcover img').alt=en?'Illustration of a designer using a wheelchair showing a colleague a design on screen.':'Ilustración de una diseñadora en silla de ruedas que le muestra a un colega una propuesta en pantalla.'
 document.title=(en?'Social impact':'Impacto social')+' | Marino Systems'
 description.content=en?'We design for independence, support equal job opportunities and offer free or deeply discounted audits to nonprofits and our first clients.':'Diseñamos para la autonomía, defendemos la igualdad de oportunidades y ofrecemos auditorías gratuitas o con grandes descuentos a organizaciones sin fines de lucro y primeros clientes.'
}else if(page==='acc'){
 document.title=en?'ACC · Accessibility button | Marino Systems':'ACC · Botón de accesibilidad | Marino Systems'
 description.content=en?'Explore the Marino Systems accessibility button and why every ACC implementation starts with an audit.':'ACC es el botón de accesibilidad de Marino Systems. Conocé sus funciones y por qué cada implementación empieza con una auditoría.'
}else if(page){
 const label=document.querySelector('.detail .label').textContent
 document.title='Marino Systems | '+label
 description.content=document.querySelector('.detail .wrap > p').textContent
}
$('#close').ariaLabel=en?'Close':'Cerrar'
$('#menu').ariaLabel=en?'Menu':'Menú'
$('#acc').ariaLabel=en?'ACC · Accessibility':'ACC · Accesibilidad'
keep('lang',root.lang)
}
document.querySelectorAll('#lang button').forEach(b=>b.onclick=()=>language(b.lang==='en'))
language(read('lang')==='en')
const options=['dark','links','contrast','space'],size=$('#size')
function apply(){
size.setAttribute("aria-valuetext",size.value+"%")
root.style.fontSize=size.value+'%'
$('output').textContent=size.value+'%'
root.classList.toggle('large',+size.value>110)
keep('size',size.value)
for(const key of options){let val=$('#'+key).checked;root.classList.toggle(key,val);keep(key,String(val))}
}
size.value=read('size')||100
options.forEach(k=>$('#'+k).checked=read(k)==='true')
panel.oninput=({target})=>{
 if(target.checked && target.id==="dark") $("#contrast").checked=false
 if(target.checked && target.id==="contrast") $("#dark").checked=false
 apply()
}
$('#reset').onclick=()=>{size.value=100;options.forEach(k=>$('#'+k).checked=false);apply()}
apply()

function highlight(){
if(page){
 document.querySelector('nav a[href="/'+page+'"]').setAttribute('aria-current','page')
 return
}
let current='inicio'
for(const id of ['servicios','metodo','impacto','contacto'])if($('#'+id).getBoundingClientRect().top<=innerHeight*.36)current=id
if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-1)current='contacto'
document.querySelectorAll('nav a').forEach(a=>(a.hash==='#'+current || current==='contacto' && a.pathname==='/contacto' || current==='impacto' && a.pathname==='/impacto-social' || current==='metodo' && a.pathname==='/como-trabajamos' || current==='servicios' && a.pathname==='/servicios')?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',highlight)
highlight()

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
