import {elevation} from './grade.js'
// Collins Street elevations face each other across the tram line. The
// survey gives the main roof levels but misses the upper Gothic lantern.
import {bands,rect,edges} from '../island/landmarks/kit.js'
import {both,brass,glass,inset,iron,lettering,milk,pitch,ring,slash} from '../world/bridge/landing/relief.js'
import {arch} from './east.js'

const faience={kind:'ceramic',color:0xe7cfa9},stone={kind:'stone',color:0xc79c7f}
const pale={kind:'stone',color:0xf6dec2},roof={kind:'zinc',color:0x435566}
const ruby={kind:'paint',color:0x94243a},blue={kind:'glass',color:0x25384d}
const oak={kind:'wood',color:0x5f3536}
const turn=Math.PI/2

function gable(b,u,y,z,r,ink){
  b.tri([u-r,y,z],[u+r,y,z],[u,y+1.8*r,z],ink)
  for(const s of both)slash(b,u+s*r,y,u,y+1.8*r,z+.05,.14,pale)
}

function unity(b,block,solid,low){
  // Stewart Dawson's corner and the two principal glazed elevations.
  block(-34,20,-269,36,40,26,faience)
  const plan=rect(-34,-269,18,13)
  bands(b,plan,[4.2,8.2,11.7,38.8,40],pale,{h:.29,d:.33})
  edges(b,plan,(b,len,k)=>{
    const count=k===0||k===2?10:7,w=len/count
    for(let i=0;i<count;i++){
      const u=(i+.5)*w-len/2
      inset(b,u,2.1,.05,w-.28,3.94,blue)
      inset(b,u,2.1,.09,.08,3.94,brass)
      inset(b,u,3.51,.09,w-.28,.1,milk)
      for(let j=0;j<10;j++){
        const y=6.24+3.27*j
        inset(b,u,y,.07,w-.54,2.45,glass)
        inset(b,u,y+.54,.11,w-.54,.1,iron)
        for(const s of both)inset(b,u+s*.48,y,.13,.086,2.45,faience)
      }
      if(k>1)continue
      b.box(u-w/2,23,.2,.44,34,.48,faience)
      b.box(u-w/2,34,.49,.21,15,.26,pale)
      gable(b,u,37.16,.24,1.28,stone)
      if(!low){
        b.box(u,11.73,.42,w-.37,.27,.84,pale)
        for(let j=-4;j<=4;j++)inset(b,u+j*.32,12.12,.81,.075,.76,brass)
        b.box(u,12.58,.82,w-.29,.09,.1,iron)
        for(const s of both)b.box(u+s*1.18,9.58,.25,.21,2.9,.54,pale)
      }
    }
    if(k<=1){
      b.box(0,4.16,1.42,len,.29,2.84,iron)
      b.box(0,4.19,2.81,len,.76,.12,pitch)
      lettering(b,'MANCHESTER UNITY',0,4.18,2.9,.5,milk)
      b.box(0,3.98,2.41,len,.07,.12,milk)
    }
  })
  solid(-34,4.16,-283.42,36,.29,2.84)
  solid(-14.58,4.16,-269,2.84,.29,26)
  block(-48.3,45,-269,7.3,10,8.3,stone)
  block(-37,41.5,-265,14,3,10,roof)
  const x=-20.5,z=-277.5
  // Tiers step back to an octagonal lantern and a slender mast.
  for(const [y,h,w] of [[40,8,9],[48,5,6.8],[53,3.4,4.6]]){
    block(x,y+h/2,z,w,h,w,stone)
    const ring=rect(x,z,w/2,w/2)
    bands(b,ring,[y+.22,y+h-.14],pale,{d:.21,h:.28})
    edges(b,ring,(b,len)=>{
      for(const j of [-1,0,1]){
        const u=j*len*.275
        inset(b,u,y+h*.44,.06,len*.158,h*.65,blue)
        gable(b,u,y+h*.74,.1,len*.08,blue)
        b.box(u-len*.113,y+h*.55,.15,.27,h*1.1,.34,faience)
      }
    })
    for(const s of both)for(const t of both){
      const a=x+s*(w/2-.34),c=z+t*(w/2-.34)
      b.box(a,y+h*.57,c,.82,h*1.14,.82,pale)
      b.rod([a,y+h*1.14,c],[a,y+h*1.14+2,c],.57,faience,4,.05)
      solid(a,y+h*.57+.55,c,.82,h*1.14+1.1,.82)
    }
  }
  b.rod([x,56.4,z],[x,59.6,z],1.96,faience,8,.58)
  solid(x,58,z,2.1,3.2,2.1)
  b.rod([x,59.6,z],[x,64,z],.11,brass,6,.055)
}

