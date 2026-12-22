import {centrepiece} from './centrepiece.js'
import {westernBanks,courtWalks,shelterLine,parkPoint,parkYaw as axis} from './parkWalks.js'
import {chamfer,edges} from '../island/landmarks/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'

const pale={kind:'zinc',color:0xdce0e2},slate={kind:'zinc',color:0x767f91}
const frame={kind:'iron',color:0x384255},glass={kind:'glass',color:0x406a80}
const copper={kind:'zinc',color:0xb96540},fold={kind:'zinc',color:0xe69967}
const lamp={kind:'light',color:0xffeed4,glow:-1},blue={kind:'paint',color:0x166dba}
const navy={kind:'paint',color:0x193960},paving={kind:'stone',color:0xc2b7ac}
const both=[-1,1]

// The main bowl and the eastern annexe share the survey's long axis.
// Use one transform for visible geometry and all climbing surfaces.
function local(b,solid,[x,z],yaw){
  b.push(x,0,z,yaw)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function hit(u,y,v,w,h,d,a=0){
    solid(x+c*u+s*v,y,z-s*u+c*v,w,h,d,yaw+a)
  }
  function box(u,y,v,w,h,d,m,a=0){
    b.box(u,y,v,w,h,d,m,a)
    hit(u,y,v,w,h,d,a)
  }
  return {hit,box}
}

function shell(b,hit,ring,h,metal,low){
  edges(b,ring,(b,len,i)=>{
    const j=(2*i+2)%ring.length
    const x=ring[2*i],z=ring[2*i+1],u=ring[j],v=ring[j+1]
    hit((x+u)/2,h/2,(z+v)/2,len,h,.6,Math.atan2(z-v,u-x))
    b.box(0,h/2,0,len,h,.6,glass)
    for(let y=4.8;y<h;y+=4.8)b.box(0,y,.32,len,.48,.28,frame)
    const n=Math.ceil(len/(low?5.5:3.1)),w=len/n
    for(let k=0;k<n;k++){
      const a=k*w-len/2
      b.box(a,h/2,.46,.16,h,.38,metal)
      if(!low)b.box(a+w/2,3.84,.38,w-.35,.09,.1,lamp)
    }
    b.box(0,h-.86,.35,len,1.72,.8,metal)
  })
}

// A closed cap or an annular roof. Horizontal strips match the clipped
// corners and leave the centre opening completely free for a swing.
function roof(b,hit,ring,h,depth,m,hole){
  const [a,c]=hole??[0,0]
  const zs=ring.filter((_,i)=>i%2)
  const cuts=[...new Set([...zs,-c,c])].sort((u,v)=>u-v)
  function bounds(z){
    const xs=[]
    for(let i=0;i<ring.length;i+=2){
      const j=(i+2)%ring.length,l=ring[i+1],r=ring[j+1]
      if(l===r||z<Math.min(l,r)||z>Math.max(l,r))continue
      xs.push(ring[i]+(ring[j]-ring[i])*(z-l)/(r-l))
    }
    return [Math.min(...xs),Math.max(...xs)]
  }
  for(let i=1;i<cuts.length;i++){
    const z=cuts[i-1],end=cuts[i],n=Math.ceil((end-z)/2)
    const [l,r]=bounds(z),[u,v]=bounds(end)
    function slab(x1,x2,x3,x4){
      for(const y of [h,h-depth])b.quad([x1,y,z],[x3,y,end],[x4,y,end],[x2,y,z],m)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,p=x1+(x3-x1)*t,q=x2+(x4-x2)*t
        hit((p+q)/2,h-depth/2,z+t*(end-z),q-p,depth,(end-z)/n)
      }
    }
    if(z>=-c&&end<=c){
      slab(l,-a,u,-a)
      slab(a,r,a,v)
    }else slab(l,r,u,v)
  }
}

