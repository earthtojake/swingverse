import {campbellArcade} from './campbell.js'
import {islandHalf,stationLevel,platformLevel,platformCentres,stationGrade} from './cutting.js'
import {elizabethSubway} from './elizabethSubway.js'
import {stopLabel} from './platformSigns.js'
import {bands,rect} from '../island/landmarks/kit.js'
import {inset,ring,slash,lettering} from '../world/bridge/landing/relief.js'

const copper={kind:'zinc',color:0x388477},ochre={kind:'stone',color:0xe7a33e}
const cream={kind:'stone',color:0xffdf9e},ink={kind:'iron',color:0x262635}
const brick={kind:'brick',color:0x963c27},glass={kind:'glass',color:0x244355}
const ivory={kind:'light',color:0xffefcc}

export function clock(b,x,y,z,r,i){
  ring(b,x,y,z,r,0,ink)
  ring(b,x,y,z+.02,.84*r,0,ivory)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,s=r*Math.sin(a),c=r*Math.cos(a)
    slash(b,x+.66*s,y+.66*c,x+.81*s,y+.81*c,z+.04,.045*r,ink)
  }
  if(i===undefined)return
  for(const [a,l] of [[i*.53,.49],[i*2.1,.73]])
    slash(b,x,y,x+l*r*Math.sin(a),y+l*r*Math.cos(a),z+.05,r*.085,ink)
}

function dome(b,solid){
  b.push(261.5,0,-258)
  b.rod([0,20,0],[0,27,0],9.4,ochre,32,8.8)
  b.rod([0,26.5,0],[0,27.3,0],9.6,cream,32)
  b.sphere(0,27,0,9.28,10,9.28,copper,32,18)
  for(let i=0;i<16;i++){
    b.push(0,0,0,i*Math.PI/8)
    const arc=[]
    for(let j=0;j<=10;j++){
      const t=j*Math.PI/20
      arc.push([0,27+10.1*Math.sin(t),9.37*Math.cos(t)])
    }
    b.line(arc,.13,0x80b49a,5)
    b.box(0,24,9.1,1.56,3.5,.28,glass)
    b.box(1.31,24,9, .42,4.8,.55,cream)
    b.pop()
  }
  b.rod([0,36.7,0],[0,39,0],1.45,ochre,12,1.25)
  b.rod([0,39,0],[0,40.9,0],1.9,copper,12,.1)
  b.rod([0,40,0],[0,43,0],.12,cream,6)
  for(const [y,r,h] of [[24,9,6],[29,8.8,4],[33,7,4],[36,4,2],[38,1.5,2]])
    solid(261.5,y,-258,2*r,h,2*r,0,r)
  b.pop()
}

