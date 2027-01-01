import {elevation,pave} from './grade.js'
// State Library Station, La Trobe Street headhouse. Keep the adjacent
// survey tower and the open lane behind the glazed elevation.
import {stationBlade} from './citySquare.js'
import {both,brass,glass,inset,iron,lettering,milk,pitch} from '../world/bridge/landing/relief.js'

const shell={kind:'stone',color:0xe6d3b9},edge={kind:'zinc',color:0x9b9393}
const clay={kind:'ceramic',color:0xab5038},pink={kind:'paint',color:0xeb766f}
const amber={kind:'light',color:0xffac56},blue={kind:'glass',color:0x29577a}
const turn=Math.PI/2

function drum(b,x,z){
  for(const a of [0,2.094,4.189]){
    const u=x+1.42*Math.cos(a),v=z+1.42*Math.sin(a)
    b.rod([u,7.4,v],[u,12,v],.04,iron,5)
  }
  for(const [y,r,h,style] of [[7.4,1.82,.14,iron],[6.97,1.76,.73,amber],
    [6.52,1.83,.16,brass],[6.41,1.56,.08,milk]])
    b.rod([x,y-h/2,z],[x,y+h/2,z],r,style,24)
}

// Abstract blue glass with layered hills, without reproducing the
// photographic portraits in Danie Mellor's Forever.
function glazing(b,low){
  b.push(-715,0,-235,turn)
  for(let i=0;i<16;i++){
    const u=-24+i*3
    inset(b,u+1.5,6,.04,3,12,blue)
    if(!low)for(let n=0;n<3;n++){
      const ridge=t=>[t,7.8-n*1.85+1.06*Math.sin(t*.31+n)+.46*Math.cos(t*.58-n),.07+n*.02]
      const p=ridge(u),q=ridge(u+3)
      b.quad([u,.5,p[2]],[u+3,.5,p[2]],q,p,[0x7799b0,0x487093,0x234664][n])
    }
    b.box(u,6,.17,.115,12,.25,iron)
  }
  for(const y of [.52,5.9,11.67])b.box(0,y,.18,48,.12,.28,edge)
  b.pop()
}

