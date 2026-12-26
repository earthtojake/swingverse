// test/traversal.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3,Scene} from 'three'
import {createMotor} from '../src/game/motor.js'
import {patrol,sightX} from '../src/game/patrol.js'
import {equipment} from '../src/game/equipment.js'
import {sail} from '../src/game/motion/flight.js'

const beat=1/60
const building=(x,y,z,w,h,d)=>({x,y,z,w,h,d,grip:true,tag:'building'})
const street=building(0,-1,0,600,2,600)
function play(start,velocity=[0,0,0],shapes=[street],freestyle=true) {
  const m=createMotor({shapes})
  m.reset(start,0)
  m.velocity.fromArray(velocity)
  let tick=0
  function hold(input,n=1) {
    for(let i=0;i<n;i++) m.step(++tick*beat,beat,{...input,freestyle})
  }
  return {m,hold}
}

test('one held E rushes up a tower, sticks, rests, traverses, then kicks away',()=>{
  const {m,hold}=play([0,50,60],[0,0,-45],[street,building(30,60,40,36,120,140),
    building(-30,60,40,36,120,140),building(0,120,-50,120,240,40)])
  const press={y:1,grip:true}
  hold(press,30)
  assert(m.action.anchor)
  hold(press,90)
  assert(m.action.ascent)
  hold(press,32)
  assert(m.action.crawling && !m.action.anchor)
  const spot=m.position.clone()
  hold({grip:true},60)
  assert(m.position.distanceTo(spot)<.01)
  hold({x:1},40)
  assert(m.position.x>spot.x+3)
  hold({y:-1},20)
  assert(m.position.y<spot.y-1)
  hold({y:1,run:true},20)
  assert(m.position.y>spot.y+3)
  hold({jump:true})
  assert(!m.action.wall && m.velocity.y>0 && m.velocity.z>0)
})

test('street launch clears a roof, cannot be repeated in air, and stops at a ceiling',()=>{
  const {m,hold}=play([0,0,0])
  hold({boost:true},150)
  assert(m.position.y>68 && m.position.y<72 && Math.hypot(m.position.x,m.position.z)===0)
  const roof=play([0,0,0],undefined,[street,building(0,9,0,16,.5,16)])
  roof.hold({boost:true})
  for(let i=0;i<45;i++) {
    roof.hold({})
    assert(roof.m.position.y+1.69<=8.751)
  }
  const timed=play([0,0,0],undefined,[street],false)
  timed.hold({boost:true,soar:true},10)
  assert.equal(timed.m.position.y,0)
  assert(!timed.m.action.soaring)
})

test('banking turns momentum, while dive and flare exchange speed for height',()=>{
  const {m,hold}=play([0,160,0],[0,-15,-40])
  hold({soar:true})
  hold({y:1},50)
  const dive=m.velocity.length()
  assert(m.action.soaring && dive>44)
  hold({y:-1,x:1},42)
  assert(m.velocity.y>0 && m.velocity.x>18 && m.velocity.length()<dive)
  hold({dive:true})
  assert(!m.action.soaring)
  const v=new Vector3(6,-45,-23)
  for(let i=0;i<100;i++) {
    const before=v.length()
    sail(v,new Vector3(0,0,-1),{x:.5,y:Math.sin(i)},beat)
    assert(v.length()<=before)
  }
})

test('a Manhattan summit launch has the same headroom as a street launch',()=>{
  const position=[0,519.1,0]
  const m=createMotor({summit:{position},shapes:[building(0,518.1,0,18,2,18)]})
  m.reset(position)
  for(let i=0;i<145;i++) m.step((i+1)*beat,beat,{freestyle:true,boost:i===0})
  assert(m.position.y-position[1]>69)
})

test('Shift can redirect fast flight without killing its horizontal speed',()=>{
  const {m,hold}=play([0,100,0],[0,0,-50])
  hold({x:1,run:true},30)
  assert(m.velocity.x>37 && Math.hypot(m.velocity.x,m.velocity.z)>48)
})

test('a glancing pass stays airborne and a Space zip folds the wing',()=>{
  const {m,hold}=play([0,100,0],[45,0,-8],[street,building(0,80,-12,200,160,20)])
  hold({x:1},20)
  assert(!m.action.wall && !m.action.ascent && m.velocity.x>40)
  hold({soar:true})
  assert(m.action.soaring)
  hold({jump:true,jumpDown:true,x:1})
  assert(!m.action.soaring && m.action.move==='zip',JSON.stringify([m.action.move,m.action.mode,m.position]))
})

test('a glider can take over from a held swing and a fresh cast takes it back',()=>{
  const {m,hold}=play([0,50,60],[0,0,-35],[street,building(30,60,40,36,120,140)])
  hold({grip:true,y:1},20)
  assert(m.action.anchor)
  hold({soar:true,grip:true})
  hold({grip:true},20)
  assert(m.action.soaring && !m.action.anchor)
  hold({gripUp:true})
  hold({gripDown:true,grip:true})
  assert(!m.action.soaring && m.action.anchor)
})