function playingSurface(b,box,hit){
  box(0,.25,0,42,.5,23,blue)
  b.box(0,.508,0,23.77,.012,10.97,0x1054a6)
  for(const s of both){
    for(const z of [4.115,5.485])b.box(0,.52,s*z,23.77,.015,.075,pale)
    b.box(s*11.885,.52,0,.08,.015,10.97,pale)
    b.box(s*6.4,.52,0,.075,.015,8.23,pale)
    b.rod([0,.5,s*6.4],[0,1.59,s*6.4],.055,frame)
    b.rod([0,1.59,s*6.4],[0,1.414,0],.032,pale)
  }
  b.box(0,.52,0,12.8,.015,.07,pale)
  hit(0,.97,0,.07,.94,12.8)
  for(let j=-31;j<=31;j++)b.box(0,.97,j*.2,.014,.92,.015,frame)
  for(let i=0;i<5;i++)b.box(0,.57+i*.176,0,.015,.014,12.8,frame)
}

function court(b,box,hit,low){
  playingSurface(b,box,hit)
  // Sunken court, retaining wall, two rakes of blue seating and aisle gaps.
  for(let i=0;i<24;i++){
    const w=21+1.02*i,d=11.5+.97*i,y=3.5+i*.62+(i>=12?1.15:0)
    const m=i===0||i===12?navy:i%2?0x315991:0x25467b
    for(const s of both){
      box(s*(w+.51),y/2,0,1.02,y,d*2+1.94,m)
      box(0,y/2,s*(d+.485),w*2,y,.97,m)
      // Rake the four corners back towards the clipped façade.
      const cut=3.5+i*.54
      for(const t of both){
        const angle=s*t*Math.PI/4
        const x=s*(w-cut/2+.49),z=t*(d-cut/2+.49)
        box(x,y/2,z,cut*Math.SQRT2+1.6,y,1.49,m,angle)
        if(i&&!low)b.box(x+s*.35,y+.17,z+t*.35,cut*Math.SQRT2-.6,.34,.16,navy,angle)
      }
      if(i===0||low&&i%2)continue
      for(let j=-3;j<=3;j++){
        b.box(w*j/3.5,y+.17,s*(d+.81),w/3.5-.89,.34,.13,navy)
        b.box(s*(w+.86),y+.17,d*j/3.5,.14,.34,d/3.5-.75,navy)
      }
    }
  }
  for(const s of both){
    b.push(s*20.99,1.97,0,-s*Math.PI/2)
    lettering(b,'MELBOURNE',0,0,.036,1.27,pale)
    b.pop()
  }
}

function turnstiles(b,width){
  for(let i=-width;i<=width;i++){
    const x=i*3.2
    b.box(x,1.66,.71,3.14,3.32,.14,frame)
    for(const s of both){
      b.box(x+s*.75,1.57,.81,1.4,2.87,.12,glass)
      b.box(x+s*.135,1.36,.92,.055,.81,.08,pale)
    }
    b.box(x,3.59,.81,3.12,.49,.16,navy)
    b.box(x,3.57,.91,1.67,.105,.08,lamp)
  }
}

function forecourt(b,hit,x,z,yaw,w,depth=18){
  b.push(x,0,z,yaw)
  turnstiles(b,Math.floor(w/9))
  b.box(0,.025,depth/2,w,.05,depth,paving)
  for(let j=-w/2;j<=w/2;j+=4)b.box(j,.06,depth/2,.092,.02,depth,slate)
  for(const s of both){
    for(const d of depth<10?[1.5]:[5,15]){
      const a=s*(w/2-3)
      b.box(a,.46,d,4,.92,1.74,slate)
      b.box(a,.98,d,4.1,.12,1.86,pale)
      for(let i=-2;i<=2;i++)b.sphere(a+i*.72,1.19,d,.68,.45,.71,0x4f6942,6,4)
      hit(x+a*Math.cos(yaw)+d*Math.sin(yaw),.52,z-a*Math.sin(yaw)+d*Math.cos(yaw),4,1.04,1.74,yaw)
    }
    if(depth<10)continue
    b.box(s*(w/2-7),3,15,.19,6,.19,frame)
    b.box(s*(w/2-7),6.1,15,1.4,.16,.61,lamp)
    b.box(s*(w/2-7)-s*.7,4.13,15,1.22,2.63,.09,blue)
  }
  b.pop()
}

