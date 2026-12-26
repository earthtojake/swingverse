// test/runner.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Scene,Sphere,Vector3} from 'three'
import {runner,runnerStart} from '../src/game/runner.js'
import {createMotor} from '../src/game/motor.js'
import {createLens} from '../src/game/camera.js'
import {sightX} from '../src/game/patrol.js'
import {geometry} from '../src/game/motion/geometry.js'
import {routes} from '../src/world/sidewalk/routes.js'
import {seatGuests} from '../src/world/sidewalk/company.js'
import {pose} from '../src/world/sidewalk/pose.js'
import {walkY} from '../src/world/street/map.js'
import {readPlan} from '../src/island/plan.js'
import {blocks} from '../src/island/traffic/people.js'

const dt=1/60
function setup(options={}){
  const ctx={scene:new Scene(),shapes:[],...options}
  const crowd=routes(ctx,null,[])
  const {position,view}=runnerStart(ctx)
  const player=new Vector3(...position)
  const camera=new PerspectiveCamera(65,16/9,.1,350)
  camera.position.copy(player).y+=1.4
  camera.rotation.set(-view.pitch,view.yaw,0,'YXZ')
  camera.updateMatrixWorld()
  const motor={position:player,geo:geometry(ctx,player)}
  const npc=runner(ctx,motor)
  const advance=n=>{for(let i=0;i<n;i++)npc.step(dt)}
  const render=t=>crowd(t,dt,camera,player)
  return {ctx,camera,npc,motor,render,advance}
}

test('the Sunset replay starts on the actual loop, visible before the first frame',()=>{
  const {ctx,camera,npc,render,advance}=setup({borough:true,crossing:true})
  assert.ok(npc.start(camera,true))
  assert.ok(npc.p.x>204&&npc.p.x<208&&Math.abs(npc.p.z+2)<1)
  assert.ok(npc.v.z< -5)
  const [suspect,witness]=ctx.streetActors
  const walkers=render(dt)
  assert.ok(walkers.includes(suspect)&&walkers.includes(witness))
  const palette=new Float32Array(256)
  for(const guest of ctx.streetActors){
    pose(guest,dt,palette,0)
    assert.ok(palette.every(Number.isFinite))
  }
  const bag=ctx.scene.getObjectByName('Robbery · satchel')
  assert.ok(bag.visible&&bag.position.distanceTo(npc.p)<1)
  npc.snare()
  advance(60)
  assert.ok(!suspect.carry&&suspect.bound)
  assert.ok(bag.position.y<walkY+.19&&bag.position.y>walkY)
  assert.ok(ctx.scene.getObjectByName('Robbery · web').visible)
  const anchor=npc.p.clone()
  anchor.x-=.87
  anchor.nx=1
  anchor.nz=0
  npc.secure(anchor)
  advance(6)
  assert.ok(npc.p.x>anchor.x&&npc.p.x<anchor.x+.87)
  advance(10)
  assert.ok(npc.p.distanceTo(anchor)<.001)
  assert.ok(ctx.scene.getObjectByName('Robbery · pin').visible)
  assert.ok(npc.secured&&!npc.snared)
  npc.reset()
  assert.ok(!npc.active&&!ctx.streetActors)
  assert.ok(ctx.scene.children.every(o=>!o.visible))
  assert.ok(!render(2).some(a=>a.incident))
})

test('the real island plan supplies an angled sidewalk and a runnable block',()=>{
  const plan=readPlan(JSON.parse(readFileSync(new URL('../data/island/plan.json',import.meta.url),'utf8')))
  const mapBlocks=blocks(plan)
  for(const g of mapBlocks.list)g.sphere=new Sphere(new Vector3(g.center[0],walkY+.9,g.center[1]),g.sphere.radius)
  const {npc,camera,render,advance,motor}=setup({mapBlocks,summit:{position:[0,400,0]}})
  assert.ok(npc.start(camera,true))
  assert.ok(npc.p.distanceTo(motor.position)<32)
  assert.ok(render(0).some(a=>a.incident))
  const before=npc.p.clone()
  advance(90)
  assert.ok(npc.p.distanceTo(before)>7)
})

test('the practice runner clears the shoulder and starts near the 16:9 web reticle',()=>{
  const {ctx}=setup()
  const {position,heading,view}=runnerStart(ctx)
  const motor=createMotor(ctx),camera=new PerspectiveCamera(44,16/9,.1,350)
  motor.reset(position,heading)
  const lens=createLens(camera,motor,ctx)
  lens.reset(view)
  const npc=runner(ctx,motor)
  assert.ok(npc.start(camera,true))
  for(let i=0;i<35;i++){
    npc.step(dt)
    motor.step((i+1)*dt,dt,{freestyle:true},view.yaw,view.pitch)
    lens.update(dt)
  }
  const eye=npc.p.clone().project(camera)
  assert.ok(Math.abs(eye.x-sightX)<.06&&Math.abs(eye.y)<.06,eye.toArray().join())
})

