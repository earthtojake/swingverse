// The council survey separates the halls on either side of the railway.
// Use the surveyed rings for the walls and roofs, and closely spaced
// collision strips so the rounded river end stays walkable at the water.
import {ShapeUtils,Vector2} from 'three'
import {edges,outline,bands} from '../island/landmarks/kit.js'
import {rectangles} from '../island/polygon.js'
import {both,iron,glass,inset,lettering,ring,slash} from '../world/bridge/landing/relief.js'
import {bank} from './yarra.js'
import sections from './aquarium.json' with {type:'json'}

const pearl={kind:'paint',color:0xf4f2df},silver={kind:'zinc',color:0xa3b4be}
const sea={kind:'paint',color:0x007cc1},navy={kind:'paint',color:0x153a67}
const panel={kind:'zinc',color:0x465867},aqua={kind:'glass',color:0x21798c}
const ice={kind:'light',color:0x9ce9ff},sail={kind:'cloth',color:0xfff5e4}
const roof={kind:'iron',color:0x526478}

function waves(b,width,y,z){
  const n=Math.ceil(width*2)
  for(let j=0;j<n;j++){
    const point=(i,t)=>[width*(i/n-.5),y+.36*Math.sin(i*.32+t*.51)+t*.48,z]
    for(let k=0;k<3;k++)b.quad(point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1),
      [navy,sea,pearl][k])
  }
}

function hall(b,solid,h,path,low){
  const base=({9.5:4.5,11:6,15:11})[h]??0
  const rects=rectangles([path],0,.75,78)
  for(let i=0;i<rects.length;i+=4){
    const [a,l,c,r]=rects.slice(i,i+4)
    solid((a+c)/2,(base+h)/2,(l+r)/2,c-a,h-base,r-l)
  }
  const points=[]
  for(let j=0;j<path.length;j+=2)points.push(new Vector2(path[j],path[j+1]))
  const at=i=>[points[i].x,h,points[i].y]
  for(const [i,j,k] of ShapeUtils.triangulateShape(points,[]))b.tri(at(k),at(j),at(i),roof)
  const tall=h===15,mid=(base+h)/2
  edges(b,path,(b,len,i)=>{
    inset(b,0,mid,0,len,h-base,tall?panel:h===7.5?navy:h===9.5?silver:glass)
    if(len<.4)return
    const n=Math.ceil(len/2.65),bay=len/n
    if(!base||h===11){
      inset(b,0,mid,.042,len,h-base-.7,aqua)
      for(let j=0;j<n;j++)b.box(bay*j-len/2,mid,.09,.082,h-base,.16,silver)
      inset(b,0,h-1.15,.13,len,.11,pearl)
      if(!low)inset(b,0,base+.74,.14,len,.06,ice)
    }else if(len>2){
      for(let j=0;j<n;j++){
        const u=bay*(j+.5)-len/2
        ring(b,u,mid,.04,.58,0,navy,12)
        ring(b,u,mid,.08,.6,.46,pearl,12)
        if(!low)slash(b,u-.25,mid+.08,u+.03,mid+.37,.1,.08,ice)
      }
    }
    if(tall&&i===2){
      b.box(0,13,.26,34,3.55,.33,navy)
      lettering(b,'MELBOURNE AQUARIUM',0,13,.48,1.96,pearl)
      b.box(-19,9.28,.4,3.7,14.4,.84,sea)
      for(let j=0;j<3;j++)ring(b,-19,11.6+1.75*j,.87,.61,.45,pearl,14)
    }
    if(h===11&&i===46)waves(b,len,7.65,.23)
    if(h===9.5&&i===1){
      b.box(0,7,.11,35,3.55,.24,navy)
      lettering(b,'MELBOURNE AQUARIUM',0,7,.28,1.82,pearl)
    }
  })
  bands(b,path,[h-.18],tall?silver:navy,{h:.35,d:.22})
  outline(b,path,h,pearl,.095)
  if(!base)bands(b,path,[.27],iron,{h:.54,d:.13})
}

