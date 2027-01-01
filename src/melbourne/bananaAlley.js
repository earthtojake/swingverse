import {stopLabel} from './platformSigns.js'

const brick={kind:'brick',color:0x9d4f39},red={kind:'brick',color:0xc5724e}
const stone={kind:'stone',color:0x525769},sand={kind:'stone',color:0xd3b28b}
const iron={kind:'iron',color:0x26313b},glass={kind:'glass',color:0x283e53}
const amber={kind:'light',color:0xffcf86},blue={kind:'light',color:0x86ceff}
const timber={kind:'wood',color:0x6b4736},floor={kind:'stone',color:0x48434d}

// 19 addresses in the CLUE listing. The ends step back with footway
// 1386851 and the line of structures 804516 and 804517 at the river.
const bays=Array.from({length:19},(_,i)=>{
  const z=154+6*i,l=252+.38*i,r=318-.38*i
  // Below the lower of the two existing, independently graded tracks.
  const h=Math.min(8.37,4.96+.194*i)
  return {n:i+1,z,l,r,h,open:i===6||i===7}
})

function arch(t,r=2.42){
  return [r*Math.cos(t),2.35+r*.76*Math.sin(t)]
}

function face(b,detail,bay,side,low){
  const {n,z,l,r,h,open}=bay
  for(const part of [b,detail])part.push(side<0?l:r,0,z,side*Math.PI/2)
  for(const s of [-1,1]){
    b.box(s*2.71,h/2,-.18,.58,h,.44,brick)
    b.box(s*2.71,.43,-.09,.58,.86,.61,stone)
    b.box(s*2.71,2.31,0,.67,.2,.58,sand)
  }
  if(!open){
    b.box(0,2.13,-.29,4.89,4.26,.12,n%3?glass:iron)
    for(let i=-2;i<=2;i++)b.box(i*.88,1.36,-.17,.078,2.72,.1,iron)
    for(const y of [.44,2.67])b.box(0,y,-.17,4.86,.11,.12,iron)
    b.box(0,.22,-.17,4.84,.44,.17,stone)
    if(n%3===0)for(let i=1;i<13;i++)detail.box(0,.22*i,-.14,4.8,.025,.07,stone)
  }
  const steps=low?12:20
  for(let j=0;j<steps;j++){
    const a=j*Math.PI/steps,c=(j+1)*Math.PI/steps
    const [u,y]=arch(a),[v,k]=arch(c)
    b.quad([u,y,0],[u,h,0],[v,h,0],[v,k,0],brick)
    const [p,g]=arch(a,2.83),[q,f]=arch(c,2.83)
    b.quad([u,y,.12],[p,g,.12],[q,f,.12],[v,k,.12],j%2?red:brick)
    b.quad([u,y,.12],[v,k,.12],[v,k,-.26],[u,y,-.26],red)
    if(!low)detail.rod([u,y,.125],[p,g,.125],.013,sand,4)
    if(!open&&j%3===0)detail.rod([0,2.36,-.11],[u,y,-.11],.037,iron,4)
  }
  b.box(0,4.36,.15,.41,.42,.27,sand)
  b.box(0,h-.15,0,6,.28,.49,stone)
  b.box(0,h-.36,.02,6,.1,.42,sand)
  if(h>5.8){
    for(const s of [-1,1])b.box(s*1.64,(4.7+h)/2,0,.16,h-5.34,.22,red)
    if(h>6.5){
      b.box(0,h-.99,.05,2.48,.52,.11,iron)
      for(const dy of [-.15,0,.15])detail.box(0,h-.99+dy,.12,2.4,.035,.07,stone)
    }
  }
  b.push(0,3.06,.18)
  b.box(0,0,0,3.95,.74,.18,iron)
  const label=open?'PLATFORM ONE':n===2||n===3?'GYM':'VAULT '+n
  detail.push(0,3.06,.18)
  stopLabel(detail,label,.105,open?.32:.39,open?blue:amber)
  detail.pop()
  b.pop()
  if(!low||open){
    for(const s of [-1,1]){
      detail.box(s*2.73,1.83,.29,.19,.49,.2,iron)
      detail.box(s*2.73,1.83,.414,.14,.39,.06,amber)
    }
  }
  detail.pop()
  b.pop()
}

function build(b,block,solid,low,interior){
  for(const bay of bays){
    const {n,z,l,r,h,open}=bay
    const mid=(l+r)/2,len=r-l
    if(!open){
      block(mid,h/2,z,len-.72,h,6,brick)
    }else{
      block(mid,(4.25+h)/2,z,len,h-4.25,6,brick)
      b.box(mid,.015,z,len,.03,6,floor)
      // Colliders follow the two outer walls. The shared arcade has
      // three clear openings so either hall can be reached from both ends.
      block(mid,2.15,z+(n===7?-2.7:2.7),len,4.3,.6,brick)
      if(n===7)for(const [a,c] of [[l,265],[270,283],[288,301],[306,r]]){
        block((a+c)/2,2.16,z+3,c-a,4.32,.97,brick)
        b.box((a+c)/2,.39,z+3,c-a,.78,1.08,stone)
      }
      for(const x of [l,r])solid(x,3.06,z,.19,.74,3.95)
      for(const side of [-1,1])solid(mid,3.84,z+side*1.93,len,1.03,.97)
    }
    for(const s of [-1,1]){
      b.box(s<0?l+.18:r-.18,h-.06,z,.39,.12,6,stone)
      if(!open)b.box(s<0?l+.19:r-.19,h/2,z-2.86,.4,h,.27,brick)
    }
    for(const x of [l+.42,r-.42]){
      b.box(x,h+.46,z,.09,.92,.09,iron)
      b.box(x,h+.88,z+3,.085,.1,6,iron)
    }
  }
  // Continuous raised lettering on the Flinders Street side.
  b.push(255.2,6.01,217,-Math.PI/2+.063)
  b.box(0,0,0,16.6,1.42,.32,iron)
  stopLabel(b,'BANANA ALLEY',.19,1.06,amber)
  b.pop()
  interior(detail=>{
    for(const bay of bays)for(const s of [-1,1])face(b,detail,bay,s,low)
    for(const {l,r,z,n,open} of bays){
      if(!open)continue
      for(let i=0;i<16;i++){
        const [u,y]=arch(i*Math.PI/16),[v,h]=arch((i+1)*Math.PI/16)
        detail.quad([l,y,z+u],[r,y,z+u],[r,h,z+v],[l,h,z+v],brick)
      }
      for(let x=256;x<315;x+=6){
        const arc=[]
        for(let i=0;i<=12;i++){
          const [u,y]=arch(i*Math.PI/12,2.37)
          arc.push([x,y,z+u])
        }
        detail.line(arc,.105,red,5)
        detail.box(x,3.98,z,.27,.15,1.08,n===7?blue:amber)
      }
      const side=n===7?-1:1
      for(const x of [262,274,298,310]){
        block(x,.49,z+side*1.96,5,.98,.77,timber)
        detail.box(x,1.02,z+side*1.96,5.18,.09,.89,stone)
        detail.box(x,.84,z+side*1.54,4.81,.06,.06,n===7?blue:amber)
      }
    }
  },'vault details')
}

export const bananaAlley={
  name:'Banana Alley Vaults',at:[253,193],build,
  contains:(x,z,h)=>x>305&&x<319&&z>155&&z<249&&(h===3.5||h===6.5),
  mirror:[]
}
