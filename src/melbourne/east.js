// Spring Street elevations. The survey fixes the roof heights and wing
// positions. Front detail is drawn in a frame facing out towards the street.
import {elevation} from './grade.js'
import {rect,bands,edges} from '../island/landmarks/kit.js'
import {inset,lettering,iron,brass,milk,glass,copper} from '../world/bridge/landing/relief.js'

const sandstone={kind:'stone',color:0xd8b992},cream={kind:'stone',color:0xffe5bf}
const base={kind:'stone',color:0x937976},stucco={kind:'stone',color:0xf6d498}
const roof={kind:'zinc',color:0x475065},doors={kind:'wood',color:0x51312c}
const sides=[-1,1]

export function arch(b,x,y,w,h,ink=glass){
  const r=w/2,t=y+h-r
  inset(b,x,(y+t)/2,.04,w,t-y,ink)
  for(let i=0;i<10;i++){
    const p=(j,a,z)=>[x+a*Math.cos(j*Math.PI/10),t+a*Math.sin(j*Math.PI/10),z]
    b.tri([x,t,.04],p(i,r,.04),p(i+1,r,.04),ink)
    b.quad(p(i,r,.1),p(i,r+.23,.1),p(i+1,r+.23,.1),p(i+1,r,.1),cream)
  }
  for(const s of sides)b.box(x+s*(r+.12),(t+y)/2,.1,.24,t-y,.25,cream)
  inset(b,x,t,.12,w,.11,brass)
  inset(b,x,y+h/2,.12,.1,h,brass)
  b.box(x,y+h,.17,.37,.56,.28,cream)
  b.box(x,y,.19,w+.6,.21,.38,cream)
}

function steps(block,x,z,w,n){
  for(let i=0;i<n;i++){
    const h=.18*(n-i)
    block(x,h/2,z+i*.47+.235,w,h,.47,i%3?base:sandstone)
  }
  for(const s of sides)for(let j=0;j<3;j++){
    const h=(3-j)*.06*n+.52
    block(x+s*(w/2+.64),h/2,z+(j+.5)*.47*n/3,1.28,h,.47*n/3,sandstone)
  }
}

function lamp(b,x,y,z){
  b.rod([x,y,z],[x,y+3.9,z],.17,iron,8,.08)
  for(const u of [-.65,0,.65]){
    const h=y+(u?3.64:4.25)
    b.rod([x,y+2.9,z],[x+u,h,z],.075,iron,6)
    b.sphere(x+u,h+.27,z,.26,.34,.26,milk,8,5)
    b.rod([x+u,h+.51,z],[x+u,h+.8,z],.31,iron,8,.03)
  }
}

// Continue the window rhythm around the side streets and rear courtyards.
function wings(b,x,z,w,d,h,floors,front){
  const ring=rect(x,z,w/2,d/2)
  bands(b,ring,[h-.6],cream,{d:.28,h:.27})
  edges(b,ring,(b,len,k)=>{
    if((front===1&&k===2)||(front===-1&&k===0))return
    const bays=Math.max(1,Math.floor(len/4))
    for(let i=0;i<bays;i++){
      const u=len*((i+.5)/bays-.5)
      for(let j=0;j<floors;j++){
        const y=(j+.47)*(h-1)/floors
        inset(b,u,y,.035,1.78,2.82,glass)
        inset(b,u,y,.055,.09,2.82,cream)
        inset(b,u,y+.48,.06,1.78,.09,cream)
        inset(b,u,y-1.48,.07,2.18,.18,cream)
      }
    }
  })
}

