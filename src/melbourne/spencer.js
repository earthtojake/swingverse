import {parapet,spencerIron} from './spencerIron.js'
import {spencerNorth,spencerStops} from './spencerLine.js'
import {junctionPoint,junctionStop} from './normanbyProfile.js'
// Council 806853. The footprint is centred at z=861.84. Ease the
// approach grades into the level streets on either side of the Yarra.
import {stopLabel} from './platformSigns.js'
import {Batch,STREET,asphalt,granite,steel,lamp,ashlar} from '../island/water/kit.js'

export const spencer=['Spencer Street Bridge',408,862,523,862,32]
// Two openings in the western parapet link the covered crossing.
export const spencerLinks=[[410.4,414.75],[517,522]]
// 2018 City cloud, tile +014 +009. Centreline medians in metres AHD,
// translated to keep the existing playable crest and both river walks.
// Blend back to the level grid beyond the sampled portion at each end.
const survey=[[390,3.05],[408,3.53],[428,4.23],[447,4.83],[455,5.13],
  [466,5.18],[477,5.08],[485,4.88],[502,4.31],[523,3.47],[545,2.18]]
const shift=5.5-5.18
export const profile=[[341,0],...survey.map(([d,h])=>[d,h+shift]),[575,.86],[596,0]]
export function spencerRise(x){
  if(x<profile[0][0])return 0
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[c,k]=profile[i]
    if(x<=c)return h+(x-a)*(k-h)/(c-a)
  }
  return 0
}

// A local Route 96 shuttle on each track. Sample the rail heights
// beneath the two ends to pitch the moving solid with the car.
// Each 600 s run continues north to Bourke after the Clarendon turn.
// Travel is measured along the rail centre, including the Normanby bend.
const casino=spencerStops[1][0]-596,batman=spencerStops[0][0]-596
const legs=[[0,6,batman],[50,56,casino],[126,144,junctionStop],
  [214,220,casino],[264,270,batman]]
export function spencerTram(t,side,ground){
  const time=((t-(side<0?150:0))%600+600)%600
  if(time>=270)return spencerNorth(time,side)
  let i=0
  while(i+1<legs.length&&time>=legs[i+1][0])i++
  const [arrival,leave,start]=legs[i]
  const f=time>leave?(time-leave)/(legs[i+1][0]-leave):0
  const d=f?start+(legs[i+1][2]-start)*f*f*(3-2*f):start
  const point=u=>junctionPoint(u,side*1.66)
  const level=u=>{
    if(u<=0)return spencerRise(u+596)
    const [a,b]=point(u)
    return ground(a,b)
  }
  const [x,z,yaw]=point(d),a=level(d-13),b=level(d+13)
  const open=Math.max(0,Math.min(1,(time-arrival)*2,(Math.min(leave,arrival+6)-time)*2))
  return [x,z,(a+b)/2,yaw,(b-a)/26,open]
}

