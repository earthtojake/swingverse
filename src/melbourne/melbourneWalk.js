// Melbourne Walk between Union Lane and The Causeway. The earlier Walk
// Arcade survey locates the through route. The redevelopment keeps the
// Bourke frontage in four very different bays.
import {inset,lettering,glass,iron,pitch,brass,milk,both} from '../world/bridge/landing/relief.js'

const pale={kind:'stone',color:0xd8d5c7},cream={kind:'stone',color:0xeac591}
const sand={kind:'stone',color:0xc89360},brick={kind:'brick',color:0x754535}
const steel={kind:'zinc',color:0x90989b},sky={kind:'glass',color:0x95b1bc}
const turn=Math.PI/2

function frontage(b,low){
  b.push(-217,0,0,-turn)
  // The west two elevations have a deep pale grid and ochre cornices.
  for(const [z,w,h,n,rows,stone] of [
    [-185,8,23.5,7,5,brick],[-179,4,25,2,5,sand],[-173.5,7,25,4,5,sand],
    [-165.5,9,34.5,4,8,pale],[-156.5,9,34.5,3,8,cream]
  ]){
    const bay=w/n,dy=(h-5.3)/rows
    inset(b,z,(h+5)/2,.04,w,h-5,stone)
    for(let j=0;j<n;j++){
      const u=z-w/2+(j+.5)*bay
      for(let k=0;k<rows;k++){
        const y=5.1+(k+.5)*dy
        inset(b,u,y,.08,bay*.76,dy*.83,glass)
        if(!low||z> -170){
          inset(b,u,y,.095,.052,dy*.85,steel)
          inset(b,u,y+.55,.11,bay*.77,.064,steel)
        }
      }
      b.box(u-bay/2,(h+5)/2,.26,z===-185?.18:.32,h-5,.49,z===-185?brass:stone)
    }
    if(z===-165.5)for(let k=0;k<=rows;k++)b.box(z,5+k*dy,.37,w,.31,.84,pale)
    if(z===-156.5)for(const y of [5,13,29.8,34]){
      b.box(z,y,.34,w+.15,.43,.87,cream)
      b.box(z,y+.28,.41,w+.23,.15,1.03,sand)
      for(let j=-8;j<=8;j++)b.box(z+j*.49,y-.27,.36,.21,.23,.47,cream)
    }
  }
  // Projecting two-sided vertical blade above the glass canopy.
  b.box(-178.9,14.45,1.01,.35,18,1.73,brick)
  for(const s of both){
    b.push(-178.9+s*.19,14.45,1.01,s*turn)
    Array.from('MELBOURNE WALK').forEach((c,j)=>lettering(b,c,0,7.65-j*1.18,.01,.77,milk))
    b.pop()
  }
  for(const [u,w] of [[-183.75,10.5],[-161.75,19.5]]){
    inset(b,u,2.5,.06,w,5,glass)
    for(let j=0;j<w;j+=1.5)b.box(u-w/2+j,2.3,.13,.09,4.6,.18,brass)
    b.box(u,4.37,.25,w,.7,.43,pitch)
  }
  for(let j=0;j<=20;j++)b.box(-189+j*1.85,4.85,1.73,.117,.24,3.5,steel)
  b.box(-170.5,4.86,3.4,37,.18,.14,steel)
  b.box(-175,5.47,.41,7.2,1,.5,brick)
  lettering(b,'MELBOURNE WALK',-175,5.45,.68,.48,milk)
  b.pop()
}

