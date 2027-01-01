// Former Victorian Railways offices, City footprint 818441.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering,slash} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import tiers from './railHotel.json' with {type:'json'}

const levels=new Set(tiers.map(t=>t[0]))
export const railHotelStrip=(x,z,h,yaw)=>x>53&&x<181&&z>880&&z<941&&levels.has(h)&&yaw<0&&yaw>-.003
const stucco={kind:'stone',color:0xb99e83},cream={kind:'stone',color:0xe1ceb1}
const cut={kind:'stone',color:0x887465},slate={kind:'zinc',color:0x484452}
const dark={kind:'iron',color:0x312d37},lamp={kind:'light',color:0xffdf9d}
const glass={kind:'glass',color:0x39384a}

function frontage(b,w,low,street,centre){
  const n=Math.round(w/3.47),d=w/n
  for(const h of [5.3,11.8,18,23.8,29.5]){
    b.box(w/2,h,.09,w,.38,.49,cream)
    inset(b,w/2,h-.31,.112,w,.19,cut)
  }
  for(let j=0;j<n;j++){
    const x=(j+.5)*d
    for(let k=0;k<5;k++){
      const y=[2.65,8.5,14.9,21,26.7][k],a=d*.54,h=k===0?3.55:3.12
      const entry=centre&&j===Math.floor(n/2)&&k===0
      inset(b,x,y,.04,a+.46,h+.51,cream)
      inset(b,x,y,.065,a+.18,h+.23,dark)
      inset(b,x,y,.084,a,h,(j*19+k*7)%13===2?lamp:glass)
      if(entry)inset(b,x,1.32,.13,a,2.64,dark)
      if(low)continue
      inset(b,x,y,.099,.069,h,cut)
      inset(b,x,y+.64,.101,a,.09,cut)
      if(k>0)inset(b,x,y-h/2-.19,.18,a+.66,.18,cream)
      if(street&&k>0&&k<4){
        for(let i=0;i<6;i++){
          const arch=t=>[x+(a/2+.18)*Math.cos(t*Math.PI/6),y+h/2+.12+.52*Math.sin(t*Math.PI/6)]
          slash(b,...arch(i),...arch(i+1),.11,.17,cream)
        }
      }
    }
    if(street||j%3===0)b.box(x-d*.42,17.4,.08,.29,23.64,.36,cream)
  }
  if(centre){
    for(const s of [-1,1]){
      const x=w/2+s*4.5
      b.rod([x,.04,.39],[x,10.94,.39],.43,cream,8)
      b.box(x,11,.41,1.29,.69,1.16,cream)
      slash(b,w/2,29.17,w/2+s*6.12,24.57,.49,.52,cream)
    }
    inset(b,w/2,5.49,.61,11,1.57,dark)
    lettering(b,'GRAND HOTEL',w/2,5.52,.64,.89,lamp)
  }
}

export function railHotel(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  for(const [h,base,ring,...holes] of tiers){
    surveyTier(b,ring,h,.08,slate,(w,angle,p)=>{
      const front=p.y<884&&Math.cos(angle)<-.97
      inset(b,w/2,(base+h)/2,0,w,h-base,h===33?slate:stucco)
      if(h===30&&w>3)frontage(b,w,ctx.low,front,front&&w>23&&w<25)
      else if(h===4.5&&w>3){
        const n=Math.round(w/3.47)
        for(let i=0;i<n;i++)inset(b,w*(i+.5)/n,2.14,.021,w/n*.55,3.73,glass)
      }else if(h>=33&&w>3){
        for(let x=1.44;x<w-.81;x+=3.1){
          inset(b,x,base+(h-base)*.49,.056,1.44,(h-base)*.77,cream)
          inset(b,x,base+(h-base)*.49,.083,1.07,(h-base)*.65,glass)
        }
      }
      inset(b,w/2,h-.18,.093,w,.35,cream)
    },false,holes)
  }
  b.pop()
  b.build(ctx,{name:'Grand Hotel Melbourne'})
}
