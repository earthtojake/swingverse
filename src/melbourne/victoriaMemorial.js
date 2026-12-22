// Council outdoor artworks 1086736 and 1091170.
import {Batch,STREET} from '../island/water/kit.js'
import {elevation} from './grade.js'
import {ring} from '../world/bridge/landing/relief.js'
import {shoulders} from './treasuryArt.js'

const marble={kind:'stone',color:0xe8dfcf},shade={kind:'stone',color:0xc3b5a8}
const grey={kind:'stone',color:0x888289},red={kind:'stone',color:0x995a50}
const bronze={kind:'iron',color:0x546e67},ink={kind:'iron',color:0x463837}
const sides=[-1,1],quarter=Math.PI/2

function drapery(b,h,s,low){
  b.rod([0,h,0],[0,h+1.43*s,0],.52*s,marble,10,.32*s)
  shoulders(b,h+1.42*s,marble,s)
  if(!low)for(let j=0;j<14;j++){
    const a=j*Math.PI/7,x=Math.sin(a)*s,z=Math.cos(a)*s
    b.rod([x*.51,h,z*.51],[x*.28,h+1.41*s,z*.28],.062*s,shade,5,.04*s)
  }
  for(const k of sides){
    const elbow=[k*.46*s,h+1.08*s,.08*s]
    b.rod([k*.32*s,h+1.47*s,0],elbow,.134*s,marble,7,.11*s)
    b.rod(elbow,[k*.36*s,h+1.18*s,.46*s],.11*s,marble,7,.082*s)
    b.sphere(k*.36*s,h+1.18*s,.46*s,.097*s,.115*s,.1*s,marble,7,5)
  }
}

function monument(ctx,b){
  const x=840,z=-548.9,y=STREET+elevation(x,z)
  b.push(x,y,z,-quarter)
  function plinth(a,c,r,m,tip=r){
    b.rod([0,a,0],[0,c,0],r,m,32,tip)
    ctx.solid(x,y+(a+c)/2,z,r*2,c-a,r*2,{r,tag:'monument',grip:c>2})
  }
  // Harcourt granite, red granite columns and a white marble entablature.
  for(let i=0;i<3;i++)plinth(i?.14+(i-1)*.17:-.37,.14+i*.17,3.28-i*.26,grey)
  plinth(.48,1.23,2.4,grey,2.16)
  plinth(1.23,1.44,2.31,shade)
  plinth(1.44,4.83,1.33,marble,1.16)
  plinth(4.83,5.17,2.19,shade)
  plinth(5.17,5.67,2.08,marble)
  plinth(5.67,5.86,2.24,shade)
  for(let i=0;i<4;i++){
    b.push(0,0,0,i*quarter)
    b.push(0,0,1.68,0)
    drapery(b,1.44,1.03,ctx.low)
    // Small emblems distinguish the four figures at street level.
    if(i===0){
      for(const s of sides)b.box(s*.19,2.68,.53,.37,.42,.055,shade)
      b.box(0,2.68,.56,.025,.42,.034,ink)
    }else if(i===1){
      ring(b,0,2.59,.55,.32,.246,shade,12)
      for(let k=0;k<6;k++){
        const a=k*quarter/1.5
        b.rod([0,2.59,.55],[.28*Math.sin(a),2.59+.28*Math.cos(a),.55],.024,shade,5)
      }
    }else if(i===2){
      b.box(0,2.61,.52,.62,.43,.06,shade)
      for(const s of sides)b.rod([s*.31,2.31,.52],[s*.31,2.91,.52],.058,marble,7)
    }else{
      b.rod([0,2.58,.58],[0,3,.58],.033,shade,6)
      b.box(0,2.93,.58,.89,.045,.045,shade)
      for(const s of sides){
        b.rod([s*.39,2.93,.58],[s*.39,2.58,.58],.022,shade,5)
        b.sphere(s*.39,2.58,.58,.17,.05,.17,shade,8,4)
      }
    }
    // Reclining lions below the globe.
    b.sphere(0,6.17,-.01,.71,.36,.32,marble,9,5)
    b.sphere(-.41,6.42,.03,.34,.41,.34,shade,8,6)
    b.sphere(-.41,6.45,.23,.23,.25,.24,marble,8,5)
    for(const s of sides)b.box(-.46+s*.13,5.98,.24,.16,.16,.49,marble)
    b.pop()
    b.push(0,0,0,quarter/2)
    for(const [a,c,r,m] of [[1.44,1.78,.44,shade],[1.78,4.47,.29,red],[4.47,4.83,.41,bronze]]){
      b.rod([0,a,1.74],[0,c,1.74],r,m,12)
      if(m===bronze)for(const s of sides)b.rod([s*.32,4.62,1.46],[s*.32,4.62,2.04],.127,m,10)
    }
    b.pop()
    b.pop()
  }
  ctx.solid(x,y+3.14,z,4.12,3.4,4.12,{r:2.06,tag:'monument'})
  b.sphere(0,5.79,0,1.56,1.55,1.56,marble,20,10)
  ctx.solid(x,y+6.5,z,2.7,1.29,2.7,{r:1.35,tag:'monument'})
  plinth(7.08,7.42,.99,shade)
  drapery(b,7.42,1.55,ctx.low)
  b.rod([0,10.5,0],[0,10.81,0],.265,shade,9,.34)
  b.sphere(0,10.84,0,.14,.17,.14,marble,7,5)
  b.rod([-.55,8.08,.71],[-.55,10.3,.71],.045,shade,6)
  b.sphere(.55,9.57,.71,.23,.23,.23,marble,8,6)
  ctx.solid(x,y+9.21,z,1.55,3.58,1.55,{r:.775,tag:'monument'})
  b.pop()
}

function drinkingFountain(ctx,b){
  const x=726,z=-430.1,y=STREET+elevation(x,z)
  b.push(x,y,z,0)
  for(const [a,c,r,s,m] of [[-.15,.14,1.23,1.23,grey],[.14,.26,1.02,1.02,shade],
    [.26,.97,.61,.51,red],[.97,1.15,.9,.93,grey],[1.15,1.83,.41,.42,shade],
    [1.83,2.05,.69,.71,grey],[2.05,2.31,.64,.54,red],[2.31,2.65,.54,.16,red],
    [2.65,2.95,.16,.04,bronze]])b.rod([0,a,0],[0,c,0],r,m,16,s)
  for(let i=0;i<8;i++){
    b.push(0,0,0,i*quarter/2)
    b.sphere(0,1.98,.67,.102,.15,.06,shade,6,4)
    if(i%2===0){
      b.rod([0,1.54,.37],[0,1.54,.69],.043,bronze,7)
      b.rod([0,1.54,.69],[0,1.45,.69],.043,bronze,7)
      b.sphere(0,1.16,.66,.195,.033,.16,bronze,8,4)
    }
    b.pop()
  }
  b.pop()
  ctx.solid(x,y+.56,z,1.84,1.18,1.84,{r:.92,tag:'monument'})
  ctx.solid(x,y+2.05,z,1.18,1.8,1.18,{r:.59,tag:'monument'})
}

export function victoriaMemorial(ctx){
  const b=new Batch()
  monument(ctx,b)
  drinkingFountain(ctx,b)
  b.build(ctx,{name:'Queen Victoria Memorial and domed fountain'})
}
