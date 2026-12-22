// Roy Grounds' three buildings on St Kilda Road. Survey structures
// 813491, 810427 and 802766 in the City of Melbourne 2023 extract.
import {hallWalk} from './hamerWalk.js'
import {STREET,edges,ngon,outline,rect,bands} from '../island/landmarks/kit.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import {Batch,rng} from '../world/batch.js'

const concrete={kind:'stone',color:0xb39b86},bronze={kind:'zinc',color:0xb87538}
const glass={kind:'glass',color:0x28566a},iron={kind:'iron',color:0x282836}
const light={kind:'light',color:0xffdea3},ivory={kind:'paint',color:0xffecd6}
const blue={kind:'stone',color:0x484558},pool={kind:'glass',color:0x348787}
const tau=2*Math.PI
function drum(b,solid,x,z,r,lo,hi,style){
  b.rod([x,lo,z],[x,hi,z],r,style,48)
  solid(x,(hi+lo)/2,z,2*r,hi-lo,2*r,0,r)
}

function hamer(b,block,solid,low){
  hallWalk(b,block,solid,low)
  const x=527,z=-241
  drum(b,solid,x,z,34,0,5.8,glass)
  drum(b,solid,x,z,31,5.8,15.7,concrete)
  drum(b,solid,x,z,24.7,15.7,18.8,0x786557)
  const ring=ngon(x,z,34,48)
  bands(b,ring,[5.55],concrete,{h:.45,d:.45})
  edges(b,ring,(b,len,i)=>{
    b.box(0,2.85,.1,.23,5.7,.31,iron)
    if(i<24||i>39){
      b.box(0,6.55,.22,.08,.76,.09,iron)
      b.box(0,6.85,.22,len+.04,.13,.13,iron)
    }
    if(i%4===0)b.box(0,5,.1,len,.1,.2,light)
  })
  // Glazed upper terrace with concrete blades and openings to the river.
  const rim=ngon(x,z,31,48)
  edges(b,rim,(b,len,i)=>{
    b.box(0,11,.05,.18,9.3,.28,0x887364)
    if(i>=18&&i<=31){
      // Two narrow recessed tiers above the new riverside foyer.
      for(const [h,d] of [[14.16,1.48],[11.69,.93],[10.08,.72]]){
        if(h<13&&i%4<2)continue
        inset(b,0,h,.15,len-.23,d,glass)
        b.box(0,h+d/2,.26,len,.16,.5,concrete)
        b.box(0,h-d/2,.18,len,.12,.38,bronze)
      }
      inset(b,0,7.33,.14,len-.11,2.97,glass)
      b.box(0,8.97,1.02,len+.29,.37,2.32,concrete)
      b.box(0,8.73,1.89,len,.069,.13,light)
    }else if(i%12<9){
      inset(b,0,9.1,.13,len,4.6,glass)
      b.box(0,9.1,.23,.16,4.6,.18,iron)
      b.box(0,11.6,.42,len+.06,.4,.91,concrete)
    }
  })
  outline(b,rim,15.7,bronze,.26)
  for(let i=0;i<8;i++){
    const a=tau*i/8
    b.rod([x,18.86,z],[x+24.7*Math.cos(a),18.86,z+24.7*Math.sin(a)],.11,bronze,4)
  }
  for(let i=0;i<29;i++){
    const h=.2*(i+1)
    block(490.2,h/2,-226-i*.43,5,h,.44,concrete)
  }
  b.push(x,0,z,Math.PI)
  lettering(b,'HAMER HALL',0,13.65,31.13,1.55,iron)
  b.pop()
}

