// Crown Aviary sits on the level-three deck, beside the ventilated
// roof over the ballroom. Dimensions in the frontage frame of 811161.
import {inset,lettering} from '../world/bridge/landing/relief.js'

const white={kind:'paint',color:0xf6ede1},fabric={kind:'zinc',color:0xdcdbe1}
const pale={kind:'stone',color:0xd4c0a0},rim={kind:'zinc',color:0x9d927f}
const slate={kind:'iron',color:0x403846},steel={kind:'iron',color:0x5a5356}
const amber={kind:'zinc',color:0xe4ae48},copper={kind:'zinc',color:0xa06830}
const panes=[0x61949b,0x395f72,0x477380].map(color=>({kind:'glass',color}))
const opal={kind:'light',color:0xffedae,glow:1.07}
const timber={kind:'wood',color:0xb46c43},seam={kind:'wood',color:0x784235}
const hedge={kind:'leaf',color:0x346545},lawn={kind:'leaf',color:0x789843}
const leaves=[0x4e783e,0x638542,0x79953c,0x547239].map(color=>({kind:'leaf',color}))
const sides=[-1,1]

// 10462, 40.3 by 21 m. Keep the ridge at the measured 24 m and
// use a separate inclined collision plane on each side of the marquee.
export function aviary(b,solid,low){
  const angle=.2185,x=541.57,z=597.9,w=40.29,d=20.98
  const y=19.5,eave=22.69,peak=24
  b.push(x,0,z,angle)
  solid(x,(y+eave)/2,z,w,eave-y,d,angle)
  for(const s of sides){
    const v=s*d/4,h=peak-eave
    solid(x+v*Math.sin(angle),eave+h*.5-.17,z+v*Math.cos(angle),
      w,.34,d/2,angle,0,-s*h/(d/2))
    b.push(0,0,0,s>0?0:Math.PI)
    const u=w/2+.16,l=d/2+.19
    b.quad([-u,peak,0],[-u,eave,l],[u,eave,l],[u,peak,0],fabric)
    b.box(0,eave,l,w+.42,.23,.24,white)
    for(let j=0;j<=8;j++){
      const a=j*w/8-w/2
      b.beam([a,eave+.03,l],[a,peak+.034,0],.14,.1,white)
      b.box(a,(y+eave)/2,l-.16,.18,eave-y,.26,white)
    }
    b.push(0,0,0,Math.PI/2)
    b.tri([-l,eave,w/2],[l,eave,w/2],[0,peak,w/2],white)
    b.box(0,eave,w/2,d+.34,.27,.21,white)
    b.pop()
    b.pop()
  }
  b.box(0,peak,0,w+.5,.13,.24,white)
  for(let i=0;i<4;i++){
    const width=i%2?d:w,depth=i%2?w:d,n=i%2?12:24
    b.push(0,0,0,i*Math.PI/2)
    b.box(0,21.09,depth/2,width,3.18,.055,slate)
    for(let j=0;j<n;j++){
      const t=(j+.5)*width/n-width/2
      inset(b,t,21.1,depth/2+.047,width/n-.055,3,panes[(3*j+i+j%5)%3])
      inset(b,t-width/(2*n),21.1,depth/2+.08,.098,3.17,white)
      if(!low&&j%3===1){
        inset(b,t,21.94,depth/2+.061,width/n-.1,.055,opal)
        for(const s of sides)b.box(t+s*.19,20.54,depth/2+.13,.057,.54,.12,rim)
      }
    }
    for(const t of [19.63,21.89,22.52])b.box(0,t,depth/2+.08,width+.1,.097,.15,white)
    b.pop()
  }
  b.pop()
}

