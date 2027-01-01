import {Batch,STREET} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'
import {elevation} from './grade.js'

const marble={kind:'stone',color:0xe1d8c8},trim={kind:'stone',color:0xcfc6b9}
const granite={kind:'stone',color:0xa69284},rock={kind:'stone',color:0x8f8074}
const bronze={kind:'iron',color:0x436157},dark={kind:'iron',color:0x314743}

// Low-poly sculptural forms. The stair courses and scale are estimates.
export function shoulders(b,y,m,r){
  b.sphere(0,y,0,.42*r,.27*r,.22*r,m,10,6)
  b.rod([0,y,0],[0,y+.34*r,0],.14*r,m,8,.11*r)
  b.sphere(0,y+.43*r,.04*r,.18*r,.235*r,.18*r,m,10,8)
  b.sphere(0,y+.48*r,0,.19*r,.21*r,.19*r,m,10,6)
  b.sphere(0,y+.42*r,.21*r,.037*r,.055*r,.05*r,m,6,4)
  for(const s of [-1,1]){
    b.rod([.18*s*r,y+.17*r,.09*r],[0,y-.18*r,.22*r],.052*r,m,5,.02*r)
    b.sphere(.17*s*r,y+.43*r,.04*r,.035*r,.06*r,.045*r,m,6,4)
  }
}

function burns(b){
  for(const s of [-1,1]){
    const x=.18*s,z=s>0?.18:-.08
    b.sphere(x,2.87,z+.095,.125,.09,.255,dark,8,5)
    b.rod([x,2.88,z],[x,3.43,z+.07],.1,bronze,8,.15)
    b.rod([x,3.43,z+.07],[.13*s,4,0],.15,bronze,8,.195)
    b.rod([s*.26,4.42,-.1],[s*.29,3.52,-.19],.13,dark,7,.18)
  }
  b.rod([0,3.89,0],[0,4.56,0],.32,bronze,9,.37)
  shoulders(b,4.55,bronze,1.05)
  for(const s of [-1,1]){
    const elbow=[s*.37,4.13,.29]
    b.rod([s*.34,4.57,0],elbow,.14,bronze,8,.12)
    b.rod(elbow,[-s*.29,4.27+s*.09,.38],.116,bronze,8,.08)
    b.sphere(-s*.29,4.27+s*.09,.38,.11,.08,.09,bronze,6,5)
  }
}

function clarke(b){
  // Draped figure and seated child beneath the bust.
  b.rod([-.24,2.42,0],[-.12,3.73,0],.46,marble,10,.22)
  for(let i=0;i<7;i++){
    const a=i*.47
    b.rod([-.24+.45*Math.cos(a),2.45,.43*Math.sin(a)],
      [-.12+.21*Math.cos(a),3.63,.22*Math.sin(a)],.062,trim,6,.035)
  }
  shoulders(b,3.52,marble,.78)
  for(const s of [-1,1])b.rod([-.07+s*.32,3.48,.1],[s*.29,4.15,.18],.085,marble,7,.058)
  b.push(.46,2.43,.25,-.28)
  shoulders(b,.59,marble,.58)
  b.sphere(0,.32,0,.2,.33,.17,marble,8,6)
  for(const s of [-1,1])b.rod([.12*s,.26,.08],[.15*s,.01,.42],.09,marble,7,.061)
  b.pop()
  b.rod([0,2.46,-.22],[0,4.22,-.22],.39,trim,10,.35)
  b.box(0,4.16,0,.79,.16,.72,marble)
  b.rod([0,4.24,0],[0,4.5,0],.28,marble,9,.23)
  shoulders(b,4.54,marble,1)
}

export function treasuryArt(ctx){
  const b=new Batch()
  for(const [x,z,statue,name,h] of [[43.7,-1012.5,clarke,'SIR WILLIAM JOHN CLARKE',2.42],
    [128.1,-1017,burns,'ROBERT BURNS',2.78]]){
    const y=STREET+elevation(x,z),light=statue===clarke
    b.push(x,y,z)
    for(const [base,top,w,m] of [[-.23,.21,3,light?trim:rock],[.21,.42,2.52,light?marble:granite],
      [.42,.63,2.05,light?trim:rock],[.63,.77,1.84,light?marble:granite],
      [.77,h-.25,1.64,light?marble:granite],[h-.25,h-.15,1.76,light?trim:rock],[h-.15,h,1.87,light?marble:granite]]){
      b.box(0,(base+top)/2,0,w,top-base,w,m)
      ctx.solid(x,y+(base+top)/2,z,w,top-base,w,{tag:'monument'})
    }
    lettering(b,name,0,1.63,.83,light?.078:.133,dark)
    lettering(b,light?'VICTORIAS TRIBUTE':'1759   1796',0,1.27,.83,.077,dark)
    statue(b)
    ctx.solid(x,y+(h+5.2)/2,z,.87,5.2-h,.75,{tag:'monument'})
    b.pop()
  }
  const x=202.9,z=-1009.6,y=STREET+elevation(x,z)
  b.rod([x,y-.05,z],[x,y+1.16,z],.23,rock,8,.18)
  b.sphere(x,y+1.16,z,.18,.08,.18,granite,8,4)
  b.rod([x-.27,y+.95,z],[x+.27,y+.95,z],.036,dark,7)
  b.build(ctx,{name:'Spring Street garden memorials'})
}
