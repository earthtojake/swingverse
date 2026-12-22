// Petrus Spronk, Architectural Fragment. City asset 1086745.
import {Batch,STREET} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'
import {elevation} from './grade.js'

const stone={kind:'stone',color:0x62606b},dark={kind:'stone',color:0x434251}
const lip={kind:'stone',color:0x88828a},gold={kind:'zinc',color:0xf4c16a}
const x=-666.2,z=-305,base=STREET+elevation(x,z)+.08
const height=u=>1.08-.43*u

export function fragment(ctx){
  const b=new Batch()
  b.push(x,base,z,0)
  // The top cornice descends to the pavement. Bury the lower courses
  // progressively so the last letters disappear below the walking plane.
  const point=(u,v,d)=>[u,height(u)+v,d]
  const a=-2.5,c=2.5
  b.quad(point(a,0,.51),point(c,0,.51),point(c,0,-.56),point(a,0,-.56),lip)
  b.quad([c,-.12,-.56],[a,-.12,-.56],point(a,0,-.56),point(c,0,-.56),dark)
  b.quad([a,-.12,-.56],[a,-.12,.51],point(a,0,.51),point(a,0,-.56),stone)
  let v=0,d=.51
  for(const [y,q,mat] of [[-.19,.51,lip],[-.25,.38,dark],[-.36,.38,stone],[-.43,.28,dark],
    [-.56,.27,lip],[-.65,.16,dark],[-1.29,.16,stone],[-1.35,.26,lip],[-1.48,.26,dark],[-2.3,.26,stone]]){
    b.quad(point(a,y,q),point(c,y,q),point(c,v,d),point(a,v,d),mat)
    v=y
    d=q
  }
  const gild={quad(p,q,r,s,mat){
    const project=([u,y,d])=>point(u+.34*y,y,d)
    b.quad(project(p),project(q),project(r),project(s),mat)
  }}
  lettering(gild,'LIBRARY',.21,-.985,.174,.39,gold,.95)
  for(const u of [-1.56,-.04,1.48]){
    for(const [v,d,h] of [[-.1,.515,.19],[-.98,.164,.62]])
      b.box(u,height(u)+v,d,.016,h,.008,dark)
  }
  b.box(-1.95,.54,.35,1,.15,.99,lip)
  for(let i=0;i<8;i++){
    const t=i*Math.PI/7
    b.rod([-1.95+.43*Math.cos(t),-.06,.42+.43*Math.sin(t)],
      [-1.95+.43*Math.cos(t),.47,.42+.43*Math.sin(t)],.083,stone,7)
  }
  b.pop()
  ctx.solid(x,base+.54,z,1.07,1.08,5,{yaw:Math.PI/2,slope:-.43,tag:'building'})
  b.build(ctx,{name:'Architectural Fragment'})
}
