// City structure 900868 on the tennis court axes. The stair and the
// Central Terrace line up with the diagonal path on the precinct map.
import {parkPoint,parkYaw} from './parkWalks.js'
import {surveyTier} from './surveyTier.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
const stone={kind:'stone',color:0xccc7bc},panel={kind:'zinc',color:0xe7e3dd}
const frame={kind:'iron',color:0x363842},glass={kind:'glass',color:0x3c5061}
const pale={kind:'zinc',color:0xb8b7ad},roof={kind:'tar',color:0x6f6d72}
const light={kind:'light',color:0xffedc6}
const lower=[-75,-159,-118,-159,-118,-132,-149.4,-76.8,-144,-72.4,-57,-72.1,-56.7,-163.5]
const upper=[-75,-159,-118,-159,-118,-114,-126.4,-114,-126.5,-72.3,-57,-72.1,-56.7,-163.5]
const angle=parkYaw+Math.PI/4
export const stairFoot=parkPoint(-94,-43)
export function terracePoint(d,u=0){
  return [stairFoot[0]+d*Math.cos(angle)+u*Math.sin(angle),stairFoot[1]-d*Math.sin(angle)+u*Math.cos(angle)]
}

function terrace(b,solid){
  b.push(stairFoot[0],0,stairFoot[1],angle)
  function block(a,c,u,w,h,material){
    const d=(a+c)/2,[x,z]=terracePoint(d,u)
    b.box(d,h/2,u,c-a,h,w,material)
    solid(x,h/2,z,c-a,h,w,angle)
  }
  // 32 risers, with a flat landing between the two flights.
  for(let i=0;i<32;i++){
    const a=i*.55+(i>=16?2.4:0),h=(i+1)*5.4/32
    block(a,a+.55,0,14,h,stone)
    b.box(a+.05,h+.008,0,.098,.016,14,i%16===0?frame:pale)
    if(i===15)block(8.8,11.2,0,14,2.7,stone)
  }
  // Step the rear edge into the skew wall. The exposed front is straight.
  for(let j=-7;j<7;j++)block(20,42+j,j+.5,1,5.4,pale)
  for(const u of [-6.9,-2.35,2.35,6.9]){
    for(const [a,c,y,t] of [[0,8.8,0,2.7],[8.8,11.2,2.7,2.7],[11.2,20,2.7,5.4]]){
      for(const h of [.62,1])b.rod([a,h+y,u],[c,h+t,u],.052,frame,6)
      const count=Math.ceil((c-a)/2.3)
      for(let i=0;i<count;i++){
        const x=a+(c-a)*i/count,v=y+(t-y)*i/count
        b.rod([x,v,u],[x,v+1,u],.05,frame,6)
      }
    }
    b.rod([20,5.4,u],[20,6.4,u],.05,frame,6)
    if(Math.abs(u)>6){
      const length=41+u
      const [x,z]=terracePoint((length+20)/2,u)
      solid(x,5.91,z,length-20,1.02,.11,angle)
      b.rod([20,6.4,u],[length,6.4,u],.057,frame,6)
      for(let d=21;d<length;d+=2)b.rod([d,5.4,u],[d,6.4,u],.05,frame,5)
    }
  }
  b.pop()
}

function build(b,block,solid,low){
  b.push(1000,0,-1060,parkYaw)
  const grass={kind:'leaf',color:0x76a44a},bark={kind:'wood',color:0x896747}
  // Precinct plan planting wedges frame the path and stair forecourt.
  b.quad([-145,.023,-71],[-145,.023,-39],[-61,.023,-39],[-61,.023,-71],stone)
  for(const patch of [[-145,-39,-141,-35,-126,-44,-119,-45,-105,-40,-106,-58,-118,-58],
    [-89,-35,-84,-13,-78,-25,-81,-35]])
    surveyTier(b,patch,.065,.01,grass,()=>{})
  for(const [x,z] of [[-139,-41],[-121,-49],[-110,-47],[-85,-25]]){
    b.rod([x,0,z],[x,5,z],.18,bark,7,.105)
    b.sphere(x,5,z,2.32,2.7,2.24,grass,low?5:8,5)
    const [a,c]=parkPoint(x,z)
    solid(a,2.45,c,.32,4.9,.32,parkYaw)
  }
  for(const [u,v] of [[-132,-67],[-101,-54],[-88,-33]]){
    b.rod([u,0,v],[u,9,v],.12,frame,6,.08)
    const [a,c]=parkPoint(u,v)
    solid(a,4.5,c,.2,9,.2,parkYaw)
    for(const side of [-1,1]){
      b.box(u+side*.53,8.61,v,.98,.14,.44,frame)
      b.box(u+side*.53,8.51,v,.86,.07,.34,light)
    }
  }
  for(const [rim,base,top] of [[lower,0,5.4],[lower,5.4,6.2],[lower,6.2,7.8],[upper,7.8,16.1]]){
    surveyTier(b,rim,top,.1,roof,(w,angle,p)=>{
      const h=top-base,mid=(base+top)/2
      const glazed=base===0||base===7.8&&p.y> -73
      inset(b,w/2,mid,0,w,h,glazed?glass:panel)
      const count=Math.ceil(w/(low?4.2:2.4))
      for(let j=0;j<count;j++)inset(b,w*j/count,mid,.03,.096,h,glazed?frame:pale)
      if(glazed)inset(b,w/2,base+3.5,.054,w,.13,frame)
      if(top===16.1)inset(b,w/2,15.87,.085,w,.44,panel)
    })
  }
  // NH Architecture's pale return, deep soffit and recessed entry.
  b.box(-114.5,11.95,-71.96,24,8.3,.67,stone)
  b.box(-79.6,15.11,-71.96,45.5,1.98,.67,stone)
  for(let j=1;j<8;j++)b.box(-126.5+j*3,11.95,-71.608,.044,8.28,.035,pale)
  lettering(b,'CENTREPIECE',-115,13.72,-71.58,1.46,frame)
  b.box(-91,7.62,-71.49,23,.38,1.77,pale)
  b.box(-91,7.39,-70.77,21,.09,.14,light)
  for(let j=0;j<6;j++){
    const u=-78+j*3.3
    b.box(u,7.54,-72,3.23,4.2,.35,glass)
    b.box(u,7.54,-71.79,.077,4.2,.08,frame)
    b.box(u+1.62,7.54,-71.79,.11,4.2,.08,frame)
    for(const s of [-1,1])b.box(u+s*.2,6.61,-71.67,.06,1.12,.1,pale)
    b.box(u,8.21,-71.73,3.23,.088,.09,pale)
  }
  b.box(-69.75,9.82,-71.06,20.18,.26,2.48,frame)
  const [doorX,doorZ]=parkPoint(-69.75,-71.06)
  solid(doorX,9.82,doorZ,20.18,.26,2.48,parkYaw)
  b.box(-69.75,9.65,-70.03,19.87,.08,.12,light)
  b.box(-69.75,9.1,-71.68,10,1,.12,frame)
  lettering(b,'CENTREPIECE',-69.75,9.09,-71.59,.62,panel)
  b.pop()
  terrace(b,solid)
}

export const centrepiece={name:'Centrepiece',at:parkPoint(-91,-74),build,
  contains:()=>false,mirror:[]}
export const centreStrip=(x,z,h)=>x>900&&x<1030&&z< -1145&&z> -1280&&[5.4,6.2,7.8,16.1].includes(h)
