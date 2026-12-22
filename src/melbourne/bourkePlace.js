// Bourke Place, 807222. The office survey ends below the diagonal crown.
// Use a common roof datum across the sloping Bourke / King Street site.
import {ShapeUtils,Vector2} from 'three'
import {Batch,STREET} from '../island/water/kit.js'
import {area,simplify} from '../island/polygon.js'
import {elevation} from './grade.js'
import survey from './bourkePlace.json' with {type:'json'}

export const bourkeDatum=elevation(-272,587)
export const bourkeStrip=(x,z,h)=>x> -294&&x< -251&&z>565&&z<609&&(h===202.6||h===54.1)
const stone={kind:'stone',color:0xd4cfc0},concrete={kind:'stone',color:0x899398}
const metal={kind:'zinc',color:0x95a5ac},frame={kind:'iron',color:0x506577}
const glass=[0x172f48,0x253f5b,0x325471,0x456681].map(color=>({kind:'glass',color}))
const y=STREET+bourkeDatum

function shaft(b,base,top,floors,low){
  const ring=simplify(survey[top],low?.17:.055),points=[]
  for(let j=0;j<ring.length;j+=2)points.push(new Vector2(ring[j],ring[j+1]))
  if(area(ring)>0)points.reverse()
  const at=i=>[points[i].x,top,points[i].y]
  for(const [a,c,d] of ShapeUtils.triangulateShape(points,[]))b.tri(at(d),at(c),at(a),concrete)
  for(const [i,p] of points.entries()){
    const q=points[(i+1)%points.length],w=p.distanceTo(q),dy=(top-base)/floors
    const straight=w>18
    b.push(p.x,0,p.y,-Math.atan2(q.y-p.y,q.x-p.x))
    const bays=Math.ceil(w/(low?4:2.1))
    for(let j=0;j<floors;j++){
      const a=base+dy*j,h=a+dy-(straight?1.21:.53)
      for(let k=0;k<bays;k++){
        const l=k*w/bays,r=(k+1)*w/bays
        b.quad([l,a,0],[r,a,0],[r,h,0],[l,h,0],glass[(i+7*k+j*3)%13%3])
      }
      b.quad([0,h,0],[w,h,0],[w,a+dy,0],[0,a+dy,0],stone)
    }
    if(straight){
      for(let j=1;j<bays;j++){
        const x=j*w/bays
        b.quad([x-.05,base,.02],[x+.05,base,.02],[x+.05,top,.02],[x-.05,top,.02],frame)
      }
      for(let j=1;j<=3;j++)b.box(j*w/4,(base+top)/2,.13,1.26,top-base,.32,stone)
      for(const a of [54.1,134.3]){
        if(a<base||a>=top)continue
        const x=w*.6
        b.box(x,a+4,.18,w*.22,8,.44,glass[0])
        b.rod([x,a,.51],[x,a+8,.51],.55,metal,10)
      }
    }
    b.pop()
  }
}

function crown(ctx,b){
  const low=202.6,high=224,dz=24,grade=(high-low)/dz
  const x=-272,z=582
  b.quad([-287,low,570],[-287,high,594],[-257,high,594],[-257,low,570],metal)
  b.box(x,(low+high)/2,593.9,30,high-low,.2,concrete)
  for(let i=-7;i<=7;i++)b.beam([x+2*i,low,570],[x+2*i,high,594],.09,.064,frame)
  for(const sign of [-1,1]){
    const u=x+sign*15
    const face=[[u,low,570],[u,low,594],[u,high,594]]
    b.tri(...(sign>0?face.reverse():face),stone)
    for(let j=1;j<12;j++){
      const a=570+2*j
      b.box(u,low+j*grade,a,.14,2*j*grade,.09,metal)
    }
  }
  // A sloping solid thick enough to close the wedge down to the main roof.
  ctx.solid(x,y+low,z,30,high-low,dz,{slope:grade,tag:'roof'})
  for(const u of [-286,-272,-258]){
    for(const v of [594,604]){
      b.box(u,213.3,v,.55,21.4,.55,metal)
      ctx.solid(u,y+213.3,v,.55,21.4,.55,{tag:'pier'})
    }
    for(let i=0;i<4;i++){
      const h=low+i*5.35
      b.box(u,h,599,.42,.4,10,metal)
      for(const s of [-1,1])b.beam([u,h,599+s*5],[u,h+5.35,599-s*5],.21,.21,metal)
    }
    b.box(u,223.78,599,.54,.44,10.42,metal)
    ctx.solid(u,y+223.78,599,.54,.44,10.42,{tag:'rail'})
  }
  for(const u of [-279,-265])for(const s of [-1,1]){
    b.beam([u+7*s,low,604],[u-7*s,213.3,604],.26,.26,metal)
    b.beam([u-7*s,213.3,604],[u+7*s,224,604],.26,.26,metal)
  }
  for(const v of [594,604]){
    b.box(x,223.7,v,28,.6,.54,metal)
    ctx.solid(x,y+223.7,v,28,.6,.54,{tag:'rail'})
  }
  b.box(x,223.73,596,5,.54,4,frame)
  ctx.solid(x,y+223.73,596,5,.54,4,{tag:'roof'})
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3,u=x+1.35*Math.cos(a),v=596+1.35*Math.sin(a)
    b.beam([u,224,v],[x,243,596],.19,.19,metal)
    for(let i=1;i<7;i++){
      const h=224+2.5*i
      b.beam([x,h-2,596],[x+(u-x)*(243-h)/19,h,596+(v-596)*(243-h)/19],.09,.09,metal)
    }
  }
  b.rod([x,224,596],[x,254,596],.51,frame,10,.15)
  for(let i=0;i<7;i++)b.box(x,229+i*3.6,596,2.3,.15,.15,metal)
  b.sphere(x,254,596,.25,.28,.25,{kind:'light',color:0xff4936},6,4)
  ctx.solid(x,y+239,596,1,30,1,{r:.5,tag:'mast'})
}

export function bourkePlace(ctx){
  const b=new Batch()
  b.push(0,y,0)
  shaft(b,14,54.1,10,ctx.low)
  shaft(b,54.1,202.6,39,ctx.low)
  // The general strip fitter omits narrow bands along the rounded
  // north and south corners. Close the gaps where a runner can fall
  // through the roof, keeping the two setbacks independently landable.
  for(const [a,c,l,r,top] of [
    [-289.29,-257.1,605.22,607.3,202.6],[-287.3,-255.5,565.55,566.8,202.6],
    [-293.45,-289.29,603.4,607.86,54.1],[-255.5,-251.17,565.55,569.71,54.1]
  ])ctx.solid((a+c)/2,y+top/2,(l+r)/2,c-a,top,r-l)
  crown(ctx,b)
  b.pop()
  b.build(ctx,{name:'Bourke Place'})
}
