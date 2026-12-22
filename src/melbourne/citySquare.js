import {elevation} from './grade.js'
// The council footprint stops at the Westin. Use the post-construction
// station layout on the open block between Collins and Flinders Lane.
import {Batch,rng} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {both,glass,inset,iron,lettering,milk,pitch} from '../world/bridge/landing/relief.js'

const limestone={kind:'stone',color:0xe3cbb4},granite={kind:'stone',color:0x907e7b}
const steel={kind:'iron',color:0xb3bac4},blue={kind:'glass',color:0x30506b}
const wood={kind:'wood',color:0xa1603b},ochre={kind:'paint',color:0xf2a232}
const skylight={kind:'glass',color:0x8ebfcf,glow:.16}
const turn=Math.PI/2

function hotel(b,block,solid,low){
  block(62.5,17,-359.5,95,34,31,limestone)
  block(62.5,43.5,-361.5,95,19,27,limestone)
  for(const x of [34,91]){
    block(x,55,-363,30,4,24,granite)
    block(x<50?31:95,58.25,-363.5,20,2.5,23,steel)
  }
  b.push(62.5,0,-344)
  for(let i=-11;i<=11;i++){
    const u=i*4
    inset(b,u,3.42,.045,3.74,6.81,blue)
    inset(b,u,4.91,.071,3.74,.13,steel)
    b.box(u-2,16.99,.21,.31,34,.52,limestone)
    for(let j=0;j<11;j++){
      const y=9.2+j*4.09,z=j<6?.07:-3.93
      inset(b,u,y,z,3.5,3.23,blue)
      inset(b,u,y,z+.04,.12,3.23,steel)
      inset(b,u,y+.92,z+.04,3.5,.12,steel)
      if(j<6&&i%3!==0){
        b.box(u,y-1.64,.51,3.7,.17,1.1,limestone)
        inset(b,u,y-1.1,1.04,3.56,.86,glass)
        if(!low)b.box(u,y-.63,1.06,3.68,.07,.09,iron)
      }
    }
  }
  b.box(0,6.93,.91,95,.33,2.1,granite)
  b.box(0,34,.21,95,.4,.5,limestone)
  b.box(0,6.08,1,17,1.54,.45,pitch)
  lettering(b,'THE WESTIN',0,6.08,1.25,.8,milk,1.08)
  b.pop()
  solid(62.5,6.93,-343.09,95,.33,2.1)
  for(const s of both){
    b.push(62.5+s*47.5,0,-359.5,s*turn)
    for(let i=-3;i<=3;i++)for(let j=0;j<12;j++){
      const u=i*3.75
      const sill=j===0?elevation(62.5+s*47.5,-359.5-s*u):0
      const y=2.55+j*4.28+sill/2
      inset(b,u,y,.06,3.23,3.4-sill,blue)
      inset(b,u,y,.1,.09,3.4-sill,steel)
    }
    b.pop()
  }
}

function pod(b,block,x,z,w,d,h){
  block(x,h/2,z,w,h,d,iron)
  for(let u=.25;u<w;u+=.51)for(const s of both)
    b.box(x-w/2+u,h/2,z+s*d/2,.18,h,.24,steel)
  for(let v=.25;v<d;v+=.51)for(const s of both)
    b.box(x+s*w/2,h/2,z-d/2+v,.24,h,.18,steel)
  b.box(x,h,z,w+.42,.19,d+.42,pitch)
}

function pavilion(b,block,solid,low){
  const x=31,z=-325
  // Long louvres beneath the glass and a lattice of smaller cross beams.
  block(x,9.65,z,25,.22,23,skylight)
  for(let i=-5;i<=5;i++){
    b.box(x+i*2.4,9.33,z,.18,.57,23,steel)
    b.box(x,9.32,z+i*2.24,25,.55,.16,steel)
  }
  for(let i=-22;i<=22;i++)b.beam([x-12.45,8.93,z+i*.5],[x+12.45,8.93,z+i*.5],.14,.36,wood)
  for(const s of both){
    b.box(x+s*12.48,9.28,z,.24,1.1,23.28,steel)
    b.box(x,9.28,z+s*11.5,25,1.1,.24,steel)
    b.box(x+s*12.48,8.68,z,.18,.1,23,milk)
    for(const t of both){
      const a=x+s*7,c=z+t*7
      b.rod([a,0,c],[a,5.62,c],.47,steel,10,.34)
      solid(a,2.81,c,.88,5.62,.88)
      for(const i of both)for(const j of both){
        b.rod([a,5.18,c],[a+i*3.8,9.24,c+j*3.6],.28,steel,8,.16)
        if(!low)b.rod([a,5.6,c],[a+i*3.8,9,c+j*3.6],.046,milk,5)
      }
    }
  }
  // The ticket line terminates the playable surface entrance at grade.
  block(39.5,2.39,z,1.4,4.78,11.8,blue)
  for(let j=-3;j<=3;j++){
    block(36,.57,z+j*1.62,2.8,1.14,.38,steel)
    b.box(35,1.18,z+j*1.62,.51,.1,.31,pitch)
    b.box(34.97,1.24,z+j*1.62,.26,.034,.23,{kind:'light',color:0x62e785})
  }
  // Glazed screen behind the ticket line, with a low fluted plinth.
  for(const s of both){
    b.push(39.5+s*.71,0,z,s*turn)
    for(let i=-5;i<=5;i++){
      inset(b,i,2.3,.02,.92,2.49,i%2?skylight:glass)
      b.box(i-.5,2.29,.08,.065,2.55,.13,iron)
      inset(b,i,1.76,.045,.92,.06,milk)
    }
    for(let i=-23;i<=23;i++)b.box(i*.24,.58,.07,.14,1.05,.13,steel)
    for(const y of [1.12,3.51])b.box(0,y,.12,11.64,.09,.18,iron)
    b.pop()
  }
  for(const s of both){
    const a=s<0?21.6:40.36
    b.push(a,0,z,s*turn)
    stationBlade(b,9)
    b.pop()
    solid(a,4.17,z,.22,1.19,12)
  }
  for(const a of [24,30,33])b.box(a,.148,z,.49,.02,10,ochre)
  pod(b,block,28,-340,12,5.3,6.7)
  pod(b,block,101,-338.5,12,7,6.4)
  pod(b,block,102,-316,13,8,5.1)
  b.push(95.5,0,-316,-turn)
  b.box(0,1.93,.2,6.8,3.48,.16,glass)
  b.box(0,3.81,.85,7.1,.19,2.08,wood)
  lettering(b,'CAFE',0,4.34,.25,.52,milk)
  b.pop()
}

