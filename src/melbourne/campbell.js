// The two flights under Flinders Street connect the restored 1950s
// shopping arcade with a deeper crossing beneath all six station tracks.
import {arcade,degraves,entryX,entryHalf,entryZ,islandHalf,platformCentres,platformLevel} from './cutting.js'
import {stopLabel} from './platformSigns.js'
import {inset} from '../world/bridge/landing/relief.js'

const pink={kind:'ceramic',color:0xe4a18f},grout={kind:'stone',color:0xb47768}
const cream={kind:'ceramic',color:0xffe8d1},floor={kind:'stone',color:0x858081}
const light={kind:'light',color:0xfff4d8},black={kind:'stone',color:0x302e39}
const steel={kind:'iron',color:0x3d4a51},rail={kind:'zinc',color:0xc5c6c2}
const green={kind:'paint',color:0x164249},blue={kind:'paint',color:0x1a3056}
const shop={kind:'glass',color:0x19415a},gold={kind:'paint',color:0xffc145}
const centre=-153.5

function sign(b,x,y,z,yaw,text,w,h,style=green){
  b.push(x,y,z,yaw)
  b.box(0,0,0,w,h*1.58,.09,style)
  stopLabel(b,text,.06,h,light)
  b.pop()
}

function stairs(b,x,z,dx,dz,w,length,top,drop,n){
  const depth=length/n
  for(let i=0;i<n;i++){
    const a=depth*(i+.5)
    b.box(x+dx*a,top-drop*i/n-.14,z+dz*a,dx?depth:w,.28,dx?w:depth,floor)
    const v=i===0||i===n-1?gold:cream
    b.box(x+dx*(a+.42*depth),top-drop*i/n+.006,z+dz*(a+.42*depth),dx?.05:w,.012,dx?w:.05,v)
  }
  for(const s of [-1,1]){
    const u=x+dz*s*(w/2-.13),v=z-dx*s*(w/2-.13)
    b.rod([u,top+1,v],[u+dx*length,top-drop+1,v+dz*length],.055,rail,7)
  }
}

export function campbellArcade(b,block,solid,low,interior){
  const x=entryX,r=entryHalf
  stairs(b,x,entryZ,0,1,2*r,-156-entryZ,0,-arcade,32)
  for(const s of [-1,1]){
    const u=x+s*r
    block(u,arcade/2+.47,entryZ+5.7,.13,-arcade+.94,11.4,pink)
    b.box(u,.94,entryZ+5.7,.19,.15,11.4,black)
    for(const z of [entryZ+.12,-161.6,-156.1])block(u,1.96,z,.13,3.92,.13,steel)
  }
  block(x,3.83,entryZ+5.7,3.23,.19,11.6,steel)
  b.box(x,3.705,entryZ+5.7,2.85,.08,11.52,cream)
  for(let i=0;i<6;i++)b.box(x,3.63,entryZ+1+i*1.8,2.57,.07,.18,light)
  sign(b,x,3.49,entryZ-.15,Math.PI,'SUBWAY',3.18,.48)
  sign(b,x,2.91,entryZ-.15,Math.PI,'TO STATION',3.18,.29)
  block(x,.55,-156,2*r,1.1,.15,pink)
  // Street and railway remain playable above the excavated movement floor.
  solid((x-r+280)/2,-.19,centre,280-x+r,.38,5)
  block(x-r,arcade/2,centre,.16,-arcade,5,pink)
  block((x-r+260)/2,arcade-.1,centre,260-x+r,.2,5,floor)
  block((x-r+260)/2,arcade+3.78,centre,260-x+r,.28,5,cream)
  for(const z of [-156,-151]){
    const start=z===-156?x+r:x-r
    block((start+260)/2,arcade/2,z,260-start,-arcade,.16,pink)
  }
  // The ticket line leaves three clear pedestrian gaps.
  for(const z of [-155.72,-154.27,-152.73,-151.28]){
    block(257,arcade+.49,z,1.42,.98,.22,rail)
    b.box(257,arcade+1,z,1.46,.075,.24,green)
  }
  stairs(b,260,centre,1,0,5,16,arcade,arcade-degraves,38)
  for(const z of [-156,-151])block(268,-6,z,16,12,.14,cream)
  b.beam([260,arcade+3.72,centre],[276,degraves+3.72,centre],5,.24,cream)
  block(309,degraves-.1,centre,66,.2,5,floor)
  block(309,degraves+3.49,centre,66,.21,5,cream)
  block(342,degraves+1.7,centre,.2,3.4,5,pink)
  block(309,degraves+1.7,-151,66,3.4,.16,pink)
  let start=276
  for(const u of platformCentres){
    const stop=u-islandHalf
    block((start+stop)/2,degraves+1.7,-156,stop-start,3.4,.16,pink)
    start=u+islandHalf
    stairs(b,u,-169,0,1,2*islandHalf,13,platformLevel,platformLevel-degraves,32)
    // Solid retaining faces terminate at the island walking surface.
    for(const s of [-1,1]){
      const a=u+s*islandHalf
      block(a,(platformLevel+degraves)/2,-162.5,.14,platformLevel-degraves,13,cream)
      block(a,platformLevel+.54,-162.5,.085,1.08,13,steel)
      b.box(a,platformLevel+1.08,-162.5,.12,.09,13,rail)
    }
    block(u,platformLevel+.54,-156,2*islandHalf,1.08,.1,steel)
  }
  block((start+342)/2,degraves+1.7,-156,342-start,3.4,.16,pink)
  interior(d=>details(d,low),'Campbell Arcade')
}

