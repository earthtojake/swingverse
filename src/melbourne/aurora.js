// Aurora Melbourne Central, structure 819274. The short ends fold back
// towards the core and the longer elevations taper into a shallow waist.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {area,simplify} from '../island/polygon.js'
import {elevation} from './grade.js'
import {lettering} from '../world/bridge/landing/relief.js'
import survey from './aurora.json' with {type:'json'}

export const auroraDatum=elevation(-735,-175)
export const auroraStrip=(x,z,h)=>x> -757&&x< -711&&z> -203&&z< -126&&
  (h===25.1||h===29.7||h===270.2)
const panes=[0x182337,0x293958,0x364971,0x485c87,0x6474a2,0x9294b5,0xafa6bd]
  .map(color=>({kind:'glass',color}))
const rib={kind:'zinc',color:0x79879c},deck={kind:'stone',color:0x838795}
const joint={kind:'iron',color:0x202638},silver={kind:'zinc',color:0xb5b7c4}

function tier(b,base,top,levels,low){
  const tower=top>30,ring=simplify(survey[top],low?.26:.09),points=[]
  for(let j=0;j<ring.length;j+=2)points.push(new Vector2(ring[j],ring[j+1]))
  if(area(ring)>0)points.reverse()
  const at=i=>[points[i].x,top,points[i].y]
  for(const [a,c,d] of ShapeUtils.triangulateShape(points,[]))b.tri(at(d),at(c),at(a),deck)
  for(const [i,p] of points.entries()){
    const q=points[(i+1)%points.length],w=p.distanceTo(q),angle=-Math.atan2(q.y-p.y,q.x-p.x)
    const x=(p.x+q.x)/2+734.5,z=(p.y+q.y)/2+175
    const fold=tower&&Math.abs(x)<4.2&&Math.abs(z)>13
    const tint=fold?0:tower?Math.round(3.5+1.45*Math.sin(angle*3+.5)+.8*Math.cos(z*.22)):1
    b.push(p.x,0,p.y,angle)
    const panel=(l,r,a,h,out,style)=>b.quad([l,a,out],[r,a,out],[r,h,out],[l,h,out],style)
    const bays=Math.ceil(w/(tower?1.54:2.45))
    for(let j=0;j<bays;j++){
      const l=w*j/bays,r=w*(j+1)/bays
      const shade=Math.min(6,tint+(j%5===2?1:0))
      panel(l,r,base,top,0,panes[shade])
      if(!low||!tower||fold)panel(l,l+Math.min(.06,w*.2),base,top,.03,tower?panes[1]:rib)
      if(tower&&!fold&&w>6&&j%6<2)
        for(const y of [103.7,top-4.5])panel(l+.13,r-.13,y,y+3.8,.06,joint)
    }
    for(let j=1;j<=levels;j++){
      const a=top-(top-base)*(levels-j)/levels
      if(low&&tower&&!fold&&j%2&&j!==24&&j!==53)continue
      const belt=tower&&(j===24||j===53)
      panel(0,w,a-(belt?.87:fold?.42:tower?.14:.61),a,.04,belt?joint:fold?silver:tower?panes[2]:joint)
      if(fold&&!low)panel(0,w,a-.13,a,.18,rib)
    }
    if(!tower&&top===25.1){
      const ground=elevation(p.x,p.y)-auroraDatum,end=elevation(q.x,q.y)-auroraDatum
      b.quad([0,ground-.2,.08],[w,end-.2,.08],[w,end+4.5,.08],[0,ground+4.5,.08],panes[2])
      for(let j=0;j<bays;j++){
        const u=j*w/bays,a=ground+(end-ground)*j/bays
        b.box(u,a+2.15,.13,.19,4.7,.2,silver)
      }
      b.beam([0,ground+4.5,.4],[w,end+4.5,.4],.82,.23,rib)
    }
    b.pop()
  }
}

// The address points along this frontage run downhill from 226 to 252.
// Keep the sills, lintels and door furniture local to each threshold.
function frontage(b,low){
  const bronze={kind:'zinc',color:0xb99a72},light={kind:'light',color:0xffe5b2}
  for(let i=0;i<14;i++){
    const z=-200.54+i*4.062,x=-711.42+(z+144.39)*.00518
    const entry=i===1,y=elevation(x,z)-auroraDatum
    b.push(x,y,z,Math.PI/2-.00518)
    b.box(0,1.75,.24,3.96,3.58,.12,panes[entry?0:2+i%3])
    b.box(0,3.93,.26,4.05,.78,.21,entry?joint:panes[i%2])
    if(entry||i%2===0){
      for(const u of [-1.03,0,1.03])b.box(u,1.48,.34,.072,3,.08,entry?bronze:rib)
      b.box(0,2.99,.34,2.12,.09,.08,rib)
      if(!low||entry)for(const u of [-.13,.13])b.box(u,1.3,.42,.045,.74,.08,bronze)
    }else{
      b.box(0,.35,.34,3.91,.67,.08,joint)
      b.box(0,3.27,.35,3.68,.05,.06,light)
    }
    if(entry){
      lettering(b,'AURORA',0,3.94,.39,.51,light,1.07)
      for(const u of [-1.87,1.87])b.box(u,2.15,.43,.22,4.3,.43,bronze)
      b.box(0,4.45,.89,4.19,.22,1.82,bronze)
    }
    b.pop()
  }
}

export function aurora(ctx){
  const b=new Batch()
  b.push(0,STREET+auroraDatum,0)
  tier(b,-auroraDatum,25.1,7,ctx.low)
  tier(b,25.1,29.7,1,ctx.low)
  tier(b,29.7,270.2,78,ctx.low)
  frontage(b,ctx.low)
  b.pop()
  b.build(ctx,{name:'Aurora Melbourne Central'})
}
