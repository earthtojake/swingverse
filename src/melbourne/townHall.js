import {elevation} from './grade.js'
import {bands,rect} from '../island/landmarks/kit.js'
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
    arch(b,u,.44+sill,2.56,4.2-sill,Math.abs(u)<7?door:glass)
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

function townHall(b,block,solid,low){
  block(-44,10,-344.5,54,20,55,stone)
  bands(b,rect(-44,-344.5,27,27.5),[.32,19.87],cream,{h:.46,d:.6})
  facade(b,-44,-317,0,54,13,low)
  facade(b,-17,-344.5,Math.PI/2,55,13,low)
  block(-44,22.4,-328,52,4.8,18,slate)
  block(-41.5,22.75,-355,33,5.5,34,stone)
  // The main auditorium is taller than the Swanston wing.
  for(const s of both){
    b.quad([-58,25.5,-355+s*17],[-25,25.5,-355+s*17],[-25,29.9,-355],[-58,29.9,-355],slate)
    solid(-41.5,27.55,-355+s*8.5,33,.3,17,0,0,-s*4.4/17)
    const x=-41.5+s*16.5
    b.tri([x,25.5,-372],[x,25.5,-338],[x,29.9,-355],stone)
  }
  portico(b,block,solid,low)
  const x=-20,z=-320
  block(x,23.5,z,6.5,7,6.5,stone)
  bands(b,rect(x,z,3.25,3.25),[20,21,26.55,27],cream,{h:.31,d:.33})
  for(let i=0;i<4;i++){
    b.push(x,0,z,i*Math.PI/2)
    for(const s of both)column(b,s*2.68,3.26,21,5.35,.29,low)
    b.pop()
  }
  mansard(b,solid,x,z,27,6.94,5.5,slate)
  b.rod([x,32.5,z],[x,34,z],.11,brass,6)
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
    dial:[-20,23.85,-320,2.12,[3.32,3.32,3.32,3.32]],
  contains:(x,z)=>x> -112&&x< -16&&z< -308&&(z> -352||x> -71&&z> -372),
  mirror:[[-44,-344.5,54,55,20,0],[-41.5,-355,33,34,29.9,0],[-20,-320,6.5,6.5,34,0],[-91.5,-333.5,41,37,22,0]]
}
