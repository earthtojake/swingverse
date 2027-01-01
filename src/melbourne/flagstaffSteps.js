// The council station point (-715.74,418.90) meets footway 1467856.
// Keep the survey grade for the surrounding park and the tram corridor.
// Only the player's floor and the two ground meshes need this excavation.
import {flagstaffCut} from './stationCuts.js'
import {elevation,pave} from './grade.js'
import {both,iron,brass,lettering,milk,pitch} from '../world/bridge/landing/relief.js'

const {x,z:start,r,top,floor:bottom,steps,length}=flagstaffCut
const end=start+length
const concrete={kind:'stone',color:0xaaa49f},blue={kind:'paint',color:0x145db2}
const metal={kind:'zinc',color:0xb2aca3},amber={kind:'paint',color:0xffbb32}

export function gardenSteps(b,block,solid,datum,low){
  const y=top-datum,floor=bottom-datum,last=start+steps.at(-1).start
  function pad(a,c,l,h,offset,color){
    const u=offset-datum
    pave(b,[[a,u,l],[a,u,h],[c,u,h],[c,u,l]],color)
  }
  pad(-719,-710.6,415,420,.092,concrete)
  pad(-713.2,-710.6,420,435,.092,concrete)
  pad(-719,-713.2,432,435,.092,concrete)
  pad(-718.45,-713.55,419.22,419.82,.116,amber)
  for(const step of steps.slice(0,-1)){
    const z=start+step.start,h=step.floor-datum,tread=step.depth
    b.box(x,h-.12,z+tread/2,2*r,.24,tread,concrete)
    b.box(x,h+.005,z+.04,2*r,.014,.07,step.edge?amber:pitch)
  }
  b.box(x,floor-.12,(last+end)/2,2*r,.24,end-last,concrete)
  b.box(x,floor+.01,last+.4,4.8,.02,.57,amber)
  // The mezzanine ends at the grille. The street remains walkable
  // above the lintel and around the retaining walls.
  block(x,floor+1.71,end,6.2,3.7,.45,concrete)
  block(x,floor+3.05,end-1.08,5.62,.39,2.14,concrete)
  b.box(x,floor+1.45,end-.25,5.55,2.86,.08,pitch)
  for(let i=-17;i<=17;i++)b.box(x+i*.15,floor+1.39,end-.34,.045,2.78,.07,metal)
  b.box(x,floor+2.81,end-1.66,4.55,.07,.23,milk)
  b.push(x,floor+2.93,end-2.20,Math.PI)
  b.box(0,0,0,4.9,.58,.09,blue)
  lettering(b,'FLAGSTAFF',0,0,.06,.36,milk)
  b.pop()
  for(const s of both){
    const u=x+s*r
    for(let j=0;j<6;j++){
      const z=start+1+j*2,h=elevation(u,z)-datum+.74
      block(u,(h+floor-.22)/2,z,.34,h-floor+.22,2,concrete)
      b.box(u,h,z,.41,.09,2,iron)
      b.box(u,h+.23,z,.055,.46,.06,metal)
      b.rod([u,h+.46,z-1],[u,h+.38,z+1],.053,metal,6)
      if(!low)b.box(u-s*.18,h-.51,z,.05,.13,1.48,milk)
    }
    const rail=x+s*2.4
    b.rod([rail,y+.96,start],[rail,floor+.96,last],.055,metal,8)
    for(let i=0;i<steps.length;i+=2)b.box(rail,(steps[i-1]?.floor??top)-datum+.37,start+steps[i].start,.06,1.18,.06,metal)
    block(u,y+1.95,start,.21,4.14,.21,iron)
  }
  block(x,y+3.56,start,5.88,.93,.23,blue)
  for(const yaw of [0,Math.PI]){
    b.push(x,y+3.56,start,yaw)
    lettering(b,'FLAGSTAFF',.31,0,.135,.48,milk)
    b.box(-2.37,0,.14,.68,.68,.04,amber)
    lettering(b,'T',-2.37,0,.18,.47,pitch)
    b.pop()
  }
  // A short rest area facing La Trobe, clear of the measured park trees.
  for(const z of [439,447]){
    const a=-714.4,h=elevation(a,z)-datum
    pad(a-1,a+3.65,z-2,z+2,.087,concrete)
    solid(a,h+.48,z,.67,.96,3)
    for(const s of both)b.box(a,h+.31,z+s*1.17,.54,.58,.09,iron)
    for(let i=0;i<5;i++)b.box(a-.25+i*.13,h+.58,z,.11,.08,3,brass)
    for(let i=0;i<3;i++)b.box(a-.31,h+.74+i*.15,z,.1,.12,3,brass)
  }
}
