// test/glider.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {createLens} from '../src/game/camera.js'
import {createMotor,G} from '../src/game/motor.js'

const dt=1/60

// Clear air, far enough from the shore to finish a long turn.
function flight(height=160,speed=40) {
  const street={x:0,y:-1,z:0,w:1000,h:2,d:1000,grip:true,tag:'building'}
  const motor=createMotor({shapes:[street],edges:[]})
  motor.reset([0,height,0],0)
  motor.velocity.z=-speed
  let tick=0
  function hold(input,n=1,lens) {
    for(let i=0;i<n;i++) {
      motor.step(++tick*dt,dt,{freestyle:true,...input},lens?.yaw,lens?.pitch)
      lens?.update(dt,input)
    }
  }
  return {motor,hold,p:motor.position,v:motor.velocity}
}

test('a level release cruises across a block with a shallow descent',t=>{
  const {hold,p,v}=flight()
  hold({soar:true})
  hold({},239)
  t.diagnostic(`4 s of neutral glide: ${(-p.z).toFixed(1)} m forward, ${(160-p.y).toFixed(1)} m down`)
  assert(160-p.y>=8 && 160-p.y<=12)
  assert(-p.z>140 && -v.z>32)
})

test('carrying W into G builds speed gently and S spends it to climb',t=>{
  const {hold,p,v}=flight()
  hold({soar:true,y:1})
  hold({y:1},119)
  const low=p.y,fast=v.length()
  t.diagnostic(`2 s with W: ${(160-low).toFixed(1)} m down, ${fast.toFixed(1)} m/s`)
  assert(160-low<20 && fast>41)
  hold({y:-1},45)
  assert(p.y>low && v.length()<fast)
})

test('bank into a side street in about a second, tighter with Shift',t=>{
  for(const side of [-1,1]) {
    const times=[]
    for(const run of [false,true]) {
      const {hold,p,v}=flight()
      hold({soar:true})
      let ticks=0
      while(v.z<0 && ticks<120) {
        hold({x:side,run})
        ticks++
      }
      times.push(ticks*dt)
      assert(v.x*side>32 && p.y>155)
    }
    t.diagnostic(`90° bank, normal and Shift: ${times.map(s=>s.toFixed(2)).join(', ')} s`)
    assert(times[0]>.8 && times[0]<1.1 && times[1]<times[0]-.1)
  }
})

test('the wing needs airspeed after a vertical launch and repeated flares cost energy',t=>{
  const {motor,hold,p,v}=flight(0,0)
  hold({boost:true},146)
  const peak=p.y
  t.diagnostic(`Launch: ${peak.toFixed(1)} m, vertical speed ${v.y.toFixed(1)} m/s`)
  assert(peak>68 && Math.abs(v.y)<2)
  hold({soar:true})
  hold({},29)
  assert(v.y<-5)
  hold({},150)
  t.diagnostic(`3 s after opening at the apex: ${p.y.toFixed(1)} m high, ${(-v.z).toFixed(1)} m/s forward`)
  assert(p.y>35 && -v.z>20 && v.y>-4)
  const energy=()=>G*p.y+v.lengthSq()/2
  for(let i=0;i<5;i++) {
    const before=energy()
    hold({y:1},36)
    hold({y:-1},24)
    assert(motor.action.soaring && energy()<before)
  }
})

test('gliding keeps a street in view without steering the wing or tipping the camera in a long fall',()=>{
  const straight=flight(300)
  straight.hold({soar:true})
  straight.hold({y:1},360)
  for(const locked of [true,false]) {
    const {motor,hold,p}=flight(300)
    const camera=new PerspectiveCamera(50,16/9,.1,4000)
    const lens=createLens(camera,motor)
    lens.reset({pitch:.08})
    hold({soar:true})
    lens.look({locked})
    hold({y:1},360,lens)
    assert(motor.action.drop>32 && motor.action.soaring)
    assert(camera.getWorldDirection(new Vector3()).y>-.25)
    assert(p.distanceTo(straight.p)<1e-6)
    lens.look({locked,dx:.6,dy:.8})
    hold({},120,lens)
    assert(Math.abs(lens.pitch-.88)<.001 && Math.abs(lens.yaw-.6)<.001)
    assert(Math.abs(p.x)<1e-6)
  }
})