function rodLaver(b,block,solid,low){
  const {box,hit}=local(b,solid,[1000,-1060],axis)
  const ring=chamfer(0,0,63,56,25)
  shell(b,hit,ring,24,pale,low)
  court(b,box,hit,low)
  // Close the drop behind the top row without blocking the court.
  roof(b,hit,ring,18.91,18.91,navy,[45.48,34.78])
  roof(b,hit,ring,24,1.2,slate,[30,25])
  for(const s of both){
    // The two leaves are parked above the end stands.
    box(s*46,25.1,0,32,2.2,53,pale)
    for(let i=-12;i<=12;i++)b.box(s*46,26.26,i*2,31.96,.12,.14,slate)
    box(0,25,s*26.9,125,2,1.2,frame)
    for(let j=-8;j<8;j++){
      const a=j*7.75
      b.rod([a,26,s*26.9],[a+3.875,29,s*26.9],.18,pale,6)
      b.rod([a+3.875,29,s*26.9],[a+7.75,26,s*26.9],.18,pale,6)
      b.box(a+3.875,23.14,s*25,6.3,.46,.61,lamp)
    }
    box(0,29,s*26.9,124,.45,.48,pale)
    b.box(0,23.43,s*25,60,1.2,.22,frame)
    b.box(s*30,23.43,0,.24,1.2,50,frame)
    for(let j=0;j<11;j++)b.box(0,24.05,s*(29+j*2.5),72,.1,.19,pale)
    // North and south service pods from 819312 and 806906.
    box(s*73,7.25,0,20,14.5,39,slate)
    for(let i=-8;i<=8;i++)b.box(s*83.1,7.2,i*2.25,.25,14.4,.25,pale)
    b.push(s*83,9,0,s*Math.PI/2)
    b.box(0,0,.27,31,4,.43,frame)
    lettering(b,'ROD LAVER ARENA',0,0,.51,1.95,lamp)
    b.pop()
    box(s*85,5,0,4,.38,32,pale)
    if(s>0)forecourt(b,hit,83,0,Math.PI/2,58)
    b.push(s*30,20.46,0,-s*Math.PI/2)
    b.box(0,0,0,13,4.75,.47,frame)
    b.box(0,0,.26,12.56,4.31,.1,navy)
    lettering(b,'ROD LAVER',0,.78,.33,1.19,lamp)
    lettering(b,'ARENA',0,-.83,.33,1.1,pale)
    b.pop()
    hit(s*30,20.46,0,.5,4.75,13)
  }
  // The glazed eastern entry sits under a deep rounded eave.
  box(0,9,-60,51,18,9,glass)
  b.push(0,0,-79)
  const entry=chamfer(0,0,36,15,7)
  shell(b,(x,y,z,...rest)=>hit(x,y,z-79,...rest),entry,21,pale,low)
  roof(b,(x,y,z,...rest)=>hit(x,y,z-79,...rest),chamfer(0,0,38,17,8),21,.9,pale)
  b.pop()
  b.pop()
}

function margaretCourt(b,block,solid,low){
  const {box,hit}=local(b,solid,[910.62,-1013.64],axis-.255)
  const ring=chamfer(0,0,46,37,8)
  shell(b,hit,ring,18,copper,low)
  roof(b,hit,ring,18,.8,copper)
  for(const s of both){
    box(s*16,18.625,0,31.98,1.25,57,copper)
    for(let j=0;j<16;j++)b.box(s*(j*2+.95),19.29,0,.095,.08,57,fold)
    box(0,18.38,s*29.1,86,.76,.71,frame)
    for(let j=-9;j<9;j++){
      const a=j*4
      b.tri([a,18,s*37],[a+2,14,s*39],[a+4,18,s*37],fold)
      b.tri([a,18,s*37],[a,13,s*37],[a+2,14,s*39],copper)
      b.tri([a,13,s*37],[a+4,13,s*37],[a+2,14,s*39],fold)
      b.tri([a+4,13,s*37],[a+4,18,s*37],[a+2,14,s*39],copper)
    }
    b.push(0,8,s*37,s>0?0:Math.PI)
    b.box(0,0,.64,41,4.4,.45,frame)
    lettering(b,'MARGARET COURT ARENA',0,0,.9,2.17,lamp)
    b.pop()
    box(0,5,s*39,43,.45,4,pale)
  }
  forecourt(b,hit,0,37,0,84,7)
  b.pop()
}

