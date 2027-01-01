import {rect,edges,bands,every} from '../island/landmarks/kit.js'
import {ring,inset,slash} from '../world/bridge/landing/relief.js'

const stone={kind:'stone',color:0xe0ba80},dark={kind:'stone',color:0x916449}
const trim={kind:'stone',color:0xffdda1},spire={kind:'stone',color:0x84716b}
const slate={kind:'zinc',color:0x424756},glass={kind:'glass',color:0x20374d}

function lancet(b,x,y,w,h){
  const r=w/2,t=y+h-w
  inset(b,x,(t+y)/2,.09,w,t-y,glass)
  b.tri([x-r,t,.09],[x+r,t,.09],[x,y+h,.09],glass)
  for(const s of [-1,1]){
    slash(b,x+s*r,y,x+s*r,t,.14,.19,trim)
    slash(b,x+s*r,t,x,y+h,.14,.22,trim)
  }
  inset(b,x,y+h*.39,.17,.12,h*.78,stone)
  inset(b,x,y,.16,w+.64,.32,trim)
  ring(b,x,t,.18,w*.19,w*.12,trim,10)
}

function belfry(b,block,solid,x,z,w,base,tip){
  const half=w/2,h=tip-base
  block(x,base/2,z,w,base,w,stone)
  const rim=rect(x,z,half,half)
  bands(b,rim,every(1,base-1,3.4),dark,{h:.34,d:.075})
  bands(b,rim,[base-9,base-.65,base],trim,{h:.52,d:.52})
  edges(b,rim,b=>{
    for(const s of [-1,1]){
      lancet(b,s*w*.19,base-8.6,w*.26,7.1)
      b.box(s*(half-.42),base/2,.24,.88,base,.75,trim)
    }
  })
  b.rod([x,base,z],[x,tip-1,z],half,spire,8,.17)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,u=Math.sin(a),v=Math.cos(a)
    b.rod([x+half*u,base,z+half*v],[x,tip,z],.145,trim,5,.045)
    if(i%2){
      const p=x+Math.sign(u)*(half-.54),q=z+Math.sign(v)*(half-.54)
      b.box(p,base+1.2,q,1.3,2.8,1.3,stone)
      b.rod([p,base+2.6,q],[p,base+7,q],1.12,spire,5,.05)
    }
  }
  for(let i=0;i<10;i++){
    const r=half*(.97-i*.1)
    solid(x,base+h*(i+.5)/10,z,2*r,h/10,2*r,0,r)
  }
  b.box(x,tip-.4,z,.21,2.2,.21,trim)
  b.box(x,tip,z,.2,.18,1.6,trim)
}

function nave(b,block,solid,x,z,length,width,h,rise,yaw){
  block(x,h/2,z,length,h,width,stone,yaw)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  b.push(x,0,z,yaw)
  const a=length/2,d=width/2
  bands(b,rect(0,0,a,d),every(.2,h,2.3),dark,{h:.37,d:.055})
  for(const sign of [-1,1]){
    b.quad([-a,h,sign*d],[a,h,sign*d],[a,h+rise,0],[-a,h+rise,0],slate)
    b.tri([a*sign,h,-d],[a*sign,h,d],[a*sign,h+rise,0],stone)
    b.push(0,0,sign*d,sign===1?0:Math.PI)
    const bays=Math.round(length/6.8)
    for(let i=0;i<bays;i++){
      const u=-a+(i+.5)*length/bays
      lancet(b,u,h-9,3.2,7.8)
      b.box(u-3,h/2,.26,.85,h+.6,1,stone)
      b.rod([u-3,h+.25,.26],[u-3,h+2,.26],.68,dark,4,.04)
    }
    b.pop()
  }
  b.pop()
  for(let i=0;i<6;i++){
    const v=width*(i-2.5)/6,dh=rise*(1-Math.abs(v)/d)
    solid(x+v*s,h+dh/2,z+v*c,length,dh,width/6,yaw)
  }
}

export function cathedral(b,block,solid){
  nave(b,block,solid,166.8,-336.7,81,13,22,7.6,0)
  nave(b,block,solid,149.2,-336.7,32,13,22,7.6,Math.PI/2)
  for(const s of [-1,1]){
    nave(b,block,solid,168,-336.7+s*9.5,63,6,12.6,2.6,0)
    belfry(b,block,solid,203.15,-336.7+s*9.2,8.65,30,53.6)
  }
  belfry(b,block,solid,149.2,-336.6,13.6,44,93.2)
  b.push(207.35,0,-336.7,Math.PI/2)
  lancet(b,0,.5,7.5,10.5)
  ring(b,0,16,.26,4.2,0,glass,32)
  ring(b,0,16,.28,4.4,3.88,trim,32)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    ring(b,2.96*Math.sin(a),16+2.96*Math.cos(a),.32,.8,.61,stone,12)
    slash(b,0,16,2.3*Math.sin(a),16+2.3*Math.cos(a),.32,.15,trim)
  }
  ring(b,0,16,.35,1,.75,trim,16)
  for(const s of [-1,1])slash(b,s*5,21,0,28,.35,.54,trim)
  b.pop()
}