test('a held web releases against cover and a dropped bag stays where it fell',()=>{
  const {ctx,camera,npc,motor,advance}=setup()
  assert.ok(npc.start(camera,true))
  npc.snare()
  advance(60)
  const bag=ctx.scene.getObjectByName('Robbery · satchel'),drop=bag.position.clone()
  const p=npc.p.clone()
  motor.geo.query=()=>[{player:true}]
  motor.geo.overlap=()=>true
  assert.equal(npc.pull(dt),false)
  assert.deepEqual(npc.p,p)
  advance(128)
  assert.deepEqual(bag.position,drop)
  assert.equal(npc.snared,false)
})

test('normal placement uses visible streets ahead and rejects hidden approaches',()=>{
  const {npc,camera,render,motor}=setup()
  assert.equal(npc.start(camera),false)
  camera.position.set(53,10,100)
  camera.lookAt(53,walkY,12)
  camera.updateMatrixWorld()
  render(12)
  const clear=motor.geo.occluded
  motor.geo.occluded=()=>true
  assert.equal(npc.start(camera),false)
  motor.geo.occluded=clear
  assert.ok(npc.start(camera))
  const toward=npc.p.clone().sub(camera.position)
  assert.ok(toward.length()>=39&&toward.length()<=114)
  assert.ok(toward.dot(npc.v)>0)
})

test('a packed street keeps both visible guests in budget without duplicating them',()=>{
  const people=Array.from({length:78},()=>({}))
  const runner={incident:true},witness={incident:true}
  people[66]=witness
  people[75]=runner
  const closest=people.slice(0,65)
  seatGuests(people,67,[runner,witness])
  assert.deepEqual(people.slice(0,65),closest)
  assert.equal(people[65],runner)
  assert.equal(people[66],witness)
  assert.equal(new Set(people).size,78)
  const offscreen={incident:true}
  seatGuests(people,45,[runner,offscreen])
  assert.equal(people[44],runner)
  assert.equal(people.includes(offscreen),false)
})

test('tether moves only the suspect, and releasing it allows escape',()=>{
  const {npc,camera,motor,advance}=setup()
  assert.ok(npc.start(camera,true))
  const before=npc.p.clone(),player=motor.position.clone()
  npc.snare()
  for(let i=0;i<20;i++){
    assert.ok(npc.pull(dt))
    npc.step(dt)
  }
  assert.ok(npc.p.distanceTo(player)<before.distanceTo(player)-1.6)
  assert.deepEqual(motor.position,player)
  advance(136)
  assert.ok(!npc.snared&&!npc.secured)
  assert.ok(npc.v.z< -5)
  advance(2500)
  assert.ok(npc.active && npc.v.length()>4)
})

test('a pair shares one witness and splits up on the same sidewalk',()=>{
  const {ctx,camera,motor,npc}=setup()
  const partner=runner(ctx,motor,true)
  assert(npc.start(camera,true) && partner.join(camera,npc))
  assert.equal(ctx.streetActors.length,3)
  const gap=partner.p.distanceTo(npc.p)
  for(let i=0;i<25;i++){
    npc.step(dt)
    partner.step(dt)
  }
  assert(partner.p.distanceTo(npc.p)>gap+3)
})

test('a blocked sidewalk makes the runner turn back instead of vanishing',()=>{
  const {npc,motor,camera,advance}=setup()
  assert(npc.start(camera,true))
  const before=npc.p.clone()
  const query=motor.geo.query
  motor.geo.query=()=>[{player:true}]
  motor.geo.overlap=()=>true
  advance(23)
  assert(npc.active && npc.p.equals(before))
  motor.geo.query=query
  advance(25)
  assert(npc.p.z>before.z+1)
})

test('a single shove can be beaten by stepping aside or striking during windup',()=>{
  function approach(){
    const {npc,ctx,camera,motor,advance}=setup()
    assert.ok(npc.start(camera,true))
    motor.position.copy(npc.p).add(new Vector3(0,-1,-1.5))
    advance(12)
    assert.ok(ctx.streetActors[0].push>0)
    return {npc,advance,motor}
  }
  const defended=approach(), player=defended.motor.position.clone()
  defended.advance(20)
  assert.ok(defended.npc.v.length()>7)
  assert.deepEqual(defended.motor.position,player)
  const sidestep=approach()
  sidestep.motor.position.x+=3
  sidestep.advance(20)
  assert.ok(sidestep.npc.v.length()<7)
  const counter=approach()
  counter.npc.secure()
  counter.advance(60)
  assert.equal(counter.npc.v.length(),0)
  assert.ok(counter.npc.secured)
})
