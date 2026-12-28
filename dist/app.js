const $=s=>document.querySelector(s),root=document.documentElement,panel=$("dialog[aria-labelledby=prefs]")
function keep(k,v){try{localStorage.setItem(k,v)}catch{}}
function read(k){try{return localStorage.getItem(k)}catch{}}
function menu(open){$('#nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu(false);$('#menu').focus()}})
$('#acc').onclick=$('#demo').onclick=()=>{$("#about").close();panel.showModal()}
panel.onclick=e=>{if(e.target===panel&&!panel.matches(':hover'))panel.close()}
function language(en){
root.lang=en?'en':'es'
document.querySelectorAll(".dismiss").forEach(x=>x.ariaLabel=en?"Close":"Cerrar")
document.title='Marino Systems | '+(en?'Digital accessibility':'Accesibilidad digital')
document.querySelectorAll('[data-en]').forEach(el=>{el.dataset.es??=el.textContent;el.textContent=el.dataset[root.lang]})
$('#lang span').textContent=en?"EN / ES":"ES / EN"
$('#lang').ariaLabel=en?'English · Cambiar a español':'Español · Switch to English'
$('#close').ariaLabel=en?'Close':'Cerrar'
$('#menu').ariaLabel=en?'Menu':'Menú'
$('#acc').ariaLabel=en?'ACC · Accessibility':'ACC · Accesibilidad'
keep('lang',root.lang)
}
$('#lang').onclick=()=>language(root.lang==='es')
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
$('#reset').onclick=()=>{$('form').reset();apply()}
apply()
$('a[href="#nosotros"]').onclick=e=>{e.preventDefault();$('#about').showModal()}
$('#talk').onclick=()=>$('#contact').showModal()
function highlight(){
let current='inicio'
for(const id of ['servicios','metodo','impacto','contacto'])if($('#'+id).getBoundingClientRect().top<=innerHeight*.36)current=id
if(scrollY+innerHeight>=document.documentElement.scrollHeight-1)current='contacto'
document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',highlight)
highlight()
