// 120 Collins Street, structure 814763. The footprint survey stops
// at the cruciform plant enclosure beneath the central antenna.
import {Batch,STREET} from '../island/water/kit.js'
import {inset} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import survey from './collins120.json' with {type:'json'}

export const datum120=elevation(-83,-606)
const heights=new Set(survey.map(([h])=>h))
export const strip120=(x,z,h)=>x> -112&&x< -17&&z> -624&&z< -543&&heights.has(h)
const granite={kind:'stone',color:0xb29683},cream={kind:'stone',color:0xe2c5a0}
const shadow={kind:'stone',color:0x725648},roof={kind:'tar',color:0x534956}
const iron={kind:'iron',color:0x37313a},steel={kind:'zinc',color:0xada9ab}
const light={kind:'light',color:0xffd993},red={kind:'light',color:0xff4527}
const panes=[0x1c2333,0x32374a,0x474956,0x605c60].map(color=>({kind:'glass',color}))

function facade(b,w,base,h,low){
  const height=h-base,mid=(base+h)/2
  const n=Math.max(1,Math.round(w/3.22)),unit=w/n
  const floors=Math.max(1,Math.round(height/3.75)),step=height/floors
  const plant=h===88.4||h===217.1||h===45.2
  inset(b,w/2,mid,0,w,height,granite)
  if(w<1.55)return
  for(let i=0;i<n;i++){
    const x=(i+.5)*unit,inner=w>26&&Math.abs(x-w/2)<w*.274
    const span=unit*(inner?.91:.69)
    inset(b,x,mid,.021,span,height,plant?iron:panes[(i+Math.round(h))%3])
    if(inner||plant){
      inset(b,x-unit/2,mid,.048,.23,height,cream)
      if(!low)inset(b,x,mid,.035,.073,height,steel)
    }
    if(!low&&!plant&&height>12){
      const y=base+(1+(i*7+4)%Math.max(1,floors-2))*step
      inset(b,x,y+step*.5,.029,span,step,panes[3])
    }
  }
  for(let k=1;k<=floors;k++){
    const y=base+k*step
    inset(b,w/2,y-.47,.052,w,.94,granite)
    if(w>26)inset(b,w/2,y-.47,.061,w*.55,.63,steel)
    if(!low)inset(b,w/2,y-.93,.064,w,.13,shadow)
  }
  inset(b,w/2,h-.18,.071,w,.36,cream)
  if(h>=196)inset(b,w/2,h-.39,.078,w,.085,light)
}

function mast(ctx,b,y){
  const x=-83.45,z=-605.75
  b.push(x,0,z,0)
  b.box(0,218.55,0,6,2.9,6,iron)
  ctx.solid(x,y+218.55,z,6,2.9,6)
  for(let i=0;i<4;i++){
    b.push(0,0,0,i*Math.PI/2)
    for(let j=0;j<7;j++){
      const a=2.76-j*.31,c=a-.31,t=220+4*j
      b.rod([-a,t,a],[-c,t+4,c],.14,steel,6)
      b.rod([-a,t,a],[a,t,a],.1,iron,5)
      if(!ctx.low){
        b.rod([-a,t,a],[c,t+4,c],.075,steel,4)
        b.rod([a,t,a],[-c,t+4,c],.075,steel,4)
      }
    }
    b.pop()
  }
  for(const [a,c,r] of [[220,248,.57],[248,257,.43],[257,265,.21]]){
    b.rod([0,a,0],[0,c,0],r,steel,8)
    ctx.solid(x,y+(a+c)/2,z,2*r,c-a,2*r)
  }
  for(const h of [228,240,248]){
    b.box(0,h,0,4.1,.34,4.1,iron)
    ctx.solid(x,y+h,z,4.1,.34,4.1)
  }
  b.sphere(0,264.73,0,.27,.27,.27,red,7,4)
  b.pop()
}

export function collins120(ctx){
  const b=new Batch(),y=STREET+datum120
  b.push(0,y,0)
  for(const [h,bottom,ring] of survey){
    const base=bottom===13.5?-2:bottom||-2
    surveyTier(b,ring,h,.12,roof,w=>facade(b,w,base,h,ctx.low))
  }
  mast(ctx,b,y)
  b.pop()
  b.build(ctx,{name:'120 Collins Street'})
}
