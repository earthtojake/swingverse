import {Batch,STREET,ashlar,asphalt,lamp} from '../island/water/kit.js'
import {kPoint,kYaw,kLevel,upper,lower,way,wayPoint,passageWidth} from './kingsProfile.js'

const girder={kind:'iron',color:0x385361},steel={kind:'zinc',color:0x89969c}
const concrete={kind:'stone',color:0xb4ada0},paint={kind:'paint',color:0xfff5d8}
const sides=[-1,1]

export function kingsBridge(ctx){
  const b=new Batch()
  // King Street bends under both rail viaducts before the road rises.
  const entry=[[246,632],[277,628],kPoint(-56)]
  for(let i=1;i<entry.length;i++){
    const [x,z]=entry[i-1],[a,c]=entry[i]
    const edge=(j,s)=>j===2?kPoint(-56,s*9.5):[entry[j][0],entry[j][1]-s*9.5]
    const corner=(j,s)=>{const [u,v]=edge(j,s);return [u,STREET+.075,v]}
    b.quad(corner(i-1,-1),corner(i,-1),corner(i,1),corner(i-1,1),asphalt)
    b.beam([x,STREET+.095,z],[a,STREET+.095,c],.22,.02,paint)
  }
  b.push(365,STREET,634,kYaw)
  function solid(u,y,d,w,h,len,tag,slope=0){
    const [x,z]=kPoint(d,u)
    ctx.solid(x,STREET+y,z,w,h,len,{tag,yaw:kYaw,slope})
  }
  function deck(u,width,spans,side){
    for(let i=1;i<spans.length;i++){
      const [a,h]=spans[i-1],[c,k]=spans[i],length=c-a,mid=(a+c)/2
      const slope=(k-h)/length
      function line(t,y,w,depth,style){
        b.beam([t,h+y,a],[t,k+y,c],w,depth,style)
      }
      function strip(t,w,y,style){
        const l=t-w/2,r=t+w/2
        b.quad([l,h+y,a],[l,k+y,c],[r,k+y,c],[r,h+y,a],style)
      }
      line(u,-.39,width,.83,concrete)
      solid(u,(h+k)/2-.38,mid,width,.84,length+.01,'bridge',slope)
      strip(u,width,.072,asphalt)
      if(side){
        strip(side*18,4,.12,ashlar)
        strip(side*16,.18,.132,paint)
      }else strip(0,.32,.104,paint)
      const lane=side?12.8*side:4.75
      for(const t of side?[lane]:[-lane,lane]){
        for(let j=a+1;j<c-3;j+=7)b.beam([t,kLevel(j,spans)+.1,j],[t,kLevel(j+3,spans)+.1,j+3],.13,.018,paint)
      }
      for(let t=u-width/2+1;t<u+width/2;t+=3.3){
        line(t,-1.02,.27,.67,girder)
        line(t,-1.34,.51,.09,steel)
      }
      for(const s of sides){
        const edge=u+s*(width/2-.18)
        line(edge,-.54,.39,1.21,girder)
        line(edge,-1.14,.5,.13,steel)
        line(edge,.27,.38,.5,concrete)
        for(const y of [.72,1.12])line(edge,y,.095,.11,steel)
        solid(edge,(h+k)/2+.57,mid,.35,1.14,length,'rail',slope)
        const n=Math.ceil(length/2.6)
        for(let j=0;j<n;j++){
          const d=a+j*length/n
          b.box(edge,kLevel(d,spans)+.8,d,.1,.71,.12,steel)
        }
      }
    }
  }
  deck(0,19,upper.filter(([d])=>d<=152),0)
  // Cross-sections share endpoints on bends. Orient the solid along
  // each chord and overlap the ends to cover the outside of each turn.
  for(let i=1;i<way.length;i++){
    const [a,u]=way[i-1],[c,v]=way[i]
    const h=kLevel(a,upper),k=kLevel(c,upper)
    const len=Math.hypot(c-a,v-u),angle=Math.atan2(v-u,c-a)
    const [x,z]=wayPoint((a+c)/2)
    function span(t,y,width,height,style,tag){
      const l=t-width/2,r=t+width/2
      const start=(off,rise)=>[u+off,h+y+rise,a]
      const end=(off,rise)=>[v+off,k+y+rise,c]
      const top=height/2
      b.quad(start(l,top),end(l,top),end(r,top),start(r,top),style)
      if(!height)return
      b.quad(start(r,-top),end(r,-top),end(l,-top),start(l,-top),style)
      b.quad(start(l,-top),end(l,-top),end(l,top),start(l,top),style)
      b.quad(start(r,top),end(r,top),end(r,-top),start(r,-top),style)
      if(tag)ctx.solid(x+t*Math.cos(kYaw),STREET+(h+k)/2+y,z-t*Math.sin(kYaw),
        width*Math.cos(angle),height,len+.6,{tag,yaw:kYaw+angle,slope:(k-h)/len})
    }
    span(0,-.38,19,.84,concrete,'bridge')
    span(0,.072,19,0,asphalt)
    span(0,.104,.32,0,paint)
    for(const s of sides){
      span(9.3*s,.58,.4,1.16,concrete,'rail')
      span(9.3*s,1.18,.45,.08,steel)
      span(8.7*s,-1,.46,.65,girder)
      for(let d=a+1;d<c-3;d+=7){
        const point=j=>[u+(v-u)*(j-a)/(c-a)+s*4.75,kLevel(j,upper)+.1,j]
        b.beam(point(d),point(d+3),.13,.018,paint)
      }
      // Lit portal walls follow the corridor underneath the podium.
      if(a>=183&&c<=290){
        const edge=d=>s*(passageWidth(d)-.2)
        const l=u+edge(a),r=v+edge(c)
        b.beam([l,9,a],[r,9,c],.45,18,concrete)
        const [wx,wz]=kPoint((a+c)/2,(l+r)/2)
        ctx.solid(wx,STREET+9,wz,.45,18,Math.hypot(r-l,c-a),
          {tag:'building',yaw:kYaw+Math.atan2(r-l,c-a)})
        for(const y of [5,15.8])b.beam([l-s*.3,y,a],[r-s*.3,y,c],.24,.2,lamp)
        b.box(u+8*s,17.6,a,1,.2,5,lamp)
      }
    }
  }
  for(const s of sides){
    const approach=lower(s)
    deck(s*14.75,10.5,approach,s)
    // Return the low roads to the surface below the viaduct. Taper
    // into the council road polygon before the terrain begins to rise.
    const foot=approach.at(-1)[0]
    const [join,offset]=way[3]
    for(const [l,r,y,style] of [[9.5,16,.08,asphalt],[16,20,.1,ashlar]]){
      const at=(t,d)=>[d===foot?s*t:offset+s*(t-7),y,d]
      const corners=[at(l,foot),at(l,join),at(r,join),at(r,foot)]
      b.quad(...(s>0?corners:corners.reverse()),style)
    }
    for(const t of [9.7,16])b.beam([s*t,.125,foot],[offset+s*(t-7),.125,join],.14,.02,paint)
    for(let d=-19;d<=131;d+=25){
      const y=kLevel(d,upper)
      b.rod([s*8.9,y,d],[s*8.9,y+7.5,d],.13,steel,7,.086)
      b.beam([s*8.9,y+7.25,d],[s*6,y+8,d],.14,.14,steel)
      b.box(s*5.7,y+8,d,1.24,.19,.48,lamp)
    }
  }
  // Keep both banks clear beneath the end spans. Each transverse cap
  // carries either the elevated road or one of the two lower decks.
  for(const d of [-20,20,60,100,143]){
    for(const s of [0,-1,1]){
      if(s&&d===143)continue
      const y=kLevel(d,s?lower(s):upper)-1.36,u=s*14.75
      const base=d<0||d>120?0:-4.5
      b.box(u,y-.35,d,s?10:18,.7,1.8,concrete)
      for(const t of s?[u]:[-5.4,5.4]){
        b.box(t,(y+base)/2,d,1.75,y-base,1.8,concrete)
        solid(t,(y+base)/2,d,1.75,y-base,1.8,'pier')
      }
    }
  }
  for(const [d,u] of way.slice(1,7)){
    const top=kLevel(d,upper)-1.1
    b.box(u,top,d,17,.68,1.4,concrete)
    b.box(u,top/2,d,1.6,top,1.4,concrete)
    solid(u,top/2,d,1.6,top,1.4,'pier')
  }
  for(const d of [-5,125]){
    for(let i=-3;i<=3;i++){
      const u=i*5,y=kLevel(d,Math.abs(u)<9.5?upper:lower(Math.sign(u)))
      b.box(u,y-1.42,d,2.2,.14,.44,girder)
      b.box(u,y-1.51,d,1.85,.07,.31,lamp)
    }
  }
  b.pop()
  b.build(ctx,{name:'Kings Bridge split decks'})
}
