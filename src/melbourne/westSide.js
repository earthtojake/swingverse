// West Side Place, City of Melbourne structures 900438 and 900368.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {area} from '../island/polygon.js'
import {elevation} from './grade.js'
import sections from './westSide.json' with {type:'json'}

const glass=[0x284457,0x42637f,0x577c97,0x7398ac,0x94afbf].map(color=>({kind:'glass',color}))
const fin={kind:'iron',color:0x1b3144},silver={kind:'zinc',color:0xb3c2c5}
const bronze={kind:'iron',color:0xba9050},warm={kind:'light',color:0xffdb92}
export const westSideStrip=(x,z,h)=>x> -572&&x< -478&&z>721&&z<850&&sections.some(([top])=>top===h)
// One level datum per podium, shared by the solid strips and the roof planes.
export const westDatum=z=>elevation(-524,z>784?818:750)

function panel(b,l,r,y,h,m,z=0){
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],m)
}

function curtain(b,w,base,top,side,low){
  const hotel=top===261.2,bays=Math.ceil(w/(low?5:2.65))
  const floors=Math.round((top-base)/(low?6.4:3.2)),step=(top-base)/floors
  for(let i=0;i<bays;i++){
    const l=w*i/bays,r=w*(i+1)/bays
    for(let j=0;j<floors;j++){
      const y=base+j*step,seed=Math.abs(Math.sin(i*52+j*13+side)*931)%1
      const tint=(side%3)+(seed>.8?2:seed>.32?1:0)
      panel(b,l,r,y,step,seed>.975?warm:glass[tint])
    }
    panel(b,l,l+.14,base,top-base,fin,.03)
  }
  for(let j=1;j<floors;j++)panel(b,0,w,base+j*step,.17,fin,.05)
  for(const x of [.24,w-.24])b.box(x,(base+top)/2,.14,.48,top-base,.33,fin)
  const crown=hotel?10:5
  for(const y of hotel?[top-63,top-crown]:[top-crown]){
    panel(b,0,w,y,3,glass[0],.06)
    panel(b,0,w,y+.12,.38,bronze,.08)
    panel(b,0,w,y+2.7,.2,warm,.08)
  }
  if(hotel){
    const n=Math.ceil(w/8)
    for(let j=0;j<n;j++){
      const x=w*j/n,m=x+w/(2*n)
      for(const u of [x,x+w/n])
        b.quad([m-.24,top-crown,.11],[m+.24,top-crown,.11],[u+.24,top,.11],[u-.24,top,.11],silver)
    }
  }
  b.box(w/2,top-.35,.1,w,.7,.32,hotel?bronze:fin)
}

function terrace(b,w,base,top,low){
  panel(b,0,w,base,top-base,base>190?fin:glass[1])
  for(let y=top;y>Math.max(5.8,base);y-=3.8)panel(b,0,w,y-.54,.54,silver,.08)
  if(base>0||w<1)return
  const bays=Math.ceil(w/3.6),pitch=w/bays
  for(let j=0;j<bays;j++){
    const x=(j+.5)*pitch
    panel(b,x-pitch/2+.03,x+pitch/2-.03,base,5-base,glass[j%3],.15)
    b.box(x-pitch/2,.6,.26,.15,9,.31,bronze)
    if(!low&&j%3===1)b.box(x,1,.25,.1,6,.16,silver)
    panel(b,x-pitch/2+.1,x+pitch/2-.1,4.6,.14,warm,.23)
  }
  b.box(w/2,5.2,.76,w,.34,1.62,fin)
  b.box(w/2,5.24,1.57,w,.14,.12,bronze)
}

export function westSide(ctx){
  const b=new Batch()
  for(const [top,base,ring] of sections){
    const datum=westDatum(ring[1]),outline=[]
    b.push(0,STREET+datum,0)
    for(let i=0;i<ring.length;i+=2)outline.push(new Vector2(ring[i],ring[i+1]))
    if(area(ring)>0)outline.reverse()
    const roof=i=>[outline[i].x,top,outline[i].y]
    for(const [a,c,d] of ShapeUtils.triangulateShape(outline,[]))b.tri(roof(d),roof(c),roof(a),silver)
    for(const [i,p] of outline.entries()){
      const q=outline[(i+1)%outline.length],w=p.distanceTo(q)
      b.push(p.x,0,p.y,-Math.atan2(q.y-p.y,q.x-p.x))
      if(top-base>150)curtain(b,w,base,top,i,ctx.low)
      else terrace(b,w,base||-datum,top,ctx.low)
      b.pop()
    }
    b.pop()
  }
  b.build(ctx,{name:'West Side Place'})
}
