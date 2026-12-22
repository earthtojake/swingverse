import {Batch,STREET} from '../island/water/kit.js'
import survey from './mallFurniture.json' with {type:'json'}

const steel={kind:'zinc',color:0xc7c6c3},iron={kind:'iron',color:0x393845}
const light={kind:'light',color:0xffeac1},leaf={kind:'leaf',color:0x537849}
const bloom=[0xffafbf,0xffd464,0xce3644].map(color=>({kind:'leaf',color}))
const granite={kind:'stone',color:0xa85d51},polish={kind:'stone',color:0xbf7768}
const base=STREET+.21

// Simon Perry, The Public Purse. Two gathered stone shells and a double
// clasp. Keep the narrow hinge ends free of the neighbouring tram stop.
function purse(ctx){
  const b=new Batch(),[x,z]=survey.purse
  b.push(x,base,z,0)
  const n=ctx.low?24:48
  const point=(i,t,side)=>{
    const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
    const fold=.065*Math.sin(14*a)*Math.sin(t*2)*Math.max(0,s)
    return [c*(.92+.08*s)*Math.cos(t),.4+side*(.073+((side>0?.38:.32)+fold)*Math.sin(t)),.66*s*Math.cos(t)-.09]
  }
  for(const side of [-1,1])for(let i=0;i<n;i++){
    const count=ctx.low?4:8
    for(let j=0;j<count;j++){
      const t=j*Math.PI/(2*count),u=(j+1)*Math.PI/(2*count)
      const q=[point(i,t,side),point(i,u,side),point(i+1,u,side),point(i+1,t,side)]
      if(side<0)q.reverse()
      if(j+1===count)b.tri(q[0],q[1],q[3],granite)
      else b.quad(...q,j===0?polish:granite)
    }
    if(i<n/2){
      const rim=j=>[.91*Math.cos(j*2*Math.PI/n),.4+side*.052,.68*Math.sin(j*2*Math.PI/n)]
      b.rod(rim(i),rim(i+1),.054,steel,6,.054,false)
    }
  }
  for(const s of [-1,1]){
    b.rod([s*.83,.4,0],[s*.96,.4,0],.105,iron,10)
    b.rod([s*.12,.4,.66],[s*.08,.46,.83],.045,steel,6)
    b.sphere(s*.08,.46,.83,.08,.08,.08,steel,8,5)
  }
  b.pop()
  b.build(ctx,{name:'The Public Purse'})
  ctx.solid(x,base+.397,z,1.51,.794,1.02,{yaw:0})
}

export function mallFurniture(ctx){
  purse(ctx)
  const b=new Batch(),low=ctx.low
  for(const [x,z,kind,len] of survey.items){
    b.push(x,base,z,x< -232?Math.PI/2:-Math.PI/2)
    if(kind==='post'){
      b.rod([0,0,0],[0,1,0],.127,steel,low?5:8)
      b.rod([0,.78,0],[0,.86,0],.131,iron,6)
    }else if(kind==='chair'||kind==='bench'){
      const chair=kind==='chair'
      for(const u of chair?[0]:[-len*.36,len*.36])b.box(u,.21,0,.109,.42,.31,iron)
      b.box(0,.45,0,len,.09,.51,steel)
      b.box(0,.676,-.205,len,.443,.067,steel)
      if(!low)for(let i=0;i<4;i++)b.box(0,.55+i*.098,-.164,len,.022,.022,iron)
      if(!chair)b.box(0,.405,.247,len,.051,.027,light)
    }else if(kind==='flowers'){
      b.box(0,.33,0,1.04,.66,.89,iron)
      b.sphere(0,.68,0,.52,.26,.45,leaf,6,4)
      for(let j=0;j<(low?3:8);j++){
        const a=j*2.4
        b.sphere(.38*Math.cos(a),.86,.3*Math.sin(a),.105,.11,.11,bloom[j%3],4,3)
      }
    }else if(kind==='tap'){
      b.rod([0,0,0],[0,.86,0],.105,steel,6)
      b.rod([0,.86,0],[0,.96,0],.13,steel,8,.26)
      b.rod([0,.96,.15],[0,1.08,.15],.032,iron,5)
    }else{
      for(const s of [-1,1]){
        b.box(s*.34,.62,0,.65,1.24,.62,iron)
        b.box(s*.34,1.02,.316,.53,.22,.03,s===1?bloom[1]:steel)
        b.box(s*.34,1.02,.338,.36,.125,.027,iron)
      }
    }
    b.pop()
  }
  // The suspended grid is above the live contact wires. Thin cords
  // disappear with the seating detail and never obstruct a swing.
  if(!low){
    const point=(u,z)=>[-232+u,STREET+9.7+u*u*.008,z]
    for(let i=-5;i<=5;i++)b.rod(point(i*3,-276),point(i*3,-84),.021,iron,4,.021,false)
    for(let z=-276;z<=-84;z+=4){
      for(let u=-15;u<15;u+=6)b.rod(point(u,z),point(u+6,z),.022,iron,4,.022,false)
    }
  }
  const mesh=b.build(ctx,{name:'Bourke Street Mall furniture'})
  mesh.geometry.computeBoundingBox()
  ctx.tick(()=>{
    if(ctx.camera)mesh.visible=mesh.geometry.boundingBox.distanceToPoint(ctx.camera.position)<(low?98:170)
  })
}
