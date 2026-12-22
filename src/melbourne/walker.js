import {Batch,STREET,crossing,ashlar,planks,lamp} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

// Local centre line from the council footways and structure 802351.
// The diagonal span joins two short jetties, with a turn above the bar.
export const walk=[[340,-43],[369,-37],[407,-13],[412,-3],[438,-1]]
export const walker=['Evan Walker Bridge',...walk[0],...walk.at(-1),7]
const white={kind:'zinc',color:0xe1dfd3},metal={kind:'iron',color:0x344b5a}
const deck={kind:'wood',color:0xa5826e},light={kind:'light',color:0xffe1a4}
const stone={kind:'stone',color:0x525660},mint={kind:'cloth',color:0x95c3aa}
const clay={kind:'paint',color:0xdf7149},leaf={kind:'leaf',color:0x587744}
const floor=-2.34

export function evanWalker(ctx){
  let b=new Batch()
  b.push(0,STREET,0)
  function solid(x,y,z,w,h,d,tag='bridge',yaw=0,slope=0){
    ctx.solid(x,STREET+y,z,w,h,d,{tag,yaw,slope})
  }
  function box(x,y,z,w,h,d,material,tag){
    b.box(x,y,z,w,h,d,material)
    solid(x,y,z,w,h,d,tag)
  }
  function fence(x,z,a,c,y=0){
    const len=Math.hypot(a-x,c-z),n=Math.ceil(len/1.8)
    for(const h of [.42,.72,1.11])
      b.rod([x,y+h,z],[a,y+h,c],h===1.11?.072:.027,white,5)
    for(let j=0;j<=n;j++){
      const u=x+(a-x)*j/n,v=z+(c-z)*j/n
      b.box(u,y+.55,v,.09,1.1,.09,metal)
    }
    solid((x+a)/2,y+.55,(z+c)/2,.16,1.1,len,'rail',Math.atan2(a-x,c-z))
  }
  for(let i=1;i<walk.length;i++){
    const [x,z]=walk[i-1],[a,c]=walk[i],len=Math.hypot(a-x,c-z)
    const {frame,yaw}=crossing([x,z],[a-x,c-z])
    b.push(frame)
    b.box(0,-.18,len/2,7,.36,len+2,deck)
    for(const s of [-1,1]){
      b.box(s*3.35,-.24,len/2,.34,.51,len+2,metal)
      b.box(s*3.08,.019,len/2,.15,.035,len,white)
    }
    if(!ctx.low)for(let j=.3;j<len;j+=.38)b.box(0,.004,j,6.7,.009,.019,planks)
    b.pop()
    solid((x+a)/2,-.18,(z+c)/2,7,.36,len+2,'bridge',yaw)
  }
  // Openings at the north lookout and the stair head on the western side.
  fence(352,-44,369,-40.5)
  fence(369,-40.5,409,-16)
  fence(409,-16,414,-6.4)
  fence(414,-6.4,430,-5)
  fence(352,-37,365,-34.4)
  fence(372,-31,402,-12)
  fence(407,-6,410,.35)
  fence(410,.35,429,1.75)
  box(407.5,-.18,-10,11,.36,8,deck)
  fence(402,-12,402,-6)
  fence(402,-6,403,-6)
  fence(406,-6,407,-6)

  // The arch crosses the path obliquely. Segment the collision to match
  // the curve, leaving free air under the crown for swings.
  const arc=t=>[369+42*t,-.6+52*t*(1-t),-46+39*t]
  for(let j=0;j<32;j++){
    const p=arc(j/32),q=arc((j+1)/32)
    const d=Math.hypot(q[0]-p[0],q[2]-p[2])
    b.rod(p,q,.39,white,12)
    b.rod([p[0],p[1]-.36,p[2]],[q[0],q[1]-.36,q[2]],.051,light,5)
    solid((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.76,.78,d,'bridge',
      Math.atan2(q[0]-p[0],q[2]-p[2]),(q[1]-p[1])/d)
  }
  for(const sign of [-1,1]){
    const foot=[390+sign*2.15,-.31,-24-sign*3.4]
    b.rod(arc(.5),foot,.14,white,8)
    b.rod(foot,[390,-.34,-24],.28,metal,7)
  }
  // The north pier is narrow like a rowing shell, flaring at deck height.
  box(369,-2.45,-37,2.7,4.3,21,stone,'pier')
  box(369,-.18,-37,6.2,.36,22,deck)
  for(const z of [-45,-28]){
    box(369,1.92,z,.25,3.84,.25,white,'pier')
    box(369,.26,z,4,.52,.88,planks,'seating')
    box(369,3.85,z,6.6,.24,4.9,white,'bridge')
    for(const s of [-1,1])b.rod([369,2.6,z],[369+s*2.85,3.8,z],.095,metal,6)
  }
  fence(366,-26,372,-26)
  fence(366,-48,372,-48)
  for(const x of [366,372]){
    fence(x,-48,x,-41)
    fence(x,-31,x,-26)
  }
  b.pop()
  b.build(ctx,{name:walker[0]})

  b=new Batch()
  b.push(0,STREET,0)
  // Narrow strips support the curved deck inside its guard rails. No
  // change to the water mask, so a missed landing still enters the Yarra.
  const rim=z=>Math.sqrt(Math.max(0,1-((z+5)/18)**2))
  for(let z=-23;z<13;z++){
    const r=rim(z+.5),x=410-10*r,a=410+6*r
    solid((x+a)/2,floor-.32,z+.5,a-x,.64,1,'pier')
    const [l,u]=[z,z+1].map(v=>[410-10*rim(v),floor,v])
    const [r0,r1]=[z,z+1].map(v=>[410+6*rim(v),floor,v])
    b.quad(l,u,r1,r0,planks)
    for(const [p,q] of [[l,u],[r0,r1]]){
      b.quad(p,q,[q[0],floor-.66,q[2]],[p[0],floor-.66,p[2]],metal)
      b.rod(p,q,.092,white,5)
      if(z%3===0)b.sphere(p[0],floor+.06,z,.095,.095,.095,lamp,5,4)
    }
  }
  for(const side of [-10,6]){
    for(let z=-23;z<13;z+=2)fence(410+side*rim(z),z,410+side*rim(z+2),z+2,floor)
  }
  // Stair to the lower deck. Keep headroom clear of the southern jetty.
  for(let j=0;j<13;j++){
    const h=-.18*(j+1)
    box(404.5,h-.12,-5.75+j*.5,3,.24,.5,stone,'pier')
    b.box(404.5,h+.01,-5.52+j*.5,3,.02,.055,white)
  }
  for(const x of [403,406]){
    b.rod([x,1,-6],[x,floor+1,.5],.068,white,7)
    for(let j=0;j<=13;j++)b.box(x,.5-j*.18,-6+j*.5,.08,1,.08,metal)
    solid(x,floor/2+.45,-2.75,.1,1.1,6.5,'rail',0,floor/6.5)
  }
  box(412,floor+1.63,-9.7,3.4,3.26,5.5,stone,'pier')
  b.push(412,0,-9.7,Math.PI/2)
  lettering(b,'PONYFISH',0,.46,1.78,.65,light,.8)
  b.pop()
  b.rod([412,.8,-9.7],[412,6,-9.7],.32,planks,8,.16)
  for(let i=0;i<6;i++){
    const x=412+1.9*Math.sin(i*2.4),z=-9.7+1.9*Math.cos(i*2.4)
    b.rod([412,3,-9.7],[x,5.7,z],.14,planks,6,.07)
    b.sphere(x,6+i*.24,z,2.16,1.87,2.12,leaf,8,5)
  }

  // Terrazzo tables and eight pale green sunshades along the exposed rim.
  const tables=[-4.3,-1.3,1.7,4.7,7.7,10.7].map(z=>[410-10*rim(z)+1.4,z])
  tables.push([408,-20.3],[411.3,-20.3])
  for(const [x,z] of tables){
    b.rod([x,floor,z],[x,floor+2.95,z],.049,white,6)
    b.rod([x,floor+2.4,z],[x,floor+3,z],1.45,mint,12,.14)
    b.rod([x,floor+.73,z],[x,floor+.83,z],.69,white,12)
    for(const s of [-1,1]){
      b.box(x,floor+.28,z+s*.93,.72,.56,.52,clay)
      b.box(x,floor+.66,z+s*1.16,.72,.42,.13,clay)
    }
    solid(x,floor+.44,z,1.32,.88,2.32,'seating')
  }
  // Bar behind the stair, with a series of round-headed serving bays.
  box(409.1,floor+1.06,5.9,2.6,2.12,7.2,clay,'kiosk')
  box(407.5,floor+.53,5.9,.72,1.06,7.2,ashlar,'seating')
  b.box(409.1,floor+2.69,5.9,2.93,.19,7.53,white)
  b.box(409.1,floor+2.32,5.9,2.63,.54,7.21,clay)
  b.box(407.42,floor+1.1,5.9,.92,.11,7.38,white)
  b.push(407.35,floor,5.9,-Math.PI/2)
  b.box(0,2.98,-.11,7.4,.78,.18,metal)
  lettering(b,'PONYFISH ISLAND',0,2.98,.01,.4,light,.78)
  for(let j=-14;j<=14;j++)b.box(j*.24,.52,.21,.055,.99,.06,clay)
  b.pop()
  for(const z of [3.6,5.9,8.2]){
    b.box(407.75,floor+1.45,z,.14,.81,1.82,metal)
    for(let i=0;i<12;i++){
      const p=t=>[407.68,floor+1.79+.89*Math.sin(t*Math.PI/12),z+.89*Math.cos(t*Math.PI/12)]
      b.rod(p(i),p(i+1),.085,white,6)
    }
    b.sphere(407.51,floor+1.76,z,.13,.19,.13,lamp,7,4)
    b.box(407.57,floor+1.36,z,.25,.045,1.74,planks)
    for(const j of [-3,-2,2,3]){
      const style=j<0?mint:clay
      b.rod([407.54,floor+1.38,z+j*.22],[407.54,floor+1.61,z+j*.22],.077,style,6)
      b.rod([407.54,floor+1.61,z+j*.22],[407.54,floor+1.7,z+j*.22],.04,style,6)
    }
  }
  b.pop()
  b.build(ctx,{name:'Ponyfish Island'})
}
