// Kings Way crosses Crown at two levels. Both portals are oblique to the
// bridge, with the public footway under the southern end of the viaduct.
import {Batch,STREET,lamp} from '../island/water/kit.js'
import {lettering,slash} from '../world/bridge/landing/relief.js'
import {kPoint,kYaw,passageWidth,wayPoint,wayOffset} from './kingsProfile.js'
import {surveyTier} from './surveyTier.js'
import {pave} from './grade.js'

const limestone={kind:'stone',color:0xd2b599},sand={kind:'stone',color:0xb3957c}
const base={kind:'stone',color:0x6f666c},rust={kind:'stone',color:0x845746}
const bronze={kind:'iron',color:0x5d4840},brass={kind:'zinc',color:0xd3a555}
const white={kind:'paint',color:0xeee8dd},gold={kind:'paint',color:0xf2b652}
const blue={kind:'paint',color:0x204877},ink={kind:'iron',color:0x262b37}
const opal={kind:'light',color:0xffedbe,glow:1.04}
const teal={kind:'light',color:0x72efbf,glow:1.12}
const apron={kind:'stone',color:0xbaada0}
const sides=[-1,1]

// The 10472 river parapet crosses (d,u) = (165.4,12.9) and (178.3,-11.7).
// The southern elevation on 10479 reaches (295.4,-5.5) and (273.9,35.3).
const north=172.16,south=292.5,skew=.525
const edge=(d,s)=>wayOffset(d)+s*(passageWidth(d)-.2)
function end(s,plane){
  let lo=150,hi=300
  for(let i=0;i<20;i++){
    const d=(lo+hi)/2
    if(d+skew*edge(d,s)<plane)lo=d
    else hi=d
  }
  return (lo+hi)/2
}
function wall(b,ctx,s){
  const start=end(s,north),finish=end(s,south)
  const knots=[start,...[183,192,205,225,237,245,260,275].filter(d=>d>start&&d<finish),finish]
  const points=knots.map(d=>[edge(d,s),d])
  for(let i=1;i<points.length;i++){
    const [l,a]=points[i-1],[r,c]=points[i],len=Math.hypot(r-l,c-a)
    const angle=Math.atan2(r-l,c-a)
    const [x,z]=kPoint((a+c)/2,(l+r)/2)
    ctx.solid(x,STREET+8.91,z,.49,17.82,len+.04,{yaw:kYaw+angle,tag:'building'})
    b.push((l+r)/2,0,(a+c)/2,angle)
    b.box(0,8.91,0,.46,17.82,len+.12,limestone)
    for(const [y,h,colour] of [[.65,1.3,base],[4.18,.52,rust],[5,.17,brass],
      [9.81,3.3,sand],[12.11,.81,base],[15.56,.46,rust],[17.44,.62,bronze]])
      b.box(-s*.238,y,0,.05,h,len+.05,colour)
    for(const y of [4.21,15.58])b.box(-s*.29,y,0,.095,.103,len+.048,lamp)
    const n=Math.ceil(len/4.3)
    for(let t=0;t<n;t++){
      const z=len*((t+.5)/n-.5)
      if(!ctx.low){
        b.box(-s*.248,8.9,z,.032,17.7,.039,bronze)
        for(const y of [2.69,14.12])b.box(-s*.26,y,z,.071,.064,len/n,base)
      }
      if(t%2)continue
      b.box(-s*.28,8.89,z,.136,17.78,.44,sand)
      b.box(-s*.367,3.23,z,.075,.94,.18,opal)
      b.box(-s*.366,15.31,z,.075,1.51,.21,brass)
    }
    b.pop()
  }
  return points
}

// Complete the soffit between the skew portal planes. Services sit below
// the 17.8 m roof, with over 4.5 m clear above the painted traffic lanes.
function lining(b,ctx){
  const left=wall(b,ctx,-1),right=wall(b,ctx,1)
  const ceiling=[...left,...right.slice().reverse()].flat()
  surveyTier(b,ceiling,17.775,.001,base,undefined,true)
  for(const s of sides){
    // Two runs visible in the upper carriageway. Short kerb reflectors
    // keep the turn readable as the traffic emerges into daylight.
    for(let d=163;d<294;d+=6){
      const u=wayOffset(d)+s*6.86
      if(d+skew*u<north+2.6||d+skew*u>south-2.6)continue
      const angle=Math.atan2(wayOffset(d+2)-wayOffset(d-2),4)
      b.push(u,0,d,angle)
      b.box(0,17.718,0,.72,.11,4.66,ink)
      for(const x of [-.174,.174])b.box(x,17.64,0,.162,.051,4.17,opal)
      if(!ctx.low){
        for(const x of [-1.2,1.2])b.box(x,17.733,0,.094,.089,6.08,bronze)
      }
      b.pop()
    }
  }
  for(const [plane,sign] of [[north,-1],[south,1]]){
    const u1=edge(end(-1,plane),-1),u2=edge(end(1,plane),1),u=(u1+u2)/2
    const w=(u2-u1)*Math.hypot(1,skew)
    b.push(u,0,plane-skew*u,Math.atan(skew)+(sign<0?Math.PI:0))
    b.box(0,18.61,0,w+.62,1.81,.55,limestone)
    b.box(0,18.11,.36,w+.8,.48,.4,bronze)
    b.box(0,18.06,.58,w+.77,.093,.11,brass)
    b.box(0,19.31,.21,w+.9,.24,.81,sand)
    for(let x=-w/2+.6;x<w/2;x+=1.62)b.box(x,18.75,.292,.044,.75,.042,sand)
    b.pop()
  }
}

