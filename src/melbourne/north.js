import {elevation,pave} from './grade.js'
import {centre} from './central.js'
import {forecourt} from './forecourt.js'
import {readingRoom} from './readingRoom.js'
import {libraryWings,dome} from './libraryWings.js'
// Swanston Street, either side of the pedestrian crossing at the library.
// The octagon, cone and frontages are in the same local survey frame.
import {ngon,edges,bands,outline} from '../island/landmarks/kit.js'
import {inset,lettering,ring} from '../world/bridge/landing/relief.js'
import {rng} from '../world/batch.js'

const stone={kind:'stone',color:0xd1ae89},cream={kind:'stone',color:0xffe2b6}
const zinc={kind:'zinc',color:0x596675},iron={kind:'iron',color:0x243643}
const glass={kind:'glass',color:0x31566e},light={kind:'light',color:0xffdda8}
const tau=Math.PI*2

function library(b,block,solid,low,interior){
  const x=-634.5,z=-402
  libraryWings(b,block,solid,low)
  readingRoom(b,block,solid,low,interior)
  // Octagonal La Trobe Reading Room, with stepped glazing and lantern.
  const oct=ngon(x,z,27.05,8,Math.PI/8)
  bands(b,oct,[21,22,28.8,29.5],cream,{d:.54,h:.5})
  edges(b,oct,(b,len)=>{
    for(let j=-3;j<=3;j++)inset(b,j*len/7,25.5,.14,1.96,4.8,glass)
  })
  const [drum,lantern]=dome
  const levels=[[drum.y,drum.r],[34.2,22],[38.5,14.5],[40.1,lantern.r],[lantern.y,4.1]]
  for(let j=1;j<levels.length;j++){
    const [lo,r]=levels[j-1],[hi,u]=levels[j]
    const a=ngon(x,z,r,8,Math.PI/8),c=ngon(x,z,u,8,Math.PI/8)
    for(let i=0;i<16;i+=2){
      const k=(i+2)%16
      const p=(t)=>[a[i]*(1-t)+a[k]*t,lo,a[i+1]*(1-t)+a[k+1]*t]
      const q=(t)=>[c[i]*(1-t)+c[k]*t,hi,c[i+1]*(1-t)+c[k+1]*t]
      b.quad(p(0),q(0),q(1),p(1),j===4?cream:0x94afba)
      for(let n=0;n<6;n++)b.rod(p(n/6),q(n/6),n===0?.23:.08,zinc,5)
    }
    outline(b,c,hi,zinc,.21)
    // Walking and swing contacts follow the inclined facets. The old
    // stack of round steps left a drop at each shoulder of the dome.
    const inner=u*Math.cos(Math.PI/8),run=(r-u)*Math.cos(Math.PI/8)
    const strips=Math.ceil(run/2)
    for(let k=0;k<8;k++)for(let n=0;n<strips;n++){
      const angle=k*Math.PI/4,f=(n+.5)/strips,v=inner+f*run
      solid(x+v*Math.sin(angle),hi-(hi-lo)*f-.18,z+v*Math.cos(angle),
        2*v*Math.tan(Math.PI/8)+.08,.36,run/strips,angle,0,-(hi-lo)/run)
    }
  }
  b.rod([x,lantern.y-.16,z],[x,lantern.y,z],4.22,zinc,8)
  solid(x,lantern.y-.12,z,8.36,.24,8.36,0,4.18)
  const datum=elevation(x,-329),foot=(u,v)=>elevation(u,v)-datum
  forecourt(b,solid,x,foot)
  // Swanston portico and the two lawns either side of the steps.
  // Keep the grass below the council paving at 47 mm so the diagonal
  // walks, curved end paths and the full width of both aprons show.
  for(const [a,c] of [[-681.6,-640.9],[-628.2,-587.5]]){
    const y=.023-datum
    pave(b,[[a,y,-345.2],[a,y,-311.18],[c,y,-311.18],[c,y,-345.2]],
      {kind:'leaf',color:0x52763c})
  }
  b.push(x,0,0)
  for(const s of [-1,1]){
    for(const u of [s*15,s*40]){
      const y=foot(x+u,-326)
      solid(x+u,y+2.3,-326,.19,4.6,.19)
      b.push(0,y,0)
      b.rod([u,0,-326],[u,4.6,-326],.092,iron,7)
      for(const side of [-1,1]){
        b.rod([u,3.9,-326],[u+side*.61,4.53,-326],.06,iron,6)
        b.sphere(u+side*.61,4.78,-326,.26,.32,.26,light,7,5)
      }
      b.pop()
    }
    for(let i=0;i<5;i++){
      const u=s*(16+i*6)
      const y=foot(x+u,-310.9)
      // Step the plinths down the hill, bedding the downhill end of
      // each stone in the pavement. The coping stays horizontal.
      solid(x+u,y+.36,-310.9,4.5,1.17,.9)
      b.box(u,y+.31,-310.9,4.5,1.06,.9,stone)
      b.box(u,y+.87,-310.9,4.64,.15,1,cream)
    }
  }
  for(const i of [-1,1]){
    inset(b,6*i,6,-348.88,3.9,7,iron)
    b.box(6*i,10,-348.65,4.6,.52,.66,cream)
  }
  b.pop()
  for(let i=0;i<15;i++){
    const h=(i+1)*.16
    block(x,h/2,-329-i*.52,28,h,.53,cream)
  }
  block(x,1.2,-343,28,2.4,12,stone)
  for(let i=0;i<6;i++){
    const u=x+(i-2.5)*4.76
    b.rod([u,2.4,-340],[u,13.5,-340],.88,cream,16,.71)
    solid(u,7.95,-340,1.68,11.1,1.68,0,.84)
    for(const [h,r] of [[2.62,1.14],[3,.98],[12.4,.91],[12.95,1.06],[13.38,1.15]])
      b.rod([u,h-.2,-340],[u,h+.2,-340],r,stone,12)
    for(let j=0;j<10;j++){
      const a=tau*j/10
      b.rod([u+.89*Math.cos(a),3,-340+.89*Math.sin(a)],[u+.72*Math.cos(a),12.45,-340+.72*Math.sin(a)],.059,stone,4)
    }
  }
  block(x,14.6,-344,28,2.4,12,stone)
  lettering(b,'STATE LIBRARY VICTORIA',x,14.62,-337.95,.81,iron)
  for(const y of [13.6,15.7])b.box(x,y,-343.8,29,.32,13,cream)
  b.tri([x-14.6,15.9,-337.39],[x+14.6,15.9,-337.39],[x,20.6,-337.39],stone)
  for(const s of [-1,1]){
    b.quad([x,20.6,-337.4],[x+s*14.6,15.9,-337.4],[x+s*14.6,15.9,-351],[x,20.6,-351],zinc)
    b.rod([x,20.6,-337.25],[x+s*14.6,15.9,-337.25],.38,cream,5)
  }
  for(let j=0;j<4;j++)solid(x,16.4+j*1.1,-344,26-7*j,1.1,13)
}

