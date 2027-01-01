// Melbourne Central Tower, 360 Elizabeth Street. The three 2023
// profiles (807044) are on the same datum as the Elizabeth entrance.
import {edges} from '../island/landmarks/kit.js'
import {grain,rectangles} from '../island/polygon.js'
import {both,inset,iron,milk} from '../world/bridge/landing/relief.js'
import {number} from './platformSigns.js'
import {surveyTier} from './surveyTier.js'
import tiers from './centralTower.json' with {type:'json'}

const [,podium,base]=tiers[0],[,shoulder,shaft]=tiers[1],[,peak,cap]=tiers[2]
const steel={kind:'zinc',color:0xbacbd3},silver={kind:'paint',color:0xe1dfd9}
const stone={kind:'stone',color:0x9b9ea0},dark={kind:'iron',color:0x233245}
const roof={kind:'glass',color:0x6b9ebc},pane={kind:'glass',color:0x43697b}
const glazing=[0x182f46,0x29465a,0x30536b,0x1c3b51].map(color=>({kind:'glass',color}))

// The ends of the ridge are the northern and southern points of 20137.
// Measure both pitches and the supporting strips in the same frame.
const x=(cap[4]+cap[10])/2,z=(cap[5]+cap[11])/2
const yaw=-Math.atan2(cap[11]-cap[5],cap[10]-cap[4])
const sin=Math.sin(yaw),cos=Math.cos(yaw)
// The 2018 point cloud puts both glass faces at 1:1 below a metre-wide
// ridge. Their fitted planes intersect 0.5 m above the surveyed peak.
const ridge=.5,span=30.88
const cross=(a,c)=>(a-x)*sin+(c-z)*cos
const level=(a,c)=>peak-Math.max(0,Math.abs(cross(a,c))-ridge)

function support(solid,ring,angle,lo,hi){
  const boxes=rectangles([ring],angle,2.5,32),c=Math.cos(angle),s=Math.sin(angle)
  for(let i=0;i<boxes.length;i+=4){
    const [a,l,f,r]=boxes.slice(i,i+4),u=(a+f)/2,v=(l+r)/2
    solid(c*u+s*v,(lo+hi)/2,c*v-s*u,f-a,hi-lo,r-l,angle)
  }
}

function entrance(b,solid,low){
  surveyTier(b,base,podium,.05,pane,(w,a,p)=>{
    inset(b,w/2,7,0,w,16,pane)
    const n=Math.ceil(w/3.6)
    for(let i=0;i<n;i++)inset(b,(i+.5)*w/n,7,.06,.16,16,steel)
    for(const h of [5.9,10.5,14.9])inset(b,w/2,h,.08,w,.24,iron)
    if(w<80)return
    // Elizabeth frontage. The glazing is closed behind the canopy.
    const u=43
    for(const s of both){
      b.box(u+s*10,3.15,.44,4.6,7.9,.91,stone)
      for(const h of [5.4,5.8,6.2])inset(b,u+s*10,h,.91,4.55,.13,iron)
    }
    number(b,360,u+10,3.93,.96,1.55,milk)
    b.box(u,6.73,1.6,21,.3,3.2,steel)
    solid(p.x+u*Math.cos(a)+1.6*Math.sin(a),6.73,p.y-u*Math.sin(a)+1.6*Math.cos(a),21,.3,3.2,a)
  })
  support(solid,base,yaw,-1,podium)
  // The triangular glass roof on the long street edge has a diagonal grid.
  b.push(x,0,z,yaw)
  for(const u of [-span,span])for(const s of both){
    for(let d=3;d<30;d+=low?6:3){
      const v1=d/2,v2=30
      let a=u+s*(v1-d),c=u+s*(v2-d),end=v2
      if(a>31.9&&c>31.9)continue
      let start=v1
      if(a>31.9){start+=(31.9-a)/s;a=31.9}
      if(c>31.9){end+=(31.9-c)/s;c=31.9}
      b.beam([a,podium+.04,start],[c,podium+.04,end],.14,.12,steel)
    }
  }
  b.pop()
}

