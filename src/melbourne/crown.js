// River side of council structure 811161. Distances follow the survey
// frontage, with short sections to leave the Kings Bridge opening clear.
import {Batch,STREET,ashlar,dark,lamp,steel,planks} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

const brass={kind:'iron',color:0xb69852}
const pane={kind:'glass',color:0x264455}
const limestone={kind:'stone',color:0xd6be97}
const iron={kind:'iron',color:0x2a2930}
const glow={kind:'light',color:0xffde91}
// Centres of the eight caps near 12 m AHD in the 2018 City cloud.
// The river wall steps in and out relative to the straight line of fire.
const stations=[[440.25,423.35],[455.38,489.03],[466.79,538.61],[475.71,579.51],
  [487.23,628.29],[503.66,702.41],[515.39,751.51],[522.7,784.44]]

function arcade(b,ctx,x,z,yaw,length,sign){
  b.push(x,STREET,z,yaw-Math.PI/2)
  const bays=Math.round(length/5),w=length/bays
  b.box(0,4.8,-3,length,9.6,6,pane)
  ctx.solid(x+3*Math.cos(yaw),STREET+4.8,z-3*Math.sin(yaw),6,9.6,length,{yaw,tag:'arcade'})
  for(let i=0;i<=bays;i++){
    const u=w*i-length/2
    b.box(u,4.8,.08,.36,9.6,.36,limestone)
    if(i===bays)continue
    const mid=u+w/2
    for(const d of [-1,0,1])b.box(mid+d*w/4,4.7,.06,.098,9.4,.12,brass)
    b.box(mid,3.55,.13,w,.19,.16,iron)
    b.box(mid,4.28,1.36,w-.12,.22,3.05,i%4?dark:brass)
    b.box(mid,4.14,2.8,w-.24,.08,.1,lamp)
    b.box(mid,5.33,2.75,w,.085,.09,brass)
    for(let j=-2;j<=2;j++)b.box(mid+j*w/5,4.9,2.75,.048,.86,.05,iron)
    if(!ctx.low){
      b.box(mid,6.55,.1,1.8,.09,.08,lamp)
      for(const s of [-1,1]){
        b.rod([mid+s*1.8,4.4,2.7],[mid+s*1.8,6.1,.08],.04,steel,4)
        b.box(mid+s*.13,1.31,.17,.055,.78,.14,brass)
      }
    }
  }
  b.box(0,9.7,-.4,length+.6,.52,2,limestone)
  b.box(0,9.32,.28,length,.08,.14,lamp)
  if(sign){
    b.box(0,8.03,.42,17,2.34,.45,iron)
    lettering(b,sign,0,8.03,.68,1.17,glow)
  }
  b.pop()
}

function beacon(b,ctx,x,z,yaw){
  b.push(x,STREET,z,yaw)
  b.box(0,.27,0,3.1,.54,3.1,ashlar)
  b.box(0,4.63,0,2.08,8.36,2.08,iron)
  for(let j=0;j<4;j++){
    b.push(0,0,0,j*Math.PI/2)
    for(const s of [-1,1]){
      b.box(s*.96,4.6,1.09,.16,8.36,.17,brass)
      b.box(s*.71,4.6,1.07,.042,7.66,.065,lamp)
    }
    for(let k=0;k<9;k++)b.box(0,6.2+k*.24,1.09,1.24,.1,.12,steel)
    b.pop()
  }
  for(const y of [.65,5.7,8.74])b.box(0,y,0,2.45,.21,2.45,brass)
  b.box(0,8.98,0,2.8,.29,2.8,dark)
  ctx.solid(x,STREET+4.56,z,2.45,9.12,2.45,{yaw,tag:'beacon'})
  b.pop()
}

// A short bright jet feeds an expanding plume. The tip keeps rising
// after the base breaks away. Everything shares one dynamic mesh.
function show(ctx,sites){
  const b=new Batch()
  const shades=[0xff5115,0xff9523,0xffcf52,0xfff0a5]
  const lobes=[]
  for(const [i,[x,z]] of sites.entries()){
    for(let j=0;j<(ctx.low?6:11);j++){
      const angle=j*2.4+i,core=j<2
      b.sphere(0,0,0,1,1,1,{kind:'light',color:shades[core?3-j:j%3]},6,6)
      lobes.push({x,z,i,j,core,dx:Math.cos(angle),dz:Math.sin(angle)})
    }
  }
  const mesh=b.build(ctx,{name:'Crown evening display',dynamic:true,shadow:false})
  const p=mesh.geometry.attributes.position,source=p.array.slice(),stride=p.count/lobes.length
  // Local unit spheres are relocated each frame, so their original bounds
  // cannot be used for frustum culling.
  mesh.frustumCulled=false
  mesh.visible=false
  ctx.tick(t=>{
    const time=t%36
    mesh.visible=(ctx.u.dusk?.value??0)>.5&&time<6.6
    if(!mesh.visible)return
    for(let k=0;k<lobes.length;k++){
      const {x,z,i,j,core,dx,dz}=lobes[k]
      const start=i*.42+j*.024
      const u=Math.min(1,Math.max(0,(time-start)/2.9))
      const r=u===1?0:Math.sin(u*Math.PI)**.7
      const gust=Math.sin(u*15+j*1.7+i)
      const spread=r*(core?.18:1.18+.28*gust)
      const size=r*(core?1.25:1.03+.16*(j%3))
      const foot=STREET+9.15+Math.max(0,u-.76)*32
      const base=foot+(core?0:r*(1.5+.72*(j%4)))
      const height=r*(core?7.9-j*1.54:5.9+.47*(j%5)+1.3*gust)
      for(let v=k*stride;v<(k+1)*stride;v++){
        const t=(source[3*v+1]+1)/2
        const radius=size*(core?.6+t:1.88-1.45*t)
        const reach=spread*t*(2.95-2*t)+gust*r*t*t*.78
        p.setXYZ(v,x+dx*reach+radius*source[3*v],base+height*t,
          z+dz*reach+u*t*r*1.64+radius*source[3*v+2])
      }
    }
    p.needsUpdate=true
  })
}

export function crownPromenade(ctx,bank){
  const b=new Batch()
  for(const [z,offset,length,sign] of [[445,22,55,'CROWN'],[509,21,66,'CROWN TOWERS'],
    [570,24,48],[616,26,39],[746,20,70],[805,21,47,'CROWN']]){
    arcade(b,ctx,bank(z,1)+offset,z,.22,length,sign)
  }
  for(const [x,z] of stations){
    beacon(b,ctx,x,z,.22)
    if(z>625)continue // Palms, lawns and curved seating on the west quay.
    for(const side of [-1,1]){
      b.push(x,STREET,z,.22)
      b.box(0,.29,side*5.2,1.36,.58,4.5,ashlar)
      b.box(-.82,.47,side*5.2,.67,.14,4.4,planks)
      for(let j=-2;j<=2;j++)b.sphere(0,.9,side*5.2+j*.87,.62,.57,.68,0x46654b,6,4)
      b.pop()
    }
  }
  b.build(ctx,{name:'Crown river terraces'})
  show(ctx,stations)
}
