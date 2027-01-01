// North-west corner of Flinders and Swanston. The main Flinders façade
// looks along +X. The shorter Swanston return looks along -Z.
import {bands,rect} from '../island/landmarks/kit.js'
import {both,brass,glass,gold,inset,iron,lettering,milk,pitch,ring,slash} from '../world/bridge/landing/relief.js'
import {arch} from './east.js'
import {stationBlade} from './citySquare.js'

const turn=Math.PI/2
const terracotta={kind:'stone',color:0xe1ab90},cream={kind:'stone',color:0xffe3be}
const mint={kind:'paint',color:0xa4c7af},green={kind:'ceramic',color:0x175247}
const wood={kind:'wood',color:0x603631},oak={kind:'wood',color:0xa9623e}
const claret={kind:'cloth',color:0x862a3e},slate={kind:'zinc',color:0x49475a}
const steel={kind:'iron',color:0xaaaaaf},blue={kind:'glass',color:0x2b475c}
const bronze={kind:'zinc',color:0xaa673c}

function nameplate(b,y,z,h){
  lettering(b,'YOUNG',-3.33*h,y,z,h,gold,.85)
  lettering(b,'JACKSON',2.52*h,y,z,h,gold,.85)
  const x=-.77*h
  ring(b,x,y+.2*h,z,.21*h,.125*h,gold,12)
  ring(b,x,y-.19*h,z,.26*h,.174*h,gold,12)
  slash(b,x-.16*h,y+.12*h,x+.44*h,y-.42*h,z,.087*h,gold)
}

function frontage(b,x,z,yaw,w,n,low){
  b.push(x,0,z,yaw)
  const d=w/n
  for(let i=0;i<n;i++){
    const u=d*(i+.5)-w/2
    arch(b,u,4.66,2.18,3.28)
    b.box(u-d/2,6.15,.18,.35,3.82,.41,mint)
    b.box(u-d/2,7.98,.21,.58,.33,.52,cream)
    if(i===(n-1)/2){
      for(const s of both)b.box(u+s*(d/2-.14),1.95,.05,.28,3.9,.54,wood)
      lettering(b,'HOTEL',0,3.61,.33,.36,milk)
      b.box(0,3.64,.13,d,.66,.32,pitch)
      continue
    }
    inset(b,u,1.96,.06,d-.42,2.88,wood)
    inset(b,u,1.92,.08,d-.7,2.23,glass)
    inset(b,u,1.96,.13,.11,2.37,brass)
    inset(b,u,2.61,.14,d-.7,.1,brass)
    inset(b,u,3.3,.14,d-.67,.19,milk)
    if(!low){
      for(let j=0;j<4;j++)inset(b,u,.18+j*.17,.12,d,.014,mint)
      for(const s of both)b.box(u+s*(d/2-.1),1.96,.14,.14,3.91,.27,green)
    }
  }
  for(const y of [4.13,8.37,10.37])b.box(0,y,.21,w,.28,.51,mint)
  for(let i=0;i<n*3;i++)b.box((i+.5)*d/3-w/2,8.67,.27,.28,.28,.37,cream)
  b.box(0,9.47,.12,w-.6,1.33,.18,green)
  nameplate(b,9.47,.25,Math.min(1.05,w/15))
  b.pop()
}

function bar(b,block,low){
  for(let i=0;i<34;i++)b.box(200.25+i*.5,.097,-267,.48,.094,29.6,i%2?oak:wood)
  block(202.5,.56,-267,1.38,1.12,18,wood)
  b.box(202.5,1.14,-267,1.62,.13,18.2,oak)
  b.box(203.21,.32,-267,.1,.08,18,brass)
  for(const z of [-273,-269,-265,-261]){
    b.rod([202.6,1.2,z],[202.6,1.81,z],.067,brass,7)
    b.box(202.6,1.78,z,.11,.12,1,brass)
    for(const s of both)b.box(202.72,1.73,z+s*.34,.25,.27,.07,iron)
  }
  for(const y of [1.36,2.19,3.02]){
    b.box(200.67,y,-267,.52,.1,17,oak)
    b.box(200.9,y-.06,-267,.07,.05,17,milk)
    if(!low)for(let i=0;i<40;i++){
      const z=-275+i*.41
      b.box(200.72,y+.25,z,.19,.39,.21,i%3?green:bronze)
      b.box(200.72,y+.51,z,.086,.15,.088,iron)
      b.box(200.83,y+.26,z,.04,.18,.14,cream)
    }
  }
  for(const z of [-277,-272,-262,-257]){
    block(214,.51,z,3.7,1.02,2.32,wood)
    b.box(214,1.03,z,3.77,.11,2.4,oak)
    for(const s of both){
      b.box(214,.68,z+s*1.18,3.9,.45,.62,claret)
      b.box(214,.89,z+s*1.46,3.9,1.25,.23,claret)
    }
    for(const x of [205,214]){
      b.rod([x,2.87,z],[x,4,z],.038,brass,6)
      b.rod([x,2.72,z],[x,3.08,z],.53,green,10,.15)
      b.sphere(x,2.69,z,.28,.18,.28,milk,8,5)
    }
  }
  b.push(208.5,0,-252.48,Math.PI)
  b.box(0,2.46,0,8,1.51,.18,green)
  nameplate(b,2.46,.11,.56)
  b.pop()
}