function entrance(b,block){
  // The diagonal Swanston Street entrance looks northwest across the junction.
  const yaw=-3*Math.PI/4
  block(257,10.6,-262.5,24,21.2,13,ochre,yaw)
  // The broad granite steps rise to the diagonal wall. Use world-space
  // supports so the treads match the rotated entrance in the motor.
  for(let i=0;i<6;i++){
    const d=9.4-i*.46,h=.18*(i+1)
    block(257+d*Math.sin(yaw),h/2,-262.5+d*Math.cos(yaw),18.6,h,.46,0x96867d,yaw)
  }
  b.push(257,0,-262.5,yaw)
  inset(b,0,3.5,6.53,14.5,6.9,ink)
  for(let i=-3;i<=3;i++){
    b.box(i*2.17,2.98,6.7,.18,3.86,.46,cream)
    inset(b,i*2.17,4.52,6.96,1.76,.23,ivory)
  }
  b.box(0,5.54,6.7,14.8,1.36,.42,ink)
  for(let i=-6;i<=6;i++)clock(b,i*1.09,5.53,6.95,.49,i+9)
  b.box(0,6.72,6.66,14.5,1.16,.48,cream)
  lettering(b,'FLINDERS STREET STATION',0,6.72,6.93,.74,ink,.79)
  const pt=(i,r,z)=>[r*Math.cos(i*Math.PI/24),7.3+r*Math.sin(i*Math.PI/24),z]
  for(let i=0;i<24;i++){
    b.tri([0,7.3,6.57],pt(i,7.16,6.57),pt(i+1,7.16,6.57),glass)
    b.quad(pt(i,7.16,6.6),pt(i,8.1,6.6),pt(i+1,8.1,6.6),pt(i+1,7.16,6.6),i%2?cream:brick)
    if(i%2===0)b.rod([0,7.3,6.69],pt(i,7.16,6.69),.09,cream,5)
    for(const r of [3.9,7.16,8.1])b.rod(pt(i,r,6.72),pt(i+1,r,6.72),.11,ochre,5)
  }
  for(const s of [-1,1]){
    const u=s*9.85
    b.rod([u,0,6.52],[u,20.5,6.52],1.68,ochre,16,1.47)
    for(let j=0;j<14;j++)b.rod([u,1+j*1.42,6.52],[u,1.1+j*1.42,6.52],1.73-j*.015,cream,16)
    b.rod([u,20,6.52],[u,21.1,6.52],1.78,cream,12)
    b.rod([u,21.1,6.52],[u,23.6,6.52],1.46,copper,8,.15)
  }
  // Four upper lights below the clock and its moulded triangular pediment.
  for(let i=-2;i<=2;i++){
    if(i<2)inset(b,i*3.48+1.74,18.25,6.56,3.07,3.14,glass)
    const x=i*3.48
    b.rod([x,16.5,6.85],[x,20.04,6.85],.36,cream,8,.3)
    b.box(x,19.91,6.85,.93,.42,.9,brick)
  }
  for(const y of [16.51,20.41,21.04])b.box(0,y,6.95,17.2,.36,1.21,cream)
  b.tri([-11.6,21,6.85],[11.6,21,6.85],[0,26.3,6.85],ochre)
  for(const s of [-1,1])for(const [y,r] of [[21,.33],[20.27,.15]])
    b.rod([s*11.6,y,7.08],[0,y+5.3,7.08],r,cream,6)
  ring(b,0,22.39,7.35,2.05,0,brick)
  ring(b,0,22.39,7.41,1.79,1.58,cream)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    b.box(1.88*Math.sin(a),22.39+1.88*Math.cos(a),7.46,.19,.19,.19,cream)
  }
  b.pop()
}

// Red brick platform elevation and the corner above the concourse.
// The level changes at platform one stay independent of this wall.
function platformWall(b,low){
  b.push(280,0,-14,Math.PI/2)
  for(const y of [1,5.48,10.72])b.box(118,y,.12,236,.29,.3,cream)
  for(let j=0;j<47;j++){
    const x=(j+.5)*5
    if(Math.abs(x-52)<5)continue
    inset(b,x,3.18,.05,1.56,3,glass)
    inset(b,x,7.92,.05,1.67,2.86,glass)
    ring(b,x,9.35,.06,.84,0,glass,12)
    for(const y of [1.58,6.41,8.99])inset(b,x,y,.09,2.07,.18,cream)
    if(!low){
      for(let i=0;i<8;i++){
        const p=k=>[x+.93*Math.cos(k*Math.PI/8),9.35+.93*Math.sin(k*Math.PI/8),.14]
        b.rod(p(i),p(i+1),.104,cream,4)
      }
      inset(b,x,7.93,.12,.084,2.95,ink)
    }
  }
  b.pop()
  b.push(272,0,-271.5,Math.PI)
  for(const y of [5.6,12.1,19.5])b.box(0,y,.14,13,.45,.46,cream)
  for(const x of [-4,0,4]){
    for(const y of [8.6,15.24]){
      inset(b,x,y,.06,2.51,3.72,glass)
      ring(b,x,y+1.86,.08,1.25,0,glass,16)
      b.box(x,y+.24,.18,.14,4.24,.17,cream)
      b.box(x,y+1.82,.18,2.68,.16,.17,cream)
      b.box(x,y-1.93,.2,2.96,.29,.4,cream)
    }
  }
  b.pop()
}

