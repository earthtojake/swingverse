// src/game/incidents.js
import {Vector3} from 'three'

// A pin needs enough clear space for the entire person to reach the wall.
// A low barrier or a car along that path leaves the suspect tangled instead.
export function pinPoint(geo,centre,dir) {
  if (Math.hypot(dir.x,dir.z)<.4) return null
  const travel=new Vector3(dir.x,0,dir.z).normalize()
  const feet=centre.clone()
  feet.y-=.91
  const end=feet.clone().addScaledVector(travel,4.2)
  const nearby=geo.query(feet.x-4.6,feet.z-4.6,feet.x+4.6,feet.z+4.6,[],feet.y,feet.y+2.3)
  let wall,first
  for (const s of nearby) {
    if (!s.player || s.maxY<=feet.y+.03) continue
    const contact=geo.sweep(s,feet,end,.34,2.24)
    if (contact && (!first || contact.t<first.t)) {
      first=contact
      wall=s
    }
  }
  if (!wall || wall.dynamic || wall.tag!=='building' || wall.maxY<feet.y+2.24 ||
      wall.minY>feet.y+.5 || first.nx*travel.x+first.nz*travel.z>-.55) return null
  const across=Math.abs(first.nx*wall.cos-first.nz*wall.sin)>.7 ? wall.d : wall.w
  if (across<1.15) return null
  const point=centre.clone().addScaledVector(travel,first.t*4.2)
  // Leave room for the web and the raised sill on shopfronts.
  point.x+=first.nx*.115
  point.z+=first.nz*.115
  point.y+=.52
  point.nx=first.nx
  point.nz=first.nz
  return point
}

// Incidents run on the same fixed clock as the player. Only look for a
// site when one is due, and allow room for a wide turn after an overshoot.
export function incidents(motor,runner,car,partner) {
  const {geo,position,velocity}=motor
  let wait,age,away,finished,request,retry,runnerDelay
  const runners=[]
  const street={runner,car,runners,target:null,kind:null,result:'',cue:null,step,reset,practice,
    web,strike,brake,get message(){return finished<2.3?street.result:''},
    get arriving(){return age<4}}

  function reset() {
    car.reset()
    runner.reset()
    partner?.reset()
    runners.length=0
    street.target=street.kind=request=null
    street.result=''
    wait=18
    age=away=finished=retry=runnerDelay=0
  }
  function practice(kind) {
    request=kind
    retry=wait=runnerDelay=0
  }
  function dismiss() {
    if (street.target===car) car.dismiss()
    for (const npc of runners) npc.reset()
    runners.length=0
    street.target=street.kind=null
    street.result=''
    retry=finished=0
    wait=90
    runnerDelay=60*Math.random()
  }
  function step(dt,camera,enabled) {
    const target=street.target
    if (car.active) car.step(dt)
    if (!enabled) {
      if (target) dismiss()
      request=null
      return
    }
    if (!target) {
      if (!request && velocity.lengthSq()<4) return
      wait-=dt
      if (wait>0 || (retry-=dt)>0) return
      retry=.5
      // A clear road for a chase is much rarer than a usable sidewalk.
      if (request!=='runner' && !car.active && car.start(camera,request==='car')) {
        street.target=car
        street.kind='car'
      } else if (wait<=-runnerDelay && request!=='car' && runner.start(camera,!!request)) {
        street.target=runner
        street.kind='runner'
        runners.push(runner)
        const pair=request==='pair' || (!request && Math.random()<1/6)
        if (pair && partner?.join(camera,runner)) runners.push(partner)
        for (const npc of runners) npc.previous.copy(npc.p)
      } else return
      request=null
      age=away=0
      street.cue?.('alarm',street.target.p)
      return
    }
    let distance=Infinity
    for (const npc of runners) {
      npc.previous.copy(npc.p)
      npc.step(dt)
      const d=position.distanceToSquared(npc.p)
      if (!npc.secured && d<distance) {
        distance=d
        street.target=npc
      }
    }
    age+=dt
    if (street.result) {
      finished+=dt
      if (finished>4 && (position.distanceToSquared(target.p)>45*45 || finished>10)) dismiss()
      return
    }
    if (target===car && car.stopped && !car.escaped) {
      success()
      return
    }
    // At 50 m/s the player can overshoot a block before turning. Give
    // them time to come back, even from high above the street.
    if (target===car) distance=position.distanceToSquared(car.p)
    away=distance>260*260 ? away+dt : 0
    if (target.escaped || away>12 || distance>650*650 || age>105) dismiss()
  }
  function success() {
    street.result=street.kind==='car'?'Getaway stopped':'Robbery stopped'
    street.cue?.('clear',street.target.p)
  }
  function web(npc,dir,distance) {
    const wall=pinPoint(geo,npc.p,dir)
    if (wall || distance<=35 || npc.snared) strike(npc,wall)
    else npc.snare()
  }
  function strike(npc,wall=null) {
    npc.secure(wall)
    const other=runners.find(r=>!r.secured)
    if (other) street.target=other
    else success()
  }
  function brake() {
    if (street.target===car && !street.result && car.hits<2) car.brake()
  }
  reset()
  return street
}