function details(b,low){
  for(const s of [-1,1]){
    const z=centre+s*2.5
    for(let x=226;x<255;x+=5.6){
      b.push(x,arcade,z-s*.11,s>0?Math.PI:0)
      inset(b,0,1.64,.018,4.87,2.48,shop)
      for(const u of [-2.42,-1.56,1.56,2.42])b.box(u,1.64,.051,.085,2.55,.08,rail)
      for(const h of [.43,2.41,2.85])b.box(0,h,.051,4.92,.08,.085,rail)
      b.box(0,2.74,.12,3.16,.07,.19,light)
      if(!low)for(let j=-2;j<=2;j++){
        b.box(j*.5,.66,.072,.32,.36,.04,j%2?cream:gold)
        b.box(j*.5,.97,.073,.31,.19,.04,j%2?green:grout)
      }
      b.rod([2.79,0,.07],[2.79,3.64,.07],.22,black,10)
      b.rod([2.79,3.28,.07],[2.79,3.49,.07],.26,rail,10)
      b.pop()
    }
    for(const x of [222.4,254.2]){
      b.rod([x,arcade,z-s*.15],[x,arcade+3.58,z-s*.15],.41,pink,10)
      if(!low)for(let j=1;j<16;j++)b.rod([x,arcade+j*.22,z-s*.15],[x,arcade+j*.22+.013,z-s*.15],.417,grout,10)
    }
    if(!low){
      for(let h=.2;h<3.6;h+=.22)b.box(240,arcade+h,z-s*.087,39,.011,.014,grout)
      for(let h=arcade+.2;h<.92;h+=.23)b.box(entryX+s*(entryHalf-.07),h,entryZ+5.7,.015,.013,11.4,grout)
    }
  }
  for(let x=220;x<260;x+=3.3){
    b.box(x,arcade+3.59,centre,.43,.09,3.68,light)
    b.box(x,arcade+.009,centre,.043,.018,4.9,black)
  }
  sign(b,entryX,arcade+2.54,-151.19,Math.PI,'STATION',2.46,.31)
  sign(b,224.1,arcade+2.93,centre,-Math.PI/2,'CAMPBELL ARCADE',4.56,.29)
  sign(b,224.1,arcade+2.93,centre,Math.PI/2,'DEGRAVES STREET',4.56,.29)
  sign(b,257,arcade+2.78,centre,-Math.PI/2,'FLINDERS STREET',4.5,.31,blue)
  for(let i=0;i<5;i++)b.box(261.6+i*3.2,arcade+2.9-i*1.248,centre,.29,.075,3.91,light)
  // Tiled dados, a contrasting skirting strip and suspended wayfinding
  // remain readable when approaching along the passage.
  for(const h of [.2,1.19,1.38,2.98])
    b.box(309,degraves+h,-151.1,65.9,h===.2?.39:.09,.05,h===.2?black:cream)
  let start=276
  for(const u of [...platformCentres,342+islandHalf]){
    const end=u-islandHalf
    for(const h of [.2,1.19,1.38,2.98])b.box((start+end)/2,degraves+h,-155.9,end-start,h===.2?.39:.09,.05,h===.2?black:cream)
    start=u+islandHalf
  }
  for(const x of [291,317,337]){
    sign(b,x,degraves+2.65,centre,Math.PI/2,'WAY OUT',2.8,.31,green)
    sign(b,x,degraves+2.65,centre,-Math.PI/2,x===337?'9 10':'PLATFORMS',2.8,.31,blue)
    for(const z of [-154.7,-152.3])b.box(x,degraves+3.13,z,.052,.51,.08,black)
  }
  for(let x=277;x<342;x+=3.3){
    b.box(x,degraves+3.34,centre,.42,.083,3.76,light)
    b.box(x,degraves+1.65,-151.11,.11,3.3,.1,cream)
  }
  for(const [i,u] of platformCentres.entries()){
    sign(b,u,degraves+2.65,-155.72,0,'PLATFORMS '+(i*2+1)+' '+(i*2+2),3.7,.24,blue)
    sign(b,u,platformLevel+.62,-156.11,Math.PI,'SUBWAY',2.16,.29,blue)
    b.box(u,degraves+.013,centre,.19,.026,4.81,gold)
  }
}
