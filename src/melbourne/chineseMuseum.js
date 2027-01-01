// Council structure 813140. The lane rises across the frontage, so set
// the warehouse datum at the doorway and bury the footing on both sides.
import {both,iron,brass,glass,inset,lettering,slash,pitch,milk} from '../world/bridge/landing/relief.js'
import {elevation} from './grade.js'
import {rect,bands} from '../island/landmarks/kit.js'

const brick={kind:'brick',color:0xa55240},cream={kind:'brick',color:0xf1deb0}
const frame={kind:'paint',color:0x632a2e},roof={kind:'zinc',color:0x62555a}
const marble={kind:'stone',color:0xf8efd9},shade={kind:'stone',color:0xbbafa0}
const x=-416.1,z=-687.6,datum=elevation(x,z)

// The traditional characters 澳華歷史博物館 on the black lintel.
// Paths are drawn from the upper left in a ten-unit grid.
const plaque=[
  '01 12,04 15,08 16,50 41,36 31 81 86,42 53,72 63,34 84,52 56,54 35,64 85,26 96,55 57 39 29,57 79 99',
  '01 91,30 32,60 62,13 83,05 95,17 87,28 78,33 37,63 67,42 49',
  '09 11 91,23 42,23 43,32 35,33 25,33 45,62 82,53 93,72 75,73 55,73 95,29 26,59 55,57 87,19 99',
  '12 82 85 15 12,50 55 47 29 09,26 48 79 99',
  '03 33,10 19,31 91,60 65,80 91,45 42 82 85,43 83,44 84,36 96,75 79 69,47 58',
  '11 03,12 42,20 29,05 44,51 33,51 91 89 79,61 54 36,81 65 39',
  '03 20 42,21 22,18 12 32 35 15,14 34,19 38,37 49,60 71,42 41 91 92,53 83 85 55,53 59 89 87 57'
]
function title(b){
  b.box(0,3.46,.18,3.42,.55,.17,pitch)
  for(const [i,glyph] of plaque.entries())for(const line of glyph.split(',')){
    const pts=line.split(' ').map(([u,v])=>[(i-3)*.44+(u-4.5)*.036,3.46+(4.5-v)*.038])
    for(let j=1;j<pts.length;j++)slash(b,...pts[j-1],...pts[j],.274,.028,brass)
  }
}

function opening(b,u,y,w,door,low){
  const h=door?3.84:2.24
  if(!door){
    inset(b,u,y+h/2,.021,w,h,glass)
    b.box(u,y,.064,w+.28,.14,.29,iron)
    inset(b,u,y+h*.52,.062,w,.084,frame)
    const bars=y<2?8:low?2:4
    for(let j=0;j<=bars;j++)inset(b,u+w*(j/bars-.5),y+h/2,.075,.047,h,frame)
  }
  const n=door?16:8
  const point=(j,r)=>[u+(j/n-.5)*(w+r*.42),y+h+.16*Math.sin(j*Math.PI/n)+r*.27,.056]
  for(let j=0;j<n;j++){
    if(!door)b.tri([u,y+h-.01,.022],point(j+1,0),point(j,0),glass)
    b.quad(point(j,0),point(j+1,0),point(j+1,1),point(j,1),cream)
    if(!low)b.rod(point(j,0),point(j,1),.013,shade,4)
  }
}

export function lion(b,low,s){
  const form=(x,y,z,w,h,d,m=marble)=>b.sphere(x,y,z,w,h,d,m,low?6:9,5)
  b.box(0,.36,0,.85,.72,.99,shade)
  for(const y of [.1,.61,.74])b.box(0,y,0,.98,.12,1.08,marble)
  form(0,1.19,-.08,.36,.47,.42)
  form(0,1.65,.13,.395,.37,.37)
  form(0,1.56,.43,.25,.14,.16)
  form(0,1.63,.55,.12,.062,.064,shade)
  inset(b,0,1.49,.569,.29,.025,iron)
  for(const t of both){
    form(.28*t,1,-.22,.175,.275,.24)
    form(.22*t,1.07,.24,.107,.31,.13)
    form(.22*t,.86+(s===t?.12:0),.33,.133,.089,.17)
    form(.147*t,1.727,.453,.053,.044,.035,iron)
    form(.29*t,1.91,.14,.104,.114,.075)
    if(!low)for(let i=0;i<4;i++)form(t*(.305+.04*Math.sin(i)),1.39+i*.14,.202,.119,.112,.112)
  }
  form(.22*s,.89,.38,.126,.126,.126,shade)
  if(!low)for(let i=-2;i<=2;i++)form(i*.123,1.95-.028*i*i,.24,.099,.1,.1)
}

