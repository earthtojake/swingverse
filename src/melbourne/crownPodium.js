// The hotel, restaurants and theatres share one stepped podium. The
// carriageway cuts stop at 17.8 m, just below the garden level.
import {grain,rectangles} from '../island/polygon.js'
import {inset} from '../world/bridge/landing/relief.js'
import {kYaw,passageWidth,wayOffset} from './kingsProfile.js'
import {surveyTier} from './surveyTier.js'
import {aviary,roof} from './crownRoof.js'
import tiers from './crown.json' with {type:'json'}

const limestone={kind:'stone',color:0xd7c4a8},sand={kind:'stone',color:0xb89c85}
const bronze={kind:'iron',color:0x594646},brass={kind:'zinc',color:0xd7ae5b}
const slate={kind:'stone',color:0x655d63},ink={kind:'iron',color:0x232636}
const metal={kind:'zinc',color:0xa7a5a6},deck={kind:'stone',color:0xbdb1a2}
const glazing=[0x224552,0x315963,0x214049,0x396b72].map(color=>({kind:'glass',color}))
const bar={kind:'light',color:0xffdc8a,glow:.87}
const co=Math.cos(.225),si=Math.sin(.225)
const centre=(u,v)=>[530+u*co+v*si,604-u*si+v*co]
const mirror=[[-1,-170,52,58,21],[5,-105,68,46,23.7],[8,-52,76,41,25.4],
  [10,1,70,67,19.5],[18,66,62,39,19.5],[3,120,50,53,23.5],
  [3,159,65,26,23.5],[12,200,81,42,24.1],[22,198,18,36,36]]
  .map(([u,v,w,d,h])=>[...centre(u,v),w,d,h,.225])

function whiteman(b,w,i,low){
  const bays=Math.max(3,Math.round(w/3)),pitch=w/bays
  for(const h of [21.66,25.03,28.4]){
    b.box(w/2,h,0,w-.62,1.99,.21,ink)
    for(let j=0;j<bays;j++){
      const x=(j+.5)*pitch
      inset(b,x,h,.12,pitch-.26,1.77,glazing[(i+j)%4])
      if(!low)inset(b,x,h,.14,.074,1.85,brass)
    }
    b.box(w/2,h-1.06,.14,w+.17,.158,.47,brass)
  }
  for(let j=0;j<bays;j+=3)b.box(j*pitch,25,.16,.42,10.42,.46,sand)
  b.box(w/2,30.2,.18,w+.46,.4,.62,limestone)
  b.box(w/2,29.87,.27,w+.45,.18,.42,bronze)
}

function shop(b,w,i,low){
  const n=Math.ceil(w/3.3),bay=w/n
  b.box(w/2,.17,.05,w,.34,.16,slate)
  inset(b,w/2,2.13,.048,w-.27,3.56,ink)
  for(let j=0;j<n;j++){
    const x=(j+.5)*bay
    inset(b,x,2.13,.063,bay-.23,3.47,glazing[(i+j)%4])
    if(low)continue
    inset(b,x,3.24,.084,bay-.17,.095,brass)
    inset(b,x,2.18,.078,.062,3.46,bronze)
    if((i+3*j)%7===0){
      for(const s of [-1,1])b.box(x+s*.13,1.36,.11,.055,.94,.12,brass)
      inset(b,x,3.54,.079,bay-.27,.09,bar)
    }
  }
  b.box(w/2,4.04,.15,w+.066,.34,.41,bronze)
  if(w>6)b.box(w/2,4.12,.36,w-.52,.053,.082,bar)
}

function gallery(b,w,i,bottom,top,river,low){
  const n=Math.max(1,Math.round(w/(river?6.5:5.5))),bay=w/n
  const h=top-bottom,y=(bottom+top)/2
  const rail=river&&bottom>=10&&bottom<15
  for(let j=0;j<n;j++){
    const x=(j+.5)*bay
    const light=(2*i+j)%9===1
    inset(b,x,y,.051,bay-.46,h-.68,ink)
    inset(b,x,y,.063,bay-.78,h-1,glazing[(i+j)%4])
    if(!low){
      for(const t of [-.27,0,.27])inset(b,x+t*(bay-.75),y,.075,.1,h-.83,bronze)
      inset(b,x,top-1.04,.083,bay-.57,.084,light?bar:brass)
    }
    b.box(j*bay+.095,y,.12,.31,h,.39,limestone)
    if(rail){
      b.box(x,bottom+.15,.48,bay-.19,.3,1.23,slate)
      b.box(x,bottom+1.15,1.04,bay-.2,.086,.087,brass)
      for(let k=0;k<4;k++)b.box(x+(k-1.5)*(bay-.28)/3,bottom+.72,1.04,.051,.84,.068,bronze)
    }
  }
  b.box(w/2,top-.19,.13,w+.052,.37,.47,river?limestone:sand)
  b.box(w/2,top-.45,.158,w+.025,.107,.37,river?brass:bronze)
}