function square(b,block,solid,low){
  const rand=rng(205)
  for(let i=0;i<24;i++)for(let j=0;j<8;j++){
    b.box(16.5+4*i,.071,-341.8+j*4.5,3.97,.109,4.46,
      {kind:'stone',color:[0x897c79,0x9f928b,0x958682][Math.floor(rand()*3)]})
  }
  pavilion(b,block,solid,low)
  // The three linear beds follow the surveyed rows of young trees.
  for(const x of [54.8,70,85.3]){
    block(x,.31,-316.5,11.6,.62,4.2,granite)
    b.box(x,.67,-316.5,11,.16,3.58,{kind:'leaf',color:0x49613b})
    for(const s of both){
      b.box(x,.63,-316.5+s*1.9,11.7,.11,.56,wood)
      for(let i=0;i<(low?8:18);i++){
        const a=x+rand()*10-5,z=-316.5+s*(.8+rand()*.52)
        b.sphere(a,.77,z,.4,.22+rand()*.32,.36,{kind:'leaf',color:i%2?0x81954d:0x637456},5,3)
      }
    }
  }
  for(const x of [54,84]){
    block(x,.32,-337.3,12,.64,3.8,granite)
    b.box(x,.67,-335.67,12,.12,.62,wood)
    for(const s of both){
      const u=x+s*3
      b.rod([u,.6,-337.5],[u,6,-337.5],.23,wood,7,.09)
      for(const t of both){
        b.rod([u,3,-337.5],[u+t*1.39,5,-337.5],.12,wood,6,.07)
        b.sphere(u+t*1.21,5.9,-337.5,2,2.55,2.1,{kind:'leaf',color:t>0?0x66805e:0x879169},8,5)
      }
    }
  }
  block(16,1.17,-330,.9,2.34,13,pitch)
}

// One small vertex buffer for the digital water wall on the Collins edge.
// Nearby movement sends a second ripple through the travelling wave.
export function waterWall(ctx){
  const b=new Batch(),cyan={kind:'light',color:0x56cdfd}
  b.push(15.52,STREET,-330,-turn)
  for(let i=0;i<80;i++)inset(b,(i-39.5)*.155,1,.03,.104,1.55,i%3?cyan:milk)
  b.pop()
  const mesh=b.build(ctx,{name:'City Square digital wall',dynamic:true})
  const pos=mesh.geometry.attributes.position
  const top=Array.from({length:pos.count},(_,i)=>pos.getY(i)>STREET+1)
  mesh.geometry.computeBoundingSphere()
  mesh.geometry.boundingSphere.radius+=1
  ctx.tick(time=>{
    const p=ctx.camera?.position
    mesh.visible=!p||p.distanceTo(mesh.geometry.boundingSphere.center)<(ctx.low?85:160)
    if(!mesh.visible)return
    for(let i=0;i<pos.count;i++)if(top[i]){
      const z=pos.getZ(i)+330
      const d=p?Math.hypot(p.x-16,p.z+330-z):99
      pos.setY(i,STREET+1.35+.4*Math.sin(z*1.23+time*2)+.24*Math.cos(z*3-time*3)+
        .23*Math.max(0,1-d/11)*Math.sin(d*2-time*5))
    }
    pos.needsUpdate=true
  })
}

export const citySquare=[
  {name:'City Square',at:[68,-327],build:square,contains:()=>false,
    mirror:[[31,-325,25,23,9.76,0]]},
  {name:'The Westin Melbourne',at:[62.5,-359],entry:[62.5,-344],build:hotel,
    contains:(x,z)=>x>14&&x<111&&z< -344&&z> -375.35,
    mirror:[[62.5,-359.5,95,31,53,0],[31,-363.5,20,23,59.5,0],[95,-363.5,20,23,59.5,0]]}
]

export function stationBlade(b,ceiling,name='TOWN HALL'){
  b.box(0,4.17,0,12,1.19,.22,pitch)
  for(const s of both)b.rod([s*5.5,4.72,0],[s*5.5,ceiling,0],.06,iron,5)
  lettering(b,name,.7,4.17,.15,.72,milk,Math.min(1,12/name.length))
  inset(b,-4.75,4.17,.15,1.06,1.06,ochre)
  lettering(b,'T',-4.75,4.17,.18,.7,pitch)
}
