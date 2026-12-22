import {Batch,STREET} from '../island/water/kit.js'
import {elevation} from './grade.js'
import {underSquare} from './underSquare.js'
import {limits,sections,stationGrade,stationLevel,trackCentres} from './cutting.js'
import survey from './rail.json' with {type:'json'}

const stone={kind:'stone',color:0x887b73},rust={kind:'iron',color:0x8d5747}
const bed={kind:'stone',color:0x5e5660},dark={kind:'iron',color:0x333340}
const steel={kind:'zinc',color:0x697679},head={kind:'iron',color:0xbdbabb}
const black={kind:'paint',color:0x151724}
const sides=[-1,1]

// Interpolate in the survey plane. Insert a vertex wherever the grade
// changes so train wheels and rails follow the same vertical profile.
function alignment(raw,x0,name){
  // Stop the outer siding before the pedestrian connection to the river.
  const start=name==='sandringham'?116:28
  const line=[[x0,-start,stationGrade(start)],[x0,-150,stationGrade(150)],[x0,-266,stationLevel]]
  for(const d of [310,370,435,500]){
    const t=(d-266)/279
    line.push([x0+(raw[0][0]-x0)*t*t*(3-2*t),-d,stationLevel])
  }
  for(let i=1;i<raw.length;i++){
    const [x,z]=raw[i-1],[a,c]=raw[i]
    const add=d=>line.push([x+(a-x)*(d+z)/(z-c),-d,limits(d)?.[2]??0])
    if(i===1)add(545)
    for(const d of [650,700,865,900,932,1248])if(d> -z&&d< -c)add(d)
    if(c<=-1248)break
    add(-c)
  }
  return line
}
export const eastLines=Object.fromEntries(Object.entries(survey).map(([name,line],i)=>[name,alignment(line,trackCentres[i],name)]))

function cutting(ctx,b){
  const point=(d,j)=>{
    const row=limits(d),x=row[j]
    return [x,STREET+row[2],-d]
  }
  for(let i=1;i<sections.length;i++){
    const d=sections[i-1][0],e=sections[i][0]
    b.quad(point(d,0),point(d,1),point(e,1),point(e,0),bed)
    for(const j of [0,1]){
      const [x,y,z]=point(d,j),[a,h,c]=point(e,j),length=Math.hypot(x-a,z-c)
      const yaw=Math.atan2(a-x,c-z)
      const count=Math.ceil(length/8)
      for(let k=0;k<count;k++){
        const p=point(d+(e-d)*k/count,j),q=point(d+(e-d)*(k+1)/count,j)
        const top=([u,,v])=>[u,STREET+elevation(u,v)+.22,v]
        const l=top(p),r=top(q)
        b.quad(p,q,r,l,stone)
        b.beam(l,r,.39,.24,stone)
        b.beam(p,l,.52,.4,stone)
        const base=Math.min(p[1],q[1]),cap=Math.max(l[1],r[1])
        ctx.solid((p[0]+q[0])/2,(base+cap)/2,(p[2]+q[2])/2,.37,cap-base,length/count+.08,
          {yaw,tag:'retaining'})
        for(const s of [.52,1.17])b.beam([p[0],l[1]+s,p[2]],[q[0],r[1]+s,q[2]],.07,.07,steel)
        for(const t of [0,.33,.67]){
          const u=l[0]+(r[0]-l[0])*t,v=l[2]+(r[2]-l[2])*t
          b.box(u,l[1]+(r[1]-l[1])*t+.59,v,.078,1.2,.078,steel)
        }
      }
    }
  }
  underSquare(ctx,b)
}

function permanentWay(ctx,line){
  let b=new Batch(),detail=new Batch(),distance=0,next=0
  for(let i=1;i<line.length;i++){
    const [x,z,y]=line[i-1],[a,c,h]=line[i],len=Math.hypot(a-x,c-z)
    const yaw=Math.atan2(a-x,c-z)
    b.push(x,STREET+y,z,yaw)
    detail.push(x,STREET+y,z,yaw)
    const bar=(u,v,w,k,m)=>b.beam([u,v,-.09],[u,v+h-y,len+.09],w,k,m)
    bar(0,.043,4.25,.076,{kind:'stone',color:0x554d52})
    for(const s of sides)bar(s*.8,.187,.115,.16,head)
    bar(0,5.65,.044,.044,dark)
    for(;next<distance+len;next+=ctx.low?3.9:1.95){
      const d=next-distance
      detail.box(0,.092+(h-y)*d/len,d,2.72,.09,.28,stone)
    }
    b.pop()
    detail.pop()
    distance+=len
    if(i===line.length-1||Math.floor(distance/250)!==Math.floor((distance-len)/250)){
      b.build(ctx,{name:'Richmond approach rails'})
      const ties=detail.build(ctx,{name:'Richmond sleepers'})
      ties.geometry.computeBoundingBox()
      const box=ties.geometry.boundingBox
      ctx.tick(()=>{if(ctx.camera)ties.visible=box.distanceToPoint(ctx.camera.position)<(ctx.low?105:210)})
      b=new Batch()
      detail=new Batch()
    }
  }
}