function inPassage(x,z){
  const d=(x-365)*Math.sin(kYaw)+(z-634)*Math.cos(kYaw)
  const offset=(x-365)*Math.cos(kYaw)-(z-634)*Math.sin(kYaw)-wayOffset(d)
  return d>145&&d<311&&Math.abs(offset)<passageWidth(d)+.3
}

function wall(b,id,bottom,top,low){
  return (w,angle,p,i)=>{
    const x=p.x+w*.5*Math.cos(angle),z=p.y-w*.5*Math.sin(angle)
    const river=(x-530)*co-(z-604)*si< -8
    const plant=id>=10460&&id<=10466||id===10480||id===10481||id===10482
    const h=top-bottom,y=(top+bottom)/2
    b.box(w/2,y,0,w+.022,h,.067,plant?metal:id===10489?brass:limestone)
    if(id===10479)return whiteman(b,w,i,low)
    if(w<2.3||bottom<19.5&&inPassage(x,z))return
    if(!bottom)return shop(b,w,i,low)
    if(plant){
      b.box(w/2,top-.13,.08,w+.18,.26,.27,slate)
      if(w>4&&h>2){
        inset(b,w/2,y,.05,w-1.2,h-.96,slate)
        for(let j=bottom+.61;j<top-.54;j+=low?.86:.39)
          inset(b,w/2,j,.08,w-1.14,.16,metal)
      }
    }else if(h>=3.8)gallery(b,w,i,bottom,top,river,low)
    else{
      b.box(w/2,top-.14,.076,w+.1,.28,.25,river?slate:sand)
      if(h>1.4)inset(b,w/2,y-.16,.058,w-.4,h-.93,river?glazing[0]:bronze)
    }
  }
}

function collision(solid,ring,bottom,top){
  const yaw=ring.length>20?.225:-grain(ring),c=Math.cos(yaw),s=Math.sin(yaw)
  const boxes=rectangles([ring],yaw,1.25,160)
  for(let j=0;j<boxes.length;j+=4){
    const l=boxes[j],a=boxes[j+1],v=boxes[j+3]
    let r=boxes[j+2]
    // On Whiteman the building line turns across the rectangle grid.
    // Keep both corners behind the edge adjoining council path 1383824.
    if(bottom<15&&r*c+v*s>660&&v*c-l*s>713&&a*c-r*s<791){
      const limit=q=>(669.13-.4984*720.91+(.4984*c-s)*q)/(c+.4984*s)
      r=Math.min(r,limit(a),limit(v))
    }
    if(r-l<.1)continue
    const x=(l+r)/2,z=(a+v)/2
    solid(x*c+z*s,(bottom+top)/2,z*c-x*s,r-l,top-bottom,v-a,yaw)
  }
}

function shell(b,solid,low){
  for(const [key,[base,height,...rings]] of Object.entries(tiers)){
    const id=Number(key)
    if(id===10462){
      aviary(b,solid,low)
      continue
    }
    for(const [i,outline] of rings.entries()){
      // End the upper storey at the spring of the barrel vault.
      const ring=id===10487?[...outline.slice(6),...outline.slice(0,2),...centre(-5.5,128.36)]:outline
      const bottom=i===2?height:base,top=i===2?19.5:height
      const finish=id===10472||id===10479||id===10492?deck:metal
      surveyTier(b,ring,top,.012,finish,wall(b,id,bottom,top,low))
      collision(solid,ring,bottom,top)
    }
  }
}

export const crownPodium={name:'Crown river podium',at:[530,604],contains:()=>false,mirror,
  build(b,block,solid,low){
    shell(b,solid,low)
    b.push(530,0,604,.225)
    roof(b,(u,y,v,w,h,d,yaw=0,slope=0)=>{
      const [x,z]=centre(u,v)
      solid(x,y,z,w,h,d,.225+yaw,0,slope)
    },low)
    b.pop()
  }}
