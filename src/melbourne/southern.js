import {number} from './platformSigns.js'
// Spencer Street frontage and train hall, City of Melbourne structure 812676.
// x follows the platforms. The back of the shed tapers towards Collins St.
import {rect,bands} from '../island/landmarks/kit.js'
import {lettering,inset} from '../world/bridge/landing/relief.js'

const silver={kind:'zinc',color:0xbac5cf},seam={kind:'iron',color:0x728998}
const steel={kind:'iron',color:0x314453},white={kind:'paint',color:0xe8edef}
const sky={kind:'glass',color:0x70afc0},blue={kind:'glass',color:0x235475}
const light={kind:'light',color:0xffedbb},gold={kind:'paint',color:0xfdb637}
const concrete={kind:'stone',color:0x938d89},ink={kind:'iron',color:0x1b2836}
const sides=[-1,1]
const tau=2*Math.PI
// Five 42 m bays. Offset the crests in the transverse direction so the
// roof swells around the vents and drains towards the spine trusses.
export function shedHeight(x,z){
  const u=(x+117)*tau/42,v=(z-900)*tau/36
  return 12.9+3.25*Math.cos(u+.28*Math.sin(v))+1.45*Math.cos(v)
}

function canopy(b,solid,low){
  const point=(x,z,dy=0)=>[x,shedHeight(x,z)+dy,z]
  for(let i=0;i<60;i++){
    const x=-222+i*3.5,a=x+3.5
    const depth=3*Math.round((140-(x+12)*.19)/3)
    for(let j=0;j<depth;j+=3){
      const z=878+j,c=z+3
      const p=point(x,z),q=point(x,c),r=point(a,c),s=point(a,z)
      const skylight=(j%36===3||j%36===6)&&i%12>2&&i%12<9
      b.quad(p,q,r,s,skylight?sky:silver)
      // Each collision strip uses the mean height of its two end edges.
      const h=(p[1]+q[1])/2,k=(r[1]+s[1])/2
      solid(x+1.75,(h+k)/2-.29,z+1.5,3,.58,3.5,Math.PI/2,0,(k-h)/3.5)
      if(!low||i%3===0)b.quad(p,q,point(x+.085,c,.052),point(x+.085,z,.052),seam)
      if(j%12===0){
        b.beam(point(x,z,-.26),point(a,z,-.26),.23,.42,white)
        if(!low&&j+12<=depth){
          const v=i%2?12:0
          // Bend the brace with the roof so it stays below the valley.
          const mid=point(x+1.75,z+6,-.76)
          b.beam(point(x,z+v,-.39),mid,.11,.1,steel)
          b.beam(mid,point(a,z+12-v,-.39),.11,.1,steel)
        }
      }
      if(i%12===0){
        b.beam(point(x,z,-.3),point(x,c,-.3),.33,.44,steel)
        b.beam(point(x,z,-1.42),point(x,c,-1.42),.23,.22,white)
        b.beam(point(x,z,j%6?-.3:-1.42),point(x,c,j%6?-1.42:-.3),.16,.16,white)
      }
      if(j===0||j+3===depth){
        const v=j===0?z:c
        b.quad(point(x,v),point(a,v),point(a,v,-.84),point(x,v,-.84),steel)
        b.beam(point(x,v,-.88),point(a,v,-.88),.14,.15,white)
      }
    }
    // The glazed upper wall is open underneath at the concourse entrances.
    b.quad([x,5,879],point(x,879,-.6),point(a,879,-.6),[a,5,879],i%4?blue:sky)
    const top=Math.min(shedHeight(x,879),shedHeight(a,879))-.5
    solid(x+1.75,(top+5)/2,879,3.5,top-5,.19)
    if(i%2===0)b.box(x,2.5,879,.16,5,.21,steel)
    b.beam([x,5,878.83],point(x,878.83,-.48),.15,.22,white)
    if(i%12===6)for(let z=900;z<878+depth-6;z+=36){
      const y=shedHeight(x,z)
      b.rod([x,y-.56,z],[x,y+.14,z],2.48,steel,12,2.12)
      b.rod([x,y+.14,z],[x,y+.22,z],2.22,silver,12)
    }
  }
  for(let x=-222;x<=-12;x+=42){
    for(const z of [888,915,947,979,1011]){
      const h=shedHeight(x,z)-4.6
      b.rod([x,0,z],[x,h,z],.57,white,10,.42)
      solid(x,h/2,z,1.14,h,1.14,0,.57)
      for(const s of sides)b.rod([x,h,z],point(x,z+s*6,-1.15),.35,white,8,.21)
    }
  }
}

