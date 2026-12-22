// Collins Place, 35 and 55 Collins Street. Keep the stepped hotel
// outline and its two recessed service walls from structure 813793.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import tiers from './collinsPlace.json' with {type:'json'}

export const placeDatum=elevation(11,-837)
const heights=new Set(tiers.map(([h])=>h))
export const placeStrip=(x,z,h)=>x>10&&x<106&&z> -917&&z< -775&&heights.has(h)

const stone={kind:'stone',color:0xd4be9e},sill={kind:'stone',color:0xf2ddba}
const bronze={kind:'iron',color:0x493b39},roof={kind:'tar',color:0x594f50}
const shade={kind:'stone',color:0x917765},lit={kind:'light',color:0xffdb9c}
const panes=[0x25303f,0x374253,0x536275,0x706d69].map(color=>({kind:'glass',color}))

function tower(b,w,start,top,low){
  const hotel=top===180.5,mid=(top+start)/2
  inset(b,w/2,mid,0,w,top-start,stone)
  if(w<2)return
  // The short returns between the two wings are blind stone cores.
  if(hotel&&w>8&&w<10){
    for(let x=1;x<w;x+=1.5)inset(b,x,mid,.02,.048,top-start,shade)
    return
  }
  const bays=Math.max(1,Math.round(w/3.12)),dx=w/bays
  const rows=hotel?43:35,dy=(top-start)/rows
  for(let i=0;i<bays;i++){
    const x=dx*(i+.5)
    inset(b,x,mid,.02,dx*.81,top-start,panes[(i*5+1)%3])
    if(!low){
      for(let j=0;j<rows;j++){
        if((i*17+j*7)%11>2)continue
        inset(b,x,start+(j+.5)*dy,.033,dx*.81,dy,panes[(i+j*3)%4])
      }
      inset(b,x,mid,.044,.068,top-start,bronze)
      inset(b,x-dx*.408,mid,.05,.105,top-start,shade)
    }
    if(hotel){
      // Narrow vertical strips on the upper hotel floors.
      for(const s of [-1,1])inset(b,x+s*dx*.26,top-6*dy,.057,.21,12*dy,stone)
    }
  }
  for(let j=0;j<=rows;j++){
    const y=start+j*dy,band=hotel&&j>rows-12?.64:1.18
    const centre=y+(j===0?band/4:j===rows?-band/4:0)
    inset(b,w/2,centre,.064,w,j===0||j===rows?band/2:band,stone)
    if(j<rows)inset(b,w/2,y+band/2,.079,w,.13,sill)
    if(!low&&j>0)inset(b,w/2,y-band/2,.078,w,.14,shade)
  }
}

function podium(b,w,start,h){
  inset(b,w/2,(start+h)/2,0,w,h-start,stone)
  if(w<2)return
  const n=Math.ceil(w/4.6),dx=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*dx
    if(h===12.5){
      inset(b,x,.5,.025,dx*.89,15,panes[i%3])
      inset(b,x,3.5,.048,.1,9,bronze)
      inset(b,x,5,.052,dx*.9,.18,bronze)
    }else inset(b,x,18,.032,dx*.72,7,panes[i%3])
    inset(b,x-dx/2,(start+h)/2,.06,.067,h-start,shade)
  }
  inset(b,w/2,h-.22,.073,w,.44,sill)
}

export function collinsPlace(ctx){
  const b=new Batch()
  b.push(0,STREET+placeDatum,0)
  for(const [h,base,ring] of tiers){
    surveyTier(b,ring,h,.08,roof,w=>{
      if(h<24)podium(b,w,base||-7,h)
      else if(h===157||h===180.5)tower(b,w,base||23.5,h,ctx.low)
      else{
        inset(b,w/2,(h+base)/2,0,w,h-base,shade)
        for(let y=base+.4;y<h-.2;y+=.42)inset(b,w/2,y,.05,w,.21,bronze)
      }
    })
  }
  b.push(11.15,0,-837,-Math.PI/2-.0066)
  b.box(0,7.2,.55,24,1.2,1.8,bronze)
  lettering(b,'COLLINS PLACE',0,7.2,1.48,.84,lit)
  for(let x=-10;x<=10;x+=4)b.box(x,6.55,1.1,2.75,.08,.17,lit)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Collins Place'})
}
