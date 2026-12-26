// test/roam-input.mjs
// Run node test/roam-input.mjs. Exercise the actual controls and HUD in
// Chrome independently of the city pack. No services or saved browser data.
import {chromium} from 'playwright-core'
import {build} from 'vite'
import assert from 'node:assert/strict'

const [{output}]=await build({configFile:false,logLevel:'error',define:{__SIGNUP__:'false',__JELLY__:'false'},
  build:{write:false,lib:{entry:'src/game/controls.js',name:'Game',formats:['iife']}}})
const browser=await chromium.launch({channel:process.env.CHROME?undefined:'chrome',executablePath:process.env.CHROME})
try {
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<canvas width="1000" height="600"></canvas>'}))
  await page.goto('http://127.0.0.1/')
  await page.addStyleTag({content:output.find(f=>f.fileName.endsWith('.css')).source})
  await page.addScriptTag({content:output.find(f=>f.type==='chunk').code})
  await page.evaluate(()=>{
    window.calls=[]
    window.ui=Game.controls(document.querySelector('canvas'),{
      face:()=>calls.push('face'),dance:()=>calls.push('dance'),switchRace:()=>calls.push('race'),
      crossCity:()=>calls.push('cross'),togglePause:()=>ui.sync({paused:true})
    })
    ui.sync({roaming:true,summit:true})
  })
  const read=()=>page.evaluate(()=>window.ui.read())
  for (const [key,move] of Object.entries({x:'boost',g:'soar',f:'strike',j:'patrol',z:'shootDown'})) {
    await page.keyboard.press(key)
    assert((await read())[move],key)
    assert(!(await read())[move],key+' repeated')
  }
  await page.locator('canvas').click()
  await page.waitForFunction(()=>!!document.pointerLockElement,null,{timeout:4000})
  assert(!(await read()).shoot,'capturing the cursor must not shoot')
  await page.mouse.down()
  assert((await read()).shootDown)
  assert((await read()).shoot)
  await page.mouse.up()
  assert(!(await read()).shoot)
  await page.keyboard.press('k')
  await page.keyboard.press('b')
  await page.keyboard.press('y')
  await page.evaluate(()=>ui.sync({roaming:false}))
  await page.keyboard.press('f')
  await page.keyboard.press('x')
  assert(!(await read()).boost)
  assert.deepEqual(await page.evaluate(()=>calls),['dance','cross','race','face'])
  assert.deepEqual(errors,[])
  console.log('Passed keyboard taps, pointer capture, shot hold and release, and timed controls.')
} finally {
  await browser.close()
}
