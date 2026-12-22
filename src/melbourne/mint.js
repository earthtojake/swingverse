// Former Royal Mint, William Street. Keep the surveyed service
// outbuildings. Model the three street buildings and the open forecourt.
import {both,brass,glass,inset,iron,lettering,milk,pitch,ring} from '../world/bridge/landing/relief.js'
import {elevation,pave} from './grade.js'
import {arch} from './east.js'

const at=[-631.33,358.8],datum=elevation(...at)
const render={kind:'stone',color:0xd4b485},trim={kind:'stone',color:0xffe0ac}
const rust={kind:'stone',color:0x967468},roof={kind:'zinc',color:0x45445a}
const brick={kind:'brick',color:0x9a5242},door={kind:'wood',color:0x553934}
const turf={kind:'leaf',color:0x697740},hedge={kind:'leaf',color:0x475a38}
const foot=(x,z)=>elevation(x,z)-datum

function elevationBays(b,count,front,low){
  const width=count*4
  for(const [y,h,d,color] of [[.29,.58,.33,rust],[5.85,.46,.47,trim],[6.35,.24,.39,trim],
    [11.32,.46,.62,trim],[11.78,.16,.53,rust],[13.91,.26,.39,trim],[14.22,.26,.62,trim]])
    b.box(0,y,.08,width+.55,h,d,color)
  for(let i=0;i<10;i++)inset(b,0,.79+i*.49,.015,width,.045,rust)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*4
    if(front&&x===0){
      arch(b,0,.14,2.85,4.94,door)
      for(const s of both){
        b.box(s*2.1,2.46,.47,.84,5.6,.94,render)
        for(let j=0;j<10;j++)b.box(s*2.1,.41+j*.49,.97,.91,.43,.1,trim)
        b.box(s*2.1,5.16,.55,1.16,.28,1.15,trim)
      }
      b.box(0,5.85,.64,5.93,.75,1.34,rust)
      for(const y of [5.39,6.3])b.box(0,y,.69,6.21,.18,1.44,trim)
      // Relief shield and crown over the projecting porch.
      b.tri([0,6.45,1.22],[.42,6.87,1.22],[-.42,6.87,1.22],brass)
      for(const s of both){
        b.sphere(s*.64,6.71,1.04,.24,.36,.18,trim,7,5)
      }
      b.box(0,7,1.12,.84,.34,.2,brass)
      for(const u of [-.3,0,.3])b.box(u,7.27,1.12,.15,.24,.17,trim)
      lettering(b,'HELLENIC MUSEUM',0,5.85,1.34,.42,trim)
    }else arch(b,x,1.08,1.75,3.55)
    inset(b,x,8.48,.055,2.1,3.68,rust)
    inset(b,x,8.48,.075,1.79,3.45,glass)
    inset(b,x,8.48,.09,.08,3.45,trim)
    inset(b,x,9.2,.1,1.8,.08,trim)
    b.box(x,10.46,.14,2.58,.23,.5,trim)
    const point=(j,r)=>[x+r*Math.cos(j*Math.PI/8),12.79+.64*r*Math.sin(j*Math.PI/8),.08]
    for(let j=0;j<16;j++){
      b.tri([x,12.79,.08],point(j,.79),point(j+1,.79),pitch)
      b.quad(point(j,.79),point(j,.97),point(j+1,.97),point(j+1,.79),trim)
    }
  }
  for(let i=0;i<=count;i++){
    const x=i*4-width/2
    for(const s of both){
      const u=x+s*.33
      b.rod([u,6.64,.27],[u,10.79,.27],.235,trim,low?5:9,.19)
      for(const y of [6.59,10.87])b.box(u,y,.27,.56,.28,.57,trim)
      if(!low)for(const t of both)ring(b,u+t*.18,10.84,.57,.115,.052,rust,8)
    }
    if(!low)for(let k=0;k<9;k++)inset(b,x,.99+k*.49,.025,.042,.44,rust)
  }
}

