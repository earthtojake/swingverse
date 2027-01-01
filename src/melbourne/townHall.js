import {elevation} from './grade.js'
import {bands,chamfer,rect} from '../island/landmarks/kit.js'
import {surveyTier} from './surveyTier.js'
import {both,brass,glass,inset,lettering,ring,slash} from '../world/bridge/landing/relief.js'
import {arch,mansard} from './east.js'

const stone={kind:'stone',color:0xdaba97},cream={kind:'stone',color:0xffebc8}
const base={kind:'stone',color:0x746878},slate={kind:'zinc',color:0x455068}
const door={kind:'wood',color:0x5c3631}

function column(b,x,z,y,h,r,low){
  b.rod([x,y,z],[x,y+h,z],r,cream,low?6:10,r*.82)
  for(const level of [y+.26,y+h-.25]){
    b.box(x,level,z,r*2.74,.5,r*2.74,cream)
    if(!low)b.rod([x,level-.35,z],[x,level+.35,z],r*1.17,stone,10)
  }
}

function facade(b,x,z,yaw,w,n,low,admin=false){
  b.push(x,0,z,yaw)
  const width=w/n
  for(let i=0;i<n;i++){
    const u=width*(i+.5)-w/2
    const sill=elevation(x+u*Math.cos(yaw),z-u*Math.sin(yaw))
    // The band under the first floor stays level. The uphill bays on
    // Collins and Little Collins lose their tall ground-floor arches.
    if(sill<=2.58)arch(b,u,.44+sill,2.56,4.2-sill,Math.abs(u)<7?door:glass)
    else if(sill<3.72){
      const h=4.23-sill
      inset(b,u,4.61-h/2,.06,2.54,h,glass)
      inset(b,u,4.61-h/2,.1,.14,h,cream)
      b.box(u,sill+.32,.16,2.97,.18,.31,cream)
    }
    arch(b,u,6.52,2.58,5.54)
    inset(b,u,14.37,.07,2.3,2.94,glass)
    inset(b,u,14.37,.1,.12,2.94,cream)
    b.box(u,12.74,.16,2.75,.24,.34,cream)
    if(!admin){
      inset(b,u,18.86,.09,1.7,1.24,glass)
      b.box(u,18.21,.12,2,.13,.29,cream)
    }
    column(b,u-width/2,.32,5.6,10.9,.39,low)
    for(const s of both)slash(b,u+1.43*s,16,u,16.49,.19,.18,cream)
  }
  for(const y of [5.32,16.93,17.55])b.box(0,y,.23,w,.41,.74,cream)
  b.pop()
}

function portico(b,block,solid,low){
  const x=-43.5
  block(x,5.34,-313,16,.62,8,stone)
  block(x,16.95,-313,16,1.3,8,stone)
  // The portico remains open along Swanston beneath the balcony.
  for(const u of [-7,-4.6,-1.9,1.9,4.6,7]){
    block(x+u,2.52,-310,1,5.04,1,base)
    b.box(x+u,4.75,-310,1.34,.5,1.34,cream)
    column(b,x+u,-310,5.65,10.65,.48,low)
    solid(x+u,10.975,-310,1,10.65,1)
  }
  for(let i=-18;i<=18;i++)b.rod([x+i*.423,5.6,-309.2],[x+i*.423,6.7,-309.2],.105,cream,6)
  b.box(x,6.75,-309.2,16,.19,.3,cream)
  b.push(x,0,-309)
  lettering(b,'MELBOURNE TOWN HALL',0,16.94,.06,.62,door)
  b.tri([-8,17.57,0],[8,17.57,0],[0,21.6,0],stone)
  for(const s of both)b.beam([s*8.5,17.51,.13],[0,21.76,.13],.46,.55,cream)
  ring(b,0,19.25,.08,1.04,0,brass)
  ring(b,0,19.25,.1,.81,0,cream)
  b.pop()
  for(let i=0;i<5;i++){
    const y=17.6+i*.8,w=16-3.2*(i+.5)
    block(x,y+.4,-313.1,w,.8,7.9,slate)
  }
}

