// Rialto Regeneration, Woods Bagot. Separate City structure 803943's
// Collins Street podium from the mirrored towers above it.
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering,slash} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import profiles from './rialtoPodium.json' with {type:'json'}

const graphite={kind:'iron',color:0x202934},steel={kind:'zinc',color:0xb5c3c9}
const blue={kind:'glass',color:0x305479},deep={kind:'glass',color:0x1a324b}
const light={kind:'light',color:0xffdfa5},tile={kind:'stone',color:0xa09488}
const roof={kind:'stone',color:0x667681},glow={kind:'glass',color:0x82a7bd}
const levels=new Set(profiles.map(t=>t[0]))

export function podiumContact(ctx,x,z,w,d,h,yaw){
  if(x<15||x>114||z<533||z>616||!levels.has(h))return false
  // The three coincident survey strips span a covered public entrance.
  // Retain the upper two over the head of the passage.
  const passage=x>23&&x<24&&z>593&&z<594&&w<11&&d<=4.25
  if(passage&&h===8.5)return true
  const base=passage?8.5:0
  ctx.solid(x,STREET+(base+h)/2,z,w,h-base,d,{yaw})
  return true
}

function bays(b,w,low){
  const n=Math.round(w/3),dx=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5)*dx
    for(let j=0;j<3;j++){
      const y=8.5+j*5
      inset(b,x,y+2.5,.032,dx-.1,4.89,(i+j)%3?blue:deep)
      // Folded sunshades project beyond the dark vertical glass.
      b.tri([x-dx/2,y,.12],[x+dx/2,y,.12],[x+dx/2,y+5,.94],blue)
      b.tri([x+dx/2,y,.12],[x+dx/2,y+5,.94],[x+dx/2,y+5,.08],graphite)
      b.beam([x-dx/2,y,.12],[x+dx/2,y+5,.94],.08,.09,steel)
      if(!low)inset(b,x,y+2.48,.095,.065,4.94,steel)
    }
  }
  for(let j=0;j<=3;j++)b.box(w/2,8.5+j*5,.48,w,.17,1.04,graphite)
}

function shop(b,w){
  const n=Math.max(1,Math.round(w/2.8))
  for(let i=0;i<n;i++){
    const x=w*(i+.5)/n
    inset(b,x,4.27,.058,w/n-.11,8.2,i%3?deep:blue)
    inset(b,x,2.84,.085,w/n,.07,steel)
    inset(b,x,5.26,.085,w/n,.09,steel)
    if(i%4===1)inset(b,x,5.02,.102,w/n*.68,.063,light)
  }
}

function canopy(b,ctx){
  // A triangulated glazed roof over the open centre. Each pair of
  // opposing diagonals meets on a lower node of the space frame.
  const p=(x,z)=>[x,9.67,z]
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const x=31+i*3,z=569+j*4
    const q=[p(x,z),p(x+3,z),p(x+3,z+4),p(x,z+4)],mid=[x+1.5,8.45,z+2]
    b.quad(q[0],q[3],q[2],q[1],glow)
    for(let k=0;k<4;k++){
      const a=q[k],c=q[(k+1)%4]
      if((i+j+k)%4===0)b.tri(a,mid,c,blue)
      b.beam(a,mid,.12,.12,steel)
      if(k<2||k===2&&j===4||k===3&&i===0)b.beam(a,c,.16,.16,steel)
    }
  }
  ctx.solid(37,STREET+9.07,579,12,1.2,20,{tag:'bridge'})
  for(const z of [573,585]){
    b.rod([40,0,z],[40,6.8,z],.33,steel,10)
    ctx.solid(40,STREET+3.4,z,.66,6.8,.66,{r:.33,tag:'pier'})
    for(const x of [37,43])for(const d of [-4,4])b.rod([40,6.2,z],p(x,z+d),.11,steel,7)
  }
}

export function rialtoPlaza(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  for(const [h,base,r,...holes] of profiles){
    let rim=r,inside=holes
    if(h===8.5){
      // Join the inside and outside contours via a 3.8 m wide opening.
      rim=[...r.slice(0,14),18.74,591.45,28.95,591.45,...holes[0].slice(10),...holes[0].slice(0,10),19.42,595.28,...r.slice(14)]
      inside=[]
    }
    surveyTier(b,rim,h,.05,roof,(w,a,p)=>{
      inset(b,w/2,(h+base)/2,0,w,h-base,graphite)
      if(h===8.5&&w>1.1)shop(b,w)
      if(h===23.5&&w>4&&p.x<33&&p.y<595&&Math.cos(a)<-.98)bays(b,w,ctx.low)
      else if(h>8.5&&w>1.4){
        const n=Math.max(1,Math.round(w/2.08))
        for(let i=0;i<n;i++)inset(b,(i+.5)*w/n,(h+base)/2,.052,w/n-.09,h-base-.27,i%3?blue:deep)
        if(h===23.5)for(let j=1;j<3;j++)inset(b,w/2,base+5*j,.12,w,.23,steel)
      }
      inset(b,w/2,h-.11,.13,w,.2,steel)
    },false,inside)
  }
  b.box(24.1,8.43,593.35,10.4,.14,3.8,graphite)
  for(const z of [591.8,594.9])b.box(24.1,8.34,z,10.4,.06,.105,light)
  b.push(18.56,0,593.31,-Math.PI/2)
  inset(b,0,6.85,0,5.1,1.17,graphite)
  lettering(b,'RIALTO',0,6.85,.07,.72,light)
  b.pop()
  b.box(23.5,.022,593.35,13,.044,3.72,tile)
  for(let i=0;i<10;i++)b.box(17+i*1.35,.047,593.35,.024,.006,3.72,graphite)
  canopy(b,ctx)
  b.pop()
  b.build(ctx,{name:'Rialto plaza'})
}