function hotel(b,block,solid,low,interior){
  block(208.5,7.25,-267,17,6.5,30,terracotta)
  block(200.22,2,-267,.44,4,30,wood)
  block(208.5,2,-252.22,17,4,.44,wood)
  for(const s of both){
    block(216.78,2,-267+s*8.33,.44,4,13.34,green)
    block(208.5+s*5.1,2,-281.78,6.8,4,.44,green)
  }
  frontage(b,217,-267,turn,30,9,low)
  frontage(b,208.5,-282,Math.PI,17,5,low)
  bands(b,rect(208.5,-267,8.5,15),[4,10.41],cream,{h:.18,d:.32})
  for(const [x,z,w,d] of [[218.36,-268.35,2.72,32.7],[208.5,-283.35,17,2.7]]){
    block(x,3.95,z,w,.22,d,green)
    b.box(x,3.82,z,w*.87,.08,d*.87,milk)
  }
  // A freestanding roof sign on a braced frame. Original artwork faces
  // the station clocks, leaving a clear landing on the western wing.
  const yaw=3*Math.PI/4
  b.push(210.5,10.5,-274,yaw)
  for(const s of both){
    b.box(s*5.8,3.25,0,.22,6.5,.22,iron)
    b.beam([s*5.8,0,-4],[s*5.8,5.95,0],.23,.23,iron)
    b.beam([s*5.8,0,0],[-s*5.8,5.21,0],.12,.12,iron)
  }
  b.box(0,4.33,0,14.8,5.46,.36,pitch)
  inset(b,0,4.33,.2,14.52,5.2,claret)
  for(const s of both)inset(b,0,4.33+s*2.32,.23,14,.077,gold)
  nameplate(b,4.99,.26,1.03)
  lettering(b,'MELBOURNE',0,3.43,.26,.56,milk,1.33)
  b.pop()
  solid(210.5,14.83,-274,14.8,5.46,.36,yaw)
  interior(detail=>bar(detail,block,low))
}

function retail(b,block,x,z,w,d,h){
  block(x,h/2,z,w,h,d,slate)
  bands(b,rect(x,z,w/2,d/2),[4.25,h-.16],steel,{d:.17,h:.27})
  for(let k=0;k<4;k++){
    const len=k%2?d:w,n=Math.max(2,Math.round(len/3.5))
    b.push(x,0,z,k*turn)
    const f=(k%2?w:d)/2
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*len
      inset(b,u,2.03,f+.05,len/n-.19,3.97,blue)
      inset(b,u,1.98,f+.1,.087,3.86,steel)
      inset(b,u,3.25,f+.13,len/n-.19,.072,milk)
      inset(b,u,(h+4.35)/2,f+.05,len/n-.19,h-4.83,glass)
    }
    for(let j=.4;j<len;j+=.64)b.box(j-len/2,(h+4.35)/2,f+.17,.12,h-4.35,.39,bronze)
    b.pop()
  }
}

