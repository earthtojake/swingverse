// 900117 at Bourke and Spencer. Keep the survey roof and podium edges
// fixed. The intermediate facade folds are an architectural approximation.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {area,simplify} from '../island/polygon.js'
import {lettering} from '../world/bridge/landing/relief.js'
import sections from './premier.json' with {type:'json'}

const glass=[0x214455,0x356077,0x477e90,0x6c92a1].map(color=>({kind:'glass',color}))
const metal={kind:'zinc',color:0xb4bec3},trim={kind:'iron',color:0x253546}
const brass={kind:'iron',color:0xac8458},light={kind:'light',color:0xffdf9d}
export const premierStrip=(x,z,h)=>x> -216&&x< -156&&z>817&&z<848&&sections.some(([top])=>top===h)

function podium(b,len,front){
  const bays=Math.ceil(len/3.4),w=len/bays
  for(let i=0;i<bays;i++){
    const x=(i+.5)*w
    b.box(x,2.5,.06,w-.1,5,.12,glass[i%3])
    b.box(x-w/2,2.6,.18,.17,5.2,.3,brass)
    b.box(x,4.55,.28,w-.18,.09,.15,light)
    if(i%4===1)for(const s of [-1,1]){
      b.box(x+s*.82,1.65,.19,.09,3.3,.12,metal)
      b.box(x+s*.15,1.32,.28,.04,.7,.08,brass)
    }
  }
  b.box(len/2,5,.95,len,.37,2.1,trim)
  b.box(len/2,5.16,1.99,len,.12,.15,brass)
  for(let y=6;y<30;y+=3.5)b.box(len/2,y,.09,len,.27,.26,metal)
  for(let i=0;i<bays*2;i++){
    const x=(i+.5)*w/2
    b.box(x,17.9,.35,w*.22,24.8,.69,i%5?metal:brass,.34)
  }
  if(front){
    b.box(len/2,6.3,.85,15,2.15,.38,trim)
    lettering(b,'PREMIER TOWER',len/2,6.3,1.07,1.03,light)
  }
}

export function premier(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  let base=0
  for(const [top,source] of sections){
    const ring=top===243.1?simplify(source,ctx.low?.22:.08):source
    const outline=[]
    for(let i=0;i<ring.length;i+=2)outline.push(new Vector2(ring[i],ring[i+1]))
    if(area(ring)>0)outline.reverse()
    const roof=i=>[outline[i].x,top,outline[i].y]
    for(const [a,c,d] of ShapeUtils.triangulateShape(outline,[]))b.tri(roof(d),roof(c),roof(a),metal)
    for(const [i,p] of outline.entries()){
      const q=outline[(i+1)%outline.length],length=p.distanceTo(q)
      if(top!==243.1){
        b.push(p.x,0,p.y,-Math.atan2(q.y-p.y,q.x-p.x))
        b.box(length/2,(base+top)/2,-.1,length,top-base,.2,top===30.6?glass[0]:trim)
        if(!base)podium(b,length,p.y>847&&q.y>847)
        else for(let j=1;j<7;j++)b.box(length/2,base+j*.4,0,length,.09,.14,metal)
        b.pop()
        continue
      }
      const bays=Math.ceil(length/(ctx.low?4.5:2.7))
      function at(j,t){
        const x=p.x+(q.x-p.x)*j/bays,z=p.y+(q.y-p.y)*j/bays
        const bend=Math.sin(t*Math.PI)*Math.sin(3*Math.PI*t+(x+186)*.15)
        return [x+.35*bend,base+t*(top-base),z+.095*(z-832.4)*bend]
      }
      const floors=ctx.low?34:68
      for(let j=0;j<bays;j++){
        const tint=Math.abs(q.y-p.y)>Math.abs(q.x-p.x)?0:1
        for(let n=0;n<floors;n++){
          const a=n/floors,c=(n+1)/floors,m=c-.32/(top-base)
          const l=at(j,a),r=at(j+1,a),u=at(j,m),v=at(j+1,m)
          const shade=Math.sin(n/floors*9+(l[0]+186)*.14)
          b.quad(l,r,v,u,glass[tint+(shade>.6?2:shade>0?1:0)])
          b.quad(u,v,at(j+1,c),at(j,c),trim)
        }
      }
    }
    base=top
  }
  b.pop()
  b.build(ctx,{name:'Premier Tower'})
}
