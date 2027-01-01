// The council survey predates the replacement Garden Pavilion. Keep its
// slab centre and fit the proposed flared roof between the garden trees.
import {Matrix4} from 'three'
import {rng} from '../world/batch.js'
import {motor} from '../world/street/motors.js'
import {carShape} from '../world/street/motors/car.js'
import {both,brass,glass,iron,lettering,milk} from '../world/bridge/landing/relief.js'
import {elevation,pave} from './grade.js'

const at=[-631.3,339],datum=elevation(...at)
const foot=(x,z)=>elevation(x,z)-datum
const limestone={kind:'stone',color:0xcfbb99},copper={kind:'zinc',color:0x64847e}
const asphalt={kind:'asphalt',color:0x514e5b},paint={kind:'paint',color:0xe0d7be}
const brick={kind:'brick',color:0x984c3b},leaf={kind:'leaf',color:0x586d39}
function surface(b,x,z,w,d,y,style){
  const a=x-w/2,c=x+w/2,l=z-d/2,r=z+d/2,h=y-datum
  pave(b,[[a,h,l],[a,h,r],[c,h,r],[c,h,l]],style)
}

function parking(b,block,solid){
  const random=rng(1872)
  const colors=[0x938d8c,0x213956,0xe3dcd2,0xb03b33,0x373748,0x587077,0xd1c8b9,0x353445]
  surface(b,-631.5,302.5,95,39,.062,asphalt)
  // Two through aisles and a break in each row for the garden approach.
  // End the middle rows before the small surveyed service building.
  for(const z of [286.6,298.6,304.6,316.6]){
    for(const [left,n] of [[-657.5,9],[-628.5,14]]){
      const edge=z===286.6||z===304.6?-1:1
      surface(b,left+n*1.3,z+edge*2.65,n*2.6,.12,.083,paint)
      for(let j=0;j<=n;j++){
        const u=left+j*2.6
        surface(b,u,z,.096,5.4,.083,paint)
        if(j===n||random()<.34)continue
        const x=u+1.3,variant=Math.floor(random()*4)
        const type=random()<.27?'wagon':'sedan',color=colors[Math.floor(random()*colors.length)]
        const y=foot(x,z)+.067
        // Tilt in both axes using the same grade as each parking stripe.
        const dx=(foot(x+1,z)-foot(x-1,z))/2,dz=(foot(x,z+2)-foot(x,z-2))/4
        const m=new Matrix4().makeRotationZ(Math.atan(dx))
        m.multiply(new Matrix4().makeRotationX(-Math.atan(dz)))
        if(random()<.5)m.multiply(new Matrix4().makeRotationY(Math.PI))
        b.push(m.setPosition(x,y,z))
        motor(b,type,color,2,true,variant)
        b.pop()
        const {w,length,roofY}=carShape(type,variant)
        solid(x,y+roofY/2,z,w*2,roofY,length*2)
      }
    }
  }
  // Automated gate islands. Raised boom arms leave both lanes clear.
  for(const [x,z,s] of [[-674,296,-1],[-588,307,1]]){
    const y=foot(x,z)
    block(x,y+.18,z,4.2,.34,1.1,limestone)
    block(x,y+1,z,.74,1.6,.65,iron)
    b.box(x+s*.39,y+1.43,z,.06,.37,.46,milk)
    b.box(x,y+2.84,z,1.64,1.85,.15,0x155b99,Math.PI/2)
    b.push(x,y+2.84,z,s*Math.PI/2)
    lettering(b,'P',0,0,.1,1.28,milk)
    b.pop()
    for(let k=0;k<8;k++)b.box(x-s*1.4,y+.57+k*.45,z,.14,.45,.16,k%2?0xce3d31:paint)
  }
  for(const x of [-659,-631,-589]){
    const z=302,y=foot(x,z)
    block(x,y+3.55,z,.16,7.1,.16,iron)
    b.box(x,y+7.1,z,.42,.23,2.4,iron)
    for(const s of both)b.box(x,y+6.96,z+s*.86,.36,.08,.56,milk)
  }
}

