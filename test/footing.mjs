import assert from 'node:assert/strict'
import {summit as milad} from '../src/world/layout.js'

const ticksPerSecond=60
const west=Math.PI/2, south=Math.PI

// The capture cue sheet includes the motor position at every fixed step.
// Sample the whole crossing with a single render, including one-tick jumps.
async function travel(page,position,yaw,input,seconds){
  const steps=seconds*ticksPerSecond
  const path=await page.evaluate(frame=>window.study.draw(frame).sound.map(
    ({t,x,y,z,mode})=>({t,x,y,z,mode})
  ),{
    simulateOnly:true,reset:true,position,view:{yaw},
    input:{...input,locked:true},steps,sound:true
  })
  assert.equal(path.length,steps,'Missing movement samples')
  assert.equal(path.at(-1).t,seconds,'Unexpected simulation clock')
  return path
}

export async function checkFooting(page){
  // Clear shoulder probes can be shorter by the last few binary digits.
  // During a small steady pan a false contact made the eye jump sideways.
  const distances=await page.evaluate(milad=>{
    const view={yaw:4.22,pitch:.235,zoom:4.38}
    let prev=window.study.draw({simulateOnly:true,reset:true,position:milad,view,steps:0}).camera
    return Array.from({length:10},()=>{
      const {camera}=window.study.draw({simulateOnly:true,input:{locked:true,dx:-.009}})
      const span=Math.hypot(...camera.map((v,j)=>v-prev[j]))
      prev=camera
      return span
    })
  },milad)
  assert(distances.every(d=>d>.035&&d<.042),
    `Uneven orbit with an unobstructed shoulder, metres per frame ${distances}`)

  // Leave the actor at the default heading. A quarter turn of the camera
  // should rotate all four keys on the open starting roof.
  const start=[-1.5,0,13.5]
  const minimumTravel=1, driftLimit=.1
  for(const [key,yaw,input,forwardX,forwardZ] of [
    ['W',0,   {y:1},  0,-1],
    ['W',west,{y:1}, -1, 0],
    ['A',west,{x:-1}, 0, 1],
    ['S',west,{y:-1}, 1, 0],
    ['D',west,{x:1},  0,-1]
  ]){
    const path=await travel(page,start,yaw,input,.5)
    const dx=path.at(-1).x-start[0], dz=path.at(-1).z-start[2]
    const along=dx*forwardX+dz*forwardZ
    const drift=Math.abs(dx*forwardZ-dz*forwardX)
    assert(path.every(p=>p.mode==='ground'),`${key} left the starting roof`)
    assert(along>minimumTravel&&drift<driftLimit,
      `${key} at yaw ${yaw} moved ${along} m along the key and ${drift} m across it`)
  }

  // Use the fixed-step samples, independent of the display's frame rate.
  for(const [name,control,speed] of [
    ['Walk',{walk:true},2.55],['Run',{},7.6],['Sprint',{run:true},17.4]
  ]){
    const path=await travel(page,start,0,{y:1,...control},.5)
    const rate=(path.at(-7).z-path.at(-1).z)*ticksPerSecond/6
    assert(Math.abs(rate-speed)<.05,`${name} reached ${rate} m/s`)
  }

  for(const [name,input,height] of [
    ['Standing',{},7],['Running',{y:1},9],['Sprinting',{y:1,run:true},12.35]
  ]){
    const path=await travel(page,start,0,{jump:true,...input},1.25)
    const top=Math.max(...path.map(p=>p.y))
    assert(Math.abs(top-height)<.2,`${name} jump reached ${top} m`)
  }

  // Make an early release, a late one and a second cast from the same
  // approach. Letting go on the way down should never add a bounce.
  // Taller towers move the anchors, so find the later release on a real descent.
  const held=await travel(page,start,0,{y:1,run:true,grip:true},12)
  const falling=held.findIndex((p,i)=>i>200&&held.slice(i-6,i+2).every((q,j)=>
    q.mode==='swing'&&q.y<held[i-7+j].y-.03))
  assert(falling>0,'Never swung downward on a long run')
  for(const at of [88,falling]){
    const flight=await page.evaluate(({start,at})=>{
      const ticks=Array.from({length:at+136},(_,i)=>({
        y:1,run:true,locked:true,grip:i<at||i>=at+82
      }))
      return window.study.draw({simulateOnly:true,reset:true,position:start,ticks,sound:true})
        .sound.map(({x,y,z,mode})=>({x,y,z,mode}))
    },{start,at})
    assert.equal(flight[at-1].mode,'swing','No live line at key-up')
    assert.equal(flight[at].mode,'air','Did not release on the first tick')
    const coast=flight.slice(at,at+82)
    const rise=Math.max(...coast.map(p=>p.y))-flight[at-1].y
    assert(at===falling?rise<=0:rise>11,`Unexpected launch at ${at}, gained ${rise} m`)
    assert(coast.at(-1).z<flight[at-1].z-20,'Lost all forward momentum on release')
    assert(flight.slice(at+82).some(p=>p.mode==='swing'),'Could not catch a second line')
  }


  // The concrete hill under Milad carries a 435 m mast.
  const summit=await travel(page,milad,0,{},1)
  assert(summit.every(p=>p.mode==='ground'&&Math.abs(p.y-460)<.01))
  const mast=await travel(page,milad,0,{y:1,run:true},2)
  assert(mast.at(-1).y<440,'Failed to leave Milad mast')

  // Cross two seams of the curved promenade on foot.
  const bridge=await travel(page,[320,11.35,-158],west,{y:1},2)
  assert(bridge.every(p=>p.mode==='ground')&&bridge.at(-1).x<307,'Lost footing on Tabiat')

  const hill=await travel(page,[6,-19.2,-238],0,{y:1},3)
  assert(hill.at(-1).y> -18&&hill.every(p=>p.mode==='ground'),'Northern incline broke stride')

  // Central opening stays clear all the way through Azadi.
  const arch=await travel(page,[-400,-19.2,178],0,{y:1,run:true},3)
  assert(arch.at(-1).z<140&&arch.every(p=>p.mode==='ground'),'Blocked Azadi arch')

  const bazaar=await travel(page,[320,-19.2,639],0,{y:1,run:true},6)
  assert(bazaar.at(-1).z<550&&bazaar.every(p=>p.mode==='ground'),'Obstructed bazaar lane')

  const climb=await travel(page,[-1.5,-19.2,30],0,{y:1,run:true},4)
  assert(climb.some(p=>p.mode==='wall')&&climb.some(p=>p.mode==='ground'&&p.y>=0),
    'Could not mantle the Valiasr roof')
}
