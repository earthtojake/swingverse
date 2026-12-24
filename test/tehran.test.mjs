import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {createRoutes} from '../src/game/routes.js'
import {level,metroZ,street,valiasr} from '../src/world/layout.js'

test('Tehran loop requires all sixteen gates in order and resets',()=>{
  const routes=createRoutes({})
  const motor={position:new Vector3(...valiasr)}
  routes.toggle()
  let t=0
  function visit(x,z){
    motor.position.set(x,180,z)
    routes.step(++t,1,motor)
  }
  visit(0,-800)
  assert.equal(routes.mark,0)
  const gates=[
    [0,-21],[0,-156],[0,-355],[0,-572],
    [0,-800],[160,-720],[240,-480],[320,-320],
    [320,-160],[320,80],[320,320],[320,480],
    [160,400],[-80,160],[-400,160],[0,10]
  ]
  for(const [i,[x,z]] of gates.entries()){
    visit(x,z)
    assert.equal(routes.mark,i+1)
    assert.equal(routes.finished,i===15)
  }
  routes.reset()
  assert.equal(routes.mark,0)
  assert.equal(routes.finished,false)
})

test('Valiasr climbs continuously north of the expressway',()=>{
  assert.equal(level(-240),street)
  assert.equal(level(294),street)
  assert(level(-800)>level(-320))
  assert(Math.abs(level(-241)-street)<.1)
})

test('Metro cars maintain spacing and repeat after one run',()=>{
  assert.equal(metroZ(20,1)-metroZ(20,0),20)
  assert(Math.abs(metroZ(1420/22,0)-metroZ(0,0))<1e-8)
})
