const assert=require('node:assert/strict')
module.exports=async(browser,base)=>{
 const ctx=await browser.newContext()
 const p=await ctx.newPage()
 p.on("pageerror",e=>console.log("Page error",p.url(),e.message))
 const get=async url=>{
  const response=await ctx.request.get(url)
  assert(response.ok(),url+' '+response.status())
  return response.text()
 }
 const robots=await get(base+'robots.txt')
 assert(robots.includes('Sitemap: '+base+'sitemap.xml'))
 const xml=await get(base+'sitemap.xml')
 const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
 assert.equal(new Set(urls).size,16)
 await p.route('**/api/contact',r=>r.fulfill({json:{ready:true}}))
 for(const url of urls){
  assert(url.startsWith(base))
  await p.evaluate(()=>localStorage.clear()).catch(()=>{})
  const response=await p.goto(url)
  assert(response.ok())
  await p.locator("#nav a[aria-current]").waitFor({state:"attached",timeout:5000})
  const alt=await p.locator('link[hreflang]').evaluateAll(links=>links.map(l=>l.href))
  assert(alt.length===2&&alt.every(l=>urls.includes(l)))
  const canonical=p.locator('link[rel=canonical]')
  assert.equal(await canonical.getAttribute('href'),url)
  const lang=url.includes('/en/')?'es':'en'
  await p.locator('#lang [lang='+lang+']').click()
  await p.waitForFunction(expected=>document.querySelector("link[rel=canonical]").href===expected,alt.find(h=>h!==url),{timeout:5000})
  assert.equal(await canonical.getAttribute('href'),alt.find(h=>h!==url))
  console.log('Search OK',url)
 }
 await ctx.close()
}
