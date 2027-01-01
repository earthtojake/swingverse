// The Spencer Street river hotel. The surveyed horseshoe has a low
// recessed lobby, two wings of rooms and a projecting stair drum.
import {rectangles} from '../island/polygon.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import hotel from './crowne.json' with {type:'json'}

const stone={kind:'stone',color:0xc89582},rim={kind:'stone',color:0xe2b194}
const bronze={kind:'iron',color:0x765050},rail={kind:'zinc',color:0xd5c0ac}
const ink={kind:'iron',color:0x232137},roof={kind:'zinc',color:0x726471}
const windows=[0x243c5a,0x314965,0x3c5371,0x465770].map(color=>({kind:'glass',color}))
const lights=[0xffab63,0xffdf9d,0xee965d].map(color=>({kind:'light',color,glow:.63}))
const white={kind:'light',color:0xfff9da,glow:1.13}
const pool={kind:'glass',color:0x39a9bf},tile={kind:'ceramic',color:0x8bdfdb}

// Both podium outlines in the survey include the overhang. Retain the
// lift core and end walls while setting the glazed bays behind the piers.
function recess(points){
  const ring=points.slice()
  for(let i=0;i<ring.length;i+=2){
    const x=ring[i],z=ring[i+1],u=x-393.36,v=z-924.22,r=Math.hypot(u,v)
    if(x<387||Math.abs(v)<8.35||r<39||r>41.5)continue
    const offset=(r-37)*Math.min(1,(x-387)/4)/r
    ring[i]-=offset*u
    ring[i+1]-=offset*v
  }
  return ring
}

function shell(b,solid,low){
  for(const [key,[base,top,outline]] of Object.entries(hotel.tiers)){
    const id=Number(key),lobby=id===27||id===30
    const ring=lobby?recess(outline):outline
    // Fill the unsurveyed shaft below the inner rooftop plant room.
    const bottom=id===36?4.5:base,h=top-bottom
    surveyTier(b,ring,top,.035,id===230?rim:roof,(w,angle,p,i)=>{
      const glass=lobby&&p.x>388&&Math.abs(p.y-924)>7.7
      b.box(w/2,bottom+h/2,0,w+.014,h,.05,glass?windows[i%4]:stone)
      if(glass){
        const count=Math.ceil(w/2.25),span=w/count
        for(let j=0;j<count;j++){
          const lit=(j+2*i+id)%5<=1,x=(j+.5)*span
          if(lit)inset(b,x,bottom+h*.56,.034,span-.08,h*.68,lights[i%3])
          b.box(j*span,bottom+h/2,.06,.088,h,.16,bronze)
          if(!low&&lit)inset(b,x-span*.24,bottom+h*.56,.048,span*.13,h*.68,rim)
        }
        for(const dy of [.17,h*.79,h-.11])b.box(w/2,bottom+dy,.07,w+.04,.14,.16,bronze)
      }
      if(id===29||id===28||id===33||id===30)
        b.box(w/2,top-.11,.066,w+.07,.22,.16,id===30?bronze:rim)
    })
    if(id===29)surveyTier(b,ring,bottom,.035,bronze,undefined,true)
    // Keep the two courts open, including the narrow service terraces.
    const boxes=rectangles([ring],0,1.1,150)
    for(let i=0;i<boxes.length;i+=4){
      const [x,z,u,v]=boxes.slice(i,i+4)
      solid((x+u)/2,bottom+h/2,(z+v)/2,u-x,h,v-z)
    }
  }
}

function room(b,x,y,z,w,h,seed,low){
  const lit=seed%11<4
  inset(b,x,y,z,w,h,ink)
  inset(b,x,y,z+.018,w-.21,h-.21,lit?lights[seed%3]:windows[seed%4])
  if(!low){
    if(lit)inset(b,x+(seed%2?1:-1)*w*.3,y,z+.027,w*.18,h-.21,rim)
    inset(b,x-w*.17,y,z+.035,.062,h,bronze)
    inset(b,x,y-h/2,z+.037,w+.06,.071,rim)
  }
}

