import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET,rng} from '../island/water/kit.js'
import {inside} from '../island/polygon.js'
import {elevation} from './grade.js'
import {lettering} from '../world/bridge/landing/relief.js'
import survey from './pond.json' with {type:'json'}

// Reconcile the inner bank with the more recent council footway around
// the memorial and its southern entrance. Keep the open eastern arm.
const ring=[...survey.slice(0,18),102.89,-1183.35,98,-1177,98,-1171,
  100,-1166,104,-1159,111,-1160,117,-1165,122,-1166,...survey.slice(30)]
export const inPond=(x,z)=>x>=92&&x<=131&&z< -1135&&inside([ring],x,z)
const rock={kind:'stone',color:0xa09483},slate={kind:'stone',color:0x645d56}
const bronze={kind:'iron',color:0x58473b},leaf={kind:'leaf',color:0x667d43}
const pool={kind:'glass',color:0x396c69},foam={kind:'glass',color:0xb8d7d2}

function memorial(ctx,b,y){
  const x=102.7,z=-1179.3,yaw=1.1
  b.push(x,y,z,yaw)
  b.sphere(0,.06,0,2,.34,1.57,slate,12,5)
  b.rod([0,.18,0],[0,1.6,0],.8,rock,9,.74)
  b.rod([0,1.6,0],[0,2.57,0],.74,rock,9,.1)
  b.box(0,.78,.78,.92,.27,.06,bronze)
  lettering(b,'J F KENNEDY',0,.78,.82,.09,0xdfcda2)
  // Small, stylised bronze relief on the standing stone.
  b.sphere(0,1.54,.75,.2,.26,.09,bronze,8,6)
  b.sphere(-.17,1.5,.77,.08,.054,.06,bronze,5,4)
  b.sphere(.04,1.28,.78,.23,.1,.06,bronze,7,4)
  for(let i=0;i<8;i++){
    const a=i*2.4,r=1.23+.42*(i%2)
    b.sphere(r*Math.cos(a),.22,r*Math.sin(a),.45,.32,.39,rock,7,4)
  }
  b.pop()
  ctx.solid(x,y+1.28,z,1.52,2.56,1.52,{r:.76,tag:'monument'})
  ctx.solid(x,y+.18,z,3.3,.36,3.3,{r:1.65,tag:'monument'})
}

export function treasuryPond(ctx){
  const b=new Batch(),random=rng(8184169),y=STREET+elevation(111,-1150)
  const points=[]
  for(let j=0;j<ring.length;j+=2)points.push(new Vector2(ring[j],ring[j+1]))
  const at=i=>[points[i].x,y+.04,points[i].y]
  for(const [a,c,d] of ShapeUtils.triangulateShape(points,[]))b.tri(at(d),at(c),at(a),pool)
  for(const [i,p] of points.entries()){
    const q=points[(i+1)%points.length],n=Math.ceil(p.distanceTo(q)/.92)
    for(let j=0;j<n;j++){
      const x=p.x+(q.x-p.x)*j/n,z=p.y+(q.y-p.y)*j/n
      b.sphere(x,y+.02,z,.44+random()*.35,.12+.18*random(),.59,random()<.5?rock:slate,6,4)
      if(x<101&&random()<.65)b.sphere(x-.41,y+.27,z,.75,.66,.72,leaf,7,4)
    }
  }
  // Low marginal plants around the open shore. Leave a gap at the path.
  for(const [x,z] of [[100,-1146],[96,-1162],[97,-1189],[116,-1194],[124,-1189],[126,-1151],[110,-1141]]){
    for(let j=0;j<(ctx.low?8:22);j++){
      const u=x+random()*4-2,v=z+random()*3-1.5,h=.35+random()*.69
      for(const dir of [-1,1])b.tri([u-.14,y,v],[u+dir*.3,y+h,v+.2],[u+.14,y,v],leaf)
    }
  }
  // Short broken reflections and the aerator plume clear of the paths.
  for(let i=0;i<(ctx.low?110:310);i++){
    const x=94+34*random(),z=-1196+58*random(),r=.12+random()*.76
    if(inPond(x-r,z)&&inPond(x+r,z))b.tri([x-r,y+.06,z],[x,y+.06,z+.11],[x+r,y+.06,z],0x68988c)
  }
  for(let i=0;i<(ctx.low?12:28);i++){
    const a=i*2.4,h=1+random()*1.35,r=.46+random()*.87
    const at=t=>[114+r*t*Math.cos(a),y+.06+h*4*t*(1-t),-1151+r*t*Math.sin(a)]
    for(let j=0;j<6;j++)b.rod(at(j/6),at((j+1)/6),.027,foam,4)
  }
  for(let i=0;i<26;i++){
    const t=i*2.4,r=.24+random()*1.18
    b.sphere(114+r*Math.sin(t),y+.07,-1151+r*Math.cos(t),.26,.07,.21,foam,5,3)
  }
  memorial(ctx,b,y)
  b.build(ctx,{name:'Treasury Gardens lake'})
}
