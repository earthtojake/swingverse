// src/game/runner.js
import {Vector3,MathUtils} from 'three'
import {walkY} from '../world/street/map.js'
import {sampleWalk} from '../world/sidewalk/routes.js'
import {cast,palette} from '../world/sidewalk/wardrobe.js'
import {robberyProps} from '../world/sidewalk/robbery.js'

const {clamp}=MathUtils
const chest=walkY+1, pace=5.8
const wrap=(distance,length)=>(distance%length+length)%length
const walkOf=g=>g?.people?.find(a=>a.route?.clearance!==undefined)?.route

// The opening shot needs a clear view down the block. The nearest block
// to the island summit has scaffolding across the line of fire.
function demoFace(ctx){
  if(!ctx.mapBlocks)return {x:204,z:-2,yaw:Math.PI/2}
  const [x,,z]=ctx.summit.position
  let best,score=Infinity
  for(const g of ctx.mapBlocks.near(x,z,180))for(const e of g.edges){
    if(e.street==null||e.length<52||e.room<2.6)continue
    const d=Math.hypot(e.x+77.62,e.z-69.55)
    if(d<score){score=d;best=e}
  }
  return best
}

export function runnerStart(ctx){
  const face=demoFace(ctx)
  if(!face)return
  const {x,z,yaw}=face,c=Math.cos(yaw),s=Math.sin(yaw)
  const heading=yaw+Math.PI/2
  // Lead the runner into the shoulder reticle, clear of the player's back.
  return {position:[x-20*c+1.8*s,walkY+.02,z+20*s+1.8*c],
    heading,view:{yaw:heading-Math.PI+.26,pitch:.017,zoom:5.1}}
}

function person(design,role){
  return {incident:true,role,design,scale:cast[design].height,dyes:palette(design,0),
    x:0,y:walkY,z:0,yaw:0,phase:0,side:1,aside:0,glance:0,seed:design,stride:2.41}
}

