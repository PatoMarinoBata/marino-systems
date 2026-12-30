const assert=require('node:assert/strict')
module.exports=async(browser,base)=>{
 const p=await browser.newPage({reducedMotion:'reduce'})
 const live=base.startsWith('https')
 await p.goto(base+(live?'':'index.html'))
 assert.equal(await p.locator('.hero h1').innerText().then(t=>t.replace(/\s+/g,' ').trim()),'Cada página, a tu medida.')
 assert.deepEqual(await p.locator('.actions a').evaluateAll(a=>a.slice(0,2).map(e=>e.pathname)),['/como-trabajamos','/clientes'])
 await p.goto(base+(live?'clientes':'clientes.html'))
 if(live)for(let attempt=0;attempt<15;attempt++){
  console.log("Examples",p.url(),await p.title(),await p.locator("script[src*=studio]").first().getAttribute("src"),await p.locator("[data-case]").count())
  if(await p.locator("[data-case]").count()===2)break
  await p.waitForTimeout(4000)
  await p.reload()
 }
 await p.evaluate(()=>document.fonts.ready)
 for(const width of [1440,390,320]){
  await p.setViewportSize({width,height:800})
  for(const lang of ['es','en']){
   await p.click('#lang [lang='+lang+']')
   for(const k of ['plan','delivery']){
    await p.click('[data-case='+k+']')
    for(const m of ['before','after']){
     await p.click('[data-mode='+m+']')
     const data=await p.evaluate(()=>{
      const note=document.querySelector('.note')
      return [document.documentElement.scrollWidth-innerWidth,note.scrollHeight-note.clientHeight,document.querySelector('#result').textContent]
     })
     console.log('Demo',width,lang,k,m,data)
     assert(data[0]<=1)
     if(k==='delivery')assert.equal(data[1]>1,m==='before')
    }
   }
  }
 }
 await p.close()
}