function build(b,block,solid,low,detail){
  // Recess the doors 1.58 metres while keeping the rest of the lane clear.
  block(x,7.95,z-11.24,16.36,17.1,19.32,brick)
  for(const s of both)block(x+s*4.69,7.95,z-.79,6.98,17.1,1.58,brick)
  block(x,10.15,z-.79,2.4,12.7,1.58,brick)
  b.box(x,16.45,z-10.45,16.4,.11,20.94,roof)
  bands(b,rect(x,z-10.45,8.12,10.39),[16.38],cream,{h:.24,d:.24})
  b.push(x,0,z)
  for(const y of [3.75,7.55,11.35,15.15,15.81])b.box(0,y,-.02,16.42,.12,.064,cream)
  for(let i=-3;i<=3;i++){
    const u=i*2.27
    for(let j=0;j<4;j++)opening(b,u,j?1.48+j*3.8:1.48,i===0?2.4:1.26,!i&&!j,low)
    if(i)inset(b,u,.42,.04,1.06,.66,pitch)
  }
  for(const s of both){
    b.box(.58*s,1.47,-1.52,1.13,2.94,.13,frame)
    inset(b,.58*s,1.63,-1.447,.88,1.85,glass)
    b.box(.135*s,1.31,-1.39,.047,.38,.062,brass)
  }
  b.box(0,3.36,-.27,2.4,.89,.52,frame)
  title(b)
  b.pop()
  for(const s of both){
    b.push(x+s*8.185,0,z-10.45,s*Math.PI/2)
    for(let i=-3;i<=3;i++)for(const y of [9.08,12.88])opening(b,i*2.66,y,1.26,false,low)
    b.pop()
    block(x+s*1.26,1.39,z+.68,.1,2.78,1.36,iron)
    block(x+s*1.26,3.08,z+.78,.13,.12,1.72,iron)
  }
  detail(d=>{
    for(const s of both){
      d.push(x+s*1.26,0,z+.72,Math.PI/2)
      d.box(0,1.95,0,1.33,1.92,.135,frame)
      for(let j=0;j<5;j++)d.box(0,.22+j*.158,0,1.34,.045,.15,iron)
      for(const t of both){
        d.push(0,0,0,t<0?Math.PI:0)
        lettering(d,'CHINESE',0,2.24,.077,.194,milk)
        lettering(d,'MUSEUM',0,1.96,.077,.194,milk)
        inset(d,0,1.63,.077,1.1,.037,brass)
        d.pop()
      }
      d.pop()
    }
    for(const [a,c,turn] of guardians){
      d.push(a,elevation(a,c)-datum,c,turn)
      lion(d,low,a<x||c< -689?1:-1)
      d.pop()
    }
  },'guardians and signs')
  for(const [a,c,turn] of guardians)solid(a,elevation(a,c)-datum+1,c,.92,2,1.02,turn)
}

const guardians=[[-358.73,-690.47,Math.PI/2],[-358.73,-682.85,Math.PI/2],
  [x-1.98,z+.77,0],[x+1.98,z+.77,0]]
export const chineseMuseum={name:'Chinese Museum',at:[x,z-10.45],entry:[x,z],build,
  contains:(u,v,h)=>Math.abs(u-x)<1&&Math.abs(v-z+10.45)<1&&h===16.5,
  mirror:[[x,z-10.45,16.36,20.9,16.5,0]]}