test('the crossing keeps approach velocity after the edge brakes the body',()=>{
  const {m,hold}=play([160,120,0],[56,0,0])
  hold({x:1},125)
  assert(m.action.crossing.x<0 && m.action.crossing.velocity.x>55)
  assert(m.position.x<=219 && m.velocity.x<2)
  m.reset()
  assert.equal(m.action.crossing,null)
})

function aimAt(camera,point) {
  camera.lookAt(point)
  camera.rotateY(Math.atan(sightX/camera.projectionMatrix.elements[0]))
}

function combat(shapes=[street]) {
  const {m}=play([0,0,0],undefined,shapes)
  const camera=new PerspectiveCamera()
  camera.position.set(0,1.2,4)
  aimAt(camera,new Vector3(0,1.2,0))
  const hand=new Vector3(.1,1.2,0)
  const run=patrol(m)
  function step(input={},n=1) {
    for(let i=0;i<n;i++)run.step(beat,{...input},camera,hand)
  }
  return {m,step,run,hand,camera}
}

test('a web starts at the wrist, stops at the first wall and pulls only while held',()=>{
  const {m,run,step}=combat([street,building(0,6,-14,16,14,2)])
  step({shoot:true,shootDown:true})
  assert(run.shot.tip.z<0 && run.shot.tip.z>-3)
  step({shoot:true},14)
  assert.equal(run.shot.state,'stuck')
  assert(m.velocity.z<0 && Math.abs(run.shot.tip.z+13)<.1)
  const previous=m.velocity.clone()
  step({},15)
  assert.equal(run.shot.state,'off')
  assert.deepEqual(previous,m.velocity)
})

test('no long-range punches, and pulling a drone in for a strike never moves the player',()=>{
  const {run,m,step,camera}=combat()
  step({patrol:true,strike:true})
  step({},24)
  assert.equal(run.drone.health,3)
  aimAt(camera,run.drone.p)
  step({shootDown:true,shoot:true})
  step({shoot:true},60)
  assert.equal(run.shot.state,'caught')
  step({strike:true,shoot:true})
  step({shoot:true},10)
  assert.equal(run.score,1)
  assert.equal(m.position.length(),0)
  assert.equal(m.velocity.length(),0)
  run.reset()
  assert(!run.active && !run.drone.active && run.shot.state==='off')
})

test('wing, drone and web draw only when active and clear together',()=>{
  const {m,step,run,camera,hand}=combat()
  const scene=new Scene(),kit=equipment(scene)
  assert(scene.children.every(o=>!o.visible))
  step({shootDown:true,shoot:true,patrol:true})
  m.action.soaring=true
  kit.draw({wrists:[hand,hand]},m,run,camera,1,beat)
  assert.equal(scene.children.filter(o=>o.visible).length,4)
  kit.clear()
  assert(scene.children.every(o=>!o.visible))
})

test('a moving web follows its vehicle, then lets go when the route wraps',()=>{
  const car={id:8,tag:'car',x:0,y:1,z:-10,w:3,d:4,h:2}
  const m=createMotor({shapes:[street],movers:()=>[car]})
  m.reset([0,0,0])
  const run=patrol(m), camera=new PerspectiveCamera()
  camera.position.set(0,1.2,4)
  aimAt(camera,new Vector3(0,1.2,0))
  const hand=new Vector3(0,1.2,0)
  for(let i=0;i<5;i++) run.step(beat,{shoot:true,shootDown:i===0},camera,hand)
  assert.equal(run.shot.state,'stuck')
  car.x=1
  m.geo.update(.1,m.position,beat)
  run.step(beat,{shoot:true},camera,hand)
  assert.equal(run.shot.tip.x,1)
  car.x=90
  m.geo.update(.12,m.position,beat)
  run.step(beat,{shoot:true},camera,hand)
  assert.equal(run.shot.state,'fade')
})

test('a patrol can be won with shots alone, or lost to three telegraphed charges',()=>{
  const {run,step,camera}=combat()
  step({patrol:true})
  for(let i=0;i<540 && run.active;i++) {
    if (run.drone.active) aimAt(camera,run.drone.p)
    step({shootDown:i%16===0,shoot:i%16===0})
  }
  assert.equal(run.score,3)
  assert(!run.active && !run.drone.active && run.message.includes('clear'))
  step({patrol:true})
  let warned=false
  for(let i=0;i<1100 && run.active;i++) {
    if (run.drone.phase==='warn') warned=true
    step()
    if (run.hits) assert(warned)
  }
  assert.equal(run.hits,3,JSON.stringify(run.drone))
  assert(!run.active && !run.drone.active && run.message.includes('lost'))
})