function marquee(b,w,label,ink,low){
  const n=12
  for(let i=0;i<n;i++){
    const a=w*(i/n-.5),c=a+w/n
    const edge=u=>3.2-1.23*(2*u/w)**2
    const z=edge(a),v=edge(c)
    for(const y of [4.12,4.98])b.quad([a,y,0],[c,y,0],[c,y,v],[a,y,z],ink)
    b.quad([a,4.12,z],[c,4.12,v],[c,4.98,v],[a,4.98,z],ink)
    for(const y of [4.14,4.95])b.beam([a,y,z],[c,y,v],.07,.07,brass)
    if(!low)for(let j=0;j<4;j++)b.sphere(a+(c-a)*j/4,4.05,z+(v-z)*j/4,.073,.075,.073,milk,5,3)
  }
  for(const s of both)b.box(s*w/2,4.55,1,.1,.86,2,ink)
  b.box(0,4.55,3.26,w*.71,.91,.15,pitch)
  lettering(b,label,0,4.55,3.35,.61,milk)
}

function theatre(b,block,solid,low,regent){
  const x=regent?15:-17,z=regent?-384:-382.5,dir=regent?-1:1
  const w=regent?18:21,h=regent?21.5:20.6
  // Hold the eaves level and run the masonry below the low corner.
  const level=elevation(x,z)
  function masonry(u,v,width,depth,top,style){
    block(u,(top-level)/2,v,width,top+level,depth,style)
  }
  if(regent){
    masonry(62.5,-384,95,18,21.5,stone)
    masonry(73.5,-401.5,47,17,21.5,stone)
    masonry(103.75,-392.5,13.5,35,35.5,stone)
    block(103.75,38.25,-393,13.5,5.5,12,roof)
    block(46.5,24.5,-384,7,6,18,roof)
  }else{
    masonry(-45,z,56,w,h,pale)
    block(-23,21.7,z,6,2.2,18,stone)
  }
  b.push(x,0,z,dir*turn)
  for(let i=-2;i<=2;i++){
    const u=i*w/5
    const sill=elevation(x,z-dir*u)-level
    inset(b,u,2+sill/2,.04,w/5-.24,4-sill,oak)
    for(const s of both){
      inset(b,u+s*.69,2.14+sill/2,.1,1.23,2.97-sill,glass)
      inset(b,u+s*.13,1.63+sill,.13,.07,.85,brass)
    }
    if(!regent||i===-2||i===2){
      arch(b,u,6.12,2.27,4.6)
      arch(b,u,12,2.26,4.14)
      b.box(u-w/10,11.21,.18,.48,12.34,.51,pale)
    }
    for(let j=-1;j<=1;j++)b.box(u+j*w/15,17.23,.42,.46,.78,.68,stone)
  }
  for(const y of [5.54,11.33,17.73,18.23,h-.16])b.box(0,y,.3,w,.32,.69,pale)
  if(regent){
    b.box(0,11.6,.36,10.1,11.28,.73,stone)
    b.push(0,0,.77)
    arch(b,0,6.1,8.7,10.64,blue)
    for(let i=-3;i<=3;i++)inset(b,i,9.24,.17,.085,6.14,brass)
    for(const s of both){
      b.rod([s*5,5.74,0],[s*5,17,0],.58,pale,12,.48)
      b.box(s*5,17,0,1.42,.69,1.42,pale)
    }
    ring(b,0,14,.24,1.19,1.03,brass)
    lettering(b,'R',0,14,.29,1.42,milk)
    b.pop()
    lettering(b,'REGENT',0,19.7,.16,1.37,pitch,1.21)
  }else{
    lettering(b,'ATHENAEUM',0,19.22,.13,.93,iron,1)
    // Sculpted figure in the centre of the parapet.
    b.push(0,0,.4)
    arch(b,0,19.94,3.11,3.9,iron)
    b.rod([0,19.94,.49],[0,22.17,.49],.69,pale,9,.38)
    b.sphere(0,22.53,.49,.31,.4,.31,pale,8,6)
    b.rod([.85,20,.6],[.85,23.5,.6],.048,brass,6)
    b.beam([0,22,.48],[.85,21.5,.6],.22,.21,pale)
    ring(b,-.52,21,.98,.61,0,stone)
    b.pop()
  }
  marquee(b,w-.62,regent?'REGENT THEATRE':'ATHENAEUM',regent?ruby:iron,low)
  solid(x+dir*1.55,4.55,z,3.1,.86,w-.62)
  b.pop()
}

export const collins=[
  {name:'Manchester Unity Building',at:[-20.5,-277.5],build:unity,
    contains:(x,z)=>x> -52&&x< -15&&z> -283&&z< -256,
    mirror:[[-34,-269,36,26,40,0],[-20.5,-277.5,9,9,59.6,0]]},
  {name:'Regent Theatre',at:[15,-384],build:(b,block,solid,low)=>theatre(b,block,solid,low,true),
    contains:(x,z)=>x>14&&x<111&&(z< -375&&z> -393||x>50&&z<=-393&&z> -410),
    mirror:[[62.5,-384,95,18,21.5,0],[103.75,-392.5,13.5,35,35.5,0]]},
  {name:'Melbourne Athenaeum',at:[-17,-382.5],build:(b,block,solid,low)=>theatre(b,block,solid,low,false),
    contains:(x,z)=>x> -74&&x< -16&&z> -393&&z< -373,
    mirror:[[-45,-382.5,56,21,20.6,0]]}
]