// The northern part of 10487 is the barrel roof overlooking the Yarra.
// Its ribs run from the low garden parapet to the crown at 23.5 m.
function barrel(b,place,low){
  const n=12,at=i=>[-14.1-8.62*Math.cos(i*Math.PI/n),15+8.5*Math.sin(i*Math.PI/n)]
  const start=102.27,stop=128.36
  for(let i=0;i<n;i++){
    const [x,y]=at(i),[u,h]=at(i+1)
    const mid=(x+u)/2,height=(y+h)/2
    place(mid,height-.25,(start+stop)/2,stop-start,.5,u-x,Math.PI/2,(h-y)/(u-x))
    const rise=Math.min(y,h)-15
    if(rise>.05)place(mid,15+rise/2,(start+stop)/2,u-x,rise,stop-start)
    const p=(v,offset=0)=>[x,y+offset,v]
    const q=(v,offset=0)=>[u,h+offset,v]
    b.quad(p(start),p(stop),q(stop),q(start),panes[i%3])
    b.tri([-14.1,15,start],p(start),q(start),slate)
    b.tri([-14.1,15,stop],q(stop),p(stop),slate)
    for(let j=0;j<8;j++){
      const z=start+1.45+j*3.31
      b.beam(p(z,.065),q(z,.065),.23,2.43,j%2?amber:copper,[0,0,1])
      if(!low)for(const s of sides)b.beam(p(z+s*1.12,.185),q(z+s*1.12,.185),
        .085,.11,amber,[0,0,1])
    }
    for(const v of [start,stop])b.beam(p(v),q(v),.27,.36,amber)
  }
  for(const u of [-22.72,-5.48])b.box(u,15.1,115.3,.61,.42,26.38,pale)
}

function ballroom(b,place,low){
  // Long seams and the 3 by 4 grid of raised plant cowls by the tower.
  for(let i=0;i<12;i++)b.box(-13.55+i*5.06,25.49,-48.5,.12,.18,38.4,rim)
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    const u=.5+i*11.3,v=-60.1+j*7.84
    b.box(u,25.79,v,3.7,.78,3.33,slate)
    b.box(u,26.23,v,3.91,.16,3.63,fabric)
    place(u,25.86,v,3.84,.92,3.56)
    if(!low)for(const s of sides)b.box(u,26.37,v+s*1.03,3.81,.11,.12,rim)
  }
  for(const [x,v,w,d,top] of [[47.9,52.4,2.5,29,22.1],[44,159,27,15,23.5],
    [53,201,16.6,31,23.2],[1.8,196,19,28,24.1],[22,196,15,29,36]]){
    for(let j=-d/2;j<=d/2;j+=1.25)
      b.box(x,top+.077,v+j,w,.15,.22,rim)
    for(const s of sides)b.box(x+s*w/2,top+.16,v,.19,.32,d+.43,fabric)
  }
  for(let j=0;j<4;j++){
    const x=16.6+3.7*j
    for(const v of [183,205]){
      b.rod([x,36,v],[x,36.72,v],1.58,steel,12)
      b.rod([x,36.73,v],[x,36.77,v],1.38,slate,12)
      if(!low)for(let k=0;k<4;k++)b.box(x,36.83,v,2.8,.071,.11,rim,k*Math.PI/4)
    }
  }
}

