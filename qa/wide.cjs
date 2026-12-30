module.exports=async function wide(browser,url){
 const p=await browser.newPage({reducedMotion:'reduce'})
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 for(const [width,z] of [[1440,100],[1536,125],[1920,150],[320,200],[3840,200],[5120,125],[5120,100]]){
  await p.setViewportSize({width,height:1100})
  const metrics=await p.evaluate(async z=>{
   const one=q=>document.querySelector(q),box=q=>one(q).getBoundingClientRect()
   one('#dark').checked=true
   one('#size').value=z
   one('#size').dispatchEvent(new Event('input',{bubbles:true}))
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   const hero=box('.hero .wrap'), heading=box('.hero h1'),phone=box('.stagePhone'),lab=box('.lab')
   return {width:innerWidth,z,hero:hero.width,headline:getComputedStyle(one('h1')).fontSize,lab:lab.width,side:phone.left>=heading.right-1&&phone.top<heading.bottom&&lab.left>=box('#prueba .copy').right-1,nav:box('nav').width>0,overflow:document.documentElement.scrollWidth-innerWidth}
  },z)
  console.log('Layout',url,JSON.stringify(metrics))
  if(metrics.overflow>1||width>1300&&(!metrics.side||!metrics.nav||metrics.lab>960||metrics.hero>1921||parseFloat(metrics.headline)<60))throw Error('Unexpected page layout')
 }
 await p.close()
}