function lodge(b,block,x,z,w,d,h){
  const y=foot(x,z),eave=h-1.86
  block(x,y+(eave-.5)/2,z,w,eave+.5,d,render)
  block(x,y+eave,z,w+.5,.35,d+.5,trim)
  const dx=w/2+.25,dz=d/2+.25
  for(const s of both){
    b.push(x,y,z+s*d/2,s===1?0:Math.PI)
    for(const u of [-3,0,3])arch(b,u,u?.86:.15,1.46,u?2.61:3.32,u?glass:door)
    b.pop()
    b.push(x+s*w/2,y,z,s*Math.PI/2)
    for(const u of [-5,-1.7,1.7,5])arch(b,u,.86,1.46,2.61)
    b.pop()
    const a=[x+s*dx,y+eave,z-s*dz],c=[x+s*dx,y+eave,z+s*dz]
    const r=[x,y+h,z+s*3],t=[x,y+h,z-s*3]
    b.quad(a,t,r,c,roof)
    b.tri(c,r,[x-s*dx,y+eave,z+s*dz],roof)
    block(x+s*2.9,y+h-.22,z+s*3,.96,2.44,1.13,brick)
    b.box(x+s*2.9,y+h+1,z+s*3,1.15,.21,1.3,trim)
  }
  // Stepped supports stay inside the two sloping faces.
  for(let k=1;k<=5;k++){
    const f=k/6
    block(x,y+eave+1.86*(k-.5)/6,z,2*dx*(1-f),.31,2*(dz*(1-f)+3*f),roof)
  }
}

function build(b,block,solid,low){
  const [x,z]=at
  block(x,6.8,z,36.5,15.4,18.25,render)
  b.box(x,14.51,z,35.6,.08,17.4,roof)
  for(const s of both){
    b.push(x,0,z+s*9.125,s===1?0:Math.PI)
    elevationBays(b,9,s===1,low)
    b.pop()
    b.push(x+s*18.25,0,z,s*Math.PI/2)
    elevationBays(b,4,false,low)
    b.pop()
  }
  solid(x,5.85,368.62,6.21,1.09,1.44)
  for(const s of both)solid(x+s*2.1,2.46,368.4,.91,5.6,1.02)
  lodge(b,block,-674.17,376.42,10.25,15.25,8.7)
  lodge(b,block,-589.5,376.27,12.1,14.75,6)
  function plot(a,c,l,r,h,style){
    const y=h-datum
    pave(b,[[a,y,l],[a,y,r],[c,y,r],[c,y,l]],style)
  }
  plot(-668.9,-595.6,368,384,.09,0xb6a48b)
  for(const s of both){
    const u=x+s*13
    plot(u-9,u+9,370,382,.122,turf)
    for(const v of [371,381])for(let i=-8;i<=8;i++){
      const a=u+i
      b.sphere(a,foot(a,v)+.42,v,.77,.51,.66,hedge,6,4)
    }
    for(const t of both){
      const a=u+t*5,y=foot(a,376)
      b.rod([a,y,376],[a,y+4.5,376],.24,door,7,.15)
      solid(a,y+2.25,376,.46,4.5,.46)
      b.sphere(a,y+5,376,2.49,3.25,2.49,hedge,8,6)
    }
  }
  // Short runs follow the crown of William Street. Leave the central
  // garden gate and two carriage entries open at their full width.
  for(const [a,c] of [[-669,-663],[-657,x-3],[x+3,-606],[-600,-595.55]]){
    const n=Math.ceil((c-a)/3)
    for(let i=0;i<n;i++){
      const w=(c-a)/n,u=a+w*(i+.5),y=foot(u,383.6)
      block(u,y+.16,383.6,w,.55,.54,rust)
      solid(u,y+1.3,383.6,w,1.88,.14)
      for(const h of [.63,1.96])b.box(u,y+h,383.6,w,.07,.11,iron)
      for(let k=0;k<10;k++)b.box(u+w*((k+.5)/10-.5),y+1.31,383.6,.046,1.84,.065,iron)
    }
    for(const u of [a,c]){
      const y=foot(u,383.6)
      block(u,y+1.27,383.6,.83,2.76,.86,brick)
      b.box(u,y+2.65,383.6,1.04,.24,1.06,trim)
      b.box(u,y+3,383.6,.21,.7,.21,iron)
      b.box(u,y+3.56,383.6,.49,.69,.49,milk)
      b.box(u,y+3.95,383.6,.69,.15,.69,iron)
    }
  }
}
export const mint={name:'Former Royal Mint',at,build,
  contains:(x,z,h)=>h===14.5&&x> -632&&x< -631&&z>358&&z<369||
    x> -680&&x< -662&&z>369&&z<384&&[8.7,4.9].includes(h)||
    x> -597&&x< -583&&z>369&&z<384&&h===6,
  mirror:[[-631.33,358.8,36.5,18.25,14.5,0],[-674.17,376.42,10.25,15.25,8.7,0],[-589.5,376.27,12.1,14.75,6,0]]}
