// Ground-level arcades are separate from the offices and theatre above.
// Distances are local metres in the same grid as the council footprints.
import {bands,rect} from '../island/landmarks/kit.js'
import {both,brass,glass,inset,iron,lettering,milk,pitch,ring,slash} from '../world/bridge/landing/relief.js'

const turn=Math.PI/2
const pale={kind:'ceramic',color:0xffe8c4},stone={kind:'stone',color:0xd3aa86}
const tile={kind:'ceramic',color:0xd1ccc1}
const grey={kind:'stone',color:0xa49c98},ochre={kind:'stone',color:0xbc8148}
const slate={kind:'zinc',color:0x414859},green={kind:'ceramic',color:0x245550}
const ruby={kind:'cloth',color:0x9e243e},walnut={kind:'wood',color:0x67382e}
const amber={kind:'light',color:0xff963d},red={kind:'light',color:0xed4732}
const leadlight=[0xffe3a6,0xc3e3cd,0xffbc50,0x63b6b2,0xffebe0].map(color=>({kind:'glass',color,glow:.68}))

function elevation(b,x,z,yaw,w,n,capitol,low){
  b.push(x,0,z,yaw)
  const d=w/n
  for(let i=0;i<n;i++){
    const u=-w/2+d*(i+.5)
    for(let j=0;j<9;j++){
      const y=capitol?7.8+j*3.52:8.9+j*3.98
      inset(b,u,y,.05,d-.54,2.86,glass)
      inset(b,u,y+.63,.09,d-.54,.1,iron)
      for(const s of both)inset(b,u+s*d*.15,y,.11,.095,2.86,capitol?grey:pale)
      if(!low)b.box(u,y-1.43,.18,d-.38,.16,.41,capitol?grey:stone)
      if(capitol){
        inset(b,u,y-1.71,.09,d-.66,.46,slate)
        for(const s of both)slash(b,u+s*.87,y-1.52,u,y-1.88,.14,.13,pale)
      }
    }
    if(capitol){
      b.box(u-d/2,22,.29,.47,34,.64,pale)
      b.box(u-d/2,27,.63,.19,23,.19,grey)
      b.box(u-d/2,38.15,.29,.89,1.32,.84,pale)
    }else{
      const a=u-d/2
      b.rod([a,6.78,.36],[a,14.88,.36],.42,tile,low?6:10,.36)
      for(const y of [6.98,14.74])b.box(a,y,.42,1.04,.47,1.04,tile)
      b.box(a,26.4,.29,.79,21.54,.63,tile)
      b.box(a,37.04,.38,1.18,.64,.79,pale)
      if(!low){
        for(const j of [-1,0,1])inset(b,a+j*.18,26.2,.62,.064,20.97,grey)
        for(const sign of both){
          ring(b,a+sign*.46,37.02,.81,.23,0,grey,10)
          ring(b,a+sign*.46,37.02,.82,.14,0,tile,10)
          b.box(u+sign*.91,43,.54,.41,.62,.76,tile)
        }
      }
      b.box(u,12.04,.48,d-.17,.32,1,pale)
      b.box(u,13,.93,d-.17,.09,.1,iron)
      for(let k=-4;k<=4;k++)inset(b,u+k*d/10,12.56,.93,.067,.8,iron)
      for(const s of both)slash(b,u+s*d*.41,42.32,u,42.98,.26,.21,stone)
    }
  }
  b.pop()
}

function portal(b,x,z,yaw,label,w){
  b.push(x,0,z,yaw)
  b.box(0,4.68,.37,w,.94,.82,pitch)
  lettering(b,label,0,4.68,.82,Math.min(.59,w/label.length),milk,.82)
  for(const s of both){
    b.box(0,4.68+s*.46,.79,w,.056,.12,brass)
    b.box(s*(w/2-.13),2.13,.18,.23,4.26,.42,iron)
  }
  b.pop()
}

function windows(b,x,z,yaw,len,count){
  b.push(x,0,z,yaw)
  for(let i=0;i<count;i++){
    const w=len/count,u=(i+.5)*w-len/2
    inset(b,u,2.19,.04,w-.1,4.29,pitch)
    inset(b,u,2.17,.08,w-.34,3.7,glass)
    inset(b,u,2.13,.11,.086,3.8,brass)
    inset(b,u,3.76,.12,w-.32,.08,milk)
    inset(b,u,3.32,.12,w-.32,.1,brass)
  }
  b.pop()
}

