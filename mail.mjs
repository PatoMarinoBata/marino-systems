const from='admin@marinosystems.org', to='contacto@marinosystems.org'
const topics={auditoria:'Auditoría',acc:'ACC',mejoras:'Mejoras',desarrollo:'Software a medida',ong:'Organización sin fines de lucro',trabajo:'Trabajo',colaborar:'Colaboración',otro:'Consulta'}
const enc=new TextEncoder()
const base64=s=>btoa(String.fromCharCode(...enc.encode(s)))
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
async function deliver(connect,password,data){
 const socket=connect({hostname:'smtpout.secureserver.net',port:465},{secureTransport:'on'})
 const reader=socket.readable.getReader(),writer=socket.writable.getWriter()
 const timer=setTimeout(()=>socket.close().catch(()=>{}),18000)
 let buffer='',accepted=false
 async function expect(...codes){
  for(;;){
   while(!buffer.includes('\r\n')){
    const {value,done}=await reader.read()
    if(done||buffer.length>8192)throw Error('SMTP closed')
    buffer+=new TextDecoder().decode(value)
   }
   const i=buffer.indexOf('\r\n'),line=buffer.slice(0,i)
   buffer=buffer.slice(i+2)
   if(!codes.includes(Number(line.slice(0,3))))throw Error('SMTP refused')
   if(line[3]!=='-')return
  }
 }
 async function cmd(s,...codes){await writer.write(enc.encode(s+'\r\n'));await expect(...codes)}
 async function send(dest,reply,title,body){
  await cmd('MAIL FROM:<'+from+'>',250)
  await cmd('RCPT TO:<'+dest+'>',250,251)
  await cmd('DATA',354)
  const headers=['From: Marino Systems <'+from+'>','To: '+dest,'Reply-To: '+reply,'Date: '+new Date().toUTCString(),
   'Message-ID: <'+crypto.randomUUID()+'@marinosystems.org>','Subject: =?UTF-8?B?'+base64(title)+'?=','MIME-Version: 1.0',
   'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','Auto-Submitted: auto-generated']
  await cmd([...headers,'',...base64(body).match(/.{1,76}/g),'.'].join('\r\n'),250)
 }
 try{
  await expect(220)
  await cmd('EHLO marinosystems.org',250)
  await cmd('AUTH LOGIN',334)
  await cmd(base64(from),334)
  await cmd(base64(password),235)
  const title=topics[data.topic]
  await send(to,data.email,'Web · '+title,[title,data.name,data.email,data.org,data.country,data.site,data.lang,'',data.message].filter(v=>v!==undefined).join('\n'))
  accepted=true
  // Only send fixed text. Never reflect caller-controlled content to a third party.
  if(data.lang==='en')await send(data.email,to,'We received your inquiry','Thanks for contacting Marino Systems. We received your message and will reply by email. If you did not contact us, please ignore this email.')
  else await send(data.email,to,'Recibimos tu consulta','Gracias por escribirnos a Marino Systems. Recibimos tu mensaje y te responderemos por correo. Si no nos escribiste, ignorá este mensaje.')
  await cmd('QUIT',221)
 }catch{if(!accepted)throw Error('Submission failed');console.warn('Confirmation or session close failed')}
 finally{clearTimeout(timer);reader.releaseLock();writer.releaseLock();await socket.close().catch(()=>{})}
}
export async function handle(req,env,connect){
 const ready=!!(env.TITAN_PASSWORD&&env.BY_IP&&env.BY_MAIL&&env.TOTAL)
 if(req.method==='GET')return json({ready})
 if(req.method!=='POST')return json({},405)
 const origin=new URL(req.url).origin
 if(!['https://marinosystems.org','https://www.marinosystems.org'].includes(origin)||req.headers.get('Origin')!==origin)return json({},403)
 if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return json({},415)
 if(!ready)return json({},503)
 if(!req.body||Number(req.headers.get('content-length'))>20000)return json({},413)
 try{
  const ip=req.headers.get('cf-connecting-ip')||'unknown'
  if(!(await env.BY_IP.limit({key:ip})).success)return json({},429)
  let bytes=0,raw=''
  const decoder=new TextDecoder()
  for await(const chunk of req.body){
   bytes+=chunk.length
   if(bytes>20000)return json({},413)
   raw+=decoder.decode(chunk,{stream:true})
  }
  let d
  try{d=JSON.parse(raw+decoder.decode())}catch{return json({},400)}
  if(!d||d.fax!==''||!['es','en'].includes(d.lang)||typeof d.topic!=='string'||!Object.hasOwn(topics,d.topic))return json({},400)
  for(const [key,max] of Object.entries({name:100,email:254,org:140,country:80,site:300,message:3000})){
   if(typeof d[key]!=='string'||d[key].length>max||d[key].includes('\0'))return json({},400)
   d[key]=d[key].trim()
   if(key!=='message'&&/[\r\n]/.test(d[key]))return json({},400)
  }
  if(!d.name||!d.message||!/^[-a-z0-9.!#$%&'*+/=?^_{}|~]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(d.email))return json({},400)
  if((d.message.match(/https?:\/\//gi)||[]).length>6)return json({},400)
  const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(d.email.toLowerCase())))).join('-')
  if(!(await env.BY_MAIL.limit({key})).success||!(await env.TOTAL.limit({key:'all'})).success)return json({},429)
  await deliver(connect,env.TITAN_PASSWORD,d)
  return json({accepted:true})
 }catch{return json({},502)}
}
