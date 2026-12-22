// Council bridge 815626 and the western treetop approach, in local metres.
// Points are x, z, walking height. The plaza widens over tram stop 7A.
import {stopLabel} from './platformSigns.js'
import {Batch,STREET} from '../island/water/kit.js'

export const barakWalk=[[514,-693,0],[536,-785,5.4],[552.65,-855.55,9.6],
  [575.2,-954,9.6],[582,-984,9.6],[589.4,-1019,9.6],
  [613.6,-1064,9.6],[639.2,-1112,9.6],[677,-1183,9.6],[724,-1272,9.6]]
export const treetopWalk=[[477,-769.5,0],[536,-785,5.4],[577,-796,5.4],
  [632,-811,5.4],[682,-824.5,5.4],[753,-844,0]]
export const courtLink=[[632,-811,5.4],[672,-871.5,7.6],[704,-884,7.6],
  [748,-929,3.7],[789,-972,0]]
export const stopAccess=[[556,-959,0],[565,-967.65,4.8],[567,-969.55,4.8],[576,-978.2,9.6],[582,-984,9.6]]

const paving={kind:'stone',color:0xb9ada2},edge={kind:'stone',color:0x9a9288}
const steel={kind:'iron',color:0x505960},silver={kind:'zinc',color:0xc7c8c8}
const light={kind:'light',color:0xffecc7},wood={kind:'wood',color:0xb47b52}
const dark={kind:'iron',color:0x343944}

export function beneathWalk(x,z,r){
  if(x<460||z> -680||z< -1020)return false
  for(const path of [barakWalk,treetopWalk,stopAccess,courtLink]){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],u=c-a,v=d-b
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
      if(Math.hypot(x-a-t*u,z-b-t*v)<r+2.65)return true
    }
  }
  return false
}

