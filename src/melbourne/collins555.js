// North tower, 555 Collins Street. City structure 900142.
// The recessed entrance faces Collins, between the lower stone wings.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering,slash} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import tiers from './collins555.json' with {type:'json'}

const heights=new Set(tiers.map(([h])=>h))
export const strip555=(x,z,h)=>x>14&&x<66&&z>645&&z<695&&heights.has(h)
const stone={kind:'stone',color:0xe0d3bd},bronze={kind:'iron',color:0x725341}
const silver={kind:'zinc',color:0xb1bbc8},coal={kind:'iron',color:0x252934}
const halo={kind:'light',color:0xffd690},amber={kind:'glass',color:0x94572e}
const panes=[0x203449,0x345373,0x547899,0x7295b1,0x94abba].map(color=>({kind:'glass',color}))
const lobby=14.4

// Retain each strip above the lobby. Trim the first 6 m of
// frontage in plan, then add the two wings separately in their own frame.
export function shell555(ctx,x,z,w,d,h,yaw){
  ctx.solid(x,STREET+(h+lobby)/2,z,w,h-lobby,d,{yaw})
  if(h!==40.6)return
  const cut=Math.max(0,21.6-(z-645.7)*.0227-(x-w/2))
  if(cut<w)ctx.solid(x+cut/2,STREET+lobby/2,z,w-cut,lobby,d,{yaw})
}

function stoneBays(b,width,n){
  const dx=width/n
  inset(b,width/2,7,0,width,14,bronze)
  for(let j=0;j<3;j++){
    const y=2.28+j*4.52
    for(let i=0;i<n;i++){
      const x=dx*(i+.5)
      inset(b,x,y,.05,dx-.38,3.84,i%4===0?amber:panes[j?1:0])
      b.box(x-dx/2,y,.21,.36,4.55,.56,stone)
      inset(b,x,y,.09,.07,3.82,bronze)
    }
    b.box(width/2,y+2.12,.22,width,.55,.6,stone)
  }
  b.box(width,6.86,.22,.38,13.72,.58,stone)
}

function entrance(ctx,b){
  const yaw=-Math.PI/2-.02265,s=Math.sin(yaw),c=Math.cos(yaw)
  b.push(15.58,0,645.7,yaw)
  for(const [a,width] of [[0,20.5],[28.5,19.17]]){
    const x=a+width/2
    ctx.solid(15.58+x*c-3.1*s,STREET+lobby/2,645.7-x*s-3.1*c,width,lobby,6.2,{yaw})
    b.push(a,0,0)
    stoneBays(b,width,7)
    b.pop()
    const left=a===0
    b.push(left?width:a,0,left?0:-6,left?Math.PI/2:-Math.PI/2)
    stoneBays(b,6,2)
    b.pop()
  }
  b.box(24.5,7.15,-6.06,8.2,14.3,.2,panes[0])
  for(let j=0;j<3;j++){
    for(let i=0;i<8;i++)inset(b,21+i,2.2+j*4.35,-5.94,.91,4.18,amber)
    b.box(24.5,4.28+j*4.35,-5.85,8,.17,.24,bronze)
  }
  for(let i=0;i<=8;i++)b.box(20.5+i,7,-5.81,.08,14,.17,bronze)
  b.box(24.5,14.04,-2.9,8,.76,6.3,coal)
  for(const x of [21,28])b.box(x,13.63,-3,.1,.08,5.6,halo)
  b.box(24.5,4.83,-2.86,8,.21,6.45,bronze)
  ctx.solid(15.58+24.5*c-2.86*s,STREET+4.83,645.7-24.5*s-2.86*c,8,.21,6.45,{yaw})
  lettering(b,'COLLINS ST',25.51,5.44,.32,.59,halo)
  for(const x of [21.24,21.78,22.32]){
    const path=[[.2,.3],[-.2,.3],[-.2,.03],[.2,.03],[.2,-.3],[-.2,-.3]]
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],[r,k]=path[i]
      slash(b,x+u,5.44+v,x+r,5.44+k,.32,.08,halo)
    }
  }
  b.pop()
}

function curtain(b,w,base,h,low){
  const mid=(base+h)/2,tall=h-base
  inset(b,w/2,mid,0,w,tall,coal)
  if(h===144.8){
    for(let j=1;j<12;j++)inset(b,w/2,base+j*.86,.035,w,.18,silver)
    return
  }
  const n=Math.max(1,Math.round(w/1.58)),dx=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*dx
    inset(b,x,mid,.029,Math.max(.04,dx-.055),tall,panes[2+(i%3===1?1:0)])
    if(w>2&&(!low||i%2===0)){
      if(h<=50.5)b.box(x-dx/2,mid,.21,.115,tall,.51,silver)
      else inset(b,x-dx/2,mid,.075,.088,tall,silver)
    }
  }
  const rows=Math.round(tall/4.03)
  for(let j=0;j<rows;j++){
    const y=base+j*tall/rows
    inset(b,w/2,y+.095,.09,w,.19,coal)
    if(h<=50.5)inset(b,w/2,y+.26,.1,w,.18,bronze)
    else if(!low)inset(b,w/2,y+.26,.095,w,.08,silver)
  }
}

export function collins555(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  for(const [h,base,ring] of tiers){
    surveyTier(b,ring,h,.045,coal,(w,angle,p)=>{
      if(!base){
        if(!(p.x<16&&w>45)){
          if(w>6)stoneBays(b,w,Math.ceil(w/3))
          else inset(b,w/2,7,0,w,14,stone)
        }
        inset(b,w/2,14,0,w,.82,coal)
      }
      curtain(b,w,base||lobby,h,ctx.low)
    })
  }
  // Keep the roof intakes flush with the surveyed grip and landing plane.
  for(const [x,z] of [[32,662],[33,676],[49,662],[52,677]]){
    b.push(x,144.8,z,-.023)
    b.box(0,0,0,8,.024,10,silver)
    for(const u of [-1.86,1.86])for(const v of [-2.32,2.32]){
      b.rod([u,.013,v],[u,.023,v],1.68,coal,12)
      if(!ctx.low)for(let j=-4;j<=4;j++){
        const d=j*.34
        b.box(u,.027,v+d,2*Math.sqrt(2.66-d*d),.008,.075,silver)
      }
    }
    b.pop()
  }
  entrance(ctx,b)
  b.pop()
  b.build(ctx,{name:'555 Collins Street'})
}