function central(b,block,solid,low,interior){
  const x=-633,z=-208
  centre(b,block,solid,low,interior)
  // Open lights between the ribs reveal the brickwork through the cone.
  const at=(j,i)=>{
    const a=tau*i/32,r=24*(1-j/16)
    return [x+r*Math.cos(a),32+3.25*j,z+r*Math.sin(a)]
  }
  for(let j=0;j<16;j++){
    for(let i=0;i<32;i++){
      const p=at(j,i),q=at(j,i+1),r=at(j+1,i),s=at(j+1,i+1)
      b.rod(p,q,.115,zinc,4)
      b.rod(p,r,.13,i%4===0?light:cream,5)
      b.rod(p,s,.062,iron,4)
      if(j>=6||i%4===0)b.tri(p,r,q,glass)
      if(j>=6&&j<15)b.tri(q,r,s,0x638998)
    }
    const r=24*(1-(j+.5)/16)
    solid(x,33.625+j*3.25,z,2*r,3.25,2*r,0,r)
  }
  for(const s of [-1,1]){
    b.push(x+s*47,0,z,s*Math.PI/2)
    const foot=u=>elevation(x+s*47,z-s*u)-elevation(x,z)
    for(let j=-8;j<=8;j++){
      for(let y=s<0&&j===-1?8:3;y<=30;y+=5)inset(b,j*8,y,.06,7.4,3.86,glass)
      if(s<0&&(j===-1||j===0))b.box(j*8-3.95,19,.28,.46,26,.72,iron)
      else{
        const u=j*8-3.95,base=Math.min(0,foot(u)-.16)
        b.box(u,(32+base)/2,.28,.46,32-base,.72,iron)
      }
      // Follow the falling pavement with a plinth and lower show windows.
      // Leave the La Trobe entry open. Little Lonsdale has a continuous
      // frontage with a lower storey exposed at the Elizabeth Street end.
      if(s>0||j>0){
        const l=j*8-3.65,r=j*8+3.65
        for(const [h,k,m] of [[-.18,.32,zinc],[.32,.46,cream]]){
          b.quad([l,foot(l)+h,.1],[r,foot(r)+h,.1],[r,foot(r)+k,.1],[l,foot(l)+k,.1],m)
        }
        b.quad([l,foot(l)+.46,.1],[r,foot(r)+.46,.1],[r,1.06,.1],[l,1.06,.1],glass)
        if(s>0){
          inset(b,j*8,1.07,.13,7.36,.28,zinc)
          if(foot(j*8)<-4.5)inset(b,j*8,-2.64,.13,7.36,.24,iron)
        }
        for(let i=1;i<=3;i++){
          const u=l+i*(r-l)/4,lo=foot(u)+.36
          b.box(u,(lo+4.42)/2,.17,.1,4.42-lo,.12,iron)
          b.box(u,foot(u)+.88,.16,1.74,.09,.12,zinc)
        }
      }
    }
    if(s<0){
      b.box(0,4.6,1.15,140,.34,2.6,zinc)
      b.box(-8,5.39,1.28,18,1.55,2.57,iron)
      lettering(b,'MELBOURNE CENTRAL',-8,5.39,2.61,.91,light)
    }else{
      // Break at the surveyed trees and under the retail link. Set
      // clearance from the uphill end of each horizontal awning.
      for(const [a,c] of [[-151,-145.5],[-160,-153.5],[-171,-162.5],[-211,-206],
        [-222,-214],[-246,-225],[-256,-249],[-276,-268]]){
        const mid=(a+c)/2,h=foot(z-a)+3.68
        b.box(z-mid,h,.86,c-a,.23,1.72,zinc)
        b.box(z-mid,h,1.69,c-a,.36,.09,iron)
        solid(-585.14,h,mid,1.72,.23,c-a)
      }
    }
    b.pop()
    const u=x+s*30
    for(let h=1;h<31;h+=5)b.box(u,h,-134.9,30,3.6,.3,glass)
  }
  // Layered entrance facing the library across Swanston Street.
  b.push(x,0,-281,Math.PI)
  for(const s of [-1,1])for(let i=0;i<6;i++)
    b.box(s*(4+i*7),19,.12,5.8,26,.35,glass)
  for(const s of [-1,1])for(let i=0;i<4;i++)
    b.box(9+s*(9+i*6),2.34,.12,5.78,4.68,.35,glass)
  b.box(9,6.3,.73,36,3,1.7,iron)
  lettering(b,'MELBOURNE CENTRAL',9,6.24,1.62,1.22,light)
  b.pop()
}

