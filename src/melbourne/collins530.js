// 530 Collins Street. The four curved corners belong to the podium,
// while the tower rises in successively narrower rectangular planes.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,slash} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import tiers from './collins530.json' with {type:'json'}

export const datum530=elevation(-18,590)
const levels=new Set(tiers.map(([h])=>h))
export const strip530=(x,z,h)=>x>-110&&x<-14&&z>554&&z<617&&levels.has(h)
const rose={kind:'stone',color:0x986857},cap={kind:'stone',color:0xb38676}
const mullion={kind:'iron',color:0x24384b},metal={kind:'zinc',color:0x8797a0}
const vent={kind:'iron',color:0x192738},light={kind:'light',color:0xffe4aa}
const glass=[0x1d435e,0x2e6384,0x5685a0,0x80a6bc].map(color=>({kind:'glass',color}))

function curtain(b,w,h,base,low,corner){
  const mid=(h+base)/2,n=Math.max(1,Math.round(w/1.56))
  inset(b,w/2,mid,0,w,h-base,mullion)
  for(let i=0;i<n;i++){
    const tone=corner?i%2:1+(i%7===0?1:0)+(i>n*.46?1:0)
    inset(b,w*(i+.5)/n,mid,.021,Math.max(.01,w/n-.071),h-base,glass[tone])
    if(!low&&w>3)inset(b,w*i/n,mid,.033,.047,h-base,metal)
  }
  const rows=Math.round((h-base)/3.8)
  for(let i=0;i<rows;i++){
    const y=base+(h-base)*i/rows
    inset(b,w/2,y+.08,.05,w,.16,mullion)
    if(!low)inset(b,w/2,y+1.65,.051,w,.062,mullion)
  }
  if(h===154.5&&w>20){
    for(const x of [w*.18,w*.82]){
      inset(b,x,61.5,.085,w*.27,6.7,vent)
      for(let j=1;j<5;j++)inset(b,x-w*.135+j*w*.054,61.5,.089,.09,6.7,metal)
      for(const y of [60.5,62.5])inset(b,x,y,.089,w*.27,.09,metal)
    }
    b.box(w/2,h-.55,.07,w,1.1,.32,metal)
  }
}

function podium(b,w,h,base,low){
  const bottom=base||-3
  inset(b,w/2,(h+bottom)/2,0,w,h-bottom,rose)
  const n=Math.max(1,Math.round(w/3.62)),dx=w/n
  const count=Math.round((h-base)/4.15),dy=(h-base)/count
  for(let i=0;i<n;i++){
    const x=dx*(i+.5)
    for(let j=0;j<count;j++){
      const y=base+dy*(j+.5)
      const sill=!base&&!j?-3:y-dy*.35
      const top=y+dy*.35
      inset(b,x,(sill+top)/2,.031,dx*.77,top-sill,glass[(j+i)%4===0?2:1])
      if(!low)inset(b,x,(sill+top)/2,.067,.09,top-sill,mullion)
    }
    if(!low)inset(b,dx*i,(h+base)/2,.032,.045,h-base,vent)
  }
  for(let j=1;j<=count;j++)inset(b,w/2,base+j*dy-.18,.048,w,.12,cap)
}

function frontage(b){
  b.push(-17.81,0,590.8,Math.PI/2-.0043)
  inset(b,0,4.75,.03,34.52,15.5,vent)
  for(let j=-8;j<=8;j++){
    inset(b,j*2,3.7,.072,1.91,12.9,glass[0])
    inset(b,j*2,4.36,.08,1.91,.1,metal)
  }
  for(const s of [-1,1])for(const x of [4.5,10.6,16.5])
    b.rod([s*x,-1,.16],[s*x,10.4,.16],.43,rose,10)
  b.box(0,11.27,.21,34.51,2.46,1.04,rose)
  for(const y of [10.09,12.37])b.box(0,y,.5,34.54,.19,.65,cap)
  b.box(0,5.43,.47,9.18,.46,1.23,metal)
  b.box(0,5.29,1.09,9.19,.08,.03,light)
  for(const [i,path] of ['480804444000','08484404444000','0848400008'].entries()){
    for(let j=2;j<path.length;j+=2){
      const x=(i-1)*1.25
      slash(b,x+(path[j-2]-2)*.19,10.58+path[j-1]*.17,
        x+(path[j]-2)*.19,10.58+path[j+1]*.17,.76,.13,light)
    }
  }
  b.pop()
}

export function collins530(ctx){
  const b=new Batch()
  b.push(0,STREET+datum530,0)
  for(const [h,base,ring] of tiers){
    surveyTier(b,ring,h,.065,metal,(w,angle,p)=>{
      if(!base&&w>33&&p.x>-19)return
      if(h===159.5){
        inset(b,w/2,h-2.5,0,w,5,vent)
        for(let j=0;j<9;j++)inset(b,w/2,h-.5-j*.5,.039,w,.18,metal)
        return
      }
      const tower=h===154.5||p.x<-24&&p.x>-25&&w>20||h>=53&&p.x>-68&&p.y>569
      if(!tower&&w>2.4)podium(b,w,h,base,ctx.low)
      else curtain(b,w,h,base||-3,ctx.low,!tower)
      if(!tower&&h===33.5)inset(b,w/2,h-.86,.11,w,1.72,cap)
    })
  }
  frontage(b)
  ctx.solid(-17.34,STREET+datum530+5.43,590.8,1.23,.46,9.18,{yaw:-.0043})
  b.pop()
  b.build(ctx,{name:'530 Collins Street'})
}