// Horizontal rails stop at the diagonal eaves. The broad silver fins
// carry through the setback at level 151.5 on the four long faces.
function curtain(b,w,lo,left,right,low){
  const n=Math.max(1,Math.round(w/5.3)),bay=w/n
  const height=u=>left+(right-left)*u/w
  for(let i=0;i<n;i++){
    const a=i*bay,c=(i+1)*bay,h=height(a),t=height(c)
    b.quad([a,lo,0],[c,lo,0],[c,t,0],[a,h,0],glazing[(i+(left>right?2:0))%4])
    inset(b,a,(lo+h)/2,.08,.35,h-lo,silver)
    if(!low)for(const f of [.25,.5,.75]){
      const top=height(a+f*bay)
      inset(b,a+f*bay,(lo+top)/2,.05,.075,top-lo,steel)
    }
  }
  inset(b,w,(lo+right)/2,.08,.35,right-lo,silver)
  const stride=(shoulder-podium)/36
  for(let i=0;lo+i*stride<Math.max(left,right)-.12;i++){
    const y=lo+i*stride
    if(low&&i%2)continue
    const u=left<y?w*(y-left)/(right-left):0
    const v=right<y?w*(y-left)/(right-left):w
    const band=i%6===0
    inset(b,(u+v)/2,y,.036,v-u,band?.35:.11,band?steel:iron)
    if(band&&w>10)inset(b,(u+v)/2,y+.62,.038,v-u,.15,steel)
  }
}

function roofGlass(b,solid,low){
  const vertices=[]
  for(let i=0;i<cap.length;i+=2)vertices.push([cap[i],level(cap[i],cap[i+1]),cap[i+1]])
  edges(b,cap,(b,w,i)=>{
    const a=vertices[i],c=vertices[(i+1)%vertices.length]
    b.push(-w/2,0,0)
    curtain(b,w,shoulder,a[1],c[1],low)
    b.pop()
  })
  const along=(a,c,t)=>a.map((v,k)=>v+(c[k]-v)*t)
  function edge(p,q){
    const v=along(p,q,ridge/Math.abs(cross(q[0],q[2])))
    v[1]=peak
    return v
  }
  for(const i of [2,5]){
    const [p,c,d,q]=[0,1,2,3].map(j=>vertices[(i+j)%6])
    const a=edge(p,c),e=edge(q,d)
    b.tri(p,c,a,steel)
    b.tri(q,e,d,steel)
    b.quad(a,c,d,e,roof)
    b.beam(a,c,.51,.55,silver)
    b.beam(c,d,.51,.55,silver)
    b.beam(d,e,.51,.55,silver)
    for(let j=1;j<14;j+=low?2:1)
      b.beam(along(a,c,j/14),along(e,d,j/14),.13,.15,steel)
    for(let j=1;j<12;j+=low?2:1)
      b.beam(along(a,e,j/12),along(c,d,j/12),.14,.16,dark)
  }
  // In this local frame the half-width falls from 30.88 m at the ridge
  // to 4.35 m at the eaves. Overlap the lower solid by half a strip.
  solid(x,(peak+shoulder)/2,z,span*2,peak-shoulder,ridge*2,yaw)
  const step=(26.53-ridge)/22
  for(const s of both)for(let i=0;i<22;i++){
    const d=ridge+(i+.5)*step,top=peak+ridge-d,h=top-shoulder+step/2
    solid(x+s*d*sin,top-h/2,z+s*d*cos,2*(span-d),h,step,yaw,0,-s)
  }
}

function tower(b,block,solid,low){
  entrance(b,solid,low)
  surveyTier(b,shaft,shoulder,.05,steel,w=>curtain(b,w,podium,shoulder,shoulder,low))
  support(solid,shaft,-grain(shaft),podium,shoulder)
  roofGlass(b,solid,low)
  b.push(x,0,z,yaw)
  b.box(0,peak-.11,0,span*2,.22,2*ridge,silver)
  // Two aerials reach the published 246 m tip. A narrow central core
  // supports a grip without filling the spaces between the lattice rods.
  for(const s of both){
    const u=s*29.25
    b.rod([u,peak,0],[u,246,0],.43,steel,6,.115)
    for(const side of both){
      b.rod([u-.64,peak-1.3,side*.86],[u,232,0],.16,silver,5,.068)
      b.rod([u+.64,peak-1.3,side*.86],[u,232,0],.16,silver,5,.068)
    }
    for(let j=1;j<7;j++)b.box(u,peak+3*j,0,2-j*.24,.17,2-j*.24,steel)
    b.sphere(u,245.84,0,.16,.16,.16,{kind:'light',color:0xff5533},6,4)
    solid(x+u*cos,228.5,z-u*sin,.86,35,.86,yaw,.43)
  }
  b.pop()
}

export const centralTower={
  name:'Melbourne Central Tower',at:[x,z],entry:[-586,-98],contains:()=>false,build:tower,
  mirror:[[-633,-94,91,28,15,yaw],[x,z,43.65,43.65,peak,-.778]]
}