function gantry(ctx,b,x,z,a,c,y,signals){
  const start=[x,y+6.28,z],end=[a,y+6.28,c]
  const length=Math.hypot(a-x,c-z)
  for(const [u,,v] of [start,end]){
    b.beam([u,y-.1,v],[u,y+7.22,v],.32,.32,steel)
    b.box(u,y+.42,v,.87,.84,.87,stone)
    ctx.solid(u,y+3.6,v,.44,7.2,.44,{tag:'pier'})
  }
  b.push(x,y,z,Math.atan2(a-x,c-z))
  for(const h of [6.29,7.14])b.box(0,h,length/2,.27,.19,length,steel)
  const n=Math.ceil(length/2)
  for(let i=0;i<n;i++){
    b.beam([0,i%2?7.12:6.3,length*i/n],[0,i%2?6.3:7.12,length*(i+1)/n],.093,.1,steel)
    if(i%5===2)b.box(0,5.95,length*i/n,.09,.62,.09,rust)
  }
  if(signals)for(let j=0;j<6;j++){
    const d=length*(j+.5)/6
    b.box(0,6.47,d,.54,1.92,.64,dark)
    for(const s of sides)for(let k=-1;k<=1;k++)
      b.box(s*.29,6.47+k*.51,d,.07,.28,.28,k===(j%3?-1:1)?
        {kind:'light',color:j%3?0x45e798:0xff4732}:black)
  }
  b.pop()
}

// The outer alignments bound the gravel reserve across the flat
// section. Include every bend on both sides so the verge cannot cut
// across a sleeper where the tracks converge near the tramway.
function reserve(b){
  const {lilydale,sandringham}=eastLines
  function verge(line,z,offset){
    const i=line.findIndex(p=>p[1]<=z)
    const [x,v]=line[i-1],[a,c]=line[i]
    return [x+(a-x)*(z-v)/(c-v)+offset,STREET+.026,z]
  }
  const depths=[...new Set([...lilydale,...sandringham].map(p=>p[1]).filter(z=>z<=-932))].sort((a,c)=>c-a)
  const ballast={kind:'stone',color:0x736868}
  let previous
  for(const z of depths){
    const edges=[verge(lilydale,z,-6.6),verge(sandringham,z,6.6)]
    if(previous){
      b.quad(previous[0],previous[1],edges[1],edges[0],ballast)
      for(const [i,[x,y,v]] of previous.entries()){
        const [a,h,c]=edges[i],n=Math.ceil(Math.hypot(a-x,c-v)/3)
        b.beam([x,y+.11,v],[a,h+.11,c],.43,.2,stone)
        for(const k of [.66,1.32])b.beam([x,y+k,v],[a,h+k,c],.055,.062,steel)
        for(let j=0;j<n;j++)b.box(x+j*(a-x)/n,y+.73,v+j*(c-v)/n,.083,1.36,.083,steel)
      }
    }
    previous=edges
  }
}

export function eastRail(ctx){
  const b=new Batch()
  cutting(ctx,b)
  reserve(b)
  for(const line of Object.values(eastLines))permanentWay(ctx,line)
  for(const d of [562,608,655,702,854,898]){
    const [x,a,h]=limits(d)
    gantry(ctx,b,x+1,-d,a-1,-d,STREET+h,d===608||d===854)
  }
  for(const row of [[343,-933,425,-885],[379,-977,452,-921],[422,-1014,487,-953],
    [467,-1047,523,-984],[516,-1075,568,-1012],[561,-1103,605,-1044],
    [663,-1168,711,-1116],[715,-1204,757,-1152]]){
    gantry(ctx,b,...row,STREET,row[0]===467)
  }
  b.build(ctx,{name:'Jolimont railway cutting'})
}