function frontage(b,block,solid){
  b.push(-117,0,879,Math.PI)
  for(const y of [5,7,9])b.box(0,y,.28,210,.13,.19,steel)
  for(const u of [-83,0,83]){
    b.box(u,5,.97,38,.46,3.55,steel)
    solid(-117-u,5,878.03,38,.46,3.55)
    b.box(u,4.72,1.1,37,.09,3.33,light)
    b.box(u,5.92,2.69,36,1.96,.26,ink)
    b.box(u-17,5.92,2.86,1.42,1.42,.14,gold)
    lettering(b,'SOUTHERN CROSS STATION',u,5.95,2.86,1.18,white)
    for(let i=-3;i<=3;i++)b.box(u+i*5,3.94,1.1,.09,1.51,.1,steel)
  }
  b.pop()
  for(const x of [-167,-67]){
    block(x,2.3,882,37,4.6,5.9,blue)
    bands(b,rect(x,882,18.5,2.95),[.4,4.38],steel,{h:.23,d:.19})
    for(let i=-8;i<=8;i++)b.box(x+i*2,2.24,879,.08,4.48,.14,white)
  }
  // Freestanding retail pods and departure boards on the concourse.
  for(const x of [-151,-83]){
    block(x,2,903,22,4,7,steel)
    b.box(x,4.1,903,23,.26,8,white)
    for(let i=-4;i<=4;i++)inset(b,x+i*2.3,2.1,906.54,2.09,3.1,i%3?blue:light)
    b.box(x,3.88,906.74,22,.16,.25,light)
    b.push(x,0,899.4,Math.PI)
    for(let i=-4;i<=4;i++)inset(b,i*2.3,2.1,0,2.16,2.9,i%3?sky:light)
    b.pop()
  }
  for(const x of [-193,-117,-43]){
    b.push(x,0,898,Math.PI)
    b.box(0,5.6,0,14,2.9,.32,ink)
    for(let i=-2;i<=2;i++){
      for(let j=-3;j<=3;j++)inset(b,i*2.72,5.55+j*.31,.18,2.22-.08*((j+i+6)%4),.108,j===3?gold:light)
      b.box(i*2.72,8,0,.075,2,.08,steel)
    }
    b.pop()
  }
}

// Stationary regional consist. The carriage bodies also support landings.
export function coach(b,end,regional=false){
  const paint=regional?{kind:'paint',color:0x773881}:{kind:'paint',color:0x1474b4}
  b.box(0,.47,0,2.55,.77,16.5,ink)
  b.box(0,2,0,3,2.8,17.6,white)
  b.box(0,3.45,0,2.72,.27,17.4,silver)
  b.box(0,3.75,0,1.87,.33,6,steel)
  for(const s of sides){
    b.box(s*1.507,1.14,0,.055,.7,17.6,paint)
    b.box(s*1.51,2.42,0,.06,1.17,17.55,ink)
    for(let i=-3;i<=3;i++)b.box(s*1.55,2.45,1.46*i,.05,.94,1.31,blue)
    for(const v of [-6.48,6.48]){
      b.box(s*1.55,1.95,v,.07,2.54,1.92,gold)
      for(const u of [-.45,.45])b.box(s*1.6,2.41,v+u,.06,1.1,.67,ink)
    }
  }
  for(const s of sides)if(s!==end){
    b.box(0,2,9.02*s,2.32,2.64,.56,ink)
    for(const d of [8.89,9.09,9.27])b.box(0,2,d*s,2.43,2.73,.07,steel)
  }
  if(!regional&&!end){
    b.beam([0,3.95,0],[0,4.74,1.44],.13,.12,steel)
    b.beam([0,4.74,1.44],[0,5.38,.12],.13,.12,steel)
    b.box(0,5.38,.12,1.58,.08,.16,steel)
  }
  if(end){
    b.box(0,2,8.82*end,3,2.85,.25,gold)
    b.box(0,2.45,8.97*end,2.69,1.43,.13,ink)
    for(const s of sides)b.box(s*1.05,1.26,9*end,.48,.23,.1,light)
  }
}

