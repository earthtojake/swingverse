import {terrain, districts, monuments, streetLife} from './world/tehran.js'
import {pack} from './render/pack.js'
import {palette} from './render/palette.js'
import {release} from './render/release.js'

// Build the skyline in layers. Yield between districts on small machines
// so the loader stays responsive while we make the procedural atlases.
export async function city(ctx,progress){
  ctx.expanded=true
  ctx.borough=true
  ctx.crossing=true
  const proof=typeof __CAPTURE__!=='undefined'&&__CAPTURE__&&typeof location!=='undefined'
    ? new URLSearchParams(location.search) : null
  const pigments=proof?.has('proof')&&proof.has('originalColors') ? null : palette(ctx)
  ctx.waterAt=()=>false
  const order=[terrain,monuments,districts,streetLife]
  ctx.readbacks=[]
  let start=performance.now()
  for(let i=0;i<order.length;i++){
    await order[i](ctx)
    if(performance.now()-start>83||i===order.length-1){
      pack(ctx)
      pigments?.add()
      ctx.prime?.()
      if(progress)await progress((i+1)/order.length)
      start=performance.now()
    }
  }
  pigments?.finish()
  for(const read of ctx.readbacks)read()
  ctx.readbacks=null
  release(ctx)
  ctx.finish()
}