export function station(b,block,solid,low,interior){
  for(const [x,width,start,end,height,m] of [[258,20,14,252,20,ochre],[274,12,14,250,11,brick]]){
    for(const [a,d] of [[start,62.5],[69.5,end]])block(x,height/2,-(a+d)/2,width,height,d-a,m)
    block(x,(height+5)/2,-66,width,height-5,7,m)
  }
  campbellArcade(b,block,solid,low,interior)
  interior(detail=>elizabethSubway(detail,block,solid,b),'subway details')
  block(272,10,-258,13,20,27,brick)
  platformWall(b,low)

  // Break the street-level stone course at the subway opening.
  for(const [a,d] of [[14,62.5],[69.5,252]])
    bands(b,rect(258,-(a+d)/2,10,(d-a)/2),[1],cream,{h:.48,d:.65})
  bands(b,rect(258,-133,10,119),[6,13.3,19.8],cream,{h:.48,d:.65})
  b.push(248,0,-247,-Math.PI/2)
  for(let i=0;i<32;i++){
    const x=3.6+i*7.31
    if(Math.abs(x-3.4-181)>4)b.box(x-3.4,10,.32,.7,20,.7,brick)
    for(const y of [3.4,9.8,15.7]){
      if(y===3.4&&Math.abs(x-181)<6)continue
      inset(b,x,y,.08,3.6,4,glass)
      ring(b,x,y+2,.1,1.8,0,glass,16)
      for(const s of [-1,1])b.box(x+s*1.98,y,.23,.36,4.4,.46,brick)
      b.box(x,y+.8,.23,.18,5.5,.18,cream)
      b.box(x,y-2,.33,4.6,.3,.66,cream)
      b.box(x,y+1.8,.26,3.6,.2,.25,cream)
    }
  }
  b.box(117,5.8,2,234,.39,4,copper)
  for(let x=0;x<234;x+=7.31)b.rod([x,5.72,3.7],[x,8,.2],.065,ink,4)
  b.pop()
  for(const z of [-246.7,-177.6,-156.3,-87.5,-44.4,-19]){
    block(252.5,21.5,z,9,4,8,ochre)
    b.rod([252.5,23,z],[252.5,29,z],6.1,copper,4,1.7)
    solid(252.5,25,z,5,4,5)
  }
  block(252,16.5,-65.8,9.5,23,9.6,ochre)
  const tower=rect(252,-65.8,4.75,4.8)
  bands(b,tower,[20.4,21.1,27.7],cream,{h:.45,d:.46})
  b.rod([252,28,-65.8],[252,32,-65.8],6.6,copper,8,1)
  solid(252,29,-65.8,6,2,6)
  // Swanston Street concourse, brick arcades and platform canopies.
  block(316,9.3,-273,90,7.8,14,ochre)
  // Two open bays face the tram stop and the square.
  // The river end of the ticket hall opens onto the north bank.
  for(const [a,c] of [[271,296.2],[300.7,331.3],[335.8,361]])
    block((a+c)/2,2.7,-279.8,c-a,5.4,.4,brick)
  for(let j=-7;j<=7;j++)block(316+j*5.85,2.7,-266.42,.4,5.4,.46,brick)
  for(let x=278;x<=357;x+=7)b.box(x,5.3,-273,3,.11,.52,ivory)
  b.push(361.05,6.47,-273,Math.PI/2)
  b.box(0,0,0,13.3,1.44,.17,ink)
  lettering(b,'FLINDERS STREET',0,0,.11,.8,ivory)
  b.pop()
  b.push(316,0,-280,Math.PI)
  for(let i=-7;i<=7;i++){
    const x=i*5.85
    if(Math.abs(i)===3){
      b.box(x,5,.1,4.5,.8,.28,ink)
      lettering(b,'TRAINS',x,5,.26,.56,ivory)
      b.box(x,6.7,.06,4.5,2.6,.13,glass)
    }else inset(b,x,4.1,.06,4.5,8,glass)
    ring(b,x,8,.07,2.25,0,glass,16)
    b.box(x,5,.18,.17,10,.21,cream)
    b.box(x+2.68,6,.26,.8,12,.6,brick)
    b.box(x,11.8,.3,5.85,.6,.65,cream)
  }
  b.pop()
  for(const [i,x] of platformCentres.entries()){
    b.push(x,3.76,-266.7,Math.PI)
    for(const side of [-1,1])b.box(side*1.62,.82,0,.08,1.64,.09,copper)
    b.box(0,0,0,4.35,.96,.18,ink)
    stopLabel(b,'PLAT '+(2*i+1)+'  '+(2*i+2),.11,.42,ivory)
    b.pop()
    island(b,block,solid,x,i)
  }
  entrance(b,block)
  dome(b,solid)
}

