// North Wharf was between developments in the building survey. Approximate
// the new envelopes within Spencer Street, the rail curve and Little Dock Rd.
import {edges,bands,fins,every} from '../island/landmarks/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

const bronze={kind:'iron',color:0xb17b55},ink={kind:'iron',color:0x283647}
const glass={kind:'glass',color:0x364755},pale={kind:'zinc',color:0xd6cfc0}
const leaves={kind:'leaf',color:0x547441},amber={kind:'light',color:0xffdfaa}
const concrete={kind:'stone',color:0xb39d8b}

export const wharf=[
  {name:'LIV Aston',x:294,z:925,w:30,d:53,yaw:0,top:112,build:aston},
  {name:'7 Spencer',x:348,z:924,w:46,d:64,yaw:0,top:91,build:spencer}
]

function podium(b,tier,solid,w,d,h,side,title){
  const ring=tier(0,w,d,0,h,3,glass,bronze,{pitch:4})
  edges(b,ring,(b,len)=>{
    const bays=Math.max(1,Math.round(len/4))
    for(let i=0;i<bays;i++){
      const u=(i+.5)*len/bays-len/2
      b.box(u,2.54,.25,len/bays-.17,5,.13,i%4?glass:ink)
      b.box(u-len/bays/2,2.68,.36,.24,5.36,.46,bronze)
      b.box(u,4.6,.5,len/bays-.28,.08,.12,amber)
      if(i%4===0)for(const s of [-1,1])b.box(u+s*.78,1.77,.35,.08,3.54,.12,pale)
    }
    b.box(0,5.36,.81,len,.34,1.79,ink)
    b.box(0,5.2,1.68,len,.13,.14,bronze)
  })
  b.push(0,0,-d/2,Math.PI)
  b.box(0,6.86,.39,15,2.7,.38,ink)
  lettering(b,title,0,6.85,.62,1.15,amber,.84)
  b.pop()
  // Both shopfronts open onto a single through lane. Leave the middle
  // clear for the pedestrian route and the chase camera.
  b.push(side*w/2,0,0,side*Math.PI/2)
  for(const u of [-23,-12,0,12,23]){
    b.box(u,.36,2.43,4,.72,1.1,concrete)
    b.box(u,.65,3.07,3.65,.16,.45,bronze)
    for(let i=-2;i<=2;i++)b.sphere(u+i*.71,.99,2.43,.59,.49,.5,leaves,6,4)
  }
  b.pop()
  for(const z of [-23,-12,0,12,23])solid(side*(w/2+2.43),.36,z,1.1,.72,4)
}

function aston(b,tier,solid){
  podium(b,tier,solid,38,62,17,1,'LIV ASTON')
  const ring=tier(0,30,53,17,106.6,6,glass,bronze,{pitch:3.2,vertical:false})
  // Bronze brick bond. Alternate the spandrel joints every storey.
  edges(b,ring,(b,len)=>{
    if(len<5)return
    for(let i=0;i<28;i++){
      const h=17+3.2*i
      for(let u=-len/2+(i%2)*2;u<len/2;u+=4)
        b.box(u,h+1.6,.24,.28,3.2,.35,bronze)
    }
  })
  // Arcade paving is centred at x=319, between the two podiums.
  for(let i=-9;i<=9;i++){
    b.box(25,.064,i*4,12,.028,3.94,i%3?concrete:pale)
    for(const s of [-1,1])b.box(25+s*3.2,.083,i*4,.13,.025,4,bronze)
  }
  for(const i of [-24,-12,0,12,24]){
    b.box(25,6.45,i,12,.09,.09,ink)
    for(let j=-2;j<=2;j++){
      b.rod([25+j*1.45,6.45,i],[25+j*1.45,5.79,i],.026,ink,4)
      b.sphere(25+j*1.45,5.7,i,.15,.24,.15,amber,7,4)
    }
  }
  for(const s of [-1,1]){
    b.box(s*17,17.4,0,1.5,.8,45,concrete)
    b.box(s*17,17.95,0,1.2,.48,45,leaves)
  }
  tier(0,21,32,106.6,112,3,ink,bronze,{pitch:6})
}

function spencer(b,tier,solid){
  podium(b,tier,solid,46,66,16,-1,'7 SPENCER')
  const pane={kind:'glass',color:0x477785}
  function floor(w,d,y,h){
    const ring=tier(0,w,d,y,h,8,pane,ink,{pitch:4.2,vertical:false})
    fins(b,ring,y,h,pale,{step:1.56,w:.12,d:.47,min:1})
    return ring
  }
  const main=floor(46,64,16,70.6)
  bands(b,main,every(16,70,8.4),pale,{h:.42,d:.68})
  for(let y=24.4;y<70;y+=8.4){
    b.box(23.75,y,0,1.5,.37,42,pale)
    b.box(24.36,y+.56,0,.27,.83,42,glass)
    for(let i=-2;i<=2;i++)b.box(24,y+.77,i*8,.6,.89,4,leaves)
  }
  for(let i=0;i<3;i++){
    const w=40-i*6,d=54-i*8,y=70.6+i*4.2
    floor(w,d,y,y+4.2)
    for(const s of [-1,1]){
      b.box(s*(w/2+1.65),y+.3,0,1.3,.6,d-9,concrete)
      b.box(s*(w/2+1.65),y+.84,0,1.1,.58,d-9,leaves)
    }
  }
  tier(0,20,28,83.2,91,4,ink,pale,{pitch:8})
}
