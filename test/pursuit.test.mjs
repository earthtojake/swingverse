// test/pursuit.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera,Vector3} from 'three'
import {page} from './approach.mjs'
import {bridge} from '../src/world/bridge.js'
import {placement} from '../src/world/bridge/crossing.js'
import {grade} from '../src/world/bridge/measures.js'
import {fleet,traffic} from '../src/world/street/fleet.js'
import {optics} from '../src/world/street/light.js'
import {sidewalks} from '../src/world/street/map.js'
import {brooklynFrame} from '../src/island/water/index.js'
import {readPlan} from '../src/island/plan.js'
import {circuits,crossed,kerbside} from '../src/island/traffic/routes.js'
import {createMotor} from '../src/game/motor.js'
import {patrol,sightX} from '../src/game/patrol.js'
import {incidents} from '../src/game/incidents.js'
import {getaway,getawayStart,escapeRoutes} from '../src/game/getaway.js'

const dt=1/60
function city(island=false,solids=true) {
  const {ctx,added,ticks}=page({approach:false})
  ctx.shapes=[]
  ctx.contact=()=>{}
  ctx.solid=(x,y,z,w,h,d,options)=>ctx.shapes.push({x,y,z,w,h,d,...options})
  ctx.crossing=true
  ctx.borough=!island
  const frame=island ? brooklynFrame() : undefined
  if(solids)bridge(ctx,{frame,borough:true,open:true,reaches:false,civic:false})
  else{
    ctx.bridgeRoad={frame:placement(frame),grade}
    ctx.roadFleet=[]
    ctx.roadPoses=()=>[]
  }
  if(island)ctx.mapTraffic={cars:[],positions:(out,t,m,s,q,a,r,active)=>{if(active)active.length=0}}
  const lights=optics()
  const query=fleet(ctx,island?[]:sidewalks(true),lights)
  const draw=ticks.at(-1)
  ctx.movers=(t,p)=>query(t,p,100).concat(ctx.bridgeCars?.(t,p)??[])
  const m=createMotor(ctx)
  const car=getaway(ctx,m)
  const start=getawayStart(ctx)
  m.reset(start.position,start.heading)
  const camera=new PerspectiveCamera(60,1,.1,500)
  camera.position.copy(m.position)
  camera.lookAt(m.position.clone().add(new Vector3(...start.velocity)))
  camera.updateMatrixWorld()
  return {ctx,m,car,camera,lights,draw,added}
}

test('the open span is clear on both maps, in both directions, including the towers',()=>{
  for(const island of [false,true]){
    const {ctx,m,car}=city(island)
    for(const lane of escapeRoutes(ctx).slice(0,2)){
      // The normal finder picks the stream ahead of the player.
      const camera=new PerspectiveCamera()
      lane.point(m.position,1).y+=2
      camera.position.copy(m.position)
      camera.lookAt(lane.point(new Vector3(),77))
      m.geo.update(0,m.position)
      assert.ok(car.start(camera),'start on '+JSON.stringify(lane))
      for(let i=0;i<3500 && !car.escaped;i++){
        m.position.copy(car.p).y+=5
        m.geo.update(i*dt,m.position)
        car.step(dt)
        const pose=ctx.getawayPose
        assert(pose.dx*lane.dx+pose.dz*lane.dz>.999)
        for(const other of ctx.bridgeCars(i*dt,m.position)){
          if(Math.hypot(other.x-pose.x,other.z-pose.z)>7)continue
          const side=(other.x-pose.x)*lane.dz-(other.z-pose.z)*lane.dx
          assert(Math.abs(side)>other.w/2+.94)
        }
      }
      assert.ok(car.escaped && ctx.getawayPose.travel>915,JSON.stringify([lane,ctx.getawayPose.travel]))
      car.reset()
    }
  }
})

test('the highway and Midtown strips clear passing and parked cars, even when stopped',()=>{
  const plan=readPlan(JSON.parse(readFileSync(new URL('../data/island/plan.json',import.meta.url))))
  const made=circuits(plan), passing=crossed(made.loops)
  const parked=kerbside(plan,made,{passing}),point=new Vector3()
  const {ctx,m,car,camera}=city(true,false)
  for(const lane of escapeRoutes(ctx).slice(2)){
    for(let i=-3;i<=lane.length+3;i+=.25){
      lane.point(point,i)
      assert(!passing(point.x,point.z,lane.dx,lane.dz),'conflict at '+point.toArray())
    }
    for(const other of parked){
      const x=other.x-lane.x,z=other.z-lane.z
      const along=x*lane.dx+z*lane.dz
      if(along< -6 || along>lane.length+6)continue
      const across=Math.abs(x*lane.dz-z*lane.dx)
      const turn=Math.abs(lane.dx*other.dz-lane.dz*other.dx)
      assert(across>2.15+2.75*turn,'parked car at '+[other.x,other.z])
    }
    lane.point(m.position,0)
    m.position.y+=8
    camera.position.copy(m.position)
    camera.lookAt(lane.point(point,76))
    m.geo.update(0,m.position)
    assert(car.start(camera))
    assert(car.p.distanceTo(point)<1)
    car.reset()
  }
})