// Roof slices of 812708 cover both venues. Exclude just the five heights
// in this cluster, retaining the separate bridge.
export const arenas=[
  centrepiece,
  {name:'Rod Laver Arena',at:[1000,-1060],build:rodLaver,
    contains:(x,z,h)=>x>830&&x<1080&&z> -1150&&z< -935&&[5,9,14,14.5,19].includes(h),
    mirror:[[1000,-1060,126,112,24,axis]]},
  {name:'Margaret Court Arena',at:[910.62,-1013.64],build:margaretCourt,
    contains:()=>false,mirror:[[910.62,-1013.64,92,74,19.25,axis-.255]]},
  {name:'Show Court 3',at:parkPoint(-147,55),build:showCourt(3,-147,55,11.1),
    contains:(x,z,h)=>x>809&&x<880&&z> -1113&&z< -1048&&h===11.1,mirror:[]},
  {name:'Show Court 2',at:parkPoint(-75,153),build:showCourt(2,-75,153,9.5),
    contains:()=>false,mirror:[]},
  {name:'Western Courts',at:parkPoint(-185,105),build:western,
    contains:(x,z,h)=>h===3&&x>620&&x<810&&Math.abs(z+1036+.69*(x-620))<6,mirror:[]}
]

// The net and lines use the same dimensions on every playing surface.
// A short apron steps up to the blue slab at each end.
function apron(box,x){
  for(const s of both){
    box(s*(x+.29),.17,0,.58,.34,3.8,slate)
    box(s*(x+.87),.085,0,.58,.17,3.8,paving)
  }
}

function floodlights(b,hit,w,d,h){
  for(const s of both)for(const t of both){
    const x=s*w,z=t*d
    b.rod([x,0,z],[x,h,z],.18,slate,6,.11)
    hit(x,h/2,z,.32,h,.32)
    b.box(x,h,z,3.34,1.48,.43,frame)
    for(let i=-2;i<=2;i++)for(const j of both)
      b.box(x+i*.64,h+.34*j,z-t*.24,.55,.55,.09,lamp)
  }
}

function showCourt(number,u,v,top){
  return (b,block,solid,low)=>{
    const {box,hit}=local(b,solid,parkPoint(u,v),axis)
    playingSurface(b,box,hit)
    apron(box,21)
    const rows=12,step=number===3?.93:.82
    for(let i=0;i<rows;i++){
      const w=21+step*i,d=11.5+step*i,h=1.66+(top-1.66)*i/(rows-1)
      const m=i%2?0x2a5489:0x235f9d
      for(const s of both){
        box(0,h/2,s*(d+step/2),w*2,h,step,m)
        // Split the end stand either side of a four metre passage.
        for(const t of both){
          box(s*(w+step/2),h/2,t*(d+step+2)/2,step,h,d+step-2,m)
          if(!low)b.box(s*(w+.78*step),h+.16,t*(d+step+2)/2,.14,.32,d+step-2.62,navy)
        }
        if(h>4.6)box(s*(w+step/2),(h+3.8)/2,0,step,h-3.8,4,m)
        for(let k=-2;k<=2;k++)b.box(k*w*.4,h+.16,s*(d+.78*step),w*.4-.78,.32,.12,navy)
      }
    }
    const w=21+rows*step,d=11.5+rows*step
    for(const s of both){
      b.push(s*w,0,0,s*Math.PI/2)
      b.box(0,5.74,.21,19,2.66,.42,frame)
      lettering(b,'SHOW COURT '+number,0,5.76,.45,1.45,lamp)
      for(let j=-6;j<=6;j++)if(j)b.box(j*3.34,top/2,.08,.28,top,.23,pale)
      b.pop()
      b.box(0,top-.42,s*(d+.043),w*2,.86,.14,pale)
      b.box(s*(w-2.8),3.75,0,4.8,.08,.28,lamp)
    }
    floodlights(b,hit,w-2,d-1,18)
    b.pop()
  }
}