function arrow(b,x,y,z,col){
  slash(b,x,y+.32,x,y-.26,z,.085,col)
  for(const s of sides)slash(b,x,y-.28,x+s*.23,y-.04,z,.09,col)
}

function parking(b){
  // Entrance 3 in Crown's visitor map, on the low bridge decks.
  for(const s of sides){
    const d=178,u=s*13.2,y=6.42
    b.push(u,0,d,s>0?Math.PI:0)
    b.box(0,y,0,6.91,1.4,.21,ink)
    b.box(0,y,.114,6.73,1.29,.066,blue)
    if(s>0){
      lettering(b,'P',-2.73,y,.17,.83,white)
      lettering(b,'BASEMENT',.24,y,.17,.53,white)
    }else lettering(b,'KING ST',0,y,.17,.56,white)
    arrow(b,2.6,y,.18,teal)
    // Cantilevers fixed to the outer girders of the high deck.
    b.box(.38,7.55,0,7.37,.26,.32,bronze)
    b.box(3.84,8.95,0,.34,3.14,.34,bronze)
    b.beam([3.84,10.21,0],[-1,7.58,0],.18,.22,bronze)
    for(const x of [-2.92,2.92])b.box(x,7.26,0,.1,.42,.11,bronze)
    b.pop()
  }
}

function ground(b,ctx){
  // Carry the low bridge footways past the deck piers. Surface geometry
  // must use the terrain grid here, not roadElevation on the flyover.
  for(const s of sides){
    const at=(d,t,y)=>{
      const [x,z]=wayPoint(d,s*t)
      return [x,y,z]
    }
    const last=s>0?285:299
    const stops=[225,237,245,260,275,...(s<0?[290]:[]),last]
    function strip(a,c,l,r,y,colour){
      const poly=[at(a,l,y),at(c,l,y),at(c,r,y),at(a,r,y)]
      pave(b,s>0?poly:poly.reverse(),colour)
    }
    for(let i=1;i<stops.length;i++){
      const a=stops[i-1],c=stops[i]
      strip(a,c,9,12.48,.088,apron)
      strip(a,c,8.95,9.19,.098,gold)
      strip(a,c,1.28,1.45,.079,white)
      for(let d=a+1;d<c-2;d+=6)strip(d,d+2,5.04,5.19,.081,white)
      if(!ctx.low)for(let d=a+.85;d<c-.05;d+=1.51)strip(d,d+.042,9.21,12.42,.097,base)
    }
  }
  // Join the two returns to 1383898, keeping its surveyed taper. The
  // following opening to path 1383824 is a driveway, not solid paving.
  for(const [side,last,a,c] of [[1,285,[649.13,680.75],[647.03,676.54]],
    [-1,299,[658.19,698.94],[659.54,701.66]]]){
    const pt=([x,z])=>[x,.084,z]
    const quad=[pt(wayPoint(last,side*9)),pt(a),pt(c),pt(wayPoint(last,side*12.48))]
    pave(b,side===1?quad:quad.reverse(),apron)
  }
  const cross=(a,c,w,y,style)=>{
    const at=(d,t)=>[659.62+6.96*d+t,y,700.43+12.97*d-.5*t]
    pave(b,[at(a,-w),at(c,-w),at(c,w),at(a,w)],style)
  }
  for(let i=0;i<13;i++)cross(.028+.075*i,.06+.075*i,.91,.066,white)
  for(const t of [0,1])cross(t-.016,t+.016,.8,.079,gold)
}

export function crownPortal(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  ground(b,ctx)
  b.push(365,0,634,kYaw)
  lining(b,ctx)
  parking(b)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Crown and Kings Way portals'})
}
