// Melbourne Grand, 560 Lonsdale Street, City of Melbourne 900669.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {area,simplify} from '../island/polygon.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {elevation} from './grade.js'
import survey from './grand.json' with {type:'json'}

export const grandDatum=elevation(-516,540)
export const grandStrip=(x,z,h)=>x> -546&&x< -478&&z>518&&z<556&&Object.hasOwn(survey,h)
const white={kind:'paint',color:0xd9d6c9},steel={kind:'zinc',color:0xaaaeb3}
const slab={kind:'stone',color:0x92949c},roof={kind:'tar',color:0x484756}
const bronze={kind:'zinc',color:0xb28b60},dark={kind:'iron',color:0x253345}
const glass=[0x203448,0x2f495d,0x395873,0x456585,0x60879f,0x76a2b6].map(color=>({kind:'glass',color}))

function tier(b,bottom,top,floors,low){
  const ring=simplify(survey[top],low?.21:.06),pts=[]
  for(let i=0;i<ring.length;i+=2)pts.push(new Vector2(ring[i],ring[i+1]))
  if(area(ring)>0)pts.reverse()
  const at=i=>[pts[i].x,top,pts[i].y]
  for(const [a,c,d] of ShapeUtils.triangulateShape(pts,[]))b.tri(at(d),at(c),at(a),roof)
  for(const [i,p] of pts.entries()){
    const q=pts[(i+1)%pts.length],w=p.distanceTo(q),mid=(p.x+q.x)/2
    const tower=top===186.8,plant=top===196.3
    const curved=tower&&(mid> -485||mid< -530&&p.y<528.1&&q.y<528.1)
    b.push(p.x,0,p.y,-Math.atan2(q.y-p.y,q.x-p.x))
    const step=(top-bottom)/floors
    const n=Math.max(1,Math.ceil(w/(low?3.8:1.9)))
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n
      const material=plant?slab:glass[(i+j%4)%4]
      inset(b,x,(bottom+top)/2,curved?-.32:0,w/n+.008,top-bottom,material)
      if(!low||w>4)inset(b,x-w/n/2,(bottom+top)/2,curved?-.29:.025,.077,top-bottom,plant?dark:steel)
    }
    for(let j=0;j<floors;j++){
      const y=bottom+j*step
      if(curved){
        // Recessed glazing behind continuous glass balcony rails.
        b.box(w/2,y+.1,-.13,w+.015,.2,.54,white)
        inset(b,w/2,y+.68,.14,w,1,glass[4+i%2])
        inset(b,w/2,y+1.2,.16,w,.068,steel)
        if(!low){
          inset(b,.04,y+.69,.17,.064,1.1,white)
          if(i%3===1)for(let k=.15;k<w;k+=.14)inset(b,k,y+.69,.17,.052,1.1,white)
        }
      }else{
        inset(b,w/2,y+.14,.046,w,.28,tower?white:steel)
        if(!low&&tower&&w>4)inset(b,w/2,y+.49,.036,w,.43,glass[1])
      }
    }
    if(tower&&w>7)for(let j=0;j<w-.1;j+=6.1){
      const span=Math.min(w-j,1.1)
      inset(b,j+span/2,(bottom+top)/2,.085,span,top-bottom,white)
      if(!low)for(let k=.1;k<span;k+=.21)
        inset(b,j+k,(bottom+top)/2,.11,.065,top-bottom,steel)
    }
    b.pop()
  }
}

export function grand(ctx){
  const b=new Batch()
  b.push(0,STREET+grandDatum,0,0)
  for(const row of [[-2,9.1,3],[9.1,33.8,8],[33.8,36.3,1],[36.3,186.8,47],[186.8,196.3,3]])
    tier(b,...row,ctx.low)
  for(const x of [-527.1,-520.5]){
    b.box(x,196.307,538.9,5.74,.014,6.8,dark)
    for(let j=-7;j<=7;j++)b.box(x,196.32,538.9+j*.44,5.52,.014,.18,steel)
  }
  b.push(-478.64,0,545.42,Math.PI/2)
  for(let j=-3;j<=3;j++){
    const x=j*2.8,y=elevation(-478.64,545.42-x)-grandDatum
    b.box(x,y+2.45,.11,2.8,5.1,.2,dark)
    for(const s of [-1,1]){
      inset(b,x+s*.67,y+2,.23,1.27,4,glass[j?2:0])
      b.box(x+s*1.31,y+2.51,.29,.12,5.2,.2,bronze)
      if(!j)b.box(x+s*.14,y+1.1,.34,.05,1.1,.08,steel)
    }
  }
  b.box(0,3.37,1.02,12,.19,2,dark)
  b.box(0,3.89,1.91,12,.91,.22,bronze)
  lettering(b,'MELBOURNE GRAND',0,3.9,2.05,.58,white)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Melbourne Grand'})
}
