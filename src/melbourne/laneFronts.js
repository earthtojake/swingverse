// Side elevations along the narrow City Road Segment polygons. Keep
// the hand-built laneways, arcades and street fronts in their own kits.
import {inside} from '../island/polygon.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {STREET} from '../island/landmarks/kit.js'
import {lanes} from './shops.js'
import roads from './lanes.json' with {type:'json'}
import cafes from './laneCafes.json' with {type:'json'}
import {elevation} from './grade.js'

const reserved=new Set([...lanes.map(([name])=>name),'Block Place','Market Street','206 Bourke Street'])
const index=new Map(),cell=x=>Math.floor(x/32)
for(const [street,name,ring] of roads){
  if(street||reserved.has(name)||name.includes('Arcade'))continue
  const x=ring.filter((_,i)=>i%2===0),z=ring.filter((_,i)=>i%2)
  const l=Math.min(...x),r=Math.max(...x),a=Math.min(...z),b=Math.max(...z)
  const row={name,l,r,a,b,ring:[ring],cafes:cafes.filter(([n])=>n===name)}
  // Include a setback so the index can be queried at the building.
  for(let i=cell(l-3);i<=cell(r+3);i++)for(let j=cell(a-3);j<=cell(b+3);j++){
    const key=i*1000+j
    if(!index.has(key))index.set(key,[])
    index.get(key).push(row)
  }
}

function roadAt(x,z,s,c){
  const near=index.get(cell(x)*1000+cell(z))
  if(!near)return
  for(const t of [1.28,2.72,.55]){
    const u=x+t*s,v=z+t*c
    for(const road of near){
      if(u<road.l||u>road.r||v<road.a||v>road.b)continue
      if(inside(road.ring,u,v))return road
    }
  }
}

// A parapet, podium and tower often end in the same plane. Project
// previously dressed stretches onto this wall and keep the uncovered
// intervals. This also handles partial overlaps between survey tiers.
function available(used,x,z,s,c,left,right){
  let runs=[[left,right]]
  for(const prior of used){
    const dot=s*prior.s+c*prior.c
    if(dot<.998)continue
    const dx=prior.x-x,dz=prior.z-z,mid=dx*c-dz*s
    const a=mid-prior.half*dot,b=mid+prior.half*dot
    if(b<=left||a>=right)continue
    const v=(Math.max(left,a)+Math.min(right,b))/2
    const gap=dx*s+dz*c+(v-mid)*(s*prior.c-c*prior.s)/dot
    if(Math.abs(gap)>.38)continue
    const next=[]
    for(const [l,r] of runs){
      if(a>l)next.push([l,Math.min(a,r)])
      if(b<r)next.push([Math.max(b,l),r])
    }
    runs=next
    if(!runs.length)break
  }
  return runs
}

// Scan the exposed length. A strip can face two lanes or run past a
// bend. Stop at a corner or a second wall in front of the survey face.
export function laneSpans(x,z,angle,front,a,hidden,claimed){
  const s=Math.sin(angle),c=Math.cos(angle)
  const u=x+front*s,v=z+front*c
  const n=Math.max(1,Math.ceil(2*a/3.3)),step=2*a/n
  let start,previous,spans
  for(let i=0;i<=n;i++){
    const d=step*(i+.5)-a
    let road
    if(i<n){
      const px=u+c*d,pz=v-s*d
      road=roadAt(px,pz,s,c)
      if(road){
        const side=step*.38
        if(roadAt(px+c*side,pz-s*side,s,c)!==road||roadAt(px-c*side,pz+s*side,s,c)!==road||
          hidden(x+c*d,z-s*d,angle,front-.028,.03)||hidden(x+c*d,z-s*d,angle,front+.31,.085))road=null
      }
    }
    if(road===previous)continue
    if(previous){
      const {name,cafes}=previous
      if(!claimed.has(name))claimed.set(name,[])
      const used=claimed.get(name)
      for(const [l,r] of available(used,u,v,s,c,start*step-a,i*step-a)){
        const width=r-l,mid=(l+r)/2
        if(width<2.4)continue
        // CLUE locates properties. Only light a shop bay if a property
        // on this named lane projects behind that side of the street.
        const shop=cafes.some(([,cx,cz])=>{
          const dx=cx-u,dz=cz-v,t=dx*s+dz*c
          return t<.7&&t>=-75&&Math.abs(dx*c-dz*s-mid)<width/2+9
        })
        used.push({x:u+c*mid,z:v-s*mid,s,c,half:width/2})
        spans??=[]
        spans.push({name,mid,width,shop})
      }
    }
    previous=road
    start=i
  }
  return spans
}