// Ochre historic frontage beside the green, tessellated Swanston annex.
function storey(b,block){
  const random=rng(1887)
  block(-737,11.45,-329,48,24.9,32,stone)
  block(-751.5,26.5,-329,20,5.2,31,0x51743d)
  b.push(-737,0,-313)
  for(const y of [1,7,14,21,23.6])b.box(11,y,.35,26,.5,.9,cream)
  for(let j=0;j<5;j++){
    const x=1+j*5
    for(const y of [3.1,10,17]){
      inset(b,x,y,.12,3.1,4.6,glass)
      ring(b,x,y+2.3,.13,1.55,0,glass,12)
      b.box(x-2.3,y,.38,.67,6.9,.72,cream)
    }
  }
  const shades=[0x82b42a,0x457d45,0x99c642,0x256956,0x572c61]
  for(let j=0;j<7;j++)for(let i=0;i<5;i++){
    const x=-24+i*4.4,y=j*3.5
    const v=[x+1+random()*2.4,y+.9+random()*1.7,1+random()*1.2]
    const p=[[x,y,.22],[x+4.4,y,.22],[x+4.4,y+3.5,.22],[x,y+3.5,.22]]
    for(let k=0;k<4;k++)b.tri(p[k],p[(k+1)%4],v,shades[Math.floor(random()*5)])
  }
  b.box(-13,3.2,1.8,7.5,6.4,1.2,iron)
  lettering(b,'RMIT',-13,5.1,2.47,1.16,light)
  b.pop()
}

export const north=[
  {name:'State Library Victoria',at:[-634.5,-402],entry:[-634.5,-329],build:library,
    contains:(x,z)=>x>=-684&&x< -586&&z>=-515&&z<=-343,
    mirror:[[-634,-426,92,168,24,0]]},
  {name:'Melbourne Central',at:[-633,-208],build:central,
    contains:(x,z,h)=>x>=-684&&x< -584&&z>=-282&&z<=-135&&h<41,
    mirror:[[-633,-208,94,146,32,0],[-633,-208,21,21,67,0]]},
  {name:'RMIT Storey Hall',at:[-737,-329],build:storey,
    contains:(x,z)=>x>=-763&&x< -711&&z>=-346&&z<=-310,
    mirror:[[-737,-329,48,32,24,0]]}
]
