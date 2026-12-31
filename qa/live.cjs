const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch()
 await require("./analytics.cjs")(browser)
 const p=await browser.newPage({viewport:{width:360,height:720}})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/api/contact',r=>r.request().method()==='GET'?r.continue():r.abort())
 const url='https://marinosystems.org/'
 const tag='<meta name="google-site-verification" content="NCSg_0e0lyQ_J0REQlNWAji2BZWErwuX4H3mrVYzBUo"'
 for(let retry=0;retry<25;retry++){
  const home=await p.request.get(url,{maxRedirects:0})
  const head=(await home.text()).split('</head>')[0]
  if(home.status()===200 && head.includes(tag)){
   console.log('Verified Google meta in raw public homepage head',home.status())
   break
  }
  if(retry===24)throw Error('Missing verification tag on homepage')
  await p.waitForTimeout(5000)
 }
 const fs=require('node:fs')
 for(let i=0;i<12;i++){
  await p.goto(url)
  const files=await p.evaluate(()=>[...document.querySelectorAll('script[src*="studio.js"],link[href*="studio.css"]')].map(el=>el.src||el.href))
  const results=await Promise.all(files.map(async file=>{
   const r=await p.request.get(file)
   const same=await r.text()===fs.readFileSync('dist'+new URL(file).pathname,'utf8')
   console.log(file,r.status(),r.headers()['cf-cache-status'],same)
   return same
  }))
  if(results.length===2&&results.every(Boolean))break
  await p.waitForTimeout(5000)
 }
 await require('./analytics.cjs')(browser,true)
 for(const [home,services,contact] of [['','servicios','contacto?tema=desarrollo'],['en/','en/services','en/contact?topic=custom-software']]){
  const flow=await browser.newPage({viewport:{width:360,height:780},reducedMotion:'reduce'})
  await flow.route('**/api/contact',r=>r.fulfill({json:{ready:true}}))
  await flow.goto(url+home)
  await flow.click('#software summary',{timeout:6500})
  await flow.click('#software a')
  await flow.waitForURL(url+services+'#software')
  await flow.click('#software a')
  await flow.waitForURL(url+contact)
  await flow.waitForSelector('#f-topic option[value=desarrollo]:checked',{state:'attached',timeout:5000})
  assert((await flow.locator('#hint').innerText()).length>10)
  console.log('Software inquiry OK',flow.url())
  await flow.close()
 }
 await require('./search.cjs')(browser,url)
 await require('./wide.cjs')(browser,url)
 await require('./examples.cjs')(browser,url)
 await require('./routes.cjs')(browser,url)
 await p.goto(url)
 await p.locator('#skipACC').waitFor({state:'attached'})
 const urls=await p.locator('#nav a').evaluateAll(links=>links.map(a=>a.href))
 assert.equal(urls.length,8)
 for (const u of urls){
  assert.equal(new URL(u).origin,new URL(url).origin)
  await p.goto(u)
  assert.equal(await p.locator('#nav > *').count(),5)
  assert.equal(await p.locator('nav [aria-current=page]').count(),1)
  await p.keyboard.press('Tab')
  await p.keyboard.press('Tab')
  assert(await p.locator('#skipACC:focus').count())
  await p.keyboard.press('Enter')
  await p.locator('.fast summary:focus').waitFor()
  await p.keyboard.press('1')
  await p.locator('dialog').waitFor({state:'hidden'})
  console.log('Live OK',u,await p.evaluate(()=>document.activeElement.tagName))
  if(u.endsWith('/contacto')){
   await p.locator('#f-name:focus').waitFor()
   await p.getByRole('button',{name:'Enviar consulta'}).waitFor()
   await p.locator('#submitContact').click()
   assert.equal(await p.locator('.issues a').count(),4)
  }
 }
 await p.goto(url)
 await p.locator('#acc').click()
 for(const o of ['contrast','captions','space','quiet'])await p.check('#'+o)
 await p.locator('#size').press('End')
 await p.keyboard.press('Escape')
 await p.reload()
 assert.equal(await p.locator('#size').inputValue(),'200')
 assert(await p.locator('.caption summary').first().isVisible())
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
 assert.equal(await p.locator('h1').evaluate(h=>getComputedStyle(h).color),'rgb(255, 248, 237)')
 assert.deepEqual(errors,[])
 console.log('Live settings OK')
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
