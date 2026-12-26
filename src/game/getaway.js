// src/game/getaway.js
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshBasicMaterial,Vector3} from 'three'
import {asphalt,avenue} from '../world/street/map.js'

const cruise=24, snared=14, braking=12

// Each run has a strip of road outside the scheduled queues. Distances
// along it include a braking margin at the end, never a wrap to the start.
function road(x,z,dx,dz,length,height=()=>asphalt) {
  return {x,z,dx,dz,length,height,
    point(out,s) {return out.set(x+dx*s,height(s),z+dz*s)}}
}

export function escapeRoutes({bridgeRoad,borough,mapTraffic}) {
  if(!bridgeRoad)return []
  const {frame,grade}=bridgeRoad
  const c=Math.cos(frame.yaw), n=Math.sin(frame.yaw)
  const routes=[]
  // Straddle the painted divider between the bridge's two streams.
  // Keep well clear of the central refuge inside each tunnel.
  for(const direction of [1,-1]){
    const start=direction===1 ? -260 : 760, lane=9.53*direction
    routes.push(road(frame.elements[12]+c*lane-n*start,frame.elements[14]-n*lane-c*start,
      -n*direction,-c*direction,1020,s=>grade(start+s*direction)))
  }
  if(mapTraffic){
    // 12th Avenue, between junctions. Street 9266 has four lanes on a
    // 16.5 m carriageway. The fleet uses at most the first three.
    routes.push(road(2575,-1898,-1,0,472))
    // Long Midtown blocks with space between parked cars and no through
    // queue. Stay inside their junctions. Each strip is checked against
    // the traffic circuits and kerbside parking in pursuit.test.mjs.
    routes.push(
      road(-193.7,-248,0,-1,230), // W 31st
      road(-194,-524,0,-1,228),
      road(-38,-248,0,-1,230), // W 33rd
      road(-38,-524,0,-1,228),
      road(445,-524,0,-1,228), // W 39th
      road(523,-200,0,1,262), // W 40th
      road(524,-750,0,1,226),
      road(773,62,0,-1,262) // W 43rd
    )
  }else if(borough){
    // The Mills' avenues beyond the last scheduled inland convoy.
    for(const k of [-10,-9,-8])for(const dir of [1,-1])
      routes.push(road(avenue(k)-dir*1.58,dir>0 ? 1345 : 1607,0,dir,262))
  }
  return routes
}

// A repeatable approach from above the open span on either map.
export function getawayStart(ctx) {
  const [lane]=escapeRoutes(ctx)
  if(!lane)return null
  const {dx,dz}=lane
  const position=lane.point(new Vector3(),355)
  position.y+=19
  return {position:position.toArray(),heading:Math.atan2(dx,dz),
    view:{yaw:Math.atan2(-dx,-dz)+.30,pitch:.414},velocity:[dx*28,0,dz*28]}
}

// Sweep the sedan's width and roof along the route. Check again as the
// next section of a streamed street comes in, with time to brake.
function clearance(geo) {
  const a=new Vector3(),b=new Vector3(),near=[]
  return (lane,start,end)=>{
    lane.point(a,start)
    lane.point(b,end)
    a.y+=.16
    b.y+=.16
    const r=1.1
    geo.query(Math.min(a.x,b.x)-r,Math.min(a.z,b.z)-r,
      Math.max(a.x,b.x)+r,Math.max(a.z,b.z)+r,near,Math.min(a.y,b.y),Math.max(a.y,b.y)+1.47)
    for(const s of near){
      if(!s.player || s.getaway)continue
      if(geo.overlap(s,a.x,a.z,r) && geo.top(s,a.x,a.z)>a.y && geo.bottom(s,a.x,a.z,r)<a.y+1.47)return false
      if(geo.sweep(s,a,b,r,1.47))return false
    }
    return true
  }
}

