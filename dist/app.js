const $=s=>document.querySelector(s),root=document.documentElement,panel=$("dialog[aria-labelledby=prefs]")
function keep(k,v){try{localStorage.setItem(k,v)}catch{}}
function read(k){try{return localStorage.getItem(k)}catch{}}
function menu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu(false);$('#menu').focus()}})
for (const button of document.querySelectorAll('#acc, #demo')) {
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
const options=['links','contrast','space'],size=$('#size')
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
panel.oninput=apply
$('#reset').onclick=()=>{size.value=100;options.forEach(k=>$('#'+k).checked=false);apply()}
apply()
const reserve = $('#reserve')
if (reserve) {
  let confirmed = false
  reserve.onclick = () => {
    confirmed = !confirmed
    const label = reserve.querySelector('span')
    const result = $('#result')
    label.dataset.es = confirmed ? 'Repetir prueba' : 'Confirmar turno'
    label.dataset.en = confirmed ? 'Try again' : 'Confirm appointment'
    result.dataset.es = confirmed ? 'Turno confirmado. Terminaste la prueba.' : 'Pendiente de confirmación.'
    result.dataset.en = confirmed ? 'Appointment confirmed. Demo complete.' : 'Waiting for confirmation.'
    label.textContent = label.dataset[root.lang]
    result.textContent = result.dataset[root.lang]
  }
}
$('#talk').onclick=()=>$('#contact').showModal()
function highlight(){
if(page){
 document.querySelector('nav a[href="/'+page+'"]').setAttribute('aria-current','page')
 return
}
let current='inicio'
for(const id of ['servicios','metodo','impacto','contacto'])if($('#'+id).getBoundingClientRect().top<=innerHeight*.36)current=id
if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-1)current='contacto'
document.querySelectorAll('nav a').forEach(a=>(a.hash==='#'+current || current==='servicios' && a.pathname==='/servicios')?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',highlight)
highlight()
