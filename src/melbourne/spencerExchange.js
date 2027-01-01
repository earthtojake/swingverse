// Route 96, Southern Cross Station. The two straight lines already
// belong to the grid. Fill the missing turnout and span the station
// frontage with contact wires, using the same curve as the moving car.
import {Batch,STREET,steel,ashlar,lamp} from '../island/water/kit.js'
import {roadElevation} from './grade.js'
import {arc,tangent,spencerPoint,crossingEnds,crossingStops} from './spencerLine.js'
import {stopLabel,number} from './platformSigns.js'

const green={kind:'paint',color:0x15624e},glass={kind:'glass',color:0x4f777d}
const iron={kind:'iron',color:0x303042},cap={kind:'zinc',color:0xb1b6b4}
const stone={kind:'stone',color:0x848085},gold={kind:'paint',color:0xffc63a}
const sides=[-1,1]

function turnout(b){
  function at(d,u,h){
    const [x,z]=spencerPoint(d,u)
    return [x,STREET+h,z]
  }
  // The curve meets the last Bourke rail at z=838. Narrow strips
  // overlap the two straight track beds without leaving a sliver of road.
  const n=22
  for(let i=-1;i<n;i++){
    const start=tangent-arc+(i<0?-2:i*arc/n),end=tangent-arc+(i+1)*arc/n
    const strip=(u,w,h,m)=>{
      const l=u-w/2,r=u+w/2
      b.quad(at(start,l,h),at(end,l,h),at(end,r,h),at(start,r,h),m)
    }
    strip(0,7.05,.169,stone)
    for(const s of sides){
      for(const gauge of [1.2,2.6]){
        const u=s*gauge
        strip(u,.34,.19,iron)
        strip(u,.12,.228,steel)
      }
      strip(3.51*s,.096,.195,iron)
      b.beam(at(start,1.9*s,6.96),at(end,1.9*s,6.96),.052,.052,iron)
    }
  }
}

function island(ctx,b,s){
  // Across the stop the Southern Cross entrance apron is level.
  // DTP 302497 entrance pairs are 87 m apart. Keep four metres
  // for a ramp at each end, and leave the inner aisle unobstructed.
  const [left,right]=crossingEnds,start=left+4,end=right-4
  const u=4.83*s,mid=(start+end)/2,len=end-start,yaw=Math.PI/2
  const solid=(v,y,d,w,h,l,tag,slope=0)=>ctx.solid(d,STREET+y,864-v,w,h,l,
    {yaw,slope,tag,grip:tag==='shelter'})
  b.push(0,STREET,864,yaw)
  for(const [a,c,h,k] of [[left,start,.06,.34],[start,end,.34,.34],[end,right,.34,.06]]){
    b.beam([u,h-.145,a],[u,k-.145,c],2.68,.29,ashlar)
    b.beam([s*3.72,h+.014,a],[s*3.72,k+.014,c],.29,.024,gold)
    solid(u,(h+k)/2-.145,(a+c)/2,2.68,.29,c-a,'platform',(k-h)/(c-a))
  }
  const rail=s*6.08
  for(const h of [.64,1.36])b.box(rail,h,mid,.067,.076,len,iron)
  for(let i=0;i<=32;i++)b.box(rail,.85,start+i*len/32,.084,1.04,.09,iron)
  solid(rail,.85,mid,.08,1.04,len,'rail')
  for(const d of [start+1.5,end-1.5]){
    b.box(s*5.79,1.95,d,.12,3.23,.13,iron)
    for(const face of sides){
      b.push(s*5.79,3.06,d,face===1?0:Math.PI)
      if(face===1)b.box(0,0,0,1.1,1.25,.13,green)
      number(b,96,0,.19,.08,.63,lamp)
      number(b,122,0,-.34,.08,.34,gold)
      b.pop()
    }
  }
  for(const d of [crossingStops[0],mid,crossingStops[1]]){
    b.box(u,3.37,d,2.64,.19,14.4,green)
    b.box(u,3.245,d,2.48,.065,14.24,cap)
    b.box(s*4.05,3.186,d,.09,.055,13.82,lamp)
    solid(u,3.37,d,2.64,.19,14.4,'shelter')
    for(const v of [-6.8,0,6.8]){
      b.box(s*5.84,1.8,d+v,.12,2.97,.14,iron)
      b.beam([s*5.84,2.49,d+v],[s*4.65,3.22,d+v],.076,.09,steel)
      if(!ctx.low)b.box(u,3.485,d+v,2.6,.057,.062,cap)
    }
    b.box(s*5.9,1.68,d,.035,2.02,13.65,glass)
    b.box(s*5.865,1.58,d,.044,.09,13.65,ashlar)
    solid(s*5.87,1.85,d,.16,2.98,13.7,'prop')
    for(const delta of [-3.85,3.85]){
      b.box(s*5.55,.79,d+delta,.45,.114,4.26,iron)
      for(const v of [-1.5,1.5])b.box(s*5.6,.55,d+delta+v,.37,.45,.115,steel)
      solid(s*5.55,.59,d+delta,.45,.5,4.26,'prop')
    }
    // The central bay carries a station name on both long fascias.
    if(d!==mid)continue
    for(const face of sides){
      b.push(u+face*1.29,2.9,d,face*Math.PI/2)
      b.box(0,0,0,12.3,.68,.1,green)
      stopLabel(b,'122  SOUTHERN CROSS STATION',.068,.41,lamp)
      b.pop()
    }
  }
  b.pop()
}

export function spencerExchange(ctx){
  const b=new Batch()
  turnout(b)
  for(const side of sides){
    island(ctx,b,side)
    const z=864+1.9*side
    const contact=x=>[x,STREET+roadElevation(x,z)+6.96,z]
    for(let x=-780;x<265;x+=10)b.beam(contact(x),contact(Math.min(265,x+10)),.05,.05,iron)
  }
  for(let x=-762;x<265;x+=38){
    if(Math.abs(x-Math.round(x/232)*232)<19)continue
    const h=STREET+roadElevation(x,864)
    for(const s of sides){
      b.rod([x,h,864+9.76*s],[x,h+7.55,864+9.76*s],.095,iron,6,.065)
      b.box(x,h+6.4,864+9.05*s,.23,.14,1.5,steel)
      b.box(x,h+6.29,864+8.84*s,.216,.084,.92,lamp)
    }
    b.box(x,h+7.03,864,.05,.05,19.54,iron)
  }
  b.build(ctx,{name:'Southern Cross tram interchange'})
}
