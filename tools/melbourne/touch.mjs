// Smoke test the production build with the same touch controls as test/browser.mjs.
// Timings describe the host browser only. Use a physical phone for device budgets.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {serve} from '../../scripts/serve.mjs'
import {database} from '../../test/d1.mjs'

const {db,sql}=database()
const server=await serve('build',0,'127.0.0.1',{PLAY:db})
let browser
try{
  browser=await chromium.launch({
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),
    args:['--enable-unsafe-swiftshader']
  })
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  page.setDefaultTimeout(120000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.addInitScript(()=>localStorage.setItem('swing-map','melbourne'))
  const board=page.waitForResponse(r=>r.url().includes('/race/board?route=melbourne-cbd-1'))
  const start=Date.now()
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'})
  await page.locator('#dawn').waitFor({state:'hidden'})
  console.log('Load to HUD (ms)',Date.now()-start)
  assert.equal((await board).status(),200)
  const driver=await page.context().newCDPSession(page)
  const send=(type,...touchPoints)=>driver.send('Input.dispatchTouchEvent',{type,touchPoints})
  for(const [width,height] of [[390,844],[844,390]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>innerWidth===w,width)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    const label=page.locator('.ink-city .toggle .name')
    assert.equal(await label.textContent(),'Melbourne CBD')
    assert.ok(await label.evaluate(el=>el.scrollWidth<=el.clientWidth),'Clipped Melbourne label')
    const points=[]
    for(const selector of ['.stick','[data-hold="grip"]','[data-hold="jump"]','[data-hold="dive"]','.pause']){
      const r=await page.locator(selector).boundingBox()
      assert.ok(r&&r.width>=40&&r.height>=40&&r.x>=0&&r.y>=0&&r.x+r.width<=width&&r.y+r.height<=height,
        selector+' at '+width+' '+JSON.stringify(r))
      points.push({id:points.length+1,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)})
    }
    const [stick,grip]=points,forward={...stick,y:stick.y-60}
    await send('touchStart',stick)
    await send('touchMove',forward)
    await page.locator('.stick.moving.run').waitFor()
    await send('touchStart',forward,grip)
    await page.locator('[data-hold="grip"].down').waitFor()
    const timing=await page.evaluate(async()=>{
      const times=[]
      for(let i=0;i<=60;i++)times.push(await new Promise(resolve=>requestAnimationFrame(resolve)))
      const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
      return {medianFrameMs:Math.round((gaps[29]+gaps[30])/2),p95FrameMs:Math.round(gaps[56])}
    })
    console.log(width,height,timing)
    await page.screenshot({path:'out/melbourne-touch-'+width+'.jpg',quality:90})
    await send('touchEnd')
    assert.equal(await page.locator('.pad .down,.stick.moving').count(),0)
  }
  await page.locator('.pause').tap()
  await page.locator('dialog[open] .settings').waitFor()
  assert.deepEqual(errors,[])
  console.log('Melbourne board, touch controls, rotation and pause passed')
}finally{
  await browser?.close()
  server.close()
  sql.close()
}