function rig(b,block,solid){
  // Two stayed masts project above the waterfront roof. The sail edges
  // bow between the spars, clear of the track on the inland side.
  for(const [x,z,h] of [[322,557,24],[329,581,27]]){
    b.rod([x,15,z],[x,h,z],.26,pearl,10,.11)
    solid(x,(15+h)/2,z,.38,h-15,.38)
    block(x,15.38,z,1.31,.76,1.31,iron)
    b.sphere(x,h,z,.18,.16,.18,ice,7,4)
    const apex=[x,h-.65,z]
    for(const s of both){
      const a=[x+4,15.14,z+6*s],c=[x-3.8,15.14,z+5*s]
      b.rod(apex,c,.046,silver,5)
      b.rod(apex,a,.081,pearl,6)
      const point=(t,v)=>[x+t*(4-5*v)+.94*Math.sin(Math.PI*t)*v,
        h-.65-(h-15.79)*t-.5*v*t,z+s*t*(6-6*v)]
      for(let k=0;k<8;k++){
        const t=k/8,u=(k+1)/8
        b.quad(point(t,0),point(u,0),point(u,1),point(t,1),sail)
      }
    }
  }
  for(let i=0;i<3;i++){
    const x=341+i*3
    b.rod([x,11,596],[x,11.65,596],1.24,silver,14)
    b.rod([x,11.65,596],[x,11.68,596],1.07,iron,14)
    for(let j=-3;j<=3;j++)b.box(x,11.71,596+.24*j,1.95-.08*j*j,.05,.08,silver)
  }
}

function entry(b,block,solid,low){
  // A low link below the northern viaduct. Leave King Street and the
  // riverside promenade clear, with the doors facing the tram platforms.
  block(271.8,2.85,603,12.6,5.7,10,navy)
  b.push(257.34,0,605.4,-1.66)
  b.box(0,4.71,.72,16.5,.35,2.34,sea)
  b.box(0,6.12,.46,15.9,2.29,.52,navy)
  lettering(b,'AQUARIUM',0,6.12,.77,1.59,pearl)
  for(let i=-3;i<=3;i++){
    const u=i*2
    b.box(u,2.25,.29,1.92,4.5,.22,glass)
    b.box(u-.94,2.23,.49,.12,4.46,.25,silver)
    b.box(u,1.17,.51,1.92,.11,.09,ice)
    if(Math.abs(i)<2)b.box(u+.71,1.45,.62,.08,.91,.13,pearl)
  }
  for(const s of both){
    const p=[s*7.7,4.93,.72],q=[s*7.7,4.1,7.1],a=[0,4.85,1.74]
    b.tri(p,a,q,sail)
    b.tri(a,[0,3.95,6.3],q,sail)
    b.rod(p,q,.09,pearl,6)
    b.rod(q,[0,3.95,6.3],.09,pearl,6)
    b.rod([s*7.7,0,7.1],q,.13,silver,8)
  }
  b.pop()
  for(const s of both)solid(250.27-.69*s,2.03,604.77+7.67*s,.3,4.06,.3)
  solid(256.62,4.71,605.34,16.5,.35,2.34,-1.66)
  b.box(251.7,.068,604,10,.122,23,0x91898b)
  for(let j=0;j<6;j++){
    const z=597+2.7*j
    block(254.3,.49,z,.18,.98,.18,iron)
    b.box(254.3,.84,z,.21,.1,.21,ice)
  }
  // Break up the approach from Enterprize Park with a blue wave screen.
  b.push(254,0,573,-1.57)
  b.box(0,2,0,33,4,.26,navy)
  waves(b,33,1,.17)
  for(let j=-5;j<=5;j++){
    b.box(j*3,2,.22,.09,4,.17,silver)
    if(!low)ring(b,j*3+.9,3.34,.22,.34,.28,ice,12)
  }
  b.pop()
  solid(254,2,573,.26,4,33)
}

function build(b,block,solid,low){
  for(const [h,path] of sections)hall(b,solid,h,path,low)
  // Keep the water accessible at both ends of the promenade.
  for(let z=540;z<=596;z+=4){
    const x=bank(z,0)-.45
    block(x,.55,z,.12,1.1,.12,iron)
    if(z===596)break
    const end=bank(z+4,0)-.45
    for(const y of [.45,1.08])b.rod([x,y,z],[end,y,z+4],.055,silver,6)
  }
  rig(b,block,solid)
  entry(b,block,solid,low)
}

export const aquarium={name:'Melbourne Aquarium',at:[327,570],build,contains:()=>false,
  mirror:[[328,574,24,47,15,.35],[342,593,24,24,11,0]]}
