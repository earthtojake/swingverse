// test/incidents.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,PerspectiveCamera} from 'three'
import {createMotor} from '../src/game/motor.js'
import {incidents,pinPoint} from '../src/game/incidents.js'
import {patrol,sightX} from '../src/game/patrol.js'

const dt=1/60
const building=(z,tag='building')=>({x:0,y:4,z,w:14,h:8,d:1,tag})
function setup(range,shapes=[],speed=0) {
  const motor=createMotor({shapes})
  motor.reset([0,0,0],0)
  const camera=new PerspectiveCamera(60,16/9)
  camera.position.set(0,1,4)
  const hand=new Vector3(.28,1.15,0)
  const runner={
    p:new Vector3(0,1,-range),v:new Vector3(speed,0,0),previous:new Vector3(),
    start(){return this.active=true},
    reset(){this.active=this.snared=this.secured=false},
    step(t){this.p.addScaledVector(this.v,t)},
    snare(){this.snared=true;this.v.setScalar(0)},
    secure(wall){this.wall=wall;this.secured=true;this.snared=false},
    pull(){this.p.z+=.1;return true}
  }
  const street=incidents(motor,runner,{reset(){},start(){return false}})
  const run=patrol(motor,undefined,street)
  function aim() {
    camera.lookAt(runner.p)
    camera.rotateY(Math.atan(sightX/camera.projectionMatrix.elements[0]))
  }
  function tick(n=1,input={}) {
    for(let i=0;i<n;i++)run.step(dt,input,camera,hand)
  }
  function tap(){
    aim()
    tick(1,{shoot:true,shootDown:true})
    tick(38)
  }
  street.practice('runner')
  tick()
  return {street,run,tick,tap,aim,runner,motor}
}

test('a crossing runner is led, snared and then wrapped without moving the player',()=>{
  const {runner,motor,tap,street}=setup(60,[],6)
  tap()
  assert(runner.p.x>2 && runner.snared)
  assert.equal(street.result,'')
  tap()
  assert(runner.secured)
  assert.equal(street.result,'Robbery stopped')
  assert.equal(motor.velocity.length(),0)
})

test('a quick second tap cannot cancel the first web while it is in flight',()=>{
  const {aim,tick,runner,street}=setup(62)
  aim()
  tick(1,{shoot:true,shootDown:true})
  tick(5)
  tick(1,{shoot:true,shootDown:true})
  tick(24)
  assert(runner.snared)
  tick(34)
  assert(runner.secured && street.result)
})

test('a close web wraps, an unobstructed longer shot pins only on a broad wall',()=>{
  const near=setup(31)
  near.tap()
  assert(near.runner.secured && !near.runner.wall)
  const far=setup(49,[building(-51)])
  far.tap()
  assert(far.runner.secured)
  assert(far.runner.wall.y>far.runner.p.y)
  assert(far.runner.wall.z< -49 && far.runner.wall.z> -50.5)
  const car=setup(49,[building(-51),building(-50,'parked')])
  assert.equal(pinPoint(car.motor.geo,car.runner.p,new Vector3(0,0,-1)),null)
  car.tap()
  assert(car.runner.snared)
  const covered=setup(25,[building(-21)])
  covered.tap()
  assert(!covered.runner.secured && !covered.runner.snared)
})

test('holding a long shot pulls only the suspect and releasing frees the tether',()=>{
  const {aim,run,tick,runner,motor}=setup(47)
  aim()
  tick(1,{shoot:true,shootDown:true})
  tick(25,{shoot:true,grip:true})
  assert.equal(run.shot.state,'snared')
  assert(runner.p.z> -47)
  assert.equal(motor.velocity.length(),0)
  tick()
  assert.equal(run.shot.state,'fade')
  assert(runner.snared)
})

test('a strike catches a fast pass but misses behind cover or outside reach',()=>{
  for(const [x,shapes,expected] of [[0,[],true],[3,[],false],[0,[building(-4)],false]]) {
    const {motor,runner,aim,tick}=setup(5,shapes)
    aim()
    tick(1,{strike:true})
    for(let i=1;i<=14;i++){
      motor.position.set(x,0,Math.max(-3,-i*.55))
      tick()
    }
    assert.equal(runner.secured,expected)
  }
})

test('turning back, leaving, restarting, patrols and touch preserve the mode boundary',()=>{
  const {street,run,tick,motor}=setup(45)
  motor.position.x=180
  tick(600)
  assert(street.target)
  motor.position.x=350
  tick(600)
  assert(street.target)
  motor.position.x=0
  tick()
  motor.position.x=350
  tick(725)
  assert(!street.target)
  run.reset()
  street.practice('runner')
  tick(1,{touchOnly:true})
  assert(!street.target)
  street.practice('runner')
  tick()
  tick(1,{patrol:true})
  assert(run.active && !street.target)
  run.reset()
  assert(!run.active && !street.target && !street.result)
})

test('two suspects can be hit in either order and a tether keeps the person it caught',()=>{
  for(const first of [0,1]){
    const {runner,motor}=setup(50)
    const other={...runner,p:new Vector3(8,1,-48),previous:new Vector3(),v:new Vector3(),join(){return this.active=true}}
    const street=incidents(motor,runner,{reset(){},start(){return false}},other)
    const patrols=patrol(motor,undefined,street)
    const hand=new Vector3(.3,1.1,0)
    const camera=new PerspectiveCamera(60,16/9)
    camera.position.set(0,1,4)
    const step=input=>patrols.step(dt,input,camera,hand)
    street.practice('pair')
    step({})
    assert.equal(street.runners.length,2)
    function shoot(at,hold=false){
      camera.lookAt(at.p)
      camera.rotateY(Math.atan(sightX/camera.projectionMatrix.elements[0]))
      step({shoot:true,shootDown:true})
      for(let i=0;i<34;i++)step({shoot:hold})
      step({})
    }
    const a=street.runners[first],b=street.runners[1-first]
    const z=a.p.z
    shoot(a,true)
    assert(a.snared && a.p.z>z && !b.snared)
    shoot(a)
    assert(a.secured && !b.secured && !street.result)
    assert.equal(street.target,b)
    shoot(b)
    shoot(b)
    assert(b.secured && street.result)
    patrols.reset()
    assert(!a.active && !b.active && !street.runners.length)
  }
})