// City structure 818838, profiles 27719 and 27722. Both share the same
// clipped corners. The four dials share the clock updater and one local centre.
const towerX=-19.72,towerZ=-320.09
const towerPlan=chamfer(towerX,towerZ,2.94,2.85,1)
function belfry(b,solid,low){
  const x=towerX,z=towerZ
  surveyTier(b,towerPlan,24.8,.01,stone,w=>b.box(w/2,21.9,-.08,w,5.8,.16,stone))
  solid(x,21.9,z,5.88,5.8,5.7)
  bands(b,towerPlan,[19.84,24.36,24.79],cream,{h:.26,d:.26})
  for(let i=0;i<4;i++){
    const d=i%2?2.94:2.85
    b.push(x,0,z,i*Math.PI/2)
    for(const side of both)column(b,side*1.73,d,20.03,4.22,.13,low)
    ring(b,0,22.06,d+.036,1.49,1.32,base,24)
    ring(b,0,22.06,d+.05,1.54,1.49,cream,24)
    if(!low)for(const s of both)slash(b,1.51*s,23.11,0,24.01,d+.09,.13,cream)
    b.pop()
  }
  // Bell roof and lantern. The survey gives their combined height.
  const cap=(a,c,r,t,ink)=>{
    b.rod([x,a,z],[x,c,z],r,ink,low?8:16,t)
    solid(x,(a+c)/2,z,2*r,c-a,2*r,0,(r+t)/2)
  }
  cap(24.8,25.98,2.92,2.87,stone)
  cap(25.98,28.26,2.89,2.4,slate)
  cap(28.26,30.1,2.4,1.36,slate)
  cap(30.1,32.13,1.22,1.22,base)
  cap(32.13,34,1.35,.16,slate)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a)
    b.rod([x+1.2*c,30.08,z+1.2*s],[x+1.2*c,32.16,z+1.2*s],.12,cream,5)
  }
  for(const y of [30.12,32.1])b.rod([x,y-.11,z],[x,y+.12,z],1.42,stone,8)
}

function ridge(b,solid,x,z,width,depth,eaves,rise,wall){
  const peak=eaves+rise
  for(const side of both){
    const a=x-side*width/2,c=x+side*width/2,edge=z+side*depth/2
    b.quad([a,eaves,edge],[c,eaves,edge],[c,peak,z],[a,peak,z],slate)
    b.tri([c,eaves,edge],[c,eaves,z-side*depth/2],[c,peak,z],wall)
    solid(x,eaves+rise/2-.15,z+side*depth/4,width,.3,depth/2,0,0,-side*rise*2/depth)
  }
}

function townHall(b,block,solid,low){
  block(-44,10,-344.5,54,20,55,stone)
  bands(b,rect(-44,-344.5,27,27.5),[.32,19.87],cream,{h:.46,d:.6})
  facade(b,-44,-317,0,54,13,low)
  facade(b,-17,-344.5,Math.PI/2,55,13,low)
  // Keep the Collins corner clear for the tower. The pitched wing
  // drops back to the Swanston eaves on both sides of the ridge.
  ridge(b,solid,-47,-328,46,20,20,4.8,slate)
  block(-41.5,22.75,-355,33,5.5,34,stone)
  // The main auditorium is taller than the Swanston wing.
  ridge(b,solid,-41.5,-355,33,34,25.5,4.4,stone)
  portico(b,block,solid,low)
  belfry(b,solid,low)
  // Council administration offices continue up Swanston to Little Collins.
  block(-91.5,8.9,-333.5,41,17.8,37,stone)
  block(-93,19.9,-332,34,4.2,27,slate)
  facade(b,-91.5,-315,0,41,10,low,true)
  facade(b,-112,-333.5,-Math.PI/2,37,9,low,true)
  for(const u of [-107,-79])mansard(b,solid,u,-321,22,6.5,2.5,slate)
  block(-88,24.65,-330,6.5,5.3,4.5,stone)
  for(const x of [-107,-79])b.box(x,18,-315.4,5,1.2,1.6,cream)
}

export const civic={
  name:'Melbourne Town Hall',at:[-43.5,-313],build:townHall,
  dial:[towerX,22.06,towerZ,1.33,[2.94,3.03,2.94,3.03]],
  contains:(x,z)=>x> -112&&x< -16&&z< -308&&(z> -352||x> -71&&z> -372),
  mirror:[[-44,-344.5,54,55,20,0],[-41.5,-355,33,34,29.9,0],[towerX,towerZ,5.88,5.7,34,0],[-91.5,-333.5,41,37,22,0]]
}