export function spencerBridge(ctx){
  const b=new Batch(),iron={kind:'iron',color:0x35535b}
  const paint={kind:'paint',color:0xffefcd}
  const sides=[-1,1],yaw=Math.PI/2
  b.push(0,STREET,862,yaw)
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[c,k]=profile[i],len=c-a,mid=(a+c)/2
    function line(t,y,w,height,style){
      b.beam([t,h+y,a],[t,k+y,c],w,height,style)
    }
    function solid(t,y,w,height,tag){
      ctx.solid(mid,STREET+(h+k)/2+y,862-t,w,height,len+.01,{yaw,slope:(k-h)/len,tag})
    }
    line(0,-.42,32,.94,asphalt)
    solid(0,-.43,32,.94,'bridge')
    // Shallower beams below the dry approaches leave headroom over
    // the riverside walks, including the lower south abutment.
    const web=a>=408&&c<=523?.7:.31
    for(let t=-14;t<=14;t+=4){
      line(t,-.88-web/2,.22,web,iron)
      line(t,-.88-web,.56,.1,steel)
    }
    for(const s of sides){
      line(s*14.15,.066,3.7,.12,granite)
      line(s*12.25,.1,.18,.11,ashlar)
      const gap=s<0&&spencerLinks.find(([l,r])=>l>=a&&r<=c)
      for(const [l,r] of gap?[[a,gap[0]],[gap[1],c]]:[[a,c]])
        parapet(ctx,b,s,l,r,spencerRise(l),spencerRise(r))
      for(const t of [.94,2.38])line(s*t,.078,.09,.05,steel)
      for(const t of [3.7,7.8])for(let d=a+1;d<c-3;d+=8)
        b.beam([s*t,spencerRise(d)+.085,d],[s*t,spencerRise(d+3)+.085,d+3],.13,.02,paint)
    }
  }
  spencerIron(ctx,b,spencerRise,profile)
  for(const d of [292,341,374,408,447,485,523,560,596]){
    const y=spencerRise(d)
    for(const s of sides){
      const t=(d<341?11.8:15.75)*s
      b.box(t,y+.37,d,.78,1.85,1.3,ashlar)
      b.rod([t,y+1,d],[t,y+8,d],.16,iron,8,.085)
      b.box(t,y+8,d,.53,.83,.53,lamp)
      b.box(t,y+8.47,d,.72,.15,.72,iron)
    }
    const reach=d<341?11.8:15.75
    b.beam([-reach,y+6.95,d],[reach,y+6.95,d],.05,.05,iron)
  }
  // Blend the existing grid tracks into the surveyed bridge axis.
  for(const side of sides){
    for(const t of [.94,2.38]){
      b.beam([side*(t+.24)-2,.11,265],[side*t,.11,292],.1,.05,steel)
      b.beam([side*t,.11,292],[side*t,.11,341],.1,.05,steel)
    }
    b.beam([side*1.9-2,6.92,265],[side*1.66,6.92,292],.06,.06,iron)
    const wires=[292,...profile.map(([d])=>d)]
    for(let j=1;j<wires.length;j++){
      const point=d=>[side*1.66,spencerRise(d)+6.92,d]
      b.beam(point(wires[j-1]),point(wires[j]),.06,.06,iron)
    }
    for(const [d,label] of spencerStops){
      const u=side*4.7
      // Break the Casino platform at station 523, where the grade
      // changes. The ramp ends follow the same profile as the tram.
      const cuts=[-19,-15,...profile.map(([x])=>x-d).filter(v=>v> -15&&v<15),15,19]
      const top=a=>spencerRise(d+a)+(Math.abs(a)===19?.05:.34)
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],c=cuts[i],y=top(a),v=top(c)
        b.beam([u,y-.15,d+a],[u,v-.15,d+c],2.8,.3,granite)
        b.beam([side*3.54,y+.012,d+a],[side*3.54,v+.012,d+c],.25,.02,0xffc945)
        ctx.solid(d+(a+c)/2,STREET+(y+v)/2-.15,862-u,2.8,.3,c-a,
          {yaw,slope:(v-y)/(c-a),tag:'platform'})
        if(i===1||i===cuts.length-1)continue
        for(const h of [.54,1.02])b.beam([side*6,y+h,d+a],[side*6,v+h,d+c],.066,.066,iron)
      }
      for(let k=-15;k<=15;k+=2.5)b.box(side*6,top(k)+.51,d+k,.095,1.06,.095,iron)
      for(const delta of [-8,6]){
        const x=d+delta,y=spencerRise(x)
        for(const k of [-3,3]){
          b.box(side*5.93,spencerRise(x+k)+1.74,x+k,.14,2.8,.14,iron)
          b.beam([side*5.93,y+2.25,x+k],[side*4.65,y+3.1,x+k],.1,.12,iron)
        }
        b.box(u,y+3.19,x,2.75,.2,8,iron)
        ctx.solid(x,STREET+y+3.19,862-u,2.75,.2,8,{yaw,tag:'shelter'})
        b.box(u,y+3.06,x,.15,.06,6,lamp)
        b.box(side*5.87,y+1.63,x,.045,1.53,5.86,{kind:'glass',color:0x496375})
        b.box(side*5.82,y+1.48,x,.06,.12,5.86,paint)
        b.box(side*5.57,y+.83,x,.52,.12,3.1,ashlar)
        for(const k of [-1.14,1.14])b.box(side*5.62,y+.58,x+k,.31,.53,.1,steel)
        for(const face of [-1,1]){
          b.push(u+face*1.3,y+2.82,x,face*Math.PI/2)
          b.box(0,0,0,7.9,.58,.12,0x176352)
          stopLabel(b,label,.08,.32,lamp)
          b.pop()
        }
      }
    }
  }
  b.pop()
  b.build(ctx,{name:'Spencer Street Bridge'})
}
