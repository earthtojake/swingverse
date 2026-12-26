// src/world/sidewalk/robbery.js
import {Mesh,MeshBasicMaterial,Vector3} from 'three'
import {Batch} from '../batch.js'
import {walkY} from '../street/map.js'
import {tau} from './pattern.js'

// One rigid satchel, with the handles centred on the hand. The short
// straps and clasp remain visible when the bag lands on its side.
function satchel(){
  const b=new Batch(),leather=0x501f1c,trim=0xffd463
  b.box(0,-.296,0,.208,.288,.43,0xf45616)
  b.box(0,-.42,0,.222,.059,.445,leather)
  b.box(0,-.188,0,.225,.103,.45,0xff9e0c)
  for(const side of [-1,1]){
    b.line([[0,-.151,.133*side],[0,-.024,.091*side],[0,0,0]],.021,leather)
    b.box(.115*side,-.245,0,.019,.174,.065,leather)
    b.box(.131*side,-.278,0,.022,.055,.076,trim)
    b.box(0,-.297,.222*side,.139,.144,.021,0xbc3a14)
  }
  return b.geometry(true)
}

// Run fine threads between the heavier wraps. Taper around the ankles
// and leave room for the forearms at chest height.
function binding(){
  const b=new Batch()
  function surface(t,a){
    const shoulders=Math.min(1,Math.max(0,(t-.35)*2))
    const radius=.217+.088*shoulders+.024*t
    return [radius*Math.cos(a),t-.5,.045+radius*.79*Math.sin(a)]
  }
  for(let i=0;i<10;i++){
    const a=tau*i/10
    b.line([surface(0,a),surface(.42,a+.37),surface(.92,a-.14)],.006,0xc2efef,3)
  }
  for(const turns of [4.1,-3.25,2.3,-1.6]){
    const points=[]
    const steps=Math.ceil(Math.abs(turns)*13)
    for(let i=0;i<=steps;i++){
      const t=i/steps,a=turns*(tau*t+1.2)
      points.push(surface(t+.032*Math.sin(a*2+turns),a))
    }
    b.line(points,Math.abs(turns)>3?.018:.011,turns>0?0xf9ffff:0xb3e5ed,4)
  }
  return b.geometry(true)
}

function anchors(){
  const b=new Batch(),ring=[]
  for(let i=0;i<10;i++){
    const a=tau*i/10,x=Math.cos(a),y=Math.sin(a)
    const long=i%2===0
    const knot=[x*(long?.88:.64),y*(long?.74:.53),-.41]
    ring.push(knot)
    b.rod([.18*x,.3*y,.12],knot,.014,0xfffbec,4)
    b.sphere(...knot,.032,.037,.022,0xafffff,5,3)
  }
  b.line([...ring,ring[0]],.01,0xc9eeee,4)
  b.line([...ring,ring[0]].map(([x,y])=>[x*.73,y*.73,-.26]),.009,0xe1ffff,3)
  return b.geometry(true)
}

export function robberyProps(scene,actor){
  const ink=new MeshBasicMaterial({vertexColors:true})
  function mesh(geometry,name){
    const m=new Mesh(geometry,ink)
    m.name='Robbery · '+name
    m.visible=false
    scene.add(m)
    return m
  }
  const bag=mesh(satchel(),'satchel'),wrap=mesh(binding(),'web'),fan=mesh(anchors(),'pin')
  const up=new Vector3(0,1,0),grip=new Vector3()
  let fall,gravity,bind

  actor.afterPose=(a,t,bones,feet)=>{
    if(!a.carry)return
    const hand=feet[0]
    grip.set(hand.px,hand.py,hand.pz).multiplyScalar(a.scale).applyAxisAngle(up,a.yaw)
    bag.position.set(a.x,a.y,a.z).add(grip)
    bag.rotation.set(.22*Math.cos(tau*a.phase),a.yaw,.07,'YXZ')
  }
  function start(){
    fall=gravity=bind=0
    bag.visible=true
    grip.set(.34,.87,0).applyAxisAngle(up,actor.yaw)
    bag.position.set(actor.x,actor.y,actor.z).add(grip)
    bag.rotation.set(0,actor.yaw,0,'YXZ')
  }
  function drop(){
    fall=.001
    gravity=1
  }
  function step(dt,pin,finish,secured){
    // Keep the handle with the runner between poses too, e.g. a bag
    // dropped just as the player swings past and looks away.
    if(actor.carry)bag.position.set(actor.x,actor.y,actor.z).add(grip)
    if(fall>0&&fall<.8){
      fall+=dt
      gravity-=dt*13
      bag.rotation.z=Math.min(1.54,fall*3.7)
      const floor=walkY+.45*Math.cos(bag.rotation.z)+.132*Math.sin(bag.rotation.z)
      bag.position.y+=dt*gravity
      if(bag.position.y<floor){
        bag.position.y=floor
        gravity*=-.23
      }
    }
    wrap.visible=actor.bound
    fan.visible=pin&&finish>=.16
    if(!actor.bound){bind=0;return}
    bind=Math.min(1,bind+dt*8)
    const height=.39*bind+(secured?.83*Math.min(1,finish*6):0)
    wrap.position.set(actor.x,actor.y+.23+height/2,actor.z)
    wrap.rotation.y=actor.yaw+(bind-1)*Math.PI
    const girth=(secured?1:.66)+.41*(1-bind)
    wrap.scale.set(girth,height,girth)
    if(fan.visible){
      fan.position.set(actor.x,actor.y+.97,actor.z)
      fan.rotation.y=actor.yaw
      const spread=Math.min(1,(finish-.15)*7)
      fan.scale.set(spread,spread,1)
    }
  }
  function clear(){
    bag.visible=wrap.visible=fan.visible=false
  }
  return {start,drop,step,clear}
}
