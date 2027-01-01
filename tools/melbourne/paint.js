// The game's stage without the player or the character pack loader.
import {Texture,Vector3} from 'three'
import {canyon} from '../../src/render/canyon.js'
import {makeRenderer,makeStage} from '../../src/render/index.js'

async function painting(name){
  const blob=await (await fetch('/art/'+name+'.webp')).blob()
  const image=await createImageBitmap(blob,{
    imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'
  })
  const map=new Texture(image)
  map.name=name
  map.flipY=false
  map.needsUpdate=true
  return map
}

export async function paintedStage(city,low=false){
  const canvas=document.createElement('canvas')
  document.body.append(canvas)
  const renderer=makeRenderer(canvas)
  const [sky,east]=await Promise.all(['sundown','east'].map(painting))
  const ctx=makeStage(renderer,{sky,art:{east},low})
  ctx.resize(innerWidth,innerHeight)
  ctx.clockStart=11*3600+3590
  await city(ctx,()=>{})
  const shade=canyon(ctx.towers??ctx.shapes,ctx.canyon)
  const still=new Vector3()
  return {camera:ctx.camera,renderer,draw(time,night=0){
    // Static spectator camera. Match the first update in game/play.js
    // without importing the actor, its assets or the game UI.
    const p=ctx.camera.position
    ctx.cut()
    ctx.u.dusk.value=night
    ctx.u.night.value=night||shade(p,still,0)
    ctx.u.wind.value=.5+Math.sin(time*.97+.052*p.x)*.13+
      Math.cos(time*1.59+.037*p.z)*.09+.118*Math.sin(2.19*time)
    ctx.render(time,0,p)
  }}
}
