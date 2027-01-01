// Prima Pearl, council structure 815445. Reuse the survey collision strips.
import {surveyTier} from './surveyTier.js'
import {Batch,STREET} from '../island/water/kit.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import survey from './prima.json' with {type:'json'}

export const primaStrip=(x,z,h)=>x>584&&x<659&&z>373&&z<445&&Object.hasOwn(survey,h.toFixed(1))
const glass=[0x372f3c,0x483a45,0x62505a,0x866963,0xa5806d,0xc09778,0xd5ae86]
  .map(color=>({kind:'glass',color}))
const metal={kind:'zinc',color:0xb49377},dark={kind:'iron',color:0x342c33}
const roof={kind:'tar',color:0x544f58},lamp={kind:'light',color:0xffdfae}

function tier(b,base,top,levels,low){
  const plant=top===253.5,tower=top===244.5,mid=(top+base)/2
  surveyTier(b,survey[top.toFixed(1)],top,low?.18:.04,roof,(w,angle,p,i)=>{
    const count=Math.ceil(w/(low?2.9:1.48)),bay=w/count
    for(let j=0;j<count;j++){
      const u=bay*(j+.5)
      // Carry the change in reflection around the two rounded ends.
      const tint=Math.round(3+2*Math.cos(angle-.86)+.75*Math.sin(3*angle+j*.4))
      inset(b,u,mid,0,bay+.006,top-base,plant?dark:glass[tower?tint:1+j%2])
      if(!low||!tower)inset(b,u-bay/2,mid,.024,.062,top-base,tower?glass[1]:metal)
      if(tower){
        // Paired openings repeat below the upper apartments, then
        // give way to much smaller, scattered operable lights.
        const dx=p.x+u*Math.cos(angle)-620,dz=p.y-u*Math.sin(angle)-414
        const along=.84*dx+.54*dz
        const stack=Math.min(Math.abs(along),Math.abs(Math.abs(along)-11))<1.62
        const step=(top-base)/levels
        for(let k=0;k<levels-1;k++){
          const y=base+(k+.49)*step
          if(stack&&k<39)inset(b,u,y,.072,bay*.83,1.43,glass[0])
          else if(!low&&k>=39&&(i*37+j*19+k*13)%29===0)
            inset(b,u,y,.074,Math.min(.73,bay*.67),1.04,glass[0])
        }
      }
      if(base===0&&w>4){
        inset(b,u,2.85,.062,bay-.075,5.7,glass[0])
        b.box(u-bay/2,2.82,.11,.1,5.8,.25,metal)
        if(!low)inset(b,u,4.72,.09,bay,.055,lamp)
      }
    }
    for(let j=1;j<=levels;j++){
      const y=base+j*(top-base)/levels
      if(low&&tower&&j%2&&j!==levels)continue
      const belt=tower&&(j===levels)
      const h=plant?.21:belt?.83:tower?.095:.47
      inset(b,w/2,y-h/2,.047,w,h,belt||plant?metal:dark)
      if(!low&&!tower&&!plant&&y>6)
        for(let k=1;k<5;k++)inset(b,w/2,y-h-k*.33,.07,w,.095,metal)
    }
  })
}

export function prima(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  tier(b,0,36.5,10,ctx.low)
  tier(b,36.5,43,2,ctx.low)
  tier(b,43,244.5,61,ctx.low)
  tier(b,244.5,253.5,12,ctx.low)
  b.push(612.83,0,434.23,-.6032)
  b.box(0,4.14,.72,10.2,.31,1.63,metal)
  b.box(0,3.44,.19,9.72,1.07,.21,dark)
  lettering(b,'PRIMA PEARL',0,3.43,.32,.59,lamp,1.04)
  for(let i=-3;i<=3;i++)b.box(i*1.42,1.46,.24,.11,2.92,.26,metal)
  b.pop()
  b.pop()
  b.build(ctx,{name:'Prima Pearl'})
}