// Positions inferred from AO26 venue labels and the older council
// grandstand rows. The spaces between rows are spectator walks.
function western(b,block,solid,low){
  for(const [number,u,v] of westernBanks){
    const {box,hit}=local(b,solid,parkPoint(u,v),axis)
    playingSurface(b,box,hit)
    // Access through the centre of the side bleachers. Keep the net end clear.
    for(const s of both){
      box(s*21,1.81,0,.14,3.62,23,navy)
      for(let i=-3;i<=3;i++)b.box(s*21,1.87,i*3.75,.21,3.74,.1,frame)
      for(const t of both){
        for(let j=0;j<3;j++){
          const h=.8+j*.42
          box(t*11.75,h/2,s*(11.93+j*.82),18.5,h,.82,slate)
          if(!low)for(let k=-4;k<=4;k++)
            b.box(t*11.75+2*k,h+.14,s*(12.21+j*.82),1.84,.31,.13,navy)
        }
      }
      box(0,.17,s*11.8,4.98,.34,.6,paving)
      box(0,.085,s*12.4,4.98,.17,.6,paving)
      b.push(8,0,s*14.1,s===1?0:Math.PI)
      b.box(0,1.03,0,4,2,.18,navy)
      lettering(b,String(number),0,1.03,.11,1.35,pale)
      b.pop()
    }
    floodlights(b,hit,20.65,11,11.4)
    b.pop()
  }
  parkPromenade(b,solid,low)
  gardenSquare(b,solid,low)
  coveredWalk(b,solid)
  for(const [j,path] of courtWalks.entries()){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,c]=path[i]
      const yaw=Math.atan2(a-x,c-z),length=Math.hypot(a-x,c-z)
      const y=.032+.002*j+.0003*i
      const width=j===5&&i===path.length-1?1.98:5.5
      b.push((x+a)/2,y,(z+c)/2,yaw)
      b.box(0,0,0,width,.026,length+2.5,paving)
      for(const s of both)b.box(s*(width/2-.18),.017,0,.12,.01,length,slate)
      b.pop()
    }
  }
}

// A grass circle of about 26 m radius on the precinct plan. Keep the
// centre clear for events and group the seating around the perimeter.
function gardenSquare(b,solid,low){
  const {hit}=local(b,solid,parkPoint(-124,-10),axis)
  const grass={kind:'paint',color:0x7fa658},edge={kind:'stone',color:0xd5cabc}
  const timber={kind:'zinc',color:0xa67550}
  const point=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
  const n=low?40:64
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,c=(i+1)*2*Math.PI/n
    b.tri([0,.069,0],point(c,26,.069),point(a,26,.069),grass)
    for(const [r,t,m] of [[26,26.45,edge],[26.45,28.2,paving],[28.2,28.42,slate]])
      b.quad(point(a,r,.069),point(c,r,.069),point(c,t,.069),point(a,t,.069),m)
  }
  for(const i of [1,2,4,5,7,8,10,11]){
    const a=i*Math.PI/6
    const [u,,v]=point(a,24.4,0)
    const h=4.8+i%3
    b.rod([u,0,v],[u,h,v],.23,frame,7,.13)
    hit(u,h/2,v,.44,h,.44)
    b.sphere(u,h,v,3.41,3.09,3.32,i%2?0x496a46:0x567942,low?6:9,5)
    if(!low)b.sphere(u+.9,h+1.2,v-.9,2.41,2.25,2.48,0x729351,7,4)
    const [x,,z]=point(a,22.35,0),yaw=-a-Math.PI/2
    b.push(x,0,z,yaw)
    for(const s of both)b.box(s*1.25,.21,0,.12,.42,.56,frame)
    for(let j=0;j<4;j++)b.box(0,.47,j*.17-.255,3.6,.09,.15,timber)
    for(const y of [.7,.91])b.box(0,y,-.32,3.6,.17,.07,timber)
    b.pop()
    hit(x,.26,z,3.6,.52,.66,yaw)
    hit(x+.32*Math.cos(a),.75,z+.32*Math.sin(a),3.6,.5,.08,yaw)
  }
  for(const [x,z,yaw] of [[-32,4,-Math.PI/2],[8,27,0]]){
    b.push(x,0,z,yaw)
    b.box(0,1.21,0,5.6,2.42,.34,navy)
    lettering(b,'GARDEN',0,1.68,.19,.67,lamp)
    lettering(b,'SQUARE',0,.79,.19,.67,lamp)
    b.pop()
    hit(x,1.21,z,5.6,2.42,.34,yaw)
  }
  b.pop()
}

