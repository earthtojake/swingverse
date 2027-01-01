// Crown Metropol, City structure 813488. Both lower terraces have a
// surveyed inner court. Preserve its walls as well as the street edges.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import tiers from './metropol.json' with {type:'json'}

const levels=new Set(tiers.map(([h])=>h))
export const metropolStrip=(x,z,h,yaw)=>x>697&&x<917&&z>664&&z<848&&levels.has(h)&&
  (h!==8||yaw===.3025)
const dark={kind:'iron',color:0x242531},zinc={kind:'zinc',color:0x888889}
const silver={kind:'iron',color:0xc3c5cc},slate={kind:'stone',color:0x58505a}
const roof={kind:'stone',color:0x857e80},bronze={kind:'iron',color:0x977762}
const warm={kind:'light',color:0xffdc99},light={kind:'light',color:0xffefcc}
const blue={kind:'glass',color:0x1d2737},screen={kind:'glass',color:0x445168}
const panes=[0x455573,0x2b384d,0x374459,0x576175].map(color=>({kind:'glass',color}))

function curtain(b,w,seed,low){
  inset(b,w/2,59.75,0,w,69.5,blue)
  const n=Math.max(1,Math.round(w/3.36)),dx=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*dx
    inset(b,x,58.52,.032,dx*.94,64.82,panes[(i+seed)%4])
    inset(b,x,92.87,.038,dx*.94,2.75,screen)
    if(!low){
      inset(b,x,58.52,.068,.079,64.88,dark)
      for(let k=0;k<20;k++){
        const hash=(seed*23+i*733+k*127+k*i*41)%97
        if(hash>32)continue
        const y=27.28+k*3.21
        inset(b,x+dx*(hash%2?-.24:.24),y,.056,dx*.397,2,hash<7?warm:screen)
      }
    }
    if(i%2===0)b.box(i*dx,59.7,.044,.175,69.4,.17,dark)
  }
  for(let i=0;i<21;i++)inset(b,w/2,26.07+i*3.21,.079,w,.43,dark)
  for(const y of [25.38,90.96,94.23])inset(b,w/2,y,.102,w,.49,silver)
  inset(b,w/2,93.78,.103,w,.13,light)
}

function podium(b,w,base,h,low,street){
  const body=h===8?blue:h===15.5?screen:h===22?slate:dark
  inset(b,w/2,(base+h)/2,0,w,h-base,body)
  if(w<.78)return
  if(h===8){
    const n=Math.max(1,Math.round(w/3.6)),dx=w/n
    for(let i=0;i<n;i++){
      const x=dx*(i+.5)
      inset(b,x,3.55,.042,dx-.12,6.88,i%4===0?screen:blue)
      inset(b,x,4.24,.069,dx,.077,silver)
      if(!low)inset(b,i*dx,3.64,.084,.093,7.26,bronze)
    }
    inset(b,w/2,7.15,.085,w,.09,light)
    if(street&&w>42)lettering(b,'CROWN METROPOL',w/2,5.85,.137,1.19,light)
  }else if(h===15.5){
    for(let k=0;k<3;k++)inset(b,w/2,8.8+k*2.25,.038,w,.23,bronze)
    if(!low)for(let u=.43;u<w;u+=1.38)inset(b,u,11.63,.057,.136,7.13,silver)
  }else if(h===22){
    for(let k=0;k<2;k++)inset(b,w/2,17.17+k*2.76,.061,w,1.97,dark)
    for(let u=.2;u<w;u+=4.6)inset(b,u,18.76,.082,.27,6.49,zinc)
  }else if(h===99){
    for(let i=0;i<6;i++)inset(b,w/2,94.87+i*.73,.042,w,.22,zinc)
  }
  inset(b,w/2,h-.22,.092,w,.43,silver)
}

export function metropol(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  for(const [h,base,ring,...holes] of tiers){
    surveyTier(b,ring,h,h===94.5?.09:.19,h===99?zinc:roof,(w,angle,p,i)=>{
      if(h===94.5)curtain(b,w,i,ctx.low)
      else podium(b,w,base,h,ctx.low,p.y>845)
    },false,holes)
  }
  b.pop()
  b.build(ctx,{name:'Crown Metropol'})
}
