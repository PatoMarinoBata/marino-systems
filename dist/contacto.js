{
 const form=$('#inquiry'), send=$('#submitContact'), status=$('#feedback'), draft=$('#draft')
 const topic=form.elements.topic
 const presets=new URLSearchParams(location.search).get('tema')
 if(presets && Array.from(topic.options).some(o=>o.value===presets)) topic.value=presets
 let live=false,busy=false,done=false,notice=''
 const tr=(es,en)=>root.lang==='en'?en:es
 const hints={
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
 const controls=Array.from(form.querySelectorAll('.fields input,select,textarea'))
 function validate(el){
  let v=el.value.trim(),msg=''
  if(el.required&&!v)msg=tr('Completá este campo.','Complete this field.')
  else if(el.name==='email'&&(!el.validity.valid||!/^.+@[^@]+\.[^@]+$/.test(v)))msg=tr('Ingresá un correo válido.','Enter a valid email.')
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
 }
 form.oninput=e=>{
  if(e.target.getAttribute('aria-invalid')==='true')validate(e.target)
  notice='';done=false;render()
 }
 topic.onchange=render
 new MutationObserver(render).observe(root,{attributeFilter:['lang']})
 form.onsubmit=async e=>{
  e.preventDefault()
  if(busy||done)return
  const bad=controls.filter(el=>!validate(el))
  if(bad.length){notice='invalid';render();bad[0].focus();return}
  const data=Object.fromEntries(new FormData(form))
  if(data.fax)return
  data.lang=root.lang
  const body=controls.filter(c=>c!==topic&&c.value.trim()).map(c=>c.labels[0].firstElementChild.textContent+'\n'+c.value.trim()).join('\n\n')
  draft.href='mailto:contacto@marinosystems.org?subject='+encodeURIComponent('Marino Systems - '+topic.selectedOptions[0].textContent)+'&body='+encodeURIComponent(body)
  if(!live){notice='compose';render();location.href=draft.href;return}
  busy=true;notice='';render()
  controls.forEach(el=>el.disabled=true)
  try{
   const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(30000)})
   if(r.ok&&(await r.json()).accepted===true){done=true;form.reset();notice='sent'}
   else notice=r.status===429?'rate':'failed'
  }catch{notice='failed'}
  finally{busy=false;controls.forEach(el=>el.disabled=false);render();status.focus()}
 }
 fetch('/api/contact',{cache:'no-store',signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():{}).then(v=>live=v.ready===true).catch(()=>{}).finally(render)
}
