// Parliament of Victoria Members' Annexe, 2023 survey 819307.
// The two wings enclose an open court. The northern wing turns twice.
import {CatmullRomCurve3,Vector3} from 'three'
import {inset} from '../world/bridge/landing/relief.js'
import {rng} from '../world/batch.js'
import {surveyTier} from './surveyTier.js'

const rim=[-280.8,-1116.4,-283.2,-1116.4,-283.1,-1112.2,-273.5,-1112.4,
  -273.4,-1111.4,-219.9,-1110.9,-220,-1154.8,-225.3,-1155,-225.3,-1163.8,
  -234.5,-1163.7,-235,-1126,-267.3,-1126.1,-271.6,-1152,-259.4,-1175.3,
  -272.4,-1182.4,-286.5,-1156.3,-282.1,-1153.8,-281.7,-1152.2,-286.9,-1151.1,
  -281.7,-1119.6,-280.9,-1119.6]
const cream={kind:'stone',color:0xe1dccc},path={kind:'stone',color:0xb7ae99}
const zinc={kind:'zinc',color:0x645c54},edge={kind:'iron',color:0x613e32}
const lawn={kind:'leaf',color:0x74844a},lamp={kind:'light',color:0xffca72}
const glass=[0x233347,0x354350,0x465564,0x59737c].map(color=>({kind:'glass',color}))
const shrubs=[0x4d653e,0x849459,0x936440,0x374f3a,0xb2a361].map(color=>({kind:'leaf',color}))

const walk=[[-265,-1174],[-273,-1164],[-279,-1152],[-276,-1139],[-273,-1123],
  [-267,-1118],[-255,-1119],[-242,-1117],[-230,-1119],[-226,-1125],
  [-229,-1140],[-228,-1150],[-230,-1160]]

function planting(b,low){
  const line=new CatmullRomCurve3(walk.map(([x,z])=>new Vector3(x,8.63,z)))
  const random=rng(819307),n=low?54:108
  let prev
  for(let i=0;i<=n;i++){
    const t=i/n,{x,z}=line.getPointAt(t),u=line.getTangentAt(t)
    const point=(d,y)=>[x+u.z*d,y,z-u.x*d]
    const next=[point(-1,8.63),point(1,8.63)]
    if(i)b.quad(prev[0],next[0],next[1],prev[1],path)
    for(const side of [-1,1]){
      const p=point(side*1.04,8.68)
      if(i)b.rod(prev[side<0?2:3],p,.055,edge,4)
      next.push(p)
      const r=.45+random()*.57
      const [a,h,c]=point(side*(1.4+r+random()*1.8),8.61)
      b.sphere(a,h,c,r,r*.76,r*1.24,shrubs[Math.floor(random()*5)],low?4:6,3)
      if(i%(low?4:8)===0)b.rod(point(side*1.12,8.62),point(side*1.12,8.81),.085,lamp,5)
    }
    prev=next
  }
}

function build(b,block,solid,low,interior){
  surveyTier(b,rim,8.6,.05,lawn,(w,angle,p,i)=>{
    inset(b,w/2,4.3,0,w,8.6,cream)
    const count=Math.max(1,Math.round(w/3.9)),bay=w/count
    if(w>2.5)for(let j=0;j<count;j++){
      const x=(j+.5)*bay
      for(const y of [2.15,6.35]){
        inset(b,x,y,.034,bay-.53,3.44,glass[(i+j)%4])
        inset(b,x-.18*bay,y,.05,.083,3.44,zinc)
        if(!low)b.box(x,y-1.7,.19,bay-.5,.11,.35,zinc)
      }
      b.box(x-bay/2,4.32,.18,.22,8.64,.43,cream)
    }
    b.box(w/2,8.53,0,w,.2,.47,zinc)
  })
  // Continuous support along the bent centre line of the garden.
  for(const [x,z,w,d,yaw] of [[-247,-1118.7,54,14.5,0],[-227.5,-1140,14.6,30,0],
    [-230,-1159,9,9,0],[-276.6,-1135.4,15,34,.163],[-273,-1165,14.7,30,-.49],
    [-276,-1116,10,7,0],[-278,-1153,11,7,0]])
    solid(x,4.3,z,w,8.6,d,yaw)
  block(-278.33,11.05,-1114.4,9.6,4.9,4.2,zinc,.02)
  block(-279.25,10.65,-1118,3.2,4.1,3.1,cream)
  planting(b,low)
  b.box(-251,.012,-1141,29,.024,26,lawn)
  for(const x of [-265,-237])b.box(x,.029,-1141,1.9,.02,26,path)
  interior(detail=>{
    const random=rng(1119)
    for(let i=0;i<28;i++){
      for(const side of [-1,1]){
        const x=-251+side*(12.17-random()*.6),z=-1153.2+i*.9
        const r=.54+random()*.45
        detail.sphere(x,.08,z,.66,r*.77,r,shrubs[i%5],low?4:6,3)
        if(i%6===1)detail.rod([x,.24,z],[x,1.06,z],.066,lamp,5)
      }
    }
    for(const x of [-264.8,-237.2]){
      detail.box(x,.18,-1141,.09,.36,26,edge)
      for(const z of [-1151,-1135]){
        detail.rod([x,.1,z],[x,3.1,z],.11,zinc,6,.07)
        detail.sphere(x,3.46,z,1.27,1.64,1.32,shrubs[3],7,4)
      }
    }
    for(let i=0;i<15;i++){
      const x=-263+i*1.8
      detail.box(x,.26,-1129,.12,.47,.7,zinc)
      detail.box(x,.51,-1129,1.8,.13,.65,edge)
    }
  },'court seating')
}

export const annexe={name:'Members Annexe',at:[-251,-1119],build,
  contains:(x,z,h)=>x> -289&&x< -218&&z< -1109&&z> -1184&&[8.6,12.7,13.5].includes(h),
  mirror:[[-251,-1119,61,14,8.6,0],[-227,-1141,14,30,8.6,0],[-276,-1136,15,34,8.6,.163],[-273,-1165,15,30,8.6,-.49]]}
