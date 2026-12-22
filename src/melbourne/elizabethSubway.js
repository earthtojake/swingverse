import {riverEntrance} from './riverEntrance.js'
import {passage,ramps,stationGrade,platformLevel,stationLevel} from './cutting.js'
import {stopLabel} from './platformSigns.js'

const tile={kind:'ceramic',color:0xffecd1},green={kind:'ceramic',color:0x266462}
const grout={kind:'stone',color:0x958a81},floor={kind:'stone',color:0x726e73}
const metal={kind:'zinc',color:0x48545a},blue={kind:'paint',color:0x173451}
const light={kind:'light',color:0xffefcc},yellow={kind:'paint',color:0xffbf29}

export function elizabethSubway(b,block,solid,shell){
  const y=passage
  function sign(x,h,z,yaw,label,size,width,back){
    b.push(x,h,z,yaw)
    b.box(0,0,0,width,size*1.7,.11,blue)
    stopLabel(b,label,.07,size,light)
    if(back){
      b.push(0,0,0,Math.PI)
      stopLabel(b,back,.07,size,light)
      b.pop()
    }
    b.pop()
  }
  // Public route beside the ticketed side. Leave clear sight lines through
  // the partition, using narrow glazing bars and a continuous handrail.
  shell.box(306.5,y-.07,-66,71,.14,6,floor)
  block(306.5,y+3.35,-66,71,.32,6,tile)
  solid(305,y+1.35,-66,58,2.7,.09)
  for(let x=276;x<=334;x+=2){
    b.box(x,y+1.36,-66,.065,2.72,.09,metal)
    b.box(x,y+1.22,-66,.13,.13,.13,yellow)
  }
  for(const h of [.1,1.03,2.69])b.box(305,y+h,-66,58,.078,.1,metal)
  for(let x=272;x<342;x+=4){
    for(const z of [-64.55,-67.45])b.box(x,y+3.13,z,2.85,.09,.32,light)
    b.box(x,y+3.15,-66,.09,.09,6,green)
  }
  function wall(a,c,z){
    const mid=(a+c)/2,len=c-a
    block(mid,y+1.62,z,len,3.24,.16,tile)
    for(const h of [.24,1.05,1.31,2.94])b.box(mid,y+h,z,len,h===.24?.47:.13,.19,green)
    for(let h=1.55;h<2.94;h+=.23)b.box(mid,y+h,z,len,.015,.17,grout)
    for(let x=a+.54;x<c;x+=.54)b.box(x,y+2.15,z,.014,1.5,.17,grout)
  }
  wall(271,337.3,-63)
  wall(341.3,342,-63)
  riverEntrance(b,shell,block,solid,sign)
  for(const x of [282,307,328]){
    sign(x,y+2.56,-63.15,Math.PI,'YARRA RIVER',.32,4.2)
    sign(x,y+2.56,-68.85,0,'ELIZABETH ST',.32,4.3)
  }
  // Approach below the clock. The terrain supplies the continuous stair
  // profile. Short treads add nosings without catching the player capsule.
  function stairs(x,z,yaw,len,width,n){
    b.push(x,0,z,yaw)
    shell.push(x,0,z,yaw)
    for(let i=0;i<n;i++){
      shell.box(0,y*i/n-.09,len*(i+.5)/n,width,.18,len/n+.003,floor)
      b.box(0,y*i/n+.009,len*(i+.94)/n,width,.015,.05,yellow)
    }
    for(const s of [-1,1]){
      const u=s*(width/2-.15)
      b.rod([u,.98,0],[u,y+.98,len],.057,green,6)
      for(let j=0;j<=10;j++)b.box(u,y*j/10+.48,len*j/10,.074,.96,.074,metal)
    }
    shell.pop()
    b.pop()
  }
  stairs(253,-66,Math.PI/2,18,6,38)
  for(const z of [-63,-69]){
    block(259.5,-.83,z,23,11.66,.22,tile)
    for(const h of [1.4,2.9])b.beam([253,h,z],[271,y+h,z],.32,.15,green)
  }
  for(const side of [-1,1]){
    block(248.1,2.5,-66+side*3.6,1.6,5,1.24,tile)
    for(let i=0;i<7;i++)b.box(248,.36+i*.69,-66+side*3.6,1.93,.16,1.35,grout)
    block(274,y+.5,-67.5+side*1.05,1.5,1,.36,metal)
    b.box(274,y+1.02,-67.5+side*1.05,1.55,.08,.39,yellow)
    b.box(273.24,y+.78,-67.5+side*1.05,.08,.29,.3,green)
  }
  for(let x=250;x<271;x+=4)b.box(x,4.78,-66,.34,.15,4,light)
  sign(247.05,4.26,-66,-Math.PI/2,'FLINDERS STREET',.46,6.5)
  sign(251,3.36,-66,-Math.PI/2,'SOUTHBANK',.39,4.3)
  // Square landing ties the stair to the skew deck of Evan Walker Bridge.
  block(339.65,-.24,-42.8,5.3,.46,6.4,floor)
  block(337.12,.54,-42.8,.2,1.08,6.4,green)
  block(339.65,.54,-39.65,5.3,1.08,.2,green)
  shell.box(339.3,-.09,-45.8,4,.18,.4,floor)
  stairs(339.3,-46,Math.PI,17,4,38)
  for(const x of [337.3,341.3]){
    block(x,-2.75,-54.5,.18,7.4,17,tile)
    b.beam([x,1.27,-46],[x,y+1.27,-63],.24,.16,green)
    block(x,1.56,-46,.18,3.12,.18,metal)
  }
  sign(339.3,3,-46,0,'ELIZABETH ST',.32,4.2)
  sign(339.3,y+2.8,-68.86,0,'TRAINS',.35,3.3)
  sign(345.82,y+2.4,-66,-Math.PI/2,'RAMP',.48,3.2)
  let edge=271
  for(const [i,x] of ramps.entries()){
    wall(edge,x-1.6,-69)
    edge=x+1.6
    const h=stationGrade(100)+platformLevel-stationLevel
    shell.beam([x,y-.08,-69],[x,h-.08,-100],3.2,.16,floor)
    for(const s of [-1,1]){
      const u=x+s*1.6
      shell.beam([u,-3.67,-69],[u,-4.78,-100],.14,5.52,tile)
      solid(u,-4.225,-84.5,.14,5.52,31,0,0,1.11/31)
      b.rod([u,y+.95,-69],[u,h+.95,-100],.053,green,6)
      b.rod([u,stationGrade(69)+2.3,-69],[u,h+1.09,-100],.06,metal,6)
      for(let d=69;d<=100;d+=2)b.box(u,stationGrade(d)+1.75,-d,.08,1.1,.08,metal)
    }
    block(x,-2.05,-69,3.2,2.06,.14,tile)
    block(x,-.52,-69,3.2,1.04,.1,metal)
    for(const s of [-1,1])b.box(x+s*1.49,h+1.65,-97,.09,3.35,.09,metal)
    sign(x,y+2.8,-69,0,'PLAT '+(2*i+3)+'  '+(2*i+4),.31,3.2)
    sign(x,h+3.35,-97,Math.PI,'WAY OUT',.33,3.2)
  }
  wall(edge,342,-69)
}
