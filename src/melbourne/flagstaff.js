import {gardenSteps} from './flagstaffSteps.js'
// William Street entrance under the courts podium. The tower behind
// the arcade is still the council model. Stop at the surface gates.
import {elevation,pave} from './grade.js'
import {both,brass,glass,inset,iron,lettering,milk,pitch} from '../world/bridge/landing/relief.js'

const at=[-651,424],turn=Math.PI/2
const stone={kind:'stone',color:0xc2b2a1},steel={kind:'zinc',color:0x88949b}
const blue={kind:'paint',color:0x1264ad},light={kind:'light',color:0xffefcd}
function build(b,block,solid,low){
  const datum=elevation(...at),foot=(x,z)=>elevation(x,z)-datum
  gardenSteps(b,block,solid,datum,low)
  function strip(x,z,w,d,h,color){
    const u=x-w/2,v=x+w/2,a=z-d/2,c=z+d/2,y=h-datum
    pave(b,[[u,y,a],[u,y,c],[v,y,c],[v,y,a]],color)
  }
  block(-650.5,8.8,425,11,5.6,22,stone)
  for(let i=0;i<11;i++){
    const z=415+i*2
    b.box(-656.04,8.98,z,.13,3.46,1.82,glass)
    b.box(-656.18,8.98,z-.93,.39,4.23,.18,steel)
  }
  block(-651,5.83,425,12,.42,22.5,iron)
  for(const z of [414.6,421,430.3,435.4]){
    const floor=foot(-655,z)-.12
    block(-655,(6+floor)/2,z,1.14,6-floor,1.14,stone)
    b.box(-655,floor+.44,z,1.19,.88,1.19,iron)
  }
  for(let j=0;j<7;j++)b.box(-651,5.58,416+3*j,8,.08,.22,light)
  strip(-657,425,21,22,.15,0x918c87)
  strip(-658,418,1,12,.175,brass)
  strip(-653,424,11,.68,.175,brass)
  strip(-653,418,10,.68,.175,brass)
  // Lift, indicators and call buttons face the tactile approach.
  block(-648.3,2.7,418,4.4,6,4.6,steel)
  b.push(-650.52,foot(-650.52,418),418,-turn)
  inset(b,0,1.47,.04,2.42,2.94,pitch)
  for(const s of both)inset(b,s*.53,1.41,.09,1.04,2.76,steel)
  inset(b,0,3.42,.09,3.28,.73,blue)
  lettering(b,'LIFT',0,3.42,.15,.45,milk)
  inset(b,1.51,1.24,.08,.29,.6,iron)
  inset(b,1.51,1.31,.12,.13,.13,light)
  b.pop()
  b.push(-656.1,0,425.7,-turn)
  b.box(0,4.55,0,9.4,1.3,.24,blue)
  lettering(b,'FLAGSTAFF',0,4.55,.14,.8,milk)
  for(const s of both)b.box(4*s,5.4,0,.07,.5,.07,steel)
  b.pop()
  solid(-656.1,4.55,425.7,.24,1.3,9.4)
  for(let j=0;j<4;j++){
    const z=422.1+j*2.33,h=foot(-648,z)
    block(-648,h+.62,z,3,1.24,.42,steel)
    b.box(-648,h+1.23,z,3,.09,.46,pitch)
    b.box(-649,h+1.3,z,.3,.05,.31,0x8bf07e)
    if(!low)for(const s of both)b.box(-648,h+.61,z+s*.23,2.66,.9,.04,glass)
  }
  // Recessed ticket machines at the west end.
  block(-647.6,2.4,433,3.6,6,5,iron)
  for(const z of [432,434]){
    b.push(-649.42,foot(-649.42,z),z,-turn)
    inset(b,0,1.28,.06,1.7,2.48,steel)
    inset(b,0,1.64,.12,1.36,.88,pitch)
    inset(b,0,1.64,.15,1.13,.68,0x71cbdb)
    inset(b,0,.88,.16,.82,.14,pitch)
    b.pop()
  }
}
export const flagstaff={name:'Flagstaff Station',at,build,
  contains:(x,z,h)=>x>=-656&&x<=-638&&z>=414&&z<436&&(h===11.6||h===9.9),
  mirror:[[-650.5,425,11,22,11.6,0]]}