function boutiques(b,x,z,yaw,len,width,low){
  b.push(x,0,z,yaw)
  const count=Math.round(len/4),w=len/count
  for(const s of both){
    b.push(0,0,s*width/2,s>0?Math.PI:0)
    windows(b,0,0,0,len,count)
    for(let i=0;i<count;i++){
      const u=(i+.5)*w-len/2
      b.box(u,3.55,.17,w,.54,.21,green)
      lettering(b,['STUDIO','LINEN','PAPER','BAGS','ART','BOOKS'][(i+count+s)%6],u,3.55,.3,.29,milk)
      b.box(u,.61,.16,w-.4,.16,.31,walnut)
      if(!low)for(let j=-2;j<=2;j++){
        const a=u+j*w*.15
        inset(b,a,1.37,.15,.44,1.18,j%2?ochre:pale)
        ring(b,a,1.58,.17,.15,0,j%2?green:ruby,8)
      }
    }
    b.pop()
  }
  b.pop()
}

// The leadlight vault, laid out along local X, terminates in a central
// dome. The metal cames are continuous across the coloured glass panels.
function vault(b,x,z,yaw,len,low){
  b.push(x,0,z,yaw)
  const n=Math.ceil(len/1.25)
  const p=(i,j)=>[len*(i/n-.5),3.95+1.72*Math.sin(j*Math.PI/12),2.5*Math.cos(j*Math.PI/12)]
  for(let j=0;j<12;j++){
    b.beam(p(0,j),p(n,j),.05,.055,iron)
    for(let i=0;i<n;i++){
      const edge=Math.min(j,11-j)
      const tint=edge===1||edge===4?3:edge===2?2:(i+j)%2
      b.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),leadlight[tint])
      if(!low||i%2===0)b.beam(p(i,j),p(i,j+1),.063,.064,iron)
      if(edge===2)b.beam(p(i,j),p(i+1,j+1),.044,.045,brass)
    }
  }
  b.box(0,.055,0,len,.11,5,pale)
  for(const s of both){
    b.box(0,.118,s*1.94,len,.025,.16,green)
    b.box(0,.118,s*1.69,len,.025,.061,ochre)
  }
  for(let i=0;i<n;i++)b.box(len*((i+.5)/n-.5),.119,0,.6,.02,.6,green,Math.PI/4)
  b.pop()
  boutiques(b,x,z,yaw,len,5,low)
}

function cathedralArcade(b,low){
  vault(b,135.5,-273.75,-turn,16.5,low)
  vault(b,126.75,-263,0,11.5,low)
  b.push(135.5,0,-263)
  b.box(0,.055,0,6,.11,6,pale)
  const p=(i,j)=>{
    const a=i*Math.PI/12,t=j*Math.PI/12,r=3*Math.cos(t)
    return [r*Math.cos(a),4+2.83*Math.sin(t),r*Math.sin(a)]
  }
  for(let i=0;i<24;i++){
    for(let j=0;j<6;j++){
      const ink=leadlight[j===0||j===4?2:i%3===0?3:4]
      b.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),ink)
      b.beam(p(i,j),p(i,j+1),.052,.06,iron)
      b.beam(p(i,j),p(i+1,j),.05,.06,brass)
    }
    const tile=(k,r)=>[r*Math.cos(k*Math.PI/12),.124,r*Math.sin(k*Math.PI/12)]
    b.tri([0,.124,0],tile(i,1.73),tile(i+1,1.73),i%2?green:ochre)
  }
  for(const angle of [Math.PI,-turn]){
    b.push(0,0,0,angle)
    b.push(0,0,-3)
    b.box(0,2,-.01,6,4,.1,green)
    for(const s of both){
      inset(b,s*1.25,1.69,.08,2.13,3.12,brass)
      inset(b,s*1.25,1.69,.11,.058,3.12,pitch)
    }
    lettering(b,'LIFTS',0,3.63,.11,.31,milk)
    b.pop()
    b.pop()
  }
  b.pop()
}

function nicholas(b,block,solid,low,interior){
  block(134.5,25.75,-264,27,37.5,36,grey)
  block(135.5,47,-271,7,5,8,slate)
  block(127,3.5,-274,12,7,16,stone)
  block(143.25,3.5,-274,9.5,7,16,stone)
  block(143.25,3.5,-263,9.5,7,6,stone)
  block(134.5,3.5,-253,27,7,14,stone)
  // Fascias above the two doors, with the camera kept clear below.
  block(135.75,6.5,-281.6,5.5,1,.8,stone)
  block(121.4,6.5,-263,.8,1,6,stone)
  const plan=rect(134.5,-264,13.5,18)
  bands(b,plan,[5.6,6.7,11.3,15.22,37.68],tile,{h:.46,d:.79})
  bands(b,plan,[38.21,43.49,44.22],tile,{h:.5,d:1.06})
  elevation(b,134.5,-282,Math.PI,27,7,false,low)
  elevation(b,121,-264,-turn,36,9,false,low)
  elevation(b,148,-264,turn,36,9,false,true)
  elevation(b,134.5,-246,0,27,7,false,true)
  windows(b,127,-282,Math.PI,12,3)
  windows(b,143.25,-282,Math.PI,9.5,2)
  windows(b,121,-274,-turn,16,4)
  windows(b,121,-253,-turn,14,3)
  portal(b,135.5,-282,Math.PI,'CATHEDRAL ARCADE',5.55)
  portal(b,121,-263,-turn,'CATHEDRAL ARCADE',5.55)
  interior(detail=>cathedralArcade(detail,low))
}