function build(b,block,solid,low){
  // +X faces La Trobe, -Z faces Swanston. Two street approaches share
  // a single clear corner and a bank of barriers facing Swanston.
  block(-724,13,-245,24,2,72,shell)
  const datum=elevation(-724,-270),foot=z=>elevation(-724,z)-datum
  function tile(x,z,w,style){
    const y=.138-datum
    pave(b,[[x-w,y,z-w],[x-w,y,z+w],[x+w,y,z+w],[x+w,y,z-w]],style)
  }
  const bottom=foot(-211)-.1
  block(-725.5,(12+bottom)/2,-233,21,12-bottom,44,glass)
  block(-735.5,5.8,-267,.9,12.4,24,blue)
  block(-725,14.55,-230,19,1.1,33,edge)
  for(const x of [-731,-725,-719]){
    b.box(x,15.16,-230,4.6,.18,28,iron)
    for(let i=0;i<16;i++)b.box(x,15.3,-243+1.7*i,4.6,.18,.14,edge)
  }
  glazing(b,low)
  for(const z of [-279,-263,-247,-231,-215]){
    for(const x of z===-279?[-734,-714]:[-714]){
      const floor=foot(z)-.05,h=12-floor
      block(x,12-h/2,z,1.56,h,1.56,shell)
      b.box(x,floor+.48,z,1.71,.96,1.71,edge)
      for(const s of both){
        b.box(x+s*.77,12-h/2,z,.085,h,.78,clay)
        b.box(x,12-h/2,z+s*.77,.78,h,.085,clay)
      }
      b.box(x,11.62,z,2.09,.76,2.09,shell)
    }
  }
  b.box(-712,12.86,-245,.24,1.16,72,clay)
  b.box(-724,12.86,-281,24,1.16,.24,clay)
  for(const [x,z,yaw] of [[-724,-279,Math.PI],[-713.7,-271,turn]]){
    b.push(x,0,z,yaw)
    stationBlade(b,12,'STATE LIBRARY')
    b.pop()
    solid(x,4.17,z,12,1.19,.22,yaw)
  }
  // Folded baffles show pale faces on arrival and pink on departure.
  for(let j=0;j<24;j++){
    const z=-280+j
    for(const s of both)b.quad([-734,11.12,z],[-715,11.12,z],
      [-715,12,z+.5*s],[-734,12,z+.5*s],s===1?pink:shell)
  }
  for(const x of [-729,-720])drum(b,x,-269)
  b.push(-725,0,-255.1,Math.PI)
  for(let j=-6;j<=6;j++)b.box(1.44*j,5.8,.08,.1,11.6,.2,iron)
  b.box(0,4.22,.23,16,1.44,.28,pitch)
  lettering(b,'METRO TUNNEL',0,4.22,.4,.81,milk)
  b.pop()
  for(let i=-4;i<=4;i++){
    const x=-725+i*1.76
    block(x,foot(-259)+.54,-259,.43,1.08,2.66,edge)
    b.box(x,foot(-259)+1.11,-259.76,.34,.11,.76,pitch)
    b.box(x,foot(-259)+1.18,-259.88,.23,.03,.24,{kind:'light',color:0x62f99e})
  }
  for(const z of [-261,-276])b.box(-725,foot(z)+.16,z,16,.04,.48,0xffc55c)
  // Continue the paved colonnade around the west end towards the lane.
  for(let j=0;j<19;j++)for(let i=0;i<7;i++)
    tile(-734+4*i,-279+4*j,1.985,(i+j)%3?0x92858a:0x817980)
  for(const z of [-252,-239,-223]){
    block(-713.8,foot(z)+.38,z,1.82,1.16,4.8,edge)
    b.box(-713.8,foot(z)+1.09,z,1.71,.35,4.7,{kind:'leaf',color:0x57724c})
    for(let i=0;i<5;i++)
      b.sphere(-713.8,foot(z)+1.27,z+2-i,.69,.32+.17*(i%2),.58,0x628252,7,4)
    block(-712.58,foot(z)+.49,z,.63,.24,4.79,brass)
  }
  b.push(-713.19,foot(-215),-215,turn)
  b.box(0,3.4,.1,6,.78,.23,iron)
  lettering(b,'LITERATURE LANE',0,3.4,.26,.41,milk)
  b.pop()
  // Rear service elevation and lighting for the bicycle parking.
  b.push(-725.5,foot(-211),-211)
  for(let j=-3;j<=3;j++){
    const u=3*j
    b.box(u,6,.08,2.94,11.94,.16,j%2?edge:shell)
    inset(b,u,2,.18,2.71,3.83,iron)
    for(let k=0;k<12;k++)b.box(u,.45+.27*k,.23,2.62,.073,.21,edge)
    for(let k=-3;k<=3;k++)b.box(u+k*.39,8.23,.24,.18,6.94,.32,clay)
    b.box(u,4.38,.32,2.85,.27,.65,pitch)
    b.box(u,4.24,.38,2.63,.1,.54,amber)
  }
  b.box(0,5.64,.49,14,1.53,.21,iron)
  lettering(b,'LITERATURE LANE',0,5.64,.62,.84,milk)
  b.pop()
  for(let i=0;i<10;i++)for(let j=0;j<5;j++)
    tile(-734.5+2*i,-210+2*j,.995,(i+j)%2?0x675e69:0x786d76)
  // Bike hoops at the lane end, outside the walking route.
  b.push(0,foot(-209.5),0)
  for(let j=0;j<8;j++){
    const x=-732+j*1.62
    for(const z of [-210,-209])b.rod([x,.11,z],[x,1.04,z],.055,iron,6)
    b.rod([x,1.04,-210],[x,1.04,-209],.055,iron,6)
  }
  if(!low)for(const i of [0,2,3,6]){
    const x=-731.7+i*1.62,paint=i%2?clay:blue
    b.push(x,0,-209.46,turn)
    for(const u of [-.57,.57]){
      for(let k=0;k<14;k++){
        const point=n=>[u+.33*Math.sin(n*Math.PI/7),.47+.33*Math.cos(n*Math.PI/7),0]
        b.rod(point(k),point(k+1),.038,iron,5)
        if(k%2===0)b.rod([u,.47,0],point(k),.011,edge,4)
      }
    }
    const a=[-.57,.47,0],c=[-.22,.98,0],d=[.36,.95,0],e=[.04,.44,0]
    for(const [p,q] of [[a,c],[a,e],[c,d],[c,e],[d,e],[d,[.57,.47,0]],[d,[.32,1.21,0]]])
      b.rod(p,q,.036,paint,5)
    b.box(-.22,1,0,.25,.087,.15,pitch)
    b.box(.32,1.21,0,.062,.066,.56,iron)
    b.pop()
  }
  b.pop()
  solid(-726.33,foot(-209.5)+.52,-209.5,11.55,1.04,1.11)
}

export const libraryStation={name:'State Library Station',at:[-724,-270],build,
  contains:()=>false,mirror:[[-724,-245,24,72,14,0]]}