function platforms(b,block,solid,low){
  for(let i=0;i<7;i++){
    const z=915+i*16
    block(-118,.29,z,208,.58,8.6,concrete)
    for(const s of sides){
      b.box(-118,.6,z+4*s,208,.05,.27,gold)
      const v=z+5.97*s
      b.box(-118,.045,v,208,.075,3.65,steel)
      for(const r of [-.72,.72])b.box(-118,.17,v+r,208,.18,.11,silver)
      if(!low)for(let x=-218;x< -14;x+=3)b.box(x,.102,v,.23,.08,2.58,concrete)
    }
    for(let x=-168;x<=-25;x+=42){
      b.box(x,2.3,z,.12,4,.14,ink)
      for(const s of sides){
        b.push(x,0,z+s*.13,s<0?Math.PI:0)
        b.box(0,3.44,0,2.35,1.24,.18,blue)
        number(b,i*2+(s<0?1:2),0,3.46,.12,1,white)
        b.pop()
      }
      b.box(x+3,1,z,3,.2,.84,steel)
      b.box(x+3,1.33,z+.37,3,.62,.13,steel)
      for(const s of sides)b.box(x+3+s,.77,z,.13,.42,.65,steel)
      b.box(x,4.25,z,4.3,.18,.68,light)
    }
    if(i%2===0)for(let j=0;j<5;j++){
      const x=-181+j*18.3,v=z+5.97
      b.push(x,.25,v,Math.PI/2)
      coach(b,j===0?-1:j===4?1:0,true)
      b.pop()
      solid(x,2.05,v,17.9,3.6,3)
    }
  }
  // Raised footbridge and inclined access from the Spencer St concourse.
  block(-208,5.92,962,10,.66,124,concrete)
  b.box(-212.85,6.8,962,.18,1.1,124,sky)
  function ramp(z,end,h){
    const run=end+203,rise=h-6.07
    b.beam([-203,6.07,z],[end,h,z],3.5,.34,steel)
    solid(-203+run/2,6.07+rise/2,z,3.5,.34,run,Math.PI/2,0,rise/run)
    for(const s of sides){
      const a=z+s*1.7
      b.beam([-203,7.19,a],[end,h+1.12,a],.12,.11,white)
      for(let j=0;j<=6;j++)b.box(-203+run*j/6,6.69+rise*j/6,a,.09,1,.09,steel)
    }
  }
  ramp(901,-178,-.17)
  for(let i=0;i<7;i++){
    const z=915+i*16
    ramp(z,-181,.41)
    b.box(-203.15,6.8,z-7,.18,1.1,10,sky)
    for(const s of sides)block(-208+s*3,3.24,z,.55,5.32,.55,steel)
  }
}

function build(b,block,solid,low){
  canopy(b,solid,low)
  frontage(b,block,solid)
  platforms(b,block,solid,low)
}

export const southernCross={
  name:'Southern Cross Station',at:[-117,954],build,
  contains:(x,z,h)=>x>=-241&&x<=-11&&z>875&&z<1110&&h<=17.6,
  mirror:[[-117,954,210,152,17.6,0]]
}
