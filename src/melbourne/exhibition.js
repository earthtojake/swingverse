// Melbourne Exhibition Centre. Separate the sloping blade from the
// exhibition hall and leave an open veranda along the river elevation.
import {Batch,STREET} from '../island/water/kit.js'
import {rectangles,grain} from '../island/polygon.js'
import {lettering,inset} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import survey from './exhibition.json' with {type:'json'}

const zinc={kind:'zinc',color:0xbec6c9},silver={kind:'zinc',color:0xe0e1da}
const steel={kind:'iron',color:0x496072},shadow={kind:'iron',color:0x263440}
const gold={kind:'paint',color:0xffc500},white={kind:'light',color:0xfff4cf}
const blue={kind:'glass',color:0x316583},slate={kind:'stone',color:0x566573}
const panes=[0x26465e,0x497188,0x588299].map(color=>({kind:'glass',color}))

function shell(ctx,b,path,base,h,glazed){
  const yaw=-grain(path),c=Math.cos(yaw),s=Math.sin(yaw)
  const boxes=rectangles([path],yaw,1.25,72)
  for(let j=0;j<boxes.length;j+=4){
    const [l,m,r,n]=boxes.slice(j,j+4),x=(l+r)/2,z=(m+n)/2
    ctx.solid(c*x+s*z,STREET+(base+h)/2,c*z-s*x,r-l,h-base,n-m,{yaw})
  }
  surveyTier(b,path,h,.08,zinc,w=>{
    const mid=(base+h)/2
    inset(b,w/2,mid,0,w,h-base,glazed?blue:silver)
    if(w<1)return
    const n=Math.ceil(w/(glazed?3.35:6.4))
    for(let j=0;j<n;j++){
      const x=w*(j+.5)/n
      if(glazed)inset(b,x,mid,.02,w/n-.11,h-base,panes[j%3])
      inset(b,x-w/n*.5,mid,.045,.105,h-base,glazed?steel:zinc)
    }
    const rows=glazed?4:3
    for(let j=1;j<rows;j++)inset(b,w/2,base+(h-base)*j/rows,.055,w,.14,glazed?steel:zinc)
    inset(b,w/2,h-.29,.08,w,.58,steel)
  })
}

function blade(ctx,b){
  // Average of the long surveyed edges. Ground supports lean towards
  // the projecting tip. The higher stick accounts for the 30.8 m peak.
  const x=548.5,z=889.58,yaw=Math.PI/2-.137
  const y=d=>18.6-.227*d
  const pos=(u,d)=>[x+Math.sin(yaw)*d+Math.cos(yaw)*u,z+Math.cos(yaw)*d-Math.sin(yaw)*u]
  b.push(x,0,z,yaw)
  b.beam([0,y(-21),-21],[0,y(21),21],15.45,.69,silver)
  ctx.solid(x,STREET+y(0),z,15.45,.69,42,{yaw,slope:-.227})
  for(const s of [-1,1]){
    b.beam([s*7.67,y(-21),-21],[s*7.67,y(21),21],.22,.79,steel)
    b.beam([s*7.81,y(-19)+.35,-19],[s*7.81,y(19)+.35,19],.12,.32,gold)
    const u=s*4.8,tip=s===1?30.8:28.65
    b.rod([u,0,-1],[u,tip,-13],.39,gold,10,.29)
    for(let i=0;i<16;i++){
      const [a,c]=pos(u,-1-12*(i+.5)/16)
      ctx.solid(a,STREET+tip*(i+.5)/16,c,.89,tip/16,.89,{r:.445,tag:'mast'})
    }
  }
  for(let i=-20;i<=20;i+=4)b.box(0,y(i)-.44,i,15.4,.19,.15,zinc)
  const title='MELBOURNE EXHIBITION CENTRE'
  for(let i=0;i<title.length;i++){
    const d=-6+(13-i)*.98
    b.push(7.84,y(d)+1.24,d,Math.PI/2)
    lettering(b,title[i],0,0,.04,1.28,white)
    b.pop()
  }
  b.pop()
}

