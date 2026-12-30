const assert=require('node:assert/strict')
module.exports=async(browser,base)=>{
 const p=await browser.newPage({reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 const live=base.startsWith('https')
 const errors=[]
 p.on('pageerror',e=>{console.log('Page error',p.url(),e.message);errors.push(e.message)})
 await p.route('**/api/contact',r=>r.fulfill({json:{ready:true}}))
 for(const slug of ['','about-us','services','acc','what-we-do','social-impact','contact','examples']){
  const path='en/'+slug
  const target=base+path+(live?'':slug?'.html':'index.html')+(slug==='contact'?'?topic=audit':'')
  for(let i=0;i<12;i++){
   if((await p.goto(target)).ok()&&await p.locator('html[lang=en] #nav').count())break
   await p.waitForTimeout(3000)
  }
  assert.equal(new URL(p.url()).pathname,'/'+path)
  assert.equal(await p.locator('#nav a[href^="/en/"]').count(),8)
  console.log('Nav',p.url(),await p.locator('body').getAttribute('data-page'),await p.locator('script[src*=studio]').getAttribute('src'))
  await p.locator('#nav [aria-current]').waitFor({state:'attached'})
  assert.equal(await p.locator('#nav [aria-current]').count(),1)
  if(slug==='contact'){
   assert.equal(await p.locator('#f-topic').inputValue(),'auditoria')
   await p.fill('#f-name','Test')
  }
  await p.click('#lang [lang=es]')
  assert(!new URL(p.url()).pathname.startsWith('/en/'))
  assert.equal(await p.locator('#nav a[href^="/en/"]').count(),0)
  await p.click('#lang [lang=en]')
  assert.equal(new URL(p.url()).pathname,'/'+path)
  if(slug==='contact')assert.equal(await p.inputValue('#f-name'),'Test')
  console.log('Route OK',p.url())
 }
 for(const width of [320,390,1440]){
  await p.setViewportSize({width,height:800})
  for(const lang of ['es','en']){
   await p.click('#lang [lang='+lang+']')
   await p.click('[data-case=slots]')
   await p.click('[data-mode=before]')
   await p.check('#gray')
   assert(await p.locator('#slots.mono').count())
   await p.click('[data-mode=after]')
   assert.match(await p.innerText('#result'),/10:30/)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  }
 }
 assert.deepEqual(errors,[])
 console.log('Appointments OK',base)
 await p.close()
}
