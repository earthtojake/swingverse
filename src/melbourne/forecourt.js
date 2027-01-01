// Fixed bronze silhouettes on stepped plinths, following the Madison
// Square monuments in island/landmarks/msq.js.
import {both,brass,lettering} from '../world/bridge/landing/relief.js'

const bronze={kind:'iron',color:0x39574e},patina={kind:'iron',color:0x577268}
const base={kind:'stone',color:0xa2978c},cap={kind:'stone',color:0xddc6ac}
const granite={kind:'stone',color:0x686372}

function pedestal(b,w,d,name){
  for(const [y,h,k,mat] of [[.19,.38,.66,granite],[.48,.2,.39,cap],[.7,.25,.21,base],
    [1.49,1.33,0,base],[2.23,.16,.21,cap],[2.4,.18,.4,base],[2.535,.09,.13,bronze]])
    b.box(0,y,0,w+k,h,d+k,mat)
  b.box(0,1.53,d/2+.03,w*.89,.55,.07,bronze)
  lettering(b,name,0,1.53,d/2+.083,.135,brass)
}

function barry(b){
  pedestal(b,1.78,1.78,'REDMOND BARRY')
  b.push(0,2.58,0)
  for(const s of both){
    b.box(s*.19,.09,.13,.24,.18,.46,bronze)
    b.rod([s*.18,.13,0],[s*.21,1.45,0],.115,bronze,8,.19)
  }
  b.rod([0,.37,-.09],[0,2.39,0],.56,bronze,10,.44)
  for(const s of both)b.rod([s*.4,2.32,0],[s*.48,1.55,.17],.16,patina,7,.14)
  b.rod([-.48,1.55,.17],[-.28,1.93,.44],.13,bronze,7)
  b.box(-.24,1.93,.47,.49,.11,.28,patina)
  b.sphere(0,2.66,0,.23,.31,.25,patina,9,7)
  b.rod([0,2.32,0],[0,2.55,0],.18,bronze,7)
  b.pop()
}

function mounted(b,joan){
  pedestal(b,1.84,3.75,joan?'JEANNE D ARC':'ST GEORGE')
  b.push(0,2.58,0)
  b.sphere(0,1.52,0,.52,.57,1.24,bronze,12,8)
  b.rod([0,1.51,.75],[0,2.53,1.21],.49,bronze,9,.26)
  b.rod([0,2.47,1.2],[0,2.09,1.83],.31,patina,8,.155)
  b.rod([0,1.74,-1],[0,.58,-1.68],.17,bronze,8,.095)
  for(const s of both){
    b.rod([s*.15,2.61,1.16],[s*.17,2.89,1.15],.074,bronze,6,.012)
    b.rod([s*.19,2.19,1.67],[s*.39,2.43,.43],.024,brass,5)
    for(const end of both){
      const lift=end===1&&(!joan||s===1)
      const leg=[s*.31,1.51,end*.83],knee=[s*.33,lift?1.13:.7,end*1.1]
      const hoof=[s*.31,lift?.61:.08,lift?.79:end*(.88+.17*s)]
      b.rod(leg,knee,.204,bronze,7,.094)
      b.rod(knee,hoof,.094,patina,7,.072)
      b.box(hoof[0],hoof[1],hoof[2],.18,.16,.25,bronze)
    }
    b.rod([s*.17,2.05,0],[s*.5,1.63,.34],.15,patina,7,.11)
    b.rod([s*.5,1.63,.34],[s*.54,1.09,.1],.11,bronze,7,.079)
    b.rod([s*.25,2.81,0],[s*.4,2.41,.44],.11,patina,7,.074)
  }
  b.rod([0,1.94,0],[0,2.94,0],.26,patina,8,.32)
  b.sphere(0,3.14,.06,.19,.25,.21,bronze,8,6)
  if(joan){
    b.rod([.4,1.61,.44],[.4,5.23,.44],.041,brass,6)
    for(let j=0;j<5;j++){
      const p=(k,y)=>[.4+.17*Math.sin(k*1.6),y-k*.04,.44-k*.37]
      b.quad(p(j,5.15),p(j+1,5.15),p(j+1,4.33),p(j,4.33),patina)
    }
  }else{
    b.rod([.35,3.62,-.26],[.51,.27,1.7],.053,bronze,7)
    b.sphere(0,.26,1.13,.6,.23,.74,patina,9,5)
    for(const s of both)b.tri([0,.15,1],[s*.88,.76,1.32],[s*.58,.19,.53],bronze)
  }
  b.pop()
}

export function forecourt(b,solid,x,foot){
  b.push(x,0,-313.8)
  barry(b)
  b.pop()
  solid(x,1.29,-313.8,2.18,2.58,2.18)
  solid(x,4.065,-313.8,1.04,2.97,1.04)
  for(const s of both){
    const u=x+s*10.8,yaw=-s*.53
    b.push(u,0,-324,yaw)
    mounted(b,s===1)
    b.pop()
    solid(u,1.29,-324,2.28,2.58,4.14,yaw)
    solid(u,3.82,-324,1,2.48,2.83,yaw)
    solid(u,5.54,-324,.78,.96,.77,yaw)
    // Elms flank the lawns. Keep the central view to the steps clear.
    for(const [a,v] of [[20,-333],[36,-320]]){
      const t=x+s*a,y=foot(t,v)
      b.push(0,y,0)
      b.rod([t,0,v],[t,6.65,v],.38,0x543934,8,.2)
      solid(t,y+3.25,v,.66,6.5,.66)
      for(let k=0;k<5;k++){
        const f=k*1.257+a,p=t+2.56*Math.cos(f),q=v+2.56*Math.sin(f)
        b.rod([t,3.75,v],[p,7.18,q],.23,0x503834,6,.068)
        b.sphere(p,7.38+.63*(k%2),q,2.49,2.79,2.53,k%2?0x547342:0x71843d,8,5)
      }
      b.sphere(t,9.83,v,3.54,2.83,3.54,0x849345,8,5)
      b.pop()
    }
  }
}