// Diamond-shaped plaster coffers and strips of coloured light. Keep the
// individual crystals out of collision and cull them with the seating.
function auditorium(b,low){
  b.push(-69,0,-235)
  for(let i=-4;i<=4;i++)for(let j=-8;j<=8;j++){
    const x=i*2,z=j*2,y=20.34-.15*i*i-.025*j*j
    b.push(x,y,z,Math.PI/4)
    const glow=(Math.abs(i)+Math.abs(j))%4
    b.box(0,1.35,0,1.41,2.7,1.41,stone)
    b.box(0,-.06,0,1.43,.13,1.43,glow===0?milk:glow===1?red:amber)
    b.box(0,-.27,0,1.17,.37,1.17,pale)
    if(!low){
      b.box(0,-.52,0,.89,.16,.89,glow===2?amber:stone)
      b.box(0,-.71,0,.56,.24,.56,pale)
    }
    b.pop()
  }
  for(const s of both){
    for(let i=0;i<18;i++){
      const z=17-i*2
      b.box(s*9.28,12,z,.35,10,1.74,walnut)
      b.box(s*9.05,14.1,z,.21,4.9,1.27,stone)
      b.box(s*8.91,14.25,z,.11,4.3,.24,i%2?red:amber)
    }
    for(let i=0;i<7;i++){
      const a=s*(7.38+i*.29)
      b.box(a,11.46,18.18,.31,11.68,1.2,i%2?ruby:walnut)
    }
  }
  b.box(0,11.28,18.29,14.9,8.6,.39,pitch)
  b.box(0,11.28,18.04,14.28,7.98,.14,pale)
  for(let i=0;i<16;i++){
    const z=-14+i*1.4,y=9.36-i*.18
    for(const s of both)for(let k=0;k<9;k++){
      const x=s*(1.52+k*.74)
      b.box(x,y+.49,z-.21,.66,.94,.21,ruby)
      b.box(x,y+.44,z+.1,.65,.17,.52,ruby)
      if(!low)b.box(x+.32,y+.59,z+.03,.057,.085,.59,walnut)
    }
  }
  b.pop()
}

function howey(b,solid){
  // Retain the passage under the pitched glass roof off Little Collins.
  for(const s of both){
    const z=-211+s*3
    b.quad([-110,6,z],[-84,6,z],[-84,7.4,-211],[-110,7.4,-211],leadlight[1])
    solid(-97,6.63,-211+s*1.5,26,.14,3,0,0,-s*1.4/3)
    for(let i=0;i<=13;i++){
      const x=-110+2*i
      b.beam([x,6,z],[x,7.4,-211],.12,.16,green)
    }
    for(const j of [0,1,2])b.box(-97,6+.47*j,z-s*j,26,.12,.12,green)
  }
  b.push(-110,0,-211,-turn)
  b.box(0,5.64,0,6,.92,.19,green)
  lettering(b,'HOWEY PLACE',0,5.64,.12,.49,milk)
  for(const s of both){
    b.box(s*2.73,2.7,0,.14,5.4,.14,green)
    ring(b,s*1.15,6.41,.06,.34,.27,brass,12)
  }
  b.pop()
}