function terrace(b,place,low){
  b.push(0,19.5,0)
  const block=(x,y,z,w,h,d,style)=>{
    b.box(x,y,z,w,h,d,style)
    place(x,19.5+y,z,w,h,d)
  }
  // The terrace runs along the river. A clear path continues between
  // the timber deck, planting and the screen in front of the vent stacks.
  b.box(12,-.03,54,51,.115,91,timber)
  b.box(-13.9,-.03,-8.9,10.8,.11,43.9,timber)
  for(const [x,z,w,d] of [[.8,55,11.9,63.4],[25,65,10.8,48],[9,84,5,13]])
    b.box(x,.043,z,w,.076,d,lawn)
  if(!low)for(let j=0;j<166;j++){
    const v=8.73+j*.548
    b.box(12,.031,v,51,.01,.024,seam)
  }
  function row(x,z,n,gap,seed){
    for(let i=0;i<n;i++){
      const v=z+i*gap,k=seed+i
      b.rod([x,0,v],[x,.81,v],.52,slate,8,.72)
      b.rod([x,.73,v],[x,.83,v],.76,rim,8,.76)
      b.rod([x,.75,v],[x,2.64,v],.105,seam,6,.07)
      const r=.91+.13*(k%5),top=2.71+.23*(k%3)
      b.sphere(x,top,v,r,1.12*r,r,leaves[k%4],low?6:8,5)
      if(!low){
        b.sphere(x-.44,top+.22,v+.3,r*.75,r*.88,r*.73,leaves[(k+1)%4],7,4)
        for(const s of sides)b.sphere(x+.28*s,.96,v,.37,.4,.53,hedge,6,4)
      }
      place(x,19.94,v,1.16,.88,1.16)
    }
  }
  row(-11.4,16,12,6.92,7)
  row(34,18,11,7.34,2)
  row(-17.6,-23,4,7.51,4)
  for(const [x,v,len] of [[-13.17,55,86],[36.5,53,84],[-18.98,-10.15,36]]){
    block(x,.33,v,.61,.66,len,pale)
    b.box(x,.89,v,.81,.72,len-.06,hedge)
    b.box(x,.62,v,.87,.1,len+.02,rim)
    for(let j=-len*.5+1;j<len/2;j+=3.8)b.box(x,1.29,v+j,.37,.13,.54,opal)
  }
  // Freestanding canopy above the garden, with space to run through it.
  for(const s of sides){
    for(let j=0;j<5;j++){
      const x=14+3.14*s,z=44+5.13*j
      block(x,1.66,z,.21,3.32,.21,white)
      b.box(x,2.88,z,.35,.32,.35,opal)
    }
    b.box(14+3.14*s,3.36,54.26,.29,.26,20.77,rim)
  }
  for(let j=0;j<4;j++){
    const z=46.565+5.13*j
    b.box(14,3.61,z,7.03,.2,4.92,fabric)
    for(const s of sides)b.box(14+s*3.38,3.78,z,.12,.17,5.07,white)
  }
  place(14,23.05,54.26,7.03,.32,20.56)
  for(const z of [18,35.6,74,91.6]){
    const p=t=>[-11.14+44.76*t,4.54-3.9*t*(1-t),z]
    for(const x of [-11.14,33.62])b.rod([x,0,z],[x,4.58,z],.074,slate,5)
    for(let i=0;i<14;i++){
      b.beam(p(i/14),p((i+1)/14),.046,.044,slate)
      const [x,y]=p((i+.5)/14)
      b.box(x,y-.13,z,.114,.26,.115,opal)
    }
  }
  if(!low)for(const [x,z] of [[-5,14],[.6,17.5],[6,13],[16.4,17.6],[25,34],[17,84],[28,94],[-7,90]]){
    b.rod([x,1.04,z],[x,1.13,z],.67,timber,12)
    b.rod([x,0,z],[x,1.04,z],.065,slate,6)
    b.rod([x,.02,z],[x,.09,z],.36,steel,8)
    for(const s of sides){
      b.rod([x+s*.96,.68,z],[x+s*.96,.78,z],.31,slate,8)
      for(const t of sides)b.beam([x+s*1.08,.03,z+t*.22],[x+s*.96,.75,z+t*.12],.066,.067,steel)
    }
  }
  // White coping, brass grille and the small sign facing upriver.
  block(-14.62,.39,65,.45,.78,41.8,pale)
  b.box(-14.62,.84,65,.61,.14,41.99,white)
  b.push(-14.93,0,65,-Math.PI/2)
  b.box(0,.56,0,16,1.34,.27,slate)
  lettering(b,'CROWN',0,.57,.159,.98,opal)
  b.pop()
  for(let i=0;i<4;i++){
    const z=39.91+i*16.55
    block(-14.31,1.45,z,.98,2.9,1.09,pale)
    b.box(-14.31,2.9,z,1.07,.24,1.24,amber)
    b.rod([-14.31,3,z],[-14.31,3.5,z],.35,opal,8)
  }
  b.pop()
}

export function roof(b,place,low){
  barrel(b,place,low)
  ballroom(b,place,low)
  terrace(b,place,low)
}