export function runner(ctx,motor,partner=false){
  const {geo,position}=motor
  const p=new Vector3(),v=new Vector3(),last=new Vector3(),aim=new Vector3()
  const wall=new Vector3(),origin=new Vector3(),toward=new Vector3(),nearby=[]
  const suspect=person(11,'jog'),witness=person(8,'wait')
  if(partner)suspect.dyes=palette(11,2)
  const props=robberyProps(ctx.scene,suspect)
  const lane={dir:1},point=new Vector3()
  const state={start,join,step,reset,snare,pull,secure,p,v,previous:new Vector3(),
    active:false,snared:false,secured:false}
  let block,metres,travel,shift,age,stuck,feint,sprint,tangle,finish,wallPin,lean

  function reset(){
    state.active=state.secured=state.snared=false
    if(!partner)ctx.streetActors=null
    state.startBlock=block=lane.route=null
    v.setScalar(0)
    props.clear()
  }

  // Check body clearance even on streamed tiles whose benches and
  // street furniture weren't known when the block was first laid out.
  function clear(x,z,r=.31){
    for(const s of geo.query(x-r,z-r,x+r,z+r,nearby,walkY+.22,walkY+1.78)){
      if(s.player&&geo.overlap(s,x,z,r))return false
    }
    return true
  }
  function space(g,x,z){
    if(!clear(x,z))return false
    for(const a of g.people)if(Math.abs(a.y-walkY)<1&&(a.x-x)**2+(a.z-z)**2<.94)return false
    return true
  }

  function choose(camera,forced){
    const eye=camera.position,face=forced&&demoFace(ctx)
    camera.getWorldDirection(aim)
    let best=Infinity
    function consider(g){
      lane.route=walkOf(g)
      if(!lane.route)return
      const length=lane.route.length
      for(let m=0;m<length;m+=face?1:8){
        sampleWalk(lane,m)
        const {x,z,nx,nz}=lane
        point.set(x,chest,z).sub(eye)
        const range=point.length(),depth=point.dot(aim)
        if(!face&&(range<39||range>114||depth<range*.69))continue
        const along=aim.x*nz-aim.z*nx
        const dir=along<0?-1:1
        const score=face?Math.hypot(x-face.x,z-face.z):
          (range-depth)*2+Math.abs(range-87)*.32-19*Math.abs(along)
        if(score>=best||!space(g,x,z)||geo.occluded(eye,point.set(x,chest,z)))continue
        sampleWalk(lane,wrap(m-dir*2.7,length))
        // Leave the player's line of sight down the pavement clear.
        const aside=clamp(1.02,lane.inner,lane.outer)
        const wx=lane.x+aside*lane.nx,wz=lane.z+aside*lane.nz
        if(!space(g,wx,wz))continue
        sampleWalk(lane,wrap(m+dir*9,length))
        if(!clear(lane.x,lane.z)||lane.nx*nx+lane.nz*nz<.65)continue
        best=score
        block=g
        metres=m
        lane.dir=dir
        witness.x=wx
        witness.z=wz
        witness.yaw=Math.atan2(x-wx,z-wz)
      }
    }
    if(face)consider(ctx.replayWalk(face.x,face.z))
    if(!block)ctx.visibleWalks(consider)
    return !!block
  }

  function start(camera,forced=false){
    if(state.active||!ctx.visibleWalks)return false
    if(!choose(camera,forced))return false
    lane.route=walkOf(block)
    ctx.streetActors=[suspect,witness]
    begin()
    return true
  }

  // The second runner takes the other way round the same block. Only
  // split up where both starts are visible and have room to run.
  function join(camera,lead){
    block=lead.startBlock
    lane.route=walkOf(block)
    lane.dir=-lead.direction
    for(const gap of [6,8,5,10]){
      metres=wrap(lead.offset+gap*lane.dir,lane.route.length)
      sampleWalk(lane,metres)
      const {x,z}=lane
      if(!space(block,x,z)||geo.occluded(camera.position,point.set(x,chest,z)))continue
      sampleWalk(lane,wrap(metres+lane.dir*5,lane.route.length))
      if(!clear(lane.x,lane.z))continue
      ctx.streetActors.push(suspect)
      begin()
      return true
    }
    block=lane.route=null
    return false
  }

  function begin(){
    sampleWalk(lane,metres)
    p.set(lane.x,chest,lane.z)
    v.set(lane.nz,0,-lane.nx).multiplyScalar(lane.dir*pace)
    age=travel=shift=stuck=sprint=tangle=finish=lean=0
    feint=-1
    wallPin=false
    witness.point=true
    state.startBlock=block
    state.offset=metres
    state.direction=lane.dir
    Object.assign(suspect,{x:p.x,z:p.z,y:walkY,yaw:lane.yaw,role:'jog',carry:true,
      push:0,glance:0,stagger:0,phase:0,bound:false,struggle:0})
    state.active=true
    props.start()
  }

  function snare(){
    if(state.secured||!state.active)return
    tangle=2.5
    state.snared=true
    v.setScalar(0)
    feint=1
    sprint=0
    suspect.push=0
    if(suspect.carry)props.drop()
    suspect.carry=false
  }
  function secure(wallPoint=null){
    if(!state.active||state.secured)return
    snare()
    state.snared=false
    state.secured=true
    wallPin=!!wallPoint
    origin.copy(p)
    if(wallPin){
      wall.copy(wallPoint)
      suspect.yaw=Math.atan2(wallPoint.nx??origin.x-wall.x,wallPoint.nz??origin.z-wall.z)
    }
    finish=0
  }

  // The tether acts on the runner alone. Limit it to the same walkable
  // corridor as a sidestep so it can't drag them out into traffic.
  function pull(dt){
    if(!state.snared)return false
    toward.subVectors(position,p)
    toward.y=0
    const d=toward.length()
    if(d<1.6)return true
    toward.multiplyScalar(Math.min(6*dt,d-1.6)/d)
    lean=.19
    const m=wrap(metres+toward.x*lane.nz-toward.z*lane.nx,lane.route.length)
    const offset=shift+toward.x*lane.nx+toward.z*lane.nz
    return move(m,offset)
  }

  function move(m,offset){
    sampleWalk(lane,m)
    const next=clamp(offset,lane.inner,lane.outer)
    const x=lane.x+next*lane.nx,z=lane.z+next*lane.nz
    if(!clear(x,z)){
      sampleWalk(lane,metres)
      return false
    }
    metres=m
    shift=next
    p.set(x,chest,z)
    return true
  }

  function run(dt){
    const dx=position.x-p.x,dz=position.z-p.z
    const ahead=(dx*lane.nz-dz*lane.nx)*lane.dir
    const close=dx*dx+dz*dz<3.5**2&&Math.abs(position.y-walkY)<1.8&&ahead>0
    if(feint<0&&close)feint=0
    let offset=0
    if(feint>=0&&feint<.9){
      // One windup. Stepping clear costs the runner their burst of speed.
      const before=feint
      feint+=dt
      suspect.push=feint<.33?.22:Math.max(0,1-Math.abs(feint-.41)*6)
      if(before<.41&&feint>=.41&&close&&dx*dx+dz*dz<1.9**2){
        sprint=1.2
        ctx.flourish?.('impact',p,.35)
      }
      offset=Math.sin(Math.PI*feint/.9)*(dx*lane.nx+dz*lane.nz>0?-1:1)
    }
    // Guests don't participate in the walkers' normal yield pass.
    // Look ahead in this one block and pass on the side with room.
    if(block.people)for(const a of block.people){
      const x=a.x-lane.x,z=a.z-lane.z
      if(Math.abs(x)>2||Math.abs(z)>2||Math.abs(a.y-walkY)>1)continue
      const front=(x*lane.nz-z*lane.nx)*lane.dir,side=x*lane.nx+z*lane.nz
      if(front<-.5||front>2||Math.abs(side-shift)>.69)continue
      offset=side-lane.inner>lane.outer-side?side-.74:side+.74
      break
    }
    const speed=feint>=0&&feint<.38?1.2:sprint>0?8:pace
    sprint=Math.max(0,sprint-dt)
    const m=wrap(metres+speed*lane.dir*dt,lane.route.length)
    if(move(m,shift+clamp(offset-shift,-4*dt,4*dt))||move(m,0)){
      travel+=speed*dt
      stuck=0
    }else stuck+=dt
    // A streamed prop may block a path that was clear when we chose it.
    if(stuck>.35){
      lane.dir=-lane.dir
      stuck=0
    }
    suspect.yaw=lane.yaw
    suspect.glance=age>1&&age<2?-.78*Math.sin(Math.PI*(age-1)):0
    suspect.phase=travel/(suspect.stride*suspect.scale)
  }

  function step(dt){
    if(!state.active)return
    age+=dt
    last.copy(p)
    witness.point=age<3
    if(state.secured){
      finish+=dt
      const f=Math.min(1,finish/.19)
      if(wallPin)p.lerpVectors(origin,wall,f*(2-f))
      suspect.stagger=.31*Math.sin(Math.PI*f)
    }else if(state.snared){
      tangle-=dt
      suspect.stagger=.19+.23*Math.sin(Math.min(Math.PI,(2.5-tangle)*11))+
        .108*Math.sin(11*age)+lean
      lean=Math.max(0,lean-dt*1.4)
      if(tangle<=0)state.snared=false
    }else{
      suspect.stagger=0
      run(dt)
    }
    v.subVectors(p,last).multiplyScalar(1/dt)
    suspect.bound=state.snared||state.secured
    suspect.side=suspect.bound?0:1
    suspect.struggle=+state.snared
    suspect.role=suspect.bound?'wait':'jog'
    suspect.x=p.x
    suspect.y=p.y-1
    suspect.z=p.z
    props.step(dt,wallPin,finish,state.secured)
  }
  return state
}