function theatres(b,block,solid){
  const x=679,z=-228
  drum(b,solid,x,z,38,-5.5,0,concrete)
  drum(b,solid,x,z,38,0,7.5,glass)
  drum(b,solid,x,z,34,7.5,19,concrete)
  const skirt=ngon(x,z,38,48)
  bands(b,skirt,[6.7,7.4],concrete,{h:.59,d:.55})
  edges(b,skirt,(b,len,i)=>{
    b.box(0,3.25,.08,.44,6.5,.38,bronze)
    b.box(0,5.9,.14,len,.14,.16,light)
    if(i%3===0)b.box(0,3.2,1.7,.65,6.4,.65,concrete)
  })
  // Saddle-shaped mesh rising from a broad apron into the four legs.
  const point=(i,j)=>{
    const a=tau*i/64,t=j/8,r=43-34*t
    return [x+r*Math.cos(a),19+5*(1-t)*Math.cos(2*a)+23.5*t*t,z+r*.86*Math.sin(a)]
  }
  for(let j=0;j<8;j++)for(let i=0;i<64;i++){
    const p=point(i,j),q=point(i+1,j),r=point(i+1,j+1),s=point(i,j+1)
    b.quad(p,s,r,q,(i+j)%2?0xa96939:0xbd7f42)
    b.rod(p,q,j===0?.28:.08,bronze,4)
    b.rod(p,r,.09,0xffc575,4)
    b.rod(p,s,.12,i%8===0?light:0x744029,4)
  }
  // Collision follows the canopy in concentric steps.
  for(let i=1;i<=8;i++){
    const t=i/8,r=43-34*t,h=23.5*t*t
    solid(x,19+h/2,z,2*r,h,2*r,0,r)
  }
  // Open steel lattice with illuminated chords. A very thin collider at
  // the tip keeps it usable as a perch and a high swing anchor.
  const levels=[[29,17],[40,11],[52,7],[65,5],[80,4],[95,3.3],[110,2.7],[125,2.1],[140,1.5],[155,.75],[162,.18]]
  const leg=(i,t)=>{
    const [y,r]=levels[t],a=i*Math.PI/2+.21
    return [x+r*Math.cos(a),y,z+r*Math.sin(a)]
  }
  for(let j=1;j<levels.length;j++){
    const [y,r]=levels[j],[lo,base]=levels[j-1],width=Math.max(.12,Math.min(.52,base*.085))
    for(let i=0;i<4;i++){
      const p=leg(i,j-1),q=leg(i+1,j-1),s=leg(i,j),v=leg(i+1,j)
      b.rod(p,s,width,ivory,6,width*.85)
      b.rod(s,v,width*.62,light,5)
      b.rod(p,v,width*.46,ivory,4)
      b.rod(q,s,width*.46,ivory,4)
    }
    const radius=(r+base)*.46
    solid(x,(lo+y)/2,z,2*radius,y-lo,2*radius,0,radius)
  }
  b.sphere(x,162,z,.39,.45,.39,{kind:'light',color:0xff473d},8,4)
  b.push(x,0,z,Math.PI)
  b.box(0,6.4,39.2,25,.65,4,bronze)
  lettering(b,'ARTS CENTRE',0,6.45,41.24,.53,ivory)
  b.pop()
}