// Short surface approaches. The map has a continuous street plane, so the
// below-grade concourses end here at a screen beyond the entrance barriers.
function entrance(b,solid,x,z,yaw,ceiling){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function box(u,y,v,w,h,d,style){
    b.box(u,y,v,w,h,d,style)
    solid(x+u*c+v*s,y,z-u*s+v*c,w,h,d,yaw)
  }
  b.push(x,0,z,yaw)
  stationBlade(b,ceiling)
  solid(x,4.17,z,12,1.19,.22,yaw)
  box(0,2.41,-10.3,12,4.82,.44,blue)
  for(let j=-3;j<=3;j++){
    const u=j*1.62
    box(u,.57,-7.3,.38,1.14,2.54,steel)
    b.box(u,1.18,-6.48,.31,.1,.52,pitch)
    b.box(u,1.24,-6.47,.23,.04,.27,{kind:'light',color:0x62e785})
  }
  for(let i=-5;i<=5;i++){
    b.box(i,2.41,-10,.084,4.82,.13,iron)
    inset(b,i,1.43,-9.91,.94,.071,milk)
  }
  for(const u of [-6.6,6.6]){
    box(u,ceiling/2,-4.83,.42,ceiling,11,glass)
    b.box(u,2.19,-4.83,.44,.11,11,steel)
  }
  for(const v of [-5,-2])b.box(0,.136,v,10,.025,.43,0xffbf42)
  b.pop()
}

function swanston(b,block,solid){
  // Stage-one podium only. Preserve the north-south access through
  // Cocker and Scott Alleys plus a route out to both main streets.
  for(let i=0;i<17;i++)for(let j=0;j<15;j++)
    b.box(150.5+4*i,.064,-280+4*j,3.97,.105,3.97,(i+j)%3?0x857982:0x978986)
  retail(b,block,154,-266,10,32,11)
  retail(b,block,192.5,-266,13,32,11.8)
  retail(b,block,170,-259.5,13,12,7.5)
  retail(b,block,158,-238,18,6,7.5)
  retail(b,block,186,-238,26,6,7.5)
  retail(b,block,174,-226,50,7,10.8)
  retail(b,block,208,-235,18,14,9.2)
  block(172.5,8.12,-266,27,.64,32,steel)
  for(let i=-12;i<=12;i++){
    b.box(172.5+i,7.54,-266,.26,.57,32,bronze)
    if(i%4===0)b.box(172.5+i,7.21,-266,.13,.1,31,milk)
  }
  entrance(b,solid,170,-281,Math.PI,7.8)
  for(const a of [161,182])for(const z of [-280,-267,-252]){
    b.rod([a,0,z],[a,7.9,z],.44,steel,10)
    solid(a,3.9,z,.88,7.8,.88)
  }
  b.push(173,0,-282.08,Math.PI)
  b.box(0,8,0,27,1.2,.24,iron)
  b.pop()
  for(const [x,z,w,label] of [[158,-241,10,'SCOTT ALLEY'],[191,-241,11,'COCKER ALLEY'],[192,-282,11,'COFFEE']]){
    b.push(x,0,z,Math.PI)
    b.box(0,3.84,.22,w,.75,.24,pitch)
    lettering(b,label,0,3.84,.38,.46,milk)
    b.pop()
  }
  for(const s of both){
    block(170+s*6.8,.34,-247.8,5.4,.68,1.76,slate)
    b.box(170+s*6.8,.72,-247.8,5.5,.1,1.81,oak)
  }
}

export const flinders=[
  {name:'Young & Jackson',at:[208.5,-267],build:hotel,
    contains:(x,z)=>x>199&&x<218&&z> -283&&z< -251,
    mirror:[[208.5,-267,17,30,10.5,0]]},
  {name:'Town Hall Station Swanston',at:[170,-281],build:swanston,
    contains:(x,z)=>x>149&&x<218&&z> -292&&z< -222&&(x<199||z>=-251),
    mirror:[[172.5,-266,47,32,11.8,0],[174,-226,50,7,10.8,0]]}
]

export function fedEntrance(b,block,solid){
  entrance(b,solid,251,-330,-turn,5.4)
  block(258,5.64,-331,19,.48,35,steel)
  for(const x of [251,265])for(const z of [-344,-318]){
    block(x,2.7,z,.44,5.4,.44,bronze)
    b.beam([x,2.13,z],[x,5.38,z+3],.21,.21,bronze)
    b.beam([x,2.13,z],[x,5.38,z-3],.21,.21,bronze)
  }
  for(let i=0;i<12;i++)b.box(258,5.31,-346+2.81*i,18,.14,.11,milk)
  // Lift shaft facing the intersection.
  block(259,3,-319,4.5,6,4.5,glass)
  for(const s of both)b.box(259+s*2.19,2.7,-316.72,.15,5.4,.15,steel)
  b.push(259,0,-316.69)
  b.box(0,3.99,.1,4,.74,.17,pitch)
  lettering(b,'LIFT',0,3.99,.22,.39,milk)
  b.pop()
}