function garden(b,block,solid,low){
  surface(b,-631.5,336,48,26,.084,limestone)
  for(const s of both){
    const x=at[0]+17*s
    surface(b,x,336,10,21,.112,leaf)
    for(const z of [331,341]){
      const y=foot(x,z)
      b.rod([x,y,z],[x,y+5.2,z],.33,0x624633,8,.19)
      solid(x,y+2.6,z,.54,5.2,.54)
      b.sphere(x,y+6,z,3.66,4,3.71,leaf,9,6)
      if(!low)for(const t of both)b.sphere(x+1.96*t,y+5,z+t,2.42,2.74,2.37,0x758344,8,6)
      block(x-s*4.6,y+.36,z,.72,.33,3.25,brass)
      for(const t of both)b.box(x-s*4.6,y+.14,z+t*1.2,.57,.49,.16,iron)
    }
    // The wall returns leave the central footpath and side drives open.
    for(let i=0;i<7;i++){
      const u=at[0]+s*(3.9+3*i),y=foot(u,323)
      block(u,y+.93,323,3,2.12,.42,brick)
      b.box(u,y+2.03,323,3,.15,.53,limestone)
    }
  }
  surface(b,at[0],321,4.6,6,.117,limestone)
}

function pavilion(b,block,solid,low,interior){
  const [x,z]=at
  // Keep the table footprints when the smaller place settings are culled.
  for(const s of both)for(const t of both){
    const u=x+3.1*s,v=z+3.92*t,y=foot(u,v)+.13
    solid(u,y+.36,v,2.86,.92,2.86)
    b.rod([u,y-.09,v],[u,y+.78,v],.18,iron,7)
    b.rod([u,y+.72,v],[u,y+.81,v],1.08,limestone,16)
    b.rod([u,2.89,v],[u,3.87,v],.028,iron,5)
    b.sphere(u,2.79,v,.38,.19,.38,milk,10,5)
  }
  interior(d=>{
    for(const s of both)for(const t of both){
      const u=x+3.1*s,v=z+3.92*t
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3,dx=Math.sin(a),dz=Math.cos(a)
        const y=foot(u+1.34*dx,v+1.34*dz)+.13
        d.push(u+1.34*dx,y,v+1.34*dz,a)
        d.box(0,.46,0,.51,.08,.47,brass)
        d.box(0,.77,.23,.49,.56,.052,brass)
        for(const k of both)d.box(k*.2,.22,0,.045,.45,.36,iron)
        d.pop()
        if(!low){
          const h=foot(u,v)+.96
          d.rod([u+.82*dx,h-.02,v+.82*dz],[u+.82*dx,h,v+.82*dz],.17,0xffeedc,10)
        }
      }
    }
  },'dining')
  surface(b,x,z,15.4,15.4,.132,0xb6a08c)
  block(x,4.01,z,14.6,.32,14.6,copper)
  // Four splayed fascias framing a recessed roof.
  for(let i=0;i<4;i++){
    b.push(x,0,z,i*Math.PI/2)
    b.quad([-7.3,3.85,7.3],[7.3,3.85,7.3],[8,4.36,8],[-8,4.36,8],copper)
    b.quad([-8,4.36,8],[8,4.36,8],[7.3,4.17,7.3],[-7.3,4.17,7.3],iron)
    b.box(0,4.38,8,16,.08,.11,brass)
    b.box(0,3.81,6.73,13.4,.065,.1,milk)
    b.pop()
  }
  for(const s of both){
    for(const t of [-1,0,1]){
      const u=x+6.6*t,v=z+s*6.6,y=foot(u,v)
      block(u,(3.96+y)/2,v,.26,4.16-y,.26,iron)
    }
    // Keep a clear passage between the two arched openings.
    for(let i=0;i<8;i++){
      const u=x-5.775+1.65*i,v=z+s*6.6,y=foot(u,v)
      block(u,(3.8+y)/2,v,1.65,4.04-y,.08,glass)
      b.box(u-.825,1.78,v,.072,4.17,.14,brass)
      if(!low)for(const h of [1,1.14])b.box(u,h,v,1.62,.036,.11,limestone)
    }
    const u=x+s*6.6
    for(const t of both){
      const v=z+4.26*t,y=foot(u,v)
      block(u,(3.86+y)/2,v,.11,4.13-y,4.68,glass)
      for(let j=0;j<3;j++)b.box(u,1.76,z+t*(1.92+j*1.56),.19,4.25,.092,brass)
    }
    for(let j=0;j<16;j++){
      const p=k=>[u,1.92+1.92*Math.sin(k*Math.PI/16),z+1.92*Math.cos(k*Math.PI/16)]
      b.rod(p(j),p(j+1),.092,brass,6)
    }
  }
}

function build(b,block,solid,low,interior){
  parking(b,block,solid)
  garden(b,block,solid,low)
  pavilion(b,block,solid,low,interior)
}
export const mintYard={name:'Mint Garden Pavilion',at,build,
  contains:(x,z,h)=>h===4&&x> -635&&x< -625&&z>334&&z<347,
  mirror:[[-631.3,339,14.6,14.6,4.17,0]]}
