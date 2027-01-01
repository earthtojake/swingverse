// 806158, 568 Collins Street. The deep vertical reveals separate the
// three fingers of the long elevations from the narrow central crown.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {area} from '../island/polygon.js'
import {stopLabel} from './platformSigns.js'
import survey from './collins568.json' with {type:'json'}

const panes=[0x112639,0x1c354b,0x23435c,0x315269,0x486675,0x648894,0x829fa2]
  .map(color=>({kind:'glass',color}))
const metal={kind:'zinc',color:0x879399},fin={kind:'iron',color:0x152435}
const lamp={kind:'light',color:0xffda98},stone={kind:'stone',color:0x636c73}
export const strip568=(x,z,h)=>x> -55&&x< -14&&z>715&&z<746&&survey.some(([v])=>v===h)

function face(b,w,base,top,front,low,side){
  const podium=!base,well=!podium&&w<2
  const rows=podium?10:base>200?2:59,dy=(top-base)/rows
  const bays=Math.ceil(w/(low?2.6:1.55)),dx=w/bays
  function pane(l,r,a,c,z,m){
    b.quad([l,a,z],[r,a,z],[r,c,z],[l,c,z],m)
  }
  for(let i=0;i<bays;i++){
    const x=i*dx
    for(let j=0;j<rows;j++){
      const y=base+j*dy,r=Math.abs(Math.sin(i*53+j*.76+side*17)*870)%1
      const band=podium?4:i%4===0?0:1
      const style=well?panes[0]:r>.987?lamp:panes[band+(r>.91?2:r>.19?1:0)]
      pane(x,x+dx,y,y+dy,0,style)
    }
    pane(x,x+.083,base,top,.025,fin)
    if(!podium&&i%3===0&&!well)b.box(x+.07,(base+top)/2,.09,.135,top-base,.26,fin)
  }
  for(let j=1;j<=rows;j++){
    const y=base+j*dy
    pane(0,w,y-(podium?.58:.12),y,.035,fin)
    if(well)b.box(w/2,y-.13,.22,w,.21,.44,metal)
  }
  if(!podium){
    for(const j of [19,39])if(j<rows)pane(0,w,base+j*dy-.8,base+j*dy+.15,.06,fin)
    return
  }
  if(!front)return
  // The ground-level entrance and canopy are decorative, with the
  // footway clear outside the existing 40.5 m podium collider.
  const mid=w/2
  for(let i=0;i<10;i++){
    const x=w*(i+.5)/10
    b.box(x,2,.105,w/10-.11,4,.14,panes[i===4||i===5?0:2])
    b.box(x,3.68,.23,w/10-.28,.09,.12,lamp)
    if(i===4||i===5)for(const s of [-1,1]){
      b.box(x+s*.15,1.52,.29,.051,1.08,.08,metal)
      b.box(x+s*1.27,1.7,.22,.1,3.4,.08,metal)
    }
  }
  b.box(mid,4.27,1.04,w,.28,2.13,fin)
  b.box(mid,4.32,2.1,w,.13,.12,metal)
  b.box(mid,5.14,.68,9.6,1.5,1.38,fin)
  b.push(mid,5.15,1.4)
  stopLabel(b,'568 COLLINS',0,.79,lamp)
  b.pop()
  for(const s of [-1,1])for(let j=0;j<6;j++){
    const x=mid+s*(5.1+j*1.16)
    b.box(x,22.5,.3,.17,35.8,.62,fin,s*.28)
    for(let y=7;y<40;y+=4)b.box(x,y,.6,.19,.46,.1,j%3===0?lamp:metal)
  }
}

export function collins568(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  let base=0
  for(const [top,ring] of survey){
    const outline=[]
    for(let j=0;j<ring.length;j+=2)outline.push(new Vector2(ring[j],ring[j+1]))
    if(area(ring)>0)outline.reverse()
    const at=i=>[outline[i].x,top,outline[i].y]
    for(const [i,j,k] of ShapeUtils.triangulateShape(outline,[]))b.tri(at(k),at(j),at(i),stone)
    for(const [i,p] of outline.entries()){
      const q=outline[(i+1)%outline.length]
      b.push(p.x,0,p.y,-Math.atan2(q.y-p.y,q.x-p.x))
      face(b,p.distanceTo(q),base,top,p.x> -15&&q.x> -15,ctx.low,i)
      b.pop()
    }
    base=top
  }
  b.pop()
  b.build(ctx,{name:'568 Collins Street'})
}
