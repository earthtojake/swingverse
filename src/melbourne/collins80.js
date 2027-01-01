// 80 Collins. The original octagonal tower faces Little Collins.
// On the south tower the lantern projects over the Collins Street roofs.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,slash} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import {elevation} from './grade.js'
import tiers from './collins80.json' with {type:'json'}

export const datum80=elevation(-18,-720)
const heights=new Set(tiers.map(([h])=>h))
export const strip80=(x,z,h)=>x> -111&&x< -18&&z> -746&&z< -697&&heights.has(h)
export const soffit80=tiers.find(([h])=>h===167)[1]

const tar={kind:'tar',color:0x444350},silver={kind:'zinc',color:0xb2b8bb}
const quartz={kind:'stone',color:0xc0a890},rib={kind:'stone',color:0x806e63}
const black={kind:'iron',color:0x242733},white={kind:'light',color:0xffdeb0}
const glass=[0x2c3d51,0x405971,0x6d8293,0x8795a0].map(color=>({kind:'glass',color}))

function north(b,w,base,h,low){
  const mid=(h+base)/2
  inset(b,w/2,mid,0,w,h-base,quartz)
  if(w<4)return
  const n=Math.round(w/1.55)
  const step=(h-base)/43
  inset(b,w/2,mid,.035,w-.46,h-base,glass[0])
  if(!low)for(let i=1;i<n;i++)inset(b,i*w/n,mid,.049,.097,h-base,silver)
  for(let j=0;j<43;j++){
    const y=base+step*j
    inset(b,w/2,y+.64,.067,w,1.28,rib)
    inset(b,w/2,y+1.28,.079,w,.19,quartz)
  }
  for(const x of [.24,w-.24])inset(b,x,mid,.1,.48,h-base,quartz)
}

function lantern(b,w,base,h,low){
  const mid=(base+h)/2,dy=(h-base)/32
  inset(b,w/2,mid,0,w,h-base,glass[1])
  const panes=Math.ceil(w/1.48)
  for(let i=0;i<panes;i++){
    inset(b,(i+.5)*w/panes,mid,.014,w/panes-.074,h-base,glass[1+(i%5===0?1:0)])
  }
  // Alternate the direction of the reflected triangular leaves on each
  // half of the lantern. Keep the fold close to the surveyed grip surface.
  if(w>40&&w<43){
    const dx=w/2,step=(h-base)/12
    for(let row=0;row<12;row++)for(let i=0;i<2;i++){
      const x=i*dx,y=base+step*row
      const a=[x,y,.03],c=[x+dx,y,.03],p=[x+dx*.5,y+step,.28]
      if(row%2){
        a[1]+=step
        c[1]+=step
        p[1]-=step
        b.tri(c,a,p,glass[2])
      }else b.tri(a,c,p,glass[3])
      for(const [k,q] of [a,c].entries()){
        slash(b,q[0],q[1],p[0],p[1],.32,1.37,k===row%2?black:glass[0])
        if(!low)slash(b,q[0],q[1],p[0],p[1],.33,.085,silver)
      }
    }
  }
  for(let j=0;j<32;j++){
    const y=base+dy*j
    inset(b,w/2,y+.47,.302,w,.94,glass[0])
    if(!low)inset(b,w/2,y+.97,.31,w,.085,silver)
  }
  if(!low)for(let i=1;i<panes;i++)inset(b,w*i/panes,mid,.312,.066,h-base,black)
  for(const x of [.23,w-.23])inset(b,x,mid,.34,.46,h-base,black)
  inset(b,w/2,base+.28,.35,w,.56,black)
  inset(b,w/2,base+.07,.36,w,.095,white)
}

function screen(b,w,base,h){
  const mid=(h+base)/2
  inset(b,w/2,mid,0,w,h-base,glass[0])
  const n=Math.ceil(w/1.45)
  for(let i=0;i<n;i++)inset(b,(i+.5)*w/n,mid,.021,w/n-.12,h-base,glass[1+i%2])
  const floors=Math.ceil((h-base)/4.2)
  for(let j=1;j<=floors;j++)inset(b,w/2,base+(h-base)*j/floors-.25,.04,w,.5,black)
}

export function collins80(ctx){
  const b=new Batch()
  b.push(0,STREET+datum80,0)
  for(const [h,base,ring] of tiers){
    surveyTier(b,ring,h,.1,tar,w=>{
      if(h===171.9)north(b,w,base,h,ctx.low)
      else if(h===167)lantern(b,w,base,h,ctx.low)
      else screen(b,w,base||-4,h)
    })
    if(h===167){
      surveyTier(b,ring,base,.1,black,null,true)
      // The back of the tower continues down behind the overhang.
      const core=tiers.find(([top])=>top===189.1)[2]
      surveyTier(b,core,base,.1,black,w=>screen(b,w,17,base))
    }
  }
  b.pop()
  b.build(ctx,{name:'80 Collins'})
}