function island(b,block,solid,x,i){
  const grey={kind:'stone',color:0x908884},roof={kind:'zinc',color:0x647984}
  const yellow={kind:'paint',color:0xf8cc39},navy={kind:'paint',color:0x1f384f}
  const level=platformLevel
  // The west end follows the grade up to the viaduct. The east end,
  // including the entire stopping zone, stays level beneath the canopies.
  for(const [a,d] of [[i===4?84:28,150],[150,266]]){
    const y=stationGrade(a),h=stationGrade(d),length=d-a
    const height=level-stationLevel,slope=(y-h)/length
    function paving(u,w,start,end){
      const p=stationGrade(start)+height/2,q=stationGrade(end)+height/2
      b.beam([u,p,-start],[u,q,-end],w,height,grey)
      solid(u,(p+q)/2,-(start+end)/2,w,height,end-start,0,0,slope)
    }
    if(i&&a<100){
      if(a<69)paving(x,7.4,a,69)
      for(const s of [-1,1])paving(x+s*2.65,2.1,a,100)
      paving(x,7.4,100,d)
    }else if(a===150){
      paving(x,7.4,a,156)
      const w=3.7-islandHalf
      for(const s of [-1,1])paving(x+s*(islandHalf+w/2),w,156,169)
      paving(x,7.4,169,d)
    }else paving(x,7.4,a,d)
    for(const s of [-1,1]){
      const u=x+s*3.46
      b.beam([u,y+height+.022,-a],[u,h+height+.022,-d],.25,.035,yellow)
    }
    const end=Math.min(d,243),span=end-a
    const cap=6.17
    b.beam([x,y+cap,-a],[x,h+cap,-end],8,.34,roof)
    solid(x,(y+h)/2+cap,-(a+end)/2,8,.34,span,0,0,slope)
    for(const s of [-1,1]){
      const u=x+s*3.99
      b.beam([u,y+cap,-a],[u,h+cap,-end],.15,.49,cream)
    }
  }
  for(let d=239;d>(i===4?84:28);d-=11){
    if(i&&d>=68&&d<=101||d>=156&&d<=172)continue
    const y=stationGrade(d)
    block(x,y+3.6,-d,.25,4.8,.25,copper)
    for(const s of [-1,1]){
      b.rod([x,y+4.45,-d],[x+s*3.6,y+6,-d],.09,copper,4)
      b.box(x+s*2.5,y+5.9,-d,.22,.092,3,ivory)
    }
    if(d>174&&d<230){
      block(x,y+1.45,-d+3,1,.48,3.6,navy)
      b.box(x,y+1.89,-d+3,.11,.59,3.6,copper)
    }
  }
  for(const d of [170,210,240]){
    for(const s of [-1,1]){
      solid(x+s*1.78,level+3.64,-d,1.76,.9,.15)
      b.push(x+s*1.78,level+3.64,-d,0)
      b.box(0,.56,0,.095,1.12,.08,copper)
      b.box(0,0,0,1.76,.9,.15,navy)
      for(const yaw of [0,Math.PI]){
        b.push(0,0,0,yaw)
        stopLabel(b,String(2*i+(s<0?1:2)),.09,.65,ivory)
        b.pop()
      }
      b.pop()
    }
  }
  // Two flights and a flat half-landing. The motor follows a continuous
  // slope beneath each flight to avoid catching on individual nosings.
  const run=9,drop=-level/2
  for(const flight of [0,1]){
    const z=-266+flight*11,y=-flight*drop
    solid(x,y-drop/2-.18,z+run/2,4.5,.36,run,0,0,-drop/run)
    for(let k=0;k<20;k++){
      b.box(x,y-drop*k/20-.16,z+run*(k+.5)/20,4.5,.32,run/20+.003,grey)
      b.box(x,y-drop*k/20+.006,z+run*(k+.93)/20,4.5,.018,.063,cream)
    }
    for(const s of [-1,1]){
      const u=x+s*2.18
      b.rod([u,y+1.06,z],[u,y-drop+1.06,z+run],.055,copper,6)
      solid(u,y-drop/2+.51,z+run/2,.09,1.02,run,0,0,-drop/run)
      for(let j=0;j<=5;j++)b.box(u,y-drop*j/5+.53,z+run*j/5,.08,1.06,.08,copper)
    }
    if(!flight)block(x,-drop-.15,z+10,4.5,.3,2,grey)
  }
}