export function barakBridge(ctx){
  const b=new Batch(),fine=new Batch()
  function span([x,z,y],[a,c,h],w,options={}){
    const yaw=Math.atan2(x-a,z-c),length=Math.hypot(x-a,z-c)
    const slope=(h-y)/length,half=w/2
    const {start=0,end=0,truss,steps,plaza}=options
    b.push(x,STREET+y,z,yaw)
    fine.push(x,STREET+y,z,yaw)
    const at=(u,d,k=0)=>[u,k+d*slope,-d]
    function solid(u,d,k,width,depth,run,tag){
      ctx.solid(x+u*Math.cos(yaw)-d*Math.sin(yaw),STREET+y+d*slope+k,
        z-u*Math.sin(yaw)-d*Math.cos(yaw),width,depth,run,{yaw,slope:-slope,tag})
    }
    // Short colliders preserve clearance under both sloping approaches.
    const sections=Math.ceil(length/7)
    for(let i=0;i<sections;i++){
      const run=length/sections
      solid(0,(i+.5)*run,-.41,w,.82,run+.12,'bridge')
    }
    b.beam(at(0,0,-.53),at(0,length,-.53),w-.35,.62,steel)
    if(steps){
      const n=Math.round((h-y)/.16)
      for(let i=1;i<=n;i++)
        b.box(0,(h-y)*i/n-.18,-length*(i-.5)/n,w,.36,length/n+.008,paving)
    }else b.beam(at(0,-.055,-.12),at(0,length+.055,-.12),w,.24,paving)
    for(const s of [-1,1]){
      const u=s*(half-.13),l=length-(options.branch&&s>0?0:end)
      b.beam(at(u,0,-.31),at(u,length,-.31),.24,.58,edge)
      if(l<=start)continue
      solid(u,(start+l)/2,.58,.18,1.16,l-start,'rail')
      b.beam(at(u,start,.17),at(u,l,.17),.22,.34,edge)
      b.rod(at(u,start,1.25),at(u,l,1.25),.061,silver,6)
      const count=Math.ceil((l-start)/2.6)
      for(let j=0;j<=count;j++){
        const d=start+(l-start)*j/count
        b.beam(at(u,d,.3),at(u,d,1.26),.072,.086,steel)
        if(j%9===4&&!steps){
          b.beam(at(u,d,.3),at(u,d,3.76),.112,.112,steel)
          b.beam(at(u,d,3.72),at(u-s*.79,d,3.72),.14,.095,light)
        }
      }
      for(let j=1;j<5;j++)fine.beam(at(u,start,.32+j*.18),at(u,l,.32+j*.18),.025,.025,silver)
      if(truss){
        const v=s*(half+.05),n=Math.round(length/5)
        b.beam(at(v,0,2.94),at(v,length,2.94),.31,.29,silver)
        for(let j=0;j<n;j++)
          b.beam(at(v,length*j/n,j%2?2.94:-.42),at(v,length*(j+1)/n,j%2?-.42:2.94),.24,.23,silver)
      }
      if(plaza||truss){
        for(let d=start+7;d<l-3;d+=17){
          b.box(u-s*.42,.36,-d,.64,.44,3.4,edge)
          solid(u-s*.42,d,.31,.64,.62,3.4,'bench')
          for(let j=0;j<5;j++)b.box(u-s*(.15+j*.135),.603,-d,.115,.06,3.5,wood)
          b.box(u,.84,-d,.15,.76,3.38,dark)
          for(let j=0;j<12;j++)fine.box(u-s*.081,.89,-d-1.45+j*.26,.025,.48,.04,steel)
        }
      }
    }
    b.pop()
    fine.pop()
  }
  for(let i=1;i<barakWalk.length;i++){
    span(barakWalk[i-1],barakWalk[i],i<5?5.55:i===5?11:9.2,{
      start:i===2?3:i===5?5:0,end:i===1?3:i===4?11:0,branch:i===4,plaza:i===5,truss:i===6||i===7})
  }
  for(let i=1;i<treetopWalk.length;i++)
    span(treetopWalk[i-1],treetopWalk[i],4.35,{start:i===2?3.7:i===4?8:0,end:i===1?3.7:i===3?4:0})
  for(let i=1;i<courtLink.length;i++)
    span(courtLink[i-1],courtLink[i],i>2?8:4.8,{start:i===1?5:0})
  for(let i=1;i<stopAccess.length;i++)
    span(stopAccess[i-1],stopAccess[i],4.4,{steps:i===1||i===3,end:i===4?5:0})
  for(const [x,z,h] of [[652,-841,6.5],[672,-871.5,7.6],[704,-884,7.6],[727,-907.5,5.56],
    [748,-929,3.7],[763,-944.7,2.35]])pier(x,z,h,-.74)
  b.beam([789,STREET+.012,-972],[832,STREET+.012,-978],5.2,.084,paving)
  // Level paving from the CBD end of the park-side platform to the stairs.
  b.beam([545.9,STREET+.012,-961.93],[556,STREET+.012,-959],4.4,.084,paving)
  // Wayfinding along the plaza parapet, visible from either approach.
  for(const [x,z,y,yaw,name] of [[557.8,-957.8,0,-.805,'WILLIAM BARAK BRIDGE'],
    [585.6,-989.6,9.6,-.225,'TRAMS  7A'],[549,-852,9.6,-.225,'WILLIAM BARAK BRIDGE']]){
    b.push(x,STREET+y,z,yaw)
    b.box(0,1.5,0,.105,3,.105,dark)
    ctx.solid(x,STREET+y+1.5,z,.105,3,.105,{tag:'sign'})
    b.box(0,2.82,0,4.9,.78,.12,dark)
    for(const turn of [0,Math.PI]){
      b.push(0,2.82,0,turn)
      stopLabel(b,name,.073,.26,light)
      b.pop()
    }
    b.pop()
  }
  // Close the inside of the turn without obstructing the stair landing.
  b.box(582,STREET+9.45,-984,6.4,.28,6.4,paving)
  ctx.solid(582,STREET+9.45,-984,6.4,.28,6.4,{tag:'bridge'})
  function pier(x,z,h,yaw=-.225){
    b.push(x,STREET,z,yaw)
    b.rod([0,0,0],[0,h-.83,0],.66,edge,10,.85)
    for(const s of [-1,1])b.beam([0,h-2.96,0],[s*1.86,h-.7,0],.67,.75,edge)
    b.pop()
    ctx.solid(x,STREET+(h-.82)/2,z,1.54,h-.82,1.54,{r:.77,tag:'pier'})
  }
  for(const p of [[525,-739,2.7],[536,-785,5.4],[544.3,-820,7.48],[552.65,-855.55,9.6],
    [562.2,-897,9.6],[572.5,-942,9.6],[583,-987,9.6],[566,-968.6,4.8],
    [613.6,-1064,9.6,-.49],[642.2,-1117.6,9.6,-.49],[659,-1149,9.6,-.49],
    [677,-1183,9.6,-.49],[697,-1221,9.6,-.49]])pier(...p)
  for(const p of [[509,-778,2.92],[577,-796,5.4],[605,-803.6,5.4],[632,-811,5.4],
    [657,-817.75,5.4],[682,-824.5,5.4],[716,-833.84,2.81]])pier(...p,-1.31)
  b.build(ctx,{name:'William Barak Bridge'})
  const detail=fine.build(ctx,{name:'Barak balustrades'})
  ctx.tick(()=>{
    if(ctx.camera)detail.visible=ctx.camera.position.distanceToSquared({x:579,y:-10,z:-966})<(ctx.low?280:410)**2
  })
}