// The library projects beyond the two chamber roofs. Its centre is
// recessed between two taller pavilions. Survey 812895, east elevation.
function libraryWing(b,block){
  block(-268.85,9.35,-1090.65,25.7,18.7,14.3,sandstone)
  block(-277.05,9.35,-1101.1,9.3,18.7,6.6,sandstone)
  wings(b,-268.85,-1090.65,25.7,14.3,18.7,3,0)
  wings(b,-277.05,-1101.1,9.3,6.6,18.7,3,0)
  const centre=-237.65
  block(centre,11,-1092.95,19.1,22,18.9,sandstone)
  block(-251.6,12.8,-1096,8.8,25.6,16.8,sandstone)
  block(-245.35,12.8,-1090.05,3.7,25.6,4.9,sandstone)
  block(-223.6,12.85,-1095.9,9,25.7,16.8,sandstone)
  for(const [x,z,w,h,d] of [[-251.6,-1096,8.8,25.6,16.8],[-223.6,-1095.9,9,25.7,16.8],
    [centre,-1092.95,19.1,22,18.9]]){
    const ring=rect(x,z,w/2,d/2)
    bands(b,ring,[.66,5.43,15.14,16.3,h-1.07,h-.24],cream,{h:.3,d:.48})
    b.box(x,h-.04,z,w-.76,.15,d-.74,roof)
    for(let i=-3;i<=3;i++)b.box(x+i*(w-1.4)/7,h+.05,z,.09,.1,d-1.1,base)
    b.push(x,0,z-d/2,Math.PI)
    const tower=h>23
    for(const u of tower?[0]:[-6.8,-3.4,0,3.4,6.8]){
      arch(b,u,1.05,1.85,3.69,doors)
      arch(b,u,6.93,1.94,6)
      inset(b,u,18.49,.064,1.85,2.2,glass)
      inset(b,u,18.49,.075,.12,2.2,cream)
      b.box(u,6.64,.24,2.6,.28,.52,cream)
      b.box(u,17.32,.25,2.45,.18,.5,cream)
      for(const side of sides){
        const v=u+side*1.33
        b.rod([v,6.8,.34],[v,14.4,.34],.27,cream,8,.22)
        b.box(v,14.56,.34,.72,.44,.72,cream)
      }
    }
    if(tower){
      inset(b,0,22.03,.085,2.2,2.11,glass)
      for(const s of sides){
        b.box(s*3.23,10,.16,.89,9.44,.53,cream)
        b.box(s*3.23,20.38,.18,.89,7.66,.57,cream)
      }
    }
    b.pop()
  }
  // The service wing ends short of the library, leaving the south yard open.
  block(-215.55,5.1,-1090.1,7.1,10.2,13.2,base)
  wings(b,-215.55,-1090.1,7.1,13.2,10.2,2,0)
  for(let i=0;i<8;i++)b.box(-210+i*2.7,.058,-1086.5,.105,.025,5.6,cream)
}

function parliament(b,block,solid){
  const x=-236
  block(x,10.95,-1038,96,21.9,18,sandstone)
  libraryWing(b,block)
  block(x,12.55,-1065,17,25.1,39,sandstone)
  for(const s of sides){
    const u=x+s*28
    block(u,10.5,-1065,22,21,36,sandstone)
    wings(b,u,-1065,22,36,21,3,0)
    block(u,22.7,-1065,15,3.4,26,roof)
    block(x+s*42,10.95,-1026.5,12,21.9,5,sandstone)
    for(const v of [-4,0,4]){
      b.push(x+s*42+v,0,-1024)
      arch(b,0,6,2.25,7)
      inset(b,0,16.1,.05,2.2,3.2,glass)
      b.pop()
    }
  }
  block(x,2.16,-1026.5,72,4.32,5,base)
  block(x,20.5,-1026.5,72,2.8,5,sandstone)
  bands(b,rect(x,-1035.5,48,11.5),[21.6,22.15],cream,{h:.38,d:.71})
  block(x,23.5,-1036,77,3.2,13,sandstone)
  steps(block,x,-1024,66,24)
  b.push(x,0,-1029)
  for(let i=-6;i<=6;i++){
    arch(b,i*5.2,4.32,3.15,8.6,doors)
    inset(b,i*5.2,15.8,.05,2.95,3.8,glass)
  }
  for(let i=-6.5;i<=6.5;i++){
    const u=i*5.2
    b.rod([u,5.35,3.6],[u,17.75,3.6],.83,sandstone,16,.7)
    for(const [y,r,h] of [[4.32,1.14,.65],[4.97,.98,.4],[17.7,.89,.42],[18.12,1.1,.64]]){
      b.rod([u,y,3.6],[u,y+h,3.6],r,cream,12)
    }
    b.box(u,18.95,3.6,2.38,.38,2.38,cream)
    solid(x+u,11.7,-1025.4,1.65,14.76,1.65,0,.825)
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5
      b.rod([u+.82*Math.cos(a),5.4,3.6+.82*Math.sin(a)],
        [u+.7*Math.cos(a),17.7,3.6+.7*Math.sin(a)],.047,cream,4)
    }
  }
  b.pop()
  for(let i=-44;i<=44;i+=2)b.box(x+i,22.98,-1024.3,.46,1.32,.52,cream)
  b.box(x,23.65,-1024.3,90,.26,.78,cream)
  for(const s of sides){
    for(const j of [0,2])lamp(b,x+s*33.64,(3-j)*1.44+.52,-1024+(j+.5)*3.76)
    const u=x+s*23
    b.rod([u,25,-1033],[u,34,-1033],.09,iron,6)
    b.box(u+1.5,33,-1033,3,1.45,.06,0x223870)
    for(const v of [.7,1.9,2.4])b.sphere(u+v,33+Math.cos(v*6)*.35,-1033,.12,.12,.08,cream,5,3)
  }
}