function bays(b,block,low){
  for(const [n,points] of hotel.wings.entries()){
    const court=n===2
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[u,v]=points[j]
      const w=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x)
      const cx=(x+u)/2,cz=(z+v)/2
      const pier=!court&&j%2
      if(pier){
        const px=cx-Math.sin(a)*.86,pz=cz-Math.cos(a)*.86
        block(px,5.3,pz,.88,10.6,.86,rim,a)
      }
      b.push(cx,0,cz,a)
      if(pier){
        b.box(0,.38,-.86,1.03,.76,1.03,bronze)
        b.box(0,10.25,-.86,1.05,.55,1.08,stone)
        if(!low){
          b.box(0,10.48,-2.05,2.7,.055,.21,lights[1])
          b.box(0,2.73,-.39,.28,.91,.09,bronze)
          b.box(0,2.73,-.33,.162,.77,.05,lights[1])
        }
      }
      const offset=court?.093:.162
      for(let k=0;k<=10;k++){
        const y=11.98+3*k,seed=(k*89+j*43+n*67+j*j*k+k*k*13)%137
        const vent=!k&&!court&&(n===0?j<=4:j>=11)
        if(vent)inset(b,0,y,offset,2.86,.24,bronze)
        else room(b,0,y,offset,2.7,k===0?1.43:1.87,seed,low)
        if(!low)inset(b,0,y+1.14,offset-.019,w,.034,bronze)
      }
      if(!low)b.box(-w/2,26.73,.018,.045,32.1,.09,bronze)
      // Individual letters follow three successive chords of each wing.
      if(!court){
        const group=j-(n===0?8:5)
        if(group>=0&&group<3)for(let k=0;k<4;k++){
          const ch='CROWNE PLAZA'[group*4+k]
          if(ch!==' ')lettering(b,ch,(k-1.5)*w/4,43.47,.21,1.035,white)
        }
      }
      b.pop()
    }
  }
  // The two notches at the river side carry a continuous stair light
  // well. Keep the centre of the drum opaque all the way to the roof.
  for(const side of [-1,1]){
    b.push(436.58,0,924.17+side*4.44,Math.PI/2-side*.93)
    b.box(0,28.4,.07,3.51,43.8,.26,bronze)
    for(let j=0;j<14;j++)room(b,0,8.72+3.05*j,.239,3.26,2.36,19*j+1,low)
    b.box(0,3.3,.08,3.22,6.6,.23,windows[0])
    b.pop()
  }
}

function terrace(b,low){
  // D-shaped pool on the inside of the crescent, bounded by the two
  // surveyed roof steps. Water is a shallow roof finish, not the river.
  const points=[]
  for(let j=0;j<=18;j++){
    const a=j*Math.PI/18
    points.push(404.45+6.48*Math.sin(a),924.16-7.02*Math.cos(a))
  }
  surveyTier(b,points,18.04,.01,pool,(w)=>{
    b.box(w/2,18.047,0,w+.056,.094,.24,tile)
  })
  if(low)return
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const x=397.67+i*1.62
    b.push(x,18,924.16+side*(13.9-.6*i),side<0?Math.PI:0)
    b.box(0,.24,0,.88,.34,2.1,rail)
    b.beam([0,.39,.41],[0,.83,1.02],.86,.13,stone)
    b.box(0,.438,-.27,.83,.1,1.34,rim)
    b.pop()
  }
}

const mirror=[[433,924.2,13,13,51.1,0],[391,924,28,41,20.1,0]]
for(const wing of hotel.wings.slice(0,2))for(let j=2;j<wing.length;j+=2){
  const [x,z]=wing[j-2],[u,v]=wing[j],a=-Math.atan2(v-z,u-x)
  mirror.push([(x+u)/2-7*Math.sin(a),(z+v)/2-7*Math.cos(a),8.6,14,44.2,a])
}

export const crowne={name:'Crowne Plaza Melbourne',at:[433.16,924.19],
  contains:()=>false,mirror,
  build(b,block,solid,low){
    shell(b,solid,low)
    bays(b,block,low)
    terrace(b,low)
  }}