function gallery(b,low){
  for(const s of both){
    b.push(-169.5,0,-175+s*3.5,s===1?Math.PI:0)
    for(let i=0;i<15;i++){
      const x=(i-7)*6.3
      inset(b,x,2.25,.04,6.26,4.5,i%3?glass:sky)
      b.box(x,4.45,.15,6.3,.84,.32,i%2?pitch:brick)
      b.box(x-3.14,5,.2,.25,10,.45,pale)
      for(const d of [-2,-1,0,1,2])inset(b,x+d,2,.07,.07,4,brass)
      inset(b,x,7.4,.04,5.84,4.5,glass)
      b.box(x,5.1,.36,6.3,.16,.77,brass)
      b.box(x,6.04,.66,6.3,.075,.07,iron)
      for(let j=-2;j<=2;j++)b.box(x+j*1.18,5.6,.66,.067,1,.068,iron)
      lettering(b,['COFFEE','DESIGN','STUDIO','TEA','BOOKS'][i%5],x,4.45,.32,.36,milk)
      if(!low)for(const d of both)b.box(x+d*1.38,2,.15,.04,.64,.11,brass)
    }
    b.pop()
  }
  for(let i=0;i<=31;i++){
    const x=-216+i*3
    b.box(x,10.48,-175,.13,.28,7.1,pale)
    b.box(x,.081,-175,.039,.012,7,iron)
    if(i%3===1){
      b.rod([x,8,-175],[x,10.45,-175],.024,iron,5)
      b.rod([x,7.83,-175],[x,8.04,-175],.45,milk,12)
    }
  }
  for(const s of both)b.box(-169.5,.082,-175+s*2.07,95,.012,.067,brass)
}

function build(b,block,solid,low,interior){
  // Keep both lane mouths and a seven metre ground-level passage clear.
  for(const [z,d] of [[-183.75,10.5],[-161.75,19.5]]){
    block(-169.5,5.5,z,95,11,d,cream)
    block(-160,24.35,z,76,26.7,d,brick)
    block(-159,38.75,z,18,2.1,d-4,steel)
    for(const side of both){
      b.box(-160,37.87,z+side*(d/2-.14),76,.34,.28,pale)
      for(let j=0;j<5;j++)b.box(-159,38.1+j*.31,z+side*(d/2-2),18,.14,.21,iron)
    }
    for(let x=-165;x<=-153;x+=4){
      b.rod([x,39.8,z],[x,39.92,z],1.38,iron,12)
      for(let i=-3;i<=3;i++)b.box(x,39.94,z+i*.32,2.5,.045,.055,steel)
    }
  }
  block(-169.5,10.85,-175,95,.46,7,sky)
  block(-207.5,17.85,-175,19,13.7,7,brick)
  block(-207.5,17.25,-184,19,12.5,10,brick)
  block(-207.5,18,-178.75,19,14,4.5,sand)
  block(-207.5,22.75,-161,19,23.5,18,pale)
  block(-207.5,18,-170.75,19,14,1.5,sand)
  block(-218.72,4.79,-170.5,3.44,.09,37,sky)
  frontage(b,low)
  for(const s of both){
    b.push(-160,0,s===1?-152:-189,s===1?0:Math.PI)
    for(let i=-9;i<=9;i++){
      const u=i*3.94
      for(let j=0;j<7;j++)inset(b,u,13+3.7*j,.045,2.38,2.57,glass)
      b.box(u+1.7,24,.15,.18,26,.32,sand)
    }
    b.pop()
  }
  // Inner hotel windows overlook the glazed arcade roof.
  for(const s of both){
    b.push(-160,0,-175+s*3.5,s>0?Math.PI:0)
    for(let j=0;j<7;j++){
      const y=13+3.7*j
      inset(b,0,y,.04,75,2.23,glass)
      for(let k=-9;k<=9;k++)inset(b,k*4,y,.07,.46,2.24,sand)
    }
    b.pop()
  }
  for(let i=0;i<20;i++)b.box(-196+i*3.77,11.15,-175,.125,.16,7,steel)
  b.push(-122,0,-170.5,turn)
  for(const [u,w] of [[13.25,10.5],[-8.75,19.5]]){
    inset(b,u,4,.05,w,8,glass)
    for(let j=1;j<w;j+=1.7)b.box(u-w/2+j,4,.11,.11,8,.19,brass)
    b.box(u,4.7,.8,w,.21,1.6,iron)
    solid(-121.2,4.7,-170.5-u,1.6,.21,w)
    for(let j=0;j<7;j++)for(let k=0;k<Math.floor(w/3);k++)
      inset(b,u-w/2+1.65+3*k,13+3.7*j,.04,2,2.48,glass)
  }
  b.pop()
  b.box(-169.5,.056,-175,95,.04,7,pale)
  interior(detail=>gallery(detail,low))
}

export const melbourneWalk={
  name:'Melbourne Walk',at:[-169.5,-175],build,
  contains:(x,z)=>x> -220&&x< -120&&z> -191&&z< -150,
  mirror:[[-160,-170.5,76,37,37.7,0],[-207.5,-170.5,19,37,25,0]]
}