function capitol(b,block,solid,low,interior){
  howey(b,solid)
  // Offices over the Swanston entrance and the auditorium to the rear.
  block(-65.5,25.5,-268.5,27,27,27,grey)
  block(-55,41,-267,6,4,15,slate)
  block(-69,22.5,-234.5,20,1,41,slate)
  for(const s of both)block(-69+s*9.75,13.75,-234.5,.5,16.5,41,stone)
  block(-69,13.75,-214.5,19,16.5,1,stone)
  block(-69,5.81,-234.5,19,.62,41,walnut)
  // Main ground-floor run bends towards Howey Place. The east-west
  // crossing also opens into Presgrave Place.
  block(-77.25,6,-266.5,3.5,12,31,grey)
  block(-70.25,6,-266.5,4.5,12,31,grey)
  block(-57.5,6,-268.5,11,12,27,grey)
  block(-61,2.75,-253,4,5.5,4,grey)
  block(-75.25,2.75,-230.5,7.5,5.5,33,grey)
  block(-63.25,2.75,-230.5,8.5,5.5,33,grey)
  block(-65.5,8.75,-268.5,5,6.5,27,grey)
  // Lit stair soffit and the two door jambs distinguish the theatre
  // entrance from the lower passage beside it.
  block(-74,8.65,-281.6,3,6.7,.8,grey)
  b.box(-74,6.21,-282.06,3,.31,.34,brass)
  for(const s of both)b.box(-74+s*1.44,2.22,-282.1,.084,4.38,.11,milk)
  for(let j=0;j<6;j++)b.box(-74,11.92,-280+j*4,2.23,.09,.49,milk)
  // Stair from the separate theatre door, with a flat upper landing.
  for(let i=0;i<52;i++){
    const h=(i+1)*.18
    block(-74,h/2,-278+(i+.5)*.41,3,h,.41,ruby)
  }
  block(-74,4.68,-255.84,3,9.36,1.68,ruby)
  block(-69,7.7,-252.5,19,3.32,5,ruby)
  block(-69,17.5,-254.8,19,9,.4,grey)
  for(const [x,w] of [[-77,3],[-64.5,16]])block(x,11.18,-254.8,w,3.64,.4,walnut)
  for(let i=0;i<18;i++){
    const h=9.36-i*.18,z=-249.3+i*1.4
    block(-69,(h+6.12)/2,z,19,h-6.12,1.4,ruby)
    for(const s of both){
      b.box(-69+s*1.08,h+.02,z,.052,.04,.89,amber)
      // One low solid for each bank, leaving a centre and two side aisles.
      if(i<16)solid(-69+s*4.48,h+.47,z,6.65,.94,.91)
    }
  }
  block(-69,6.82,-218,16,1.56,6,walnut)
  b.box(-69,7.54,-221.04,16,.11,.1,amber)
  bands(b,rect(-65.5,-268.5,13.5,13.5),[5.48,38.71],pale,{h:.35,d:.44})
  elevation(b,-65.5,-282,Math.PI,27,7,true,low)
  elevation(b,-65.5,-255,0,27,7,true,true)
  windows(b,-57.5,-282,Math.PI,11,3)
  windows(b,-70.25,-282,Math.PI,4.5,1)
  b.box(-65.5,4.93,-283.23,27,.38,2.46,pitch)
  solid(-65.5,4.93,-283.23,27,.38,2.46)
  b.push(-65.5,0,-284.5,Math.PI)
  b.box(0,5,0,27,1.14,.18,pitch)
  lettering(b,'THE CAPITOL',0,5,.13,.81,milk,1.02)
  b.pop()
  portal(b,-65.5,-282,Math.PI,'CAPITOL ARCADE',5.2)
  portal(b,-74,-282,Math.PI,'THEATRE',3.27)
  interior(detail=>{
    auditorium(detail,low)
    // The apparent dead end at the dogleg is the wall across the turn.
    detail.push(-64,0,-247,Math.PI)
    detail.box(0,2.57,.12,7,1.67,.16,green)
    for(const s of both){
      const y=2.57+s*.36
      lettering(detail,s===1?'HOWEY PLACE':'PRESGRAVE PLACE',0,y,.24,.33,milk)
      slash(detail,-s*2.57,y,-s*2.94,y,.24,.07,milk)
      for(const t of both)slash(detail,-s*2.94,y,-s*2.78,y+t*.16,.24,.07,milk)
    }
    detail.pop()
    boutiques(detail,-65.5,-266.5,-turn,31,5,low)
    boutiques(detail,-69.5,-230.5,-turn,33,4,low)
    for(const [x,z,len] of [[-65.5,-266.5,31],[-69.5,-230.5,33]]){
      detail.box(x,.06,z,4,.12,len,grey)
      for(let i=-14;i<=14;i+=2){
        detail.box(x,5.39,z+i,3.8,.12,.62,walnut)
        detail.box(x,5.3,z+i,3.1,.09,.12,milk)
      }
    }
    for(let i=0;i<9;i++)for(const s of both)
      detail.box(-74+s*1.48,1.3+i*1.06,-277+i*2.42,.055,.2,1.63,amber)
  })
}

export const swanston=[
  {name:'The Capitol',at:[-65.5,-268.5],build:capitol,
    contains:(x,z)=>x> -79.6&&x< -52&&z> -283&&z< -214,
    mirror:[[-65.5,-268.5,27,27,39,0],[-69,-234.5,20,41,23,0]]},
  {name:'Nicholas Building',at:[135.5,-271],build:nicholas,
    contains:(x,z)=>x>120&&x<149&&z> -283&&z< -245.8,
    mirror:[[134.5,-264,27,36,44.5,0]]}
]