// Western Courts promenade beside the practice courts.
function parkPromenade(b,solid,low){
  const {box,hit}=local(b,solid,[1000,-1060],axis)
  for(const [u,v,yaw,title] of [[-150,88,Math.PI/2,'WESTERN COURTS'],[-110,99,0,'MELBOURNE PARK']]){
    b.push(u,0,v,yaw)
    for(const s of both){
      b.box(s*3.51,2.43,0,.41,4.86,.47,frame)
      hit(u+s*3.51*Math.cos(yaw),2.43,v-s*3.51*Math.sin(yaw),.41,4.86,.47,yaw)
    }
    b.box(0,4.48,0,8.24,1.18,.61,navy)
    hit(u,4.48,v,8.24,1.18,.61,yaw)
    for(const a of [0,Math.PI]){
      b.push(0,0,0,a)
      lettering(b,title,0,4.51,.32,.57,lamp)
      b.pop()
    }
    b.pop()
  }
  for(const [u,v] of [[-155,96],[-135,96],[-121,96],[-153,113],[-136,113],[-119,113],
    [-153,129],[-137,129],[-119,129],[-147,145],[-128,145],[-119,162]]){
    const h=5.3+Math.abs(u+v)%3
    b.rod([u,0,v],[u,h,v],.24,frame,6,.14)
    hit(u,h/2,v,.44,h,.44)
    b.sphere(u,h,v,3.72,3.83,3.51,0x426540,low?6:9,5)
    if(!low)b.sphere(u+1,h+1.34,v-.8,2.96,2.72,2.74,0x688744,7,4)
    box(u,.27,v+2.91,3.6,.54,.68,slate)
    b.box(u,.57,v+2.91,3.73,.09,.74,pale)
  }
  for(const [u,v] of [[-127,103],[-146,136]]){
    box(u,1.48,v,8,2.96,4,navy)
    box(u,3.11,v,9,.3,5,pale)
    b.box(u,1.7,v+2.04,6.75,1.35,.12,glass)
    b.box(u,1.07,v+2.29,7.1,.14,.64,slate)
    lettering(b,'MELBOURNE',u,2.68,v+2.02,.41,pale)
  }
  b.pop()
}

// Keep the surveyed three metre cap but leave the sheltered walk open.
function coveredWalk(b,solid){
  for(let i=1;i<shelterLine.length;i++){
    const [x,z]=shelterLine[i-1],[a,c]=shelterLine[i]
    const length=Math.hypot(a-x,c-z),yaw=Math.atan2(z-c,a-x)
    const {box}=local(b,solid,[(x+a)/2,(z+c)/2],yaw)
    box(0,2.88,0,length+.26,.24,3.16,slate)
    b.box(0,.027,0,length+.31,.052,4.36,paving)
    for(const s of both)b.box(0,2.84,s*1.55,length+.23,.22,.14,pale)
    const n=Math.ceil(length/6)
    for(let j=0;j<n;j++){
      const u=(j+.5)*length/n-length/2
      box(u,1.38,-1.19,.19,2.76,.19,frame)
      b.box(u,2.63,0,.2,.26,2.94,frame)
      b.box(u,2.48,.29,.14,.065,1.66,lamp)
      if(j%3===1){
        b.box(u,1.64,-1.03,2.12,.65,.12,navy)
        lettering(b,'TRAMS',u,1.64,-.95,.32,pale)
        box(u,.26,-.96,2.32,.52,.42,slate)
      }
    }
    b.pop()
  }
}
