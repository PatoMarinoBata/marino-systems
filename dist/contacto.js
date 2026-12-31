{
 const form=$('#inquiry'), send=$('#submitContact'), status=$('#feedback'), draft=$('#draft')
 const topic=form.elements.topic
 const presets=topicES(new URLSearchParams(location.search))
 if(presets && Array.from(topic.options).some(o=>o.value===presets)) topic.value=presets
 let live=false,busy=false,done=false,notice=''
 const tr=(es,en)=>root.lang==='en'?en:es
 const hints={
  desarrollo:['¿Qué tarea querés simplificar y cómo la resolvés hoy?','What task would you like to simplify and how do you handle it today?'],
  acc:['Antes de integrar ACC, auditamos tu plataforma.','We audit your platform before integrating ACC.'],
  auditoria:['¿Qué tarea te gustaría que revisemos?','Which task would you like us to check?'],
  mejoras:['¿Qué pasa y qué debería pasar?','What happens and what should happen instead?'],
  trabajo:['Contanos en qué área te gustaría trabajar.','Tell us what kind of role interests you.'],
  ong:['Ofrecemos auditorías gratuitas o con grandes descuentos.','We offer free or deeply discounted audits.'],
  colaborar:['Contanos tu idea.','Tell us about your idea.']
 }
 const notes={
  sent:['Recibimos tu consulta. Te responderemos por correo.','We received your inquiry. We’ll reply by email.'],
  compose:['Falta enviar el mensaje desde tu aplicación de correo. Si no se abrió, escribinos a contacto@marinosystems.org.','Send the message in your email app. If it didn’t open, email contacto@marinosystems.org.'],
  failed:['No pudimos confirmar el envío. Conservamos el texto en esta página. Podés usar tu correo.','We couldn’t confirm delivery. Your text is still here. You can use your email app.'],
  rate:['Demasiados intentos. Esperá un minuto antes de volver a enviar.','Too many attempts. Wait one minute before trying again.'],
  invalid:['Revisá los campos marcados.','Check the highlighted fields.']
 }
 const errors=document.createElement('div')
 errors.className='issues'
 errors.hidden=true
 errors.tabIndex=-1
 form.querySelector('.fields').before(errors)
 function listErrors(){
  const invalid=controls.filter(el=>el.getAttribute('aria-invalid')==='true')
  errors.hidden=!invalid.length
  errors.replaceChildren()
  if(!invalid.length)return
  const title=document.createElement('h3')
  title.textContent=tr('Revisá estos campos','Check these fields')+' ('+invalid.length+')'
  title.id='issueTitle'
  errors.setAttribute('aria-labelledby',title.id)
  errors.setAttribute('role','region')
  errors.append(title)
  invalid.forEach(el=>{
   const link=document.createElement('a')
   link.href='#'+el.id
   link.textContent=el.labels[0].firstElementChild.textContent+' — '+$('#err-'+el.name).textContent
   link.onclick=e=>{e.preventDefault();focusField(el)}
   errors.append(link)
  })
 }
 const controls=Array.from(form.querySelectorAll('.fields input,select,textarea'))
 // Keep the original select as the single source for submission.
 const choices=document.createElement('fieldset')
 choices.className='choices'
 choices.setAttribute('aria-describedby','err-topic hint')
 const legend=document.createElement('legend')
 choices.append(legend)
 const radios=Array.from(topic.options).slice(1).map(option=>{
  const label=document.createElement('label')
  const radio=document.createElement('input')
  radio.type='radio'
  radio.name='choice'
  radio.value=option.value
  radio.required=true
  radio.oninput=()=>{topic.value=radio.value;validate(topic)}
  label.append(radio,document.createElement('span'))
  choices.append(label)
  return radio
 })
 topic.after(choices)
 function syncChoices(){
  const compact=topic.parentElement.clientWidth < 24 * parseFloat(getComputedStyle(topic).fontSize)
  choices.hidden=!compact
  choices.disabled=busy||!compact
  topic.hidden=compact
  topic.labels[0].hidden=compact
  legend.textContent=topic.labels[0].textContent
  radios.forEach((r,i)=>{
   r.nextElementSibling.textContent=topic.options[i+1].textContent
   r.checked=r.value===topic.value
  })
  choices.setAttribute('aria-invalid',topic.getAttribute('aria-invalid')||'false')
 }
 if('ResizeObserver' in window)new ResizeObserver(syncChoices).observe(topic.parentElement)
 function focusField(el){
  const field=el===topic&&topic.hidden?radios[0]:el
  field.focus()
  field.scrollIntoView({block:'center'})
 }
 function validate(el){
  let v=el.value.trim(),msg=''
  if(el.required&&!v)msg=tr('Completá este campo.','Complete this field.')
  else if(el.name==='message'&&(v.match(/https?:\/\//gi)||[]).length>6)msg=tr('Incluí hasta seis enlaces.','Include up to six links.')
  else if(el.name==='email'&&(!el.validity.valid||!/^[-a-z0-9.!#$%&'*+/=?^_`{|}~]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(v)))msg=tr('Ingresá un correo válido.','Enter a valid email.')
  else if(el.name==='site'&&v&&!/^(https?:\/\/)?[^\s/:]+\.[^\s/:]+([/?#]\S*)?$/i.test(v))msg=tr('Ejemplo: empresa.org','Example: company.org')
  el.setAttribute('aria-invalid',String(!!msg))
  $('#err-'+el.name).textContent=msg
  return !msg
 }
 function render(){
  $('#hint').textContent=tr(...(hints[topic.value]||['','']))
  $('#mode').textContent=live?'':tr('El formulario prepara un borrador. Para enviarlo, confirmá el envío en tu aplicación de correo.','This form prepares a draft. Send it from your email app to complete your inquiry.')
  send.disabled=busy||done
  send.textContent=busy?tr('Enviando…','Sending…'):done?tr('Consulta enviada','Sent'):live?tr('Enviar consulta','Send inquiry'):tr('Abrir mi correo','Open my email app')
  status.textContent=notice?tr(...notes[notice]):''
  draft.textContent=tr('Abrir borrador en mi correo','Open draft in my email app')
  draft.hidden=notice!=='failed'
  controls.filter(el=>el.getAttribute('aria-invalid')==='true').forEach(validate)
  listErrors()
  syncChoices()
 }
 form.oninput=e=>{
  if(e.target.getAttribute('aria-invalid')==='true')validate(e.target)
  notice='';done=false;render()
 }
 topic.onchange=render
 syncChoices()
 new MutationObserver(render).observe(root,{attributeFilter:['lang']})
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy||done)return
  const bad=controls.filter(el=>!validate(el))
  if(bad.length){notice='invalid';render();if(bad.length===1)focusField(bad[0]);else errors.focus();return}
  const data=Object.fromEntries(new FormData(form))
  delete data.choice
  if(data.fax)return
  data.lang=root.lang
  const body=controls.filter(c=>c!==topic&&c.value.trim()).map(c=>c.labels[0].firstElementChild.textContent+'\n'+c.value.trim()).join('\n\n')
  draft.href='mailto:contacto@marinosystems.org?subject='+encodeURIComponent('Marino Systems - '+topic.selectedOptions[0].textContent)+'&body='+encodeURIComponent(body)
  if(!live){notice='compose';render();location.href=draft.href;return}
  busy=true;notice='';render()
  controls.forEach(el=>el.disabled=true)
  try{
   const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(30000)})
   if(r.ok&&(await r.json()).accepted===true){done=true;form.reset();notice='sent';document.dispatchEvent(new Event('ms:contact-sent'))}
   else notice=r.status===429?'rate':'failed'
  }catch{notice='failed'}
  finally{busy=false;controls.forEach(el=>el.disabled=false);render();status.focus()}
 }
 fetch('/api/contact',{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():{}).then(v=>live=v.ready===true).catch(()=>{}).finally(render)
}
