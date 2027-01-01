import {stationLevel} from './cutting.js'
import {eastLines,eastRail} from './eastRail.js'
import {Batch} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {coach} from './southern.js'
import decks from './decks.json' with {type:'json'}

const steel={kind:'iron',color:0x345454},ballast={kind:'stone',color:0x625965}
const concrete={kind:'stone',color:0x968578},rail={kind:'iron',color:0xc2c2c1}
const sides=[-1,1]

// The council polygon starts partway up the approach. Fan out from the
// Flinders platforms. Follow DTP Alamein and Craigieburn route shapes
// west of Spencer, easing to the four tracks either side of island 6.
function route(which){
  const points=which===1?[[286.5,-28,0],[286.5,50,2],[284,134,6],[278,216,9]]:
    [[308.8,-28,0],[308.8,40,2],[301,110,5],[298,188,8],[291,245,9.7]]
  for(const row of decks)if(row[0]<=920)points.push([row[which],row[0],10])
  if(which===1)points.push([188,929,9.22],[166,941,8.1],[144,951,7.05],[116,961,5.8],
    [94,969,4.8],[66,978,3.46],[51,981.8,2.68],[30,984.1,1.76],[10,986,.96],[-14,987,0])
  else points.push([210,932,9.25],[180,949,7.9],[155,962,6.7],[128,975,5.5],
    [92,989,4],[70,995,3],[51,999,2.25],[31,1001,1.45],[10,1003,.6],[-14,1003,0])
  return points
}

const trackOffset=x=>2.03+.47*Math.min(1,Math.max(0,(x+14)/65))

function rails(ctx,which){
  const points=route(which),half=which===1?6.3:5.2
  let b=new Batch()
  for(let i=1;i<points.length;i++){
    const [x,z,h]=points[i-1],[u,v,k]=points[i]
    const length=Math.hypot(u-x,v-z),yaw=Math.atan2(u-x,v-z)
    const y=STREET+h,slope=(k-h)/length
    b.push(x,y,z,yaw)
    const span=(a,d,w,t,m)=>b.beam([a,d,-.21],[a,k-h+d,length+.21],w,t,m)
    span(0,-.68,2*half,1.32,ballast)
    ctx.solid((x+u)/2,y+(k-h)/2-.68,(z+v)/2,half*2,1.32,length+.42,{yaw,slope,tag:'bridge'})
    // Island spacing contracts to 4.06 m centre-to-centre in the hall.
    const a=z>970?trackOffset(x):2.5,c=z>970?trackOffset(u):2.5
    const conductor=(s,g,y,w,t,m)=>b.beam([s*a+g,y,-.21],[s*c+g,k-h+y,length+.21],w,t,m)
    for(const s of sides){
      span(s*half,-.6,.22,1.82,steel)
      // Blue Line (1997), on the newer viaduct along Northbank.
      if(which===2&&z>=188&&z<920)span(s*(half+.14),-.62,.1,.19,{kind:"light",color:0x258aff})
      span(s*half,1.19,.095,.095,rail)
      for(const g of [-.72,.72])conductor(s,g,.11,.14,.2,rail)
      for(let d=0;d<length;d+=3.5){
        b.box(s*half,slope*d+.7,d,.09,1.04,.09,steel)
        if(!ctx.low)b.box(s*(a+(c-a)*d/length),slope*d+.014,d,3.5,.09,.29,concrete)
      }
    }
    if((i%3===0||z>=920)&&h>=3&&z!==280&&[168,316,400,613,632,864].every(t=>Math.abs(z-t)>19)&&x>60){
      b.box(0,-2,0,half*1.82,1.42,1.9,concrete)
      b.rod([0,-h,0],[0,-2,0],1.21,concrete,10,.96)
      ctx.solid(x,STREET+(h-1)/2,z,2.4,h-1,2.4,{r:1.2,tag:'pier'})
    }
    if(i%3===0){
      for(const s of sides)b.box(s*half,3.05,0,.15,6.1,.15,steel)
      b.box(0,6,0,half*2,.19,.19,steel)
    }
    if(!ctx.low)for(const s of sides)conductor(s,0,5.65,.048,.048,steel)
    b.pop()
    if(i%18===0||i===points.length-1){
      b.build(ctx,{name:'Flinders Street viaduct'})
      b=new Batch()
    }
  }
  return points
}

// Distance along the path keeps each bogie on its own section of track.
// Derive the body yaw and pitch from the two bogies, even across joints.
function track(points){
  const line=[[306.3,-260,stationLevel],[306.3,-150,stationLevel],...points.map(([x,z,h],i)=>{
    const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)]
    const dx=b[0]-a[0],dz=b[1]-a[1],r=(z>970?trackOffset(x):2.5)/Math.hypot(dx,dz)
    return [x-r*dz,z+r*dx,h]
  })]
  // Both platform faces are 4.06 m apart in the station throat.
  line[line.length-1]=[-14,1000.97,0]
  line.push([-105,1000.97,0],[-183,1000.97,0])
  return timetable(line)
}

function timetable(line,stop=72){
  const distances=[0]
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i]
    distances.push(distances[i-1]+Math.hypot(u-x,v-z))
  }
  function point(d){
    let i=1
    while(distances[i]<d)i++
    const t=(d-distances[i-1])/(distances[i]-distances[i-1])
    return line[i-1].map((a,k)=>a+(line[i][k]-a)*t)
  }
  return (t,j)=>{
    const phase=Math.max(0,Math.min(1,(Math.abs((t%180)-90)-8)/74))
    const d=stop+(distances.at(-1)-74-stop)*(.5-.5*Math.cos(phase*Math.PI))+j*18.45
    const [x,z,h]=point(d-6.5),[u,v,k]=point(d+6.5)
    return {x:(x+u)/2,z:(z+v)/2,y:STREET+(h+k)/2+2.1,yaw:Math.atan2(u-x,v-z),
      slope:(k-h)/Math.hypot(u-x,v-z),w:3,h:3.72,d:18,tag:'tram',grip:true,roof:true}
  }
}

export function viaduct(ctx){
  // Transfer the old central support clear of the Queens Bridge tracks.
  const girder=new Batch()
  girder.box(266,STREET+7.76,282,11,.97,39,steel,.2)
  for(const [x,z] of [[269.6,264],[262.4,300]]){
    girder.rod([x,STREET,z],[x,STREET+7.4,z],1.04,concrete,9,.86)
    ctx.solid(x,STREET+3.7,z,2.08,7.4,2.08,{tag:'pier',r:1.04})
  }
  girder.build(ctx,{name:'Market Street rail support'})
  rails(ctx,1)
  commuter(ctx,track(rails(ctx,2)),'Western commuter train',0)
  eastRail(ctx)
  commuter(ctx,timetable(eastLines.waverley,177),'Glen Waverley train',38)
  commuter(ctx,timetable(eastLines.frankston,177),'Frankston train',129)
}

function commuter(ctx,position,name,offset){
  const at=(t,j)=>position(t+offset,j),previous=ctx.movers
  const cars=[-1,0,1].map(j=>{
    const b=new Batch()
    b.push(0,-1.86,0)
    coach(b,j)
    b.pop()
    return b.build(ctx,{name,dynamic:true,shadow:false})
  })
  function update(t){
    cars.forEach((mesh,i)=>{
      const p=at(t,i-1)
      mesh.position.set(p.x,p.y,p.z)
      mesh.rotation.set(-Math.atan(p.slope),p.yaw,0,'YXZ')
    })
  }
  update(0)
  ctx.tick(update)
  ctx.movers=t=>[...previous(t),at(t,-1),at(t,0),at(t,1)]
}
