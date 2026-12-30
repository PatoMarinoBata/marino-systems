const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const files=require('node:fs').readdirSync('dist').filter(f=>f.endsWith('.html'))
;(async()=>{
 const browser=await chromium.launch()
 await require('./wide.cjs')(browser,'http://127.0.0.1:8933/index.html')
 await require('./examples.cjs')(browser,'http://127.0.0.1:8933/')
 await require('./routes.cjs')(browser,'http://127.0.0.1:8933/')
 const p=await browser.newPage({reducedMotion:'reduce'})
 p.setDefaultTimeout(3000)
 const failures=[]
 const audit=new Map()
 p.on('pageerror',e=>failures.push(e.message))
 await p.route('**/api/contact',r=>r.fulfill({json:{ready:true}}))
 let n=0
 for(const file of files){
  await p.goto('http://127.0.0.1:8933/'+file)
  await p.evaluate(()=>document.fonts.ready)
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const issues=await p.evaluate(async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  for(const issue of issues)audit.set(issue[0],issue)
  for(const width of [320,390,768,1280]){
   await p.setViewportSize({width,height:800})
   for(const lang of ['en','es']){
    for(const z of [100,200]){
     const result=await p.evaluate(async([lang,z])=>{
      document.querySelector('#lang [lang='+lang+']').click()
      const s=document.querySelector('#size')
      s.value=z;s.dispatchEvent(new Event('input',{bubbles:true}))
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      return [document.documentElement.scrollWidth-innerWidth,document.documentElement.lang]
     },[lang,z])
     if(result[0]>1||result[1]!==lang)failures.push([file,width,z,lang,result])
     n++
    }
   }
  }
  await p.click('#acc')
  await p.click('#reset')
  if(await p.locator('#captions').count()){
   await p.check('#captions')
   await p.keyboard.press('Escape')
   await p.locator('.caption summary').first().click()
   assert(await p.locator('.caption p').first().isVisible())
  }else await p.keyboard.press('Escape')
  await p.setViewportSize({width:360,height:650})
  await p.click('#menu')
  await p.click('[aria-controls=offer]')
  assert(await p.isVisible('#offer'))
  await p.keyboard.press('Escape')
  await p.keyboard.press('Escape')
  await p.click('#acc')
  await p.locator('.fast summary').focus()
  await p.keyboard.press('Enter')
  assert(await p.locator('.fast a').first().isVisible())
  if(file==='contacto.html'){
   await p.keyboard.press('1')
   assert(await p.locator('#f-name:focus').count())
   await p.click('#submitContact')
   assert.equal(await p.locator('.issues a').count(),4)
   await p.locator('.issues a').nth(2).click()
   assert(await p.locator('.choices input:focus').count())
   await p.keyboard.press('Space')
   assert.equal(await p.locator('.issues a').count(),3)
  }else await p.keyboard.press('Escape')
  console.log(file,'OK')
 }
 console.log('Viewports/languages/sizes:',n,'axe findings:',JSON.stringify([...audit.values()]),'errors:',JSON.stringify(failures))
 assert.equal(failures.length,0)
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