function treasury(b,block){
  // Carry the south end down to Treasury Place.
  block(-5,9.25,-1034.5,62,21.5,17,sandstone)
  wings(b,-5,-1034.5,62,17,20,3,1)
  bands(b,rect(-5,-1034.5,31,8.5),[.6,4.14,11.6,18.65,19.45],cream,{d:.53,h:.38})
  steps(block,-5,-1026,26,23)
  b.push(-5,0,-1026)
  for(let i=-7;i<=7;i++){
    const u=i*4
    arch(b,u,4.14,2.45,6.56,Math.abs(i)<3?doors:glass)
    arch(b,u,12.35,2.24,4.85)
    if(Math.abs(i)>=4)inset(b,u,2,.04,2.1,1.9,iron)
    for(const y of [5,12.2]){
      b.box(u-2,y+2.72,.24,.52,5.45,.48,sandstone)
      b.box(u-2,y+5.5,.27,.88,.48,.61,cream)
    }
    for(const j of [-1,0,1])b.box(u+j,18.08,.2,.22,.88,.25,cream)
  }
  for(const s of sides)for(let i=0;i<18;i++)b.box(s*30.05,.5+i,0,1.9,.93,.7,cream)
  b.pop()
  for(const x of [-22,12])lamp(b,x,elevation(x,-1012)-elevation(-5,-1035),-1012)
}

// Hipped mansards with a narrow crown, raised seams and metal cresting.
export function mansard(b,solid,x,z,y,w,h,style){
  const a=w/2,r=a*.48
  for(let i=0;i<4;i++){
    b.push(x,y,z,i*Math.PI/2)
    b.quad([-a,0,a],[a,0,a],[r,h,r],[-r,h,r],style)
    for(const v of [-1,-.5,0,.5])b.rod([a*v,0,a],[r*v,h,r],.08,brass,5)
    b.box(0,h+.7,r,2*r,.08,.08,iron)
    for(let j=-3;j<=3;j++)b.rod([j*r/3,h,r],[j*r/3,h+(Math.abs(j)===3?1.5:.86),r],.055,iron,4)
    b.pop()
  }
  b.box(x,y+h-.06,z,2*r,.12,2*r,style)
  for(let i=0;i<3;i++){
    const d=2*(a-(a-r)*(i+1)/3)
    solid(x,y+h*(i+.5)/3,z,d,h/3,d)
  }
}