function veranda(ctx,b){
  const x=547.69,z=897.43,dx=684.55-x,dz=1331.24-z
  const length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz)
  const at=(u,d)=>[x+(u*dz+d*dx)/length,z+(d*dz-u*dx)/length]
  b.push(x,0,z,yaw)
  b.box(3,10.13,length/2,13,.42,length,zinc)
  const [a,c]=at(3,length/2)
  ctx.solid(a,STREET+10.13,c,13,.42,length,{yaw})
  b.box(-3.43,10.15,length/2,.3,.56,length,silver)
  b.box(2,.035,length/2,14,.06,length,slate)
  const bays=Math.round(length/9)
  for(let j=0;j<bays;j++){
    const d=(j+.5)*length/bays
    b.rod([1.9,0,d-1.8],[-1.85,10,d+1.8],.19,silver,7,.235)
    b.beam([-3.4,9.74,d+1.8],[9.3,9.74,d+1.8],.19,.33,steel)
    b.box(3.7,9.82,d,.16,.06,3.6,white)
    const [u,v]=at(1.53,d-1.44)
    ctx.solid(u,STREET+1,v,.51,2,.51,{r:.255,tag:'pole',grip:false})
  }
  b.pop()
}

function forecourt(ctx,b){
  // Lower entrance awning and a glazed return below the high blade.
  b.box(548,10.22,902,26,.48,14,zinc)
  ctx.solid(548,STREET+10.22,902,26,.48,14)
  for(const z of [895.1,908.9])b.box(548,10.23,z,26,.28,.24,steel)
  for(let x=536;x<=560;x+=3){
    b.box(x,9.89,902,.13,.26,14,steel)
    b.box(x,9.71,901,.1,.045,3.4,white)
  }
  for(const z of [897,906]){
    b.rod([540,0,z],[536,10,z],.19,silver,8,.28)
    ctx.solid(539.6,STREET+1,z,.6,2,.6,{r:.3,tag:'pole',grip:false})
  }
  // Align a bank of doors with the glazed wall. The long apron stays
  // clear for players approaching from the Clarendon Street footway.
  b.push(561,0,908,-Math.PI/2+.306)
  for(let j=-2;j<=2;j++){
    b.box(j*2.85,1.93,.92,2.78,3.86,.15,panes[0])
    b.box(j*2.85,1.88,1.02,.1,3.76,.065,silver)
    b.box(j*2.85,1.39,1.03,2.79,.14,.07,silver)
  }
  b.box(0,4.64,1.03,15.1,1.45,.38,steel)
  lettering(b,'EXHIBITION CENTRE',0,4.62,1.25,.79,white)
  b.box(0,5.48,1.08,15.3,.16,.57,gold)
  b.pop()
  b.box(551,.039,897,44,.07,30,slate)
  for(let x=530;x<573;x+=3)b.box(x,.078,897,.055,.014,30,zinc)
  for(let z=884;z<912;z+=3)b.box(551,.078,z,44,.014,.053,zinc)
  // Illuminated secondary information hub from City street furniture.
  b.box(528.5,1.34,895,.52,2.68,1.32,shadow)
  ctx.solid(528.5,STREET+1.34,895,.52,2.68,1.32)
  for(const s of [-1,1]){
    b.push(528.5,0,895,s*Math.PI/2)
    inset(b,0,1.42,.27,1.16,2.18,blue)
    inset(b,0,1.9,.3,.79,1,white)
    for(let i=0;i<5;i++)inset(b,0,.59+.134*i,.3,.81,.044,white)
    b.pop()
  }
  for(const x of [534,537,553,556]){
    b.rod([x,.08,883.4],[x,.91,883.4],.13,steel,7)
    b.rod([x,.75,883.4],[x,.85,883.4],.14,white,7)
  }
}

export function exhibition(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  const ring=h=>survey.find(t=>t[0]===h)[2]
  const foot=ring(12.1)
  // Inset the public concourse glazing behind the colonnade. The two
  // low slices also include the entrance canopy at the Clarendon end.
  const edge=foot.indexOf(684.55)
  const hall=[569.7,891.32,559,899,693.3,1328.15,...foot.slice(edge+2)]
  shell(ctx,b,hall,0,12.1,true)
  shell(ctx,b,ring(21.7),12.1,21.7,false)
  shell(ctx,b,ring(17.7),12.1,17.7,true)
  shell(ctx,b,ring(24.4),17.7,24.4,false)
  shell(ctx,b,ring(29.4),24.4,29.4,false)
  forecourt(ctx,b)
  blade(ctx,b)
  veranda(ctx,b)
  b.pop()
  b.build(ctx,{name:'Melbourne Exhibition Centre'})
}
