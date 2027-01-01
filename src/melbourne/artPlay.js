// City structure 810460, Birrarung Marr. Local +Z faces the river.
import {both,glass,iron,lettering,milk} from '../world/bridge/landing/relief.js'
const brick={kind:'stone',color:0x9c4d36},dark={kind:'stone',color:0x72392d}
const cream={kind:'stone',color:0xead6b5},slate={kind:'zinc',color:0x83939c}
const orange={kind:'paint',color:0xe36a32},trim={kind:'iron',color:0x384946}
const x=441.58,z=-607.03,yaw=Math.PI/2-.4139,w=22.75,d=16.25

function bay(b,u,entry,low){
  b.box(u,4.84,.09,1.98,3.12,.14,dark)
  b.box(u,4.84,.17,1.78,2.91,.08,glass)
  for(const i of [-1,0,1])b.box(u+i*.455,4.84,.23,.049,2.93,.07,trim)
  for(const y of [4.12,5.02,5.69])b.box(u,y,.23,1.83,.054,.07,trim)
  b.box(u,3.32,.15,2.16,.17,.41,cream)
  if(entry){
    b.box(u,1.37,.17,2.2,2.74,.21,trim)
    for(const s of both){
      b.box(u+s*.51,1.31,.29,.92,2.46,.09,glass)
      b.box(u+s*.12,1.25,.36,.045,.56,.07,cream)
    }
    b.box(u,2.82,.36,2.94,.16,.91,iron)
    b.box(u-1.83,1.72,.35,.98,1.35,.09,orange)
    lettering(b,'ARTPLAY',u-1.83,1.72,.41,.14,milk)
  }else if(!low){
    for(const a of [-.4,.4])b.box(u+a,1.19,.09,.68,.98,.16,cream)
  }
}

function face(b,width,n,front,low){
  const span=width/n
  for(const [y,h,c] of [[.3,.6,dark],[3.15,.21,cream],[6.87,.3,dark],[7.14,.17,cream],[8.36,.18,cream]])
    b.box(0,y,.07,width,h,.29,c)
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*span
    bay(b,u,front&&i===n-1,low)
    if(n===5&&(i===0||i===4)){
      for(let j=0;j<12;j++){
        const point=k=>[u+1.62*Math.cos(k*Math.PI/12),8.4+.96*Math.sin(k*Math.PI/12),.11]
        b.tri([u,8.4,.11],point(j),point(j+1),brick)
        b.beam(point(j),point(j+1),.15,.18,cream)
      }
      for(const k of [-1,0,1])b.box(u+k*.32,8.64,.17,.14,k?.45:.65,.08,dark)
    }
  }
  for(let j=0;j<=n;j++){
    const u=(j-n/2)*span
    b.box(u,4.18,.14,.59,8.36,.29,brick)
    for(const y of [3.15,7.14,8.39])b.box(u,y,.2,.72,.2,.42,cream)
  }
}

function build(b,block,solid,low){
  block(x,4.2,z,w,8.4,d,brick,yaw)
  b.push(x,0,z,yaw)
  for(const s of both){
    b.push(0,0,s*d/2,s>0?0:Math.PI)
    face(b,w,5,s>0,low)
    b.pop()
    b.push(s*w/2,0,0,s*Math.PI/2)
    face(b,d,4,false,low)
    b.pop()
    const v=s*d/2
    b.quad([-s*w/2,8.4,v],[s*w/2,8.4,v],[s*w/2,11.5,0],[-s*w/2,11.5,0],slate)
    b.tri([s*w/2,8.4,-d/2],[s*w/2,8.4,d/2],[s*w/2,11.5,0],brick)
    solid(x+v/2*Math.sin(yaw),9.85,z+v/2*Math.cos(yaw),w,.2,d/2,yaw,0,-3.1/v)
    if(!low)for(let j=-11;j<=11;j++)b.beam([j,8.42,v],[j,11.52,0],.05,.06,cream)
  }
  b.pop()
  block(448.81,3.75,-621.63,4.75,7.5,12,slate,.6751)
  block(452.9,3.75,-616.73,4.5,7.5,.75,slate,.6751)
  block(444.8,2.25,-626.95,1.52,4.5,4.33,trim,-.77)
  b.push(448.81,0,-621.63,.6751)
  b.box(2.4,4.1,0,.13,4.72,7.72,orange)
  b.push(2.5,4.25,0,Math.PI/2)
  lettering(b,'ARTPLAY',0,0,0,.96,milk)
  b.pop()
  b.pop()
}

export const artPlay={name:'ArtPlay',at:[x,z],build,
  contains:(a,c)=>Math.hypot(a-x,c-z)<.1||Math.hypot(a-448.81,c+621.63)<.1||Math.hypot(a-452.9,c+616.73)<.1,
  mirror:[[x,z,w,d,11.5,yaw],[448.81,-621.63,4.75,12,7.5,.6751]]}
