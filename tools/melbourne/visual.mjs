// Render the live map module without the private character pack or game build.
import {build} from 'vite'
import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const painted=process.argv.includes('--paint')
const low=process.argv.includes('--low')
const suffix=painted?(low?'-paint-low':'-paint'):''
const bundle=await build({configFile:false,publicDir:false,logLevel:'error',
  build:{write:false,minify:false,target:'esnext',rollupOptions:{
    input:fileURLToPath(new URL('./visual.js',import.meta.url)),
    output:{inlineDynamicImports:true}
  }}})
const browser=await chromium.launch({
  ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),
  args:['--enable-unsafe-swiftshader']
})
try{
  const page=await browser.newPage({viewport:painted?{width:1440,height:900}:{width:1024,height:640}})
  page.on('pageerror',err=>console.error(err.message))
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  if(painted){
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
    for(const name of ['sundown','east']){
      const path=fileURLToPath(new URL('../../art/'+name+'.webp',import.meta.url))
      await page.route('http://localhost/art/'+name+'.webp',route=>route.fulfill({path,contentType:'image/webp'}))
    }
  }
  await page.goto('http://localhost/?map=melbourne'+(painted?'&paint':'')+(low?'&low':''))
  await page.addScriptTag({type:'module',content:bundle.output.find(item=>item.isEntry).code})
  await page.waitForFunction(()=>window.renderMap||window.mapFailure,null,{timeout:painted?240000:90000})
  const failure=await page.evaluate(()=>window.mapFailure)
  assert.ok(!failure,failure)
  const views=process.argv.slice(2).filter(arg=>arg!=='--paint'&&arg!=='--low')
  for(const name of views.length?views:['kings','quay','station']){
    const stats=await page.evaluate(view=>window.renderMap(view),name)
    assert.ok(stats.triangles>1000&&stats.range>20,JSON.stringify(stats))
    await page.screenshot({path:'out/melbourne-'+name+suffix+'.jpg',quality:painted?94:90})
    console.log(name,stats)
  }
}finally{await browser.close()}
