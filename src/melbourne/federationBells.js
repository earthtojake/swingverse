// City outdoor artworks 1517305. The inventory locates the group,
// not each pole. Leave two crossing aisles on the surveyed pavement.
import {Batch,STREET} from '../island/water/kit.js'

const bronze={kind:'iron',color:0xb07842},rim={kind:'zinc',color:0xedbc78}
const shade={kind:'iron',color:0x5c4037},steel={kind:'iron',color:0x48434a}
const stone={kind:'stone',color:0x999088}
export const bells=[]
for(const [row,z] of [-796.5,-798.9,-801.2,-805.4,-808,-810.8].entries()){
  for(const i of [-4,-3,-2,-1,1,2,3,4]){
    if(i===-4&&row>1||i===4&&row!==5)continue
    const x=557.4+2.28*i+(row%2?.24:0)
    const k=bells.length*17%39
    const r=k===0?1.4:.18+.68*(1-k/38)**2
    bells.push([x,z,2+4*(k*11%39)/38,r])
  }
}

export function federationBells(ctx){
  const b=new Batch()
  for(const [x,z,h,r] of bells){
    const depth=r*1.8/1.4,n=ctx.low?8:r>.6?20:12
    b.push(x,STREET,z)
    b.rod([0,.04,0],[0,.15,0],.34,stone,8)
    b.rod([0,.15,0],[0,h,0],.105,steel,8,.086)
    b.rod([0,h-.18,0],[0,h,0],.14,bronze,8)
    // A hollow cast profile with a heavy flared lip and dark inner cup.
    const point=(i,a,y)=>[r*a*Math.cos(2*Math.PI*i/n),h+y*depth,r*a*Math.sin(2*Math.PI*i/n)]
    const profile=[[.42,0,bronze],[.58,.25,bronze],[.72,.76,bronze],[1,.94,rim],
      [1,1,rim],[.91,1,shade],[.64,.76,shade],[.44,.16,shade],[0,.16,shade]]
    for(let i=0;i<n;i++){
      b.tri([0,h,0],point(i,.42,0),point(i+1,.42,0),shade)
      for(let j=1;j<profile.length;j++){
        const [a,c,m]=profile[j-1],[u,v]=profile[j]
        const p=point(i,a,c),q=point(i+1,a,c),s=point(i,u,v)
        if(u)b.quad(p,s,point(i+1,u,v),q,m)
        else b.tri(p,s,q,m)
      }
    }
    b.pop()
    ctx.solid(x,STREET+h/2,z,.23,h,.23,{r:.115,tag:'bell post',grip:false})
    ctx.solid(x,STREET+h+depth/2,z,2*r,depth,2*r,{r,tag:'bell',grip:true})
  }
  b.build(ctx,{name:'Federation Bells'})
}