test('the Mills roads lie beyond the ends of all nearby traffic queues',()=>{
  const {ctx,m,car,camera}=city(false,false)
  const {cars,positions}=traffic(true),poses=new Float32Array(cars.length*4)
  for(const lane of escapeRoutes(ctx).slice(2)){
    lane.point(m.position,0)
    m.geo.update(0,m.position)
    assert(car.start(camera,true))
    assert.equal(ctx.getawayPose.dx,lane.dx)
    assert.equal(ctx.getawayPose.dz,lane.dz)
    assert.equal(ctx.getawayPose.x,lane.x)
    for(let i=0;i<600 && !car.escaped;i++){
      m.position.copy(car.p)
      car.step(dt)
    }
    assert(ctx.getawayPose.travel>185)
    car.reset()
    for(let t=0;t<30;t+=.5){
      const ids=[]
      positions(poses,t,null,null,null,lane.point(m.position,lane.length/2),lane.length/2+12,ids)
      for(const i of ids){
        if(Math.abs(poses[4*i]-lane.x)>8)continue
        assert(poses[4*i+1]<1337 || poses[4*i+1]>1615)
      }
    }
  }
})

test('two brake hits stop a sedan under a rider, with matching bodies, lights and bindings',()=>{
  const {ctx,m,car,camera,lights,draw,added}=city(true,false)
  assert(car.start(camera,true))
  const pose=ctx.getawayPose
  const [hood,roof]=pose.bodies
  m.reset([roof.x,roof.y+roof.h/2,roof.z])
  const bindings=added.find(o=>o.name==='Getaway · wheel bindings')
  assert(!bindings.visible)
  function advance(n){
    for(let i=0;i<n;i++){
      car.step(dt)
      m.step(i*dt,dt,{freestyle:true})
      assert(Math.hypot(m.position.x-roof.x,m.position.z-roof.z)<.8,'rider separated')
    }
  }
  advance(12)
  const parts=m.geo.query(pose.x-3,pose.z-3,pose.x+3,pose.z+3).filter(car.matches)
  assert.equal(parts.length,2)
  assert(!car.matches({tag:'car'}))
  assert(car.brake())
  assert(bindings.visible)
  const first=bindings.geometry.drawRange.count
  advance(60)
  assert(Math.abs(Math.hypot(hood.vx,hood.vz)-14)<.01)
  assert(car.brake())
  assert(!car.stopped)
  assert.equal(bindings.geometry.drawRange.count,first*2)
  assert(!car.brake())
  advance(100)
  assert(car.stopped)
  assert.equal(car.v.length(),0)
  assert.equal(roof.vx,0)
  assert.equal(hood.x,bindings.position.x)
  assert.equal(hood.z,bindings.position.z)
  draw(3,dt,camera)
  assert.deepEqual(lights.traffic.active,[0])
  assert.equal(lights.motion[0],1)
  assert.equal(lights.traffic.onBridge(0),pose)
  car.dismiss()
  advance(120)
  assert(car.active && !car.safeToClear)
  m.position.x+=325
  car.step(dt)
  assert(!car.active && !bindings.visible)
  draw(5,dt,camera)
  assert.equal(lights.traffic.active.length,0)
  assert.equal(ctx.movers(5,car.p).length,0)
})

test('a tap brakes before or after impact, holding tows and releasing clears the web',()=>{
  const {m,camera,car}=city(true,false)
  const street=incidents(m,{reset(){}},car)
  const run=patrol(m,undefined,street)
  const hand=new Vector3()
  let tick=0
  function step(shoot=false,shootDown=false){
    hand.copy(m.position).y+=1.1
    run.step(dt,{shoot,shootDown},camera,hand)
    m.geo.update(++tick*dt,m.position,dt)
  }
  street.practice('car')
  step()
  assert.equal(street.kind,'car')
  const dir=car.v.clone().setY(0).normalize()
  function shootFrom(distance,held){
    m.position.copy(car.p).addScaledVector(dir,-distance).y+=3
    camera.position.copy(m.position).addScaledVector(dir,-4).y+=1.5
    camera.lookAt(car.p)
    camera.rotateY(Math.atan(sightX/camera.projectionMatrix.elements[0]))
    for(let i=0;i<held;i++)step(true,i===0)
  }
  shootFrom(9,25)
  assert.equal(run.shot.state,'stuck')
  assert(m.velocity.dot(dir)>3)
  step()
  assert.equal(run.shot.state,'fade')
  assert.equal(car.hits,0)
  m.velocity.set(0,0,0)
  shootFrom(60,4)
  assert.equal(run.shot.state,'flying')
  for(let i=0;i<45;i++)step()
  assert.equal(car.hits,1)
  shootFrom(9,8)
  assert.equal(run.shot.state,'stuck')
  assert.equal(car.hits,1)
  step()
  assert.equal(car.hits,2)
  assert.equal(m.velocity.lengthSq(),0)
  assert(!street.result)
  for(let i=0;i<100;i++)step()
  assert(car.stopped && street.result)
  run.reset()
  assert(!car.active)
  assert.equal(run.shot.state,'off')
})

test('a blocked approach is skipped and a later obstacle leaves enough braking distance',()=>{
  for(const gap of [25,90]){
    const {ctx,camera}=city(true,false)
    const [lane]=escapeRoutes(ctx)
    const wall=lane.point(new Vector3(),355+76+gap)
    ctx.solid(wall.x,wall.y+2,wall.z,3,4,3,{player:true,tag:'building'})
    const m=createMotor(ctx),car=getaway(ctx,m)
    m.reset(getawayStart(ctx).position)
    if(gap<42){
      assert(!car.start(camera))
      assert(!ctx.getawayPose)
    }else{
      assert(car.start(camera))
      for(let i=0;i<300;i++)car.step(dt)
      assert(!car.escaped && !car.stopped)
      assert.equal(car.v.lengthSq(),0)
      assert(ctx.getawayPose.travel<gap-5)
      for(let i=0;i<900;i++)car.step(dt)
      assert(car.escaped)
    }
  }
})
