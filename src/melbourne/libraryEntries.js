// External steps, stone surrounds and canopy for the two entrances
// on Russell and La Trobe. Both doors stay shut against the survey wall.
import {both,inset,lettering,slash} from '../world/bridge/landing/relief.js'
import {elevation} from './grade.js'
import {number} from './platformSigns.js'

const centre=-634.5,floor=6.68
const stone={kind:'stone',color:0xc8ab8e},cream={kind:'stone',color:0xf5dfbd}
const step={kind:'stone',color:0x95938d},basalt={kind:'stone',color:0x545263}
const brass={kind:'iron',color:0xc09152},iron={kind:'iron',color:0x222939}
const flash={kind:'zinc',color:0xa4b2be}
const blue={kind:'glass',color:0x488599}
const light={kind:'light',color:0xffe5b0},white={kind:'paint',color:0xfffaf1}

function gate(b,n){
  const east=n===6
  const head=10.78
  b.box(0,(head+floor)/2,.096,2.85,head-floor,.18,iron)
  for(const s of both){
    inset(b,s*.68,8.69,.202,1.21,3.47,east?{kind:'glass',color:0x44556b}:blue)
    inset(b,s*.68,9.98,.22,1.19,.075,light)
    b.box(s*.16,8.25,.28,.051,.76,.08,brass)
    b.box(s*1.55,(head+floor)/2,0,.23,head-floor,.88,basalt)
    b.box(s*1.39,(head+floor)/2,.28,.13,head-floor,.2,iron)
    b.box(s*1.29,8.19,.37,.054,.88,.06,brass)
  }
  b.box(0,11.18,0,3.2,.81,.8,iron)
  inset(b,0,11.17,.415,2.67,.48,light)
  const p=(i,r)=>[Math.cos(i*Math.PI/16)*r,11.41+Math.sin(i*Math.PI/16)*r]
  for(let i=0;i<16;i++){
    const r=east?1.38:1.3
    b.tri([0,11.41,.41],[...p(i,r),.41],[...p(i+1,r),.41],light)
    slash(b,...p(i,r+.21),...p(i+1,r+.21),.43,.47,stone)
    slash(b,...p(i,r),...p(i+1,r),.47,.19,iron)
    if(i%4===0)slash(b,0,11.41,...p(i,r),.48,.058,brass)
  }
  b.box(0,10.57,.34,3,.55,.22,iron)
  lettering(b,east?'RUSSELL ST':'LA TROBE ST',0,10.56,.46,.263,white)
  b.box(-2.03,7.57,.82,.83,3.82,.31,iron)
  number(b,n,-2.03,8.87,.992,.74,white)
  lettering(b,'ENTRY',-2.03,8.34,.992,.148,white)
  for(let i=0;i<4;i++)inset(b,-2.03,7.98-i*.18,.992,.57-i*.06,.046,white)
}