function gallery(b,block,solid){
  const random=rng(1968)
  // Recess the central entry. The outer arch is a real opening.
  block(818,5.5,-218,160,21,64,blue)
  for(const s of [-1,1])block(818+44*s,8,-254,72,16,8,blue)
  block(818,14.5,-254,16,3,8,blue)
  const rim=rect(818,-222,80,36)
  edges(b,rim,(b,len,i)=>{
    for(let row=0;row<16;row++)for(let u=-len/2+1;u<len/2;u+=2){
      if(i===0&&Math.abs(u)<8)continue
      inset(b,u,row+.5,.023,1.96,.96,[0x47495b,0x525564,0x414354,0x48495a][Math.floor(random()*4)])
    }
  })
  block(818,17.45,-222,158,2.9,70,glass)
  block(818,19.2,-222,162,.6,74,iron)
  bands(b,rim,[16,18.95,19.48],bronze,{h:.16,d:1.3})
  edges(b,rect(818,-222,79,35),(b,len)=>{
    for(let u=-len/2;u<len/2;u+=2)b.rod([u,16,0],[u+1,19,.4],.085,bronze,4)
  })
  for(const x of [770,818,866]){
    b.box(x,19.57,-222,27,.15,27,glass)
    for(let d=-13;d<=13;d+=2){
      b.box(x+d,19.7,-222,.15,.19,27,bronze)
      b.box(x,19.7,-222+d,27,.19,.15,bronze)
    }
  }
  b.push(818,0,-258,Math.PI)
  const arc=i=>[8*Math.cos(i*Math.PI/32),5+8*Math.sin(i*Math.PI/32),.085]
  for(let i=0;i<32;i++){
    const p=arc(i),q=arc(i+1)
    b.quad(p,q,[q[0],13.1,.085],[p[0],13.1,.085],blue)
    b.quad(p,q,[q[0],q[1],-7.95],[p[0],p[1],-7.95],iron)
    b.rod(p,q,.18,bronze,4)
  }
  for(const s of [-1,1]){
    b.box(s*44,.22,4,71,.42,7.7,pool)
    b.box(s*44,.31,8,72,.62,.52,blue)
    b.box(s*8.3,.31,4,.5,.62,8,blue)
    b.box(s*9.5,2.3,12,.92,4.6,.84,iron)
  }
  // Glass panels and bronze channels behind the running water.
  inset(b,0,5.6,-7.9,14,11,glass)
  for(let i=-7;i<=7;i++)inset(b,i,5.6,-7.82,.033,11,bronze)
  for(let i=-68;i<=68;i++){
    inset(b,i*.1,5.58,-7.8,.025+random()*.04,10.94,i%4?0x477488:0x94c9cd)
  }
  b.box(0,11.15,-7.67,14.3,.22,.62,bronze)
  b.box(0,.12,-7.6,14.4,.24,.72,blue)
  b.box(0,14.4,.22,4.5,1.95,.46,bronze)
  lettering(b,'NGV',0,14.4,.5,1.27,ivory)
  b.pop()
}

// Cycle highlights down the glass, with a different phase on each run.
// Only update the position buffer within sight of the arch.
export function waterwall(ctx){
  const b=new Batch(),random=rng(1968),runs=[]
  const base=STREET+ctx.elevation(818,-258)+.25
  const n=ctx.low?70:140
  for(let i=0;i<n;i++){
    const x=811.1+13.8*(i+.5)/n
    const phase=random(),speed=.32+random()*.17
    for(let j=0;j<3;j++){
      const length=.21+random()*1.44
      runs.push([phase+j/3,speed,length])
      inset(b,x,base+5.4,-250.27,.018+random()*.043,length,
        j===0?{kind:'light',color:0xb2e8e7}:j===1?0x8fbbcc:0x6893ad)
    }
  }
  const mesh=b.build(ctx,{name:'NGV Waterwall',dynamic:true,shadow:false})
  const pos=mesh.geometry.attributes.position
  mesh.geometry.computeBoundingSphere()
  const sphere=mesh.geometry.boundingSphere
  sphere.radius+=6
  ctx.tick(t=>{
    const p=ctx.camera?.position
    mesh.visible=!p||p.distanceTo(sphere.center)<(ctx.low?70:135)
    if(!mesh.visible)return
    for(let i=0;i<runs.length;i++){
      const [phase,speed,length]=runs[i]
      const u=phase+t*speed
      const y=10.75-(u-Math.floor(u))*(10.75+length)
      const a=base+Math.max(0,y),c=base+Math.min(10.75,y+length)
      pos.setY(i*4,a)
      pos.setY(i*4+1,a)
      pos.setY(i*4+2,c)
      pos.setY(i*4+3,c)
    }
    pos.needsUpdate=true
  })
}

export const arts=[
  {name:'Hamer Hall',at:[527,-241],entry:[490,-241],build:hamer,
    contains:(x,z,h)=>x>484&&x<565&&z> -278&&z< -190&&[5.8,15.7,18.8].includes(h),
    mirror:[[527,-241,58,58,18.8,0]]},
  {name:'Arts Centre Melbourne',at:[679,-228],entry:[679,-267],build:theatres,
    contains:(x,z)=>x>632&&x<726&&z> -268&&z< -188,
    mirror:[[679,-228,65,60,24,0],[679,-228,12,12,52,0],[679,-228,4,4,155,0]]},
  {name:'NGV International',at:[818,-222],entry:[818,-258],build:gallery,
    contains:(x,z)=>x>=738&&x<=898&&z> -259&&z< -185,
    mirror:[[818,-222,160,72,19.5,0]]}
]