function princess(b,block,solid){
  block(-324,9,-951.5,48,18,29,sandstone)
  wings(b,-324,-951.5,48,29,18,3,-1)
  block(-312,21,-954.5,16,6,23,roof)
  block(-324,7.25,-971.5,48,14.5,11,stucco)
  bands(b,rect(-324,-971.5,24,5.5),[5,12.85,14.3],cream)
  for(const u of [-19,0,19]){
    const w=u?8:10
    mansard(b,solid,-324+u,-972,14.5,w,u?5:7,copper)
  }
  b.push(-324,0,-977,Math.PI)
  for(let j=-7;j<=7;j++){
    const u=j*3.12
    arch(b,u,.2,2.38,4.3,doors)
    arch(b,u,5.6,2.36,6.5,Math.abs(j)%3?glass:copper)
    for(const y of [7.4,8.7,10])inset(b,u,y,.14,2.35,.095,brass)
    b.box(u,5,.72,3.1,.22,1.45,cream)
    for(const y of [4.76,13.53])b.sphere(u,y,.56,.15,.15,.15,milk,5,3)
  }
  for(const u of [-23,-15,-5,5,15,23]){
    b.rod([u,0,.48],[u,13.55,.48],.47,cream,10)
    b.box(u,13.7,.5,1.5,.59,1.18,cream)
    b.sphere(u,14.7,.52,.52,.62,.52,brass,8,5)
  }
  b.box(0,4.15,1.9,29,.22,3.8,copper)
  solid(-324,4.15,-978.9,29,.22,3.8)
  b.box(0,4.35,3.83,29,1.34,.18,iron)
  lettering(b,'PRINCESS THEATRE',0,4.35,3.94,.87,milk)
  for(let i=-28;i<=28;i++)b.sphere(i*.5,3.8,3.95,.069,.069,.069,milk,4,3)
  b.pop()
}

function windsor(b,block,solid){
  block(-174,12.7,-958.5,96,25.4,37,sandstone)
  wings(b,-174,-958.5,96,37,25.4,5,-1)
  bands(b,rect(-174,-958.5,48,18.5),[5,9.9,14.5,19.5,24.6,25.3],cream)
  for(const x of [-165,-151]){
    block(x,26.95,-974,6,3.1,6,stucco)
    mansard(b,solid,x,-974,28.5,6,8.6,roof)
  }
  b.push(-158,0,-977,Math.PI)
  for(let j=-8;j<=17;j++){
    const x=j*3.6
    for(let i=0;i<3;i++)arch(b,x,.44+i*4.8,2.25,4.1,i===0&&Math.abs(j)<2?doors:glass)
    for(const y of [17.15,22.1]){
      inset(b,x,y,.045,1.91,3.27,glass)
      b.box(x,y-1.73,.22,2.45,.18,.43,cream)
      b.box(x,y+1.73,.22,2.45,.18,.43,cream)
      inset(b,x,y,.075,.1,3.3,cream)
    }
  }
  for(const s of sides)for(const x of [s*4.5,s*9.5])b.box(x,12.7,.32,.88,25.4,.68,cream)
  b.box(0,4.7,2.15,10,.54,4.3,iron)
  solid(-158,4.7,-979.15,10,.54,4.3)
  lettering(b,'WINDSOR',0,4.7,4.33,.43,milk)
  b.pop()
}

export const east=[
  {name:'Parliament House',at:[-236,-1053],build:parliament,
    contains:(x,z)=>x>=-286&&x<=-174&&z<=-1009&&z>=-1106,
    mirror:[[-236,-1053,96,72,25,0]]},
  {name:'Old Treasury Building',at:[-5,-1035],build:treasury,
    contains:(x,z)=>x>=-37&&x<=27&&z>=-1044&&z<=-1025,
    mirror:[[-5,-1034.5,62,17,20,0]]},
  {name:'Princess Theatre',at:[-324,-957],build:princess,
    contains:(x,z)=>x>=-348&&x<=-300&&z>=-978&&z<=-937,
    mirror:[[-324,-957,48,40,18,0]]},
  {name:'Hotel Windsor',at:[-158,-968],build:windsor,
    contains:(x,z)=>x>=-222&&x<=-126&&z>=-978&&z<=-940,
    mirror:[[-174,-958.5,96,37,25.4,0]]}
]