function museum(b,block,solid,low){
  // Centre opening of the former Natural History Museum, fluted
  // stone piers, triangular pediment and the railings downhill.
  b.push(centre,0,-512.17,Math.PI)
  gate(b,6)
  for(const s of both){
    for(const u of [2.64,3.96]){
      b.box(s*u,10.11,.47,.82,6.94,.91,stone)
      b.box(s*u,10.11,.96,.57,6.19,.14,cream)
      for(const y of [6.86,13.37])b.box(s*u,y,.54,1.07,.43,1.19,cream)
    }
    b.box(s*3.31,5.96,.42,2.64,1.61,1.84,basalt)
    b.box(s*3.31,6.59,.49,2.76,.22,1.94,stone)
    solid(centre+s*3.31,9.34,-512.77,2.58,8.23,1.74)
    b.rod([s*1.47,7.58,.54],[s*1.47,6.44,3.76],.048,iron,6)
    for(const v of [.68,2.05,3.6]){
      const h=6.87-v*.361
      b.rod([s*1.47,h,v],[s*1.47,h+.89,v],.043,iron,6)
    }
  }
  b.box(0,14.18,.58,9.2,1.25,1.47,stone)
  b.box(0,14.89,.63,9.85,.32,1.66,cream)
  b.tri([-4.77,15,1.31],[4.77,15,1.31],[0,17.57,1.31],stone)
  for(const s of both){
    b.rod([s*4.95,14.91,1.46],[0,17.57,1.46],.23,cream,6)
    b.rod([s*3.75,15.21,1.41],[0,17.18,1.41],.106,basalt,5)
    b.quad([s*4.82,15,1.33],[s*4.82,15,-.12],[0,17.57,-.12],[0,17.57,1.33],step)
  }
  b.pop()
  solid(centre,14.33,-512.84,9.7,1.53,1.62)
  // Eight steps to the common threshold. Set the foot above the
  // sloping pavement at the high end so all treads remain visible.
  for(let j=0;j<8;j++){
    const h=floor-(7-j)*.166
    block(centre,h-.81,-515.86+j*.397,3.47,1.62,.399,step)
  }
  block(centre,floor-.33,-512.61,3.48,.66,.65,stone)
  for(const s of both){
    const y=x=>elevation(x,-513.89)-elevation(centre,-329)
    for(let j=0;j<21;j++){
      const x=centre+s*(5.7+2*j),l=y(x-1),r=y(x+1)
      const z=-513.89
      b.box(x,(l+r)/2+.09,z,2,.42,.38,basalt)
      for(const h of [.42,1.58])b.rod([x-1,l+h,z],[x+1,r+h,z],.045,iron,5)
      b.box(x-1,l+.89,z,.11,1.78,.11,iron)
      for(let k=1;k<(low?4:10);k++){
        const t=k/(low?4:10)
        b.box(x-1+2*t,l+t*(r-l)+.94,z,.046,1.39,.046,iron)
      }
    }
    const u=centre+s*25.7
    solid(u,y(u)+.85,-513.89,.29,1.7,42,Math.PI/2,0,(y(u+21)-y(u-21))/42)
  }
}

function trobe(b,block,solid){
  b.push(-682.92,0,-445,-Math.PI/2)
  gate(b,5)
  // Extend the hood over the ramp and return its glazed side short
  // of the surveyed street tree at (-686, -440.9).
  b.box(-.86,12.73,1.99,6.64,.28,4.45,iron)
  b.box(-.86,12.54,2.17,6.44,.11,3.94,step)
  for(const u of [-3.1,-.86,1.38])b.box(u,12.46,2.38,.23,.07,3.23,light)
  b.box(2.33,9.04,2.38,.22,7.34,3.68,blue)
  b.box(2.33,9.04,4.13,.27,7.37,.24,iron)
  b.box(-4,9.47,4.11,.15,6.21,.16,iron)
  for(const s of both){
    b.rod([s*1.88,7.61,1.42],[s*1.88,6.58,4.03],.055,flash,6)
    for(const v of [1.51,3.87]){
      const h=7.25-v*.399
      b.rod([s*1.88,h,v],[s*1.88,h+.87,v],.048,flash,6)
    }
  }
  b.pop()
  solid(-684.91,12.68,-445.86,4.45,.38,6.64)
  solid(-685.3,9.04,-442.67,3.68,7.34,.22)
  solid(-687.03,9.47,-449,.16,6.21,.15)
  for(let i=0;i<7;i++){
    const h=floor-(6-i)*.151
    block(-686.78+i*.369,h-.76,-445,.371,1.52,3.98,step)
  }
  block(-683.55,floor-.48,-445.91,1.72,.96,6.26,stone)
  block(-685.72,floor-.48,-448,2.63,.96,2.08,stone)
  const a=-459.38,c=-449.04,x=-685.53,w=2.41
  const start=elevation(x,a)-elevation(centre,-329)+.07
  const at=(s,t,y=0)=>[x+s*w/2,start+(floor-start)*t+y,a+t*(c-a)]
  b.quad(at(-1,0),at(-1,1),at(1,1),at(1,0),step)
  for(const s of both){
    b.quad(at(s,0,-1),at(s,1,-1),at(s,1),at(s,0),basalt)
    b.rod(at(s,0,.94),at(s,1,.94),.055,flash,6)
    for(let j=0;j<=6;j++)b.rod(at(s,j/6),at(s,j/6,.94),.041,flash,5)
    solid(x+s*w/2,(start+floor)/2+.47,(a+c)/2,.085,.94,c-a,0,0,(floor-start)/(c-a))
  }
  solid(x,(start+floor)/2-.23,(a+c)/2,w,.46,c-a,0,0,(floor-start)/(c-a))
}

export function libraryEntries(b,block,solid,low){
  museum(b,block,solid,low)
  trobe(b,block,solid)
}