const brick=[0x9b6153,0x85534d,0xb17c66,0x95655b,0x9e816b,0xba996f].map(color=>({kind:'stone',color}))
const paint=[0x235659,0x784440,0x28354a,0x455269,0xb17836].map(color=>({kind:'paint',color}))
const steel={kind:'iron',color:0x363641},rail={kind:'iron',color:0x6d6e73}
const glazing={kind:'glass',color:0x263850},warm={kind:'glass',color:0xffc580}
const trim={kind:'stone',color:0xe2c3a0},light={kind:'light',color:0xffdb9d}

function cafe(b,x,y,w,h,seed,low,sign){
  const colour=paint[seed%paint.length],door=x-w*.27
  inset(b,x,y+h*.5,.084,w,h,glazing)
  inset(b,x+w*.17,y+h*.45,.099,w*.54,h*.62,warm)
  inset(b,x,y+h*.82,.114,w,.089,steel)
  inset(b,door+w*.142,y+h*.5,.124,.12,h,steel)
  inset(b,x,y+h-.13,.135,w,.39,colour)
  if(low)return
  inset(b,x+w*.17,y+h*.45,.124,.088,h*.62,steel)
  inset(b,door+w*.076,y+.98,.144,.044,.48,trim)
  inset(b,x,y+h-.37,.148,w,.07,light)
  // Short fascia, flush with the jambs so narrow runs stay clear.
  if(w>3.9&&sign){
    b.box(x,y+h+.08,.13,w+.06,.22,.26,colour)
    lettering(b,'CAFE',x,y+h-.123,.154,.241,light)
  }
}

function service(b,x,y,w,h,seed,low){
  const roller=seed%3===0&&w>3
  const span=roller?Math.min(4.9,w*.88):Math.min(1.46,w*.53)
  const u=roller?x:x-w*.17
  inset(b,u,y+h*.47,.084,span+.2,h*.94,steel)
  inset(b,u,y+h*.44,.101,span-.05,h*.88,roller?rail:paint[seed%4])
  if(low)return
  if(roller)for(let j=1;j<=5;j++)inset(b,u,y+h*j*.155,.12,span-.04,.047,steel)
  else{
    inset(b,u,y+h*.66,.12,span*.68,h*.22,glazing)
    inset(b,u+span*.34,y+1.11,.123,.067,.24,trim)
    if(w>3.6)inset(b,x+w*.29,y+2.22,.116,.74,.55,steel)
  }
}

export function laneWindows(b,spans,x,z,angle,front,height,seed,low){
  const s=Math.sin(angle),c=Math.cos(angle)
  const datum=elevation(x,z)
  const floor=u=>elevation(x+front*s+u*c,z+front*c-u*s)-datum
  b.push(x+front*s,STREET+datum,z+front*c,angle)
  for(const {mid,width,shop} of spans){
    const n=Math.min(low?5:9,Math.max(1,Math.round(width/(shop?5.4:6.2))))
    const pitch=width/n,left=mid-width/2
    const style=height>55?rail:brick[seed%brick.length]
    const start=Math.max(floor(left),floor(mid),floor(left+width))+3.79
    const rows=Math.min(low?4:7,Math.floor((height-start)/3.34))
    // A single inset supplies all the windows. Brick piers and spandrels
    // mask it, with the storeys aligned across the sloping pavement.
    if(rows>0){
      const step=Math.min(3.73,(height-start-.16)/rows),h=rows*step
      inset(b,mid,start+h/2,.061,width,h,glazing)
      const count=Math.max(1,Math.round(width/(low?4.36:3.15)))
      const w=width/count
      for(let i=0;i<count;i++){
        const u=left+w*(i+.5)
        inset(b,u-w*.36,start+h/2,.092,w*.28,h,style)
        if(!low&&i%2===0)inset(b,u+w*.089,start+h/2,.087,.091,h,steel)
      }
      for(let j=0;j<rows;j++)
        inset(b,mid,start+j*step+.67,.104,width,1.34,style)
      inset(b,mid,start+h-.09,.119,width,.23,trim)
    }
    for(let i=0;i<n;i++){
      const l=left+i*pitch,u=l+pitch*.5,r=l+pitch
      const y=Math.min(floor(l),floor(u),floor(r))-.12
      const h=Math.min(3.52,height-.47-y)
      if(h<2.28)continue
      if(shop)cafe(b,u,y,pitch-.2,h,seed+i,low,i===Math.floor(n/2))
      else service(b,u,y,pitch-.2,h,seed+i,low)
    }
  }
  b.pop()
}