// Wrap each axle from both sides. The cross straps over the boot and
// bonnet make the two hits readable from directly above the chase.
function bindings(scene) {
  const vertices=[]
  function strand(a,b,r){
    const axis=b.clone().sub(a).normalize()
    const u=new Vector3(1,0,0).cross(axis).setLength(r)
    const v=axis.cross(u)
    const sides=[u,v,u.clone().negate(),v.clone().negate()]
    for(let i=0;i<4;i++){
      const p=sides[i],q=sides[(i+1)%4]
      const put=(end,side)=>vertices.push(end.x+side.x,end.y+side.y,end.z+side.z)
      put(a,p);put(a,q);put(b,p)
      put(b,p);put(a,q);put(b,q)
    }
  }
  for(const axle of [-1,1])for(const side of [-1,1]){
    const hub=new Vector3(side*.994,.35,axle*1.4)
    const ring=[]
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5
      ring.push(new Vector3(side*.995,.38+.34*Math.cos(angle),axle*1.4+.41*Math.sin(angle)))
    }
    for(let i=0;i<ring.length;i++){
      strand(ring[i],ring[(i+1)%10],.027)
      strand(hub,ring[i],.023)
    }
    for(const offset of [-.26,.26]){
      const bend=new Vector3(side*.96,1.04,axle*(1.81+offset))
      strand(hub,bend,.041)
      if(side===1)strand(bend,new Vector3(-side*.96,1.04,axle*(1.81-offset)),.046)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  const mesh=new Mesh(geometry,new MeshBasicMaterial({color:0xdaffff}))
  mesh.name='Getaway · wheel bindings'
  mesh.visible=false
  scene.add(mesh)
  return mesh
}

export function getaway(ctx,motor) {
  const lanes=escapeRoutes(ctx),clear=clearance(motor.geo),web=bindings(ctx.scene)
  const p=new Vector3(),v=new Vector3(),look=new Vector3()
  const car={p,v,start,step,reset,dismiss,brake,matches,
    get safeToClear(){return !car.active || p.distanceToSquared(motor.position)>320**2}}
  // Two stable bodies beyond the bridge fleet's IDs. Use the same
  // profile and off-centre cabin as its sedan, including on a grade.
  const body=(id,w,h,d)=>({id,w,h,d,tag:'car',getaway:car,player:true,camera:true,roof:true})
  const bodies=[body(260000,1.88,.946,4.6),body(260001,1.53,1.46-.946,2.19)]
  const pose={bodies}
  let lane,distance,speed,checked,blocked

  function reset(){
    car.active=car.stopped=car.escaped=car.dismissed=false
    car.hits=0
    blocked=0
    ctx.getawayPose=null
    web.visible=false
    v.set(0,0,0)
  }
  function start(camera,forced=false){
    if(car.active)return false
    const player=motor.position
    if(!forced)camera.getWorldDirection(look)
    for(const route of lanes){
      const {x,z,dx,dz,length}=route
      if(Math.abs((player.x-x)*dz-(player.z-z)*dx)>65)continue
      const s=Math.max(0,(player.x-x)*dx+(player.z-z)*dz+(forced?45:76))
      if(s+150>length)continue
      route.point(p,s)
      const range=p.distanceTo(player)
      if(range>158 || range<32)continue
      if(!forced){
        const facing=(p.x-player.x)*look.x+(p.y-player.y)*look.y+(p.z-player.z)*look.z
        p.y+=1
        if(facing<range*.24 || look.x*dx+look.z*dz<0 || motor.geo.occluded(camera.position,p))continue
      }
      if(!clear(route,s-3,s+42))continue
      lane=route
      distance=s
      checked=s+42
      speed=cruise
      pose.travel=pose.brake=0
      car.active=true
      ctx.getawayPose=pose
      place()
      return true
    }
    return false
  }
  function place(){
    const {dx,dz,height}=lane
    lane.point(p,distance)
    const rise=height(distance+.5)-height(distance-.5)
    const yaw=Math.atan2(dx,dz)
    pose.x=p.x;pose.y=p.y;pose.z=p.z
    pose.dx=dx;pose.dz=dz;pose.rise=rise
    v.set(dx*speed,rise*speed,dz*speed)
    for(const b of bodies){
      const hood=b===bodies[0],offset=hood?0:-.283
      b.x=p.x+dx*offset
      b.z=p.z+dz*offset
      b.y=p.y+rise*offset+b.h/2+(hood?0:bodies[0].h)
      b.slope=rise;b.yaw=yaw
      b.vx=v.x;b.vz=v.z
    }
    if(car.hits){
      web.position.copy(p)
      web.rotation.set(-Math.atan(rise),yaw,0,'YXZ')
    }
    p.y+=.91
  }
  function matches(solid){
    return car.active && solid?.getaway===car
  }
  function brake(){
    if(!car.active || car.hits===2 || car.escaped || car.dismissed)return false
    car.hits++
    if (!speed && car.hits===2) car.stopped=true
    web.visible=true
    web.geometry.setDrawRange(0,web.geometry.attributes.position.count*car.hits/2)
    pose.brake=1
    place()
    return true
  }
  function dismiss(){
    if(car.active)car.dismissed=true
  }
  function step(dt){
    if(!car.active)return
    if(car.safeToClear && car.dismissed){
      reset()
      return
    }
    // Keep the wheels targetable at the end of a short street, giving
    // a player who overshot the stop time to turn back.
    if(!speed){
      if(!car.stopped && (blocked+=dt)>15)car.escaped=true
      return
    }
    const room=speed*speed/(2*braking)+3
    if(distance+room>=lane.length)blocked=dt
    if(!blocked && distance+room+5>=checked){
      const next=Math.min(lane.length,checked+12)
      if(!clear(lane,checked,next))blocked=dt
      checked=next
    }
    const target=blocked || car.hits===2 ? 0 : car.hits===1 ? snared : cruise
    const before=speed
    speed=Math.max(target,speed-dt*braking)
    const travel=(before+speed)*.5*dt
    distance+=travel
    pose.travel+=travel
    pose.brake=before>target || speed===0 ? 1 : 0
    car.stopped=speed===0 && car.hits===2
    place()
  }
  reset()
  return car
}
