// Council bridge 812973, the covered pedestrian crossing west of Spencer.
// Keep its deck, roof and the riverside paths below independently playable.
import {Batch,STREET,lamp} from '../island/water/kit.js'
import {spencerRise,spencerLinks,profile} from './spencer.js'

const frame={kind:'zinc',color:0xb7c6cd},seam={kind:'iron',color:0x465669}
const glass={kind:'glass',color:0x527d96},sky={kind:'glass',color:0x789db1}
const kerb={kind:'stone',color:0x777782},paving={kind:'stone',color:0xb1a295}
const gold={kind:'paint',color:0xe1ac4d}
const yaw=Math.PI/2,sides=[-1,1]
const start=spencerLinks[0][0],end=526.25,centre=885,cover=2.89
const floor=x=>spencerRise(x)+.1

export function spencerWalk(ctx){
  const b=new Batch()
  b.push(0,STREET,centre)
  // Use the same grade changes as the adjacent deck. Positive offsets
  // point downstream, towards the glazed side of the gallery.
  function strip(a,c,z,w,h,t,style,tag){
    const l=floor(a)+h,r=floor(c)+h
    if(style)b.beam([a,l,z],[c,r,z],w,t,style)
    if(tag)ctx.solid((a+c)/2,STREET+(l+r)/2,centre+z,w,t,c-a,
      {yaw,slope:(r-l)/(c-a),tag,grip:tag!=='rail'})
  }
  const knots=[...spencerLinks.flat(),...profile.map(([x])=>x).filter(x=>x>start&&x<end),end]
    .sort((a,c)=>a-c)
  for(let i=1;i<knots.length;i++){
    const a=knots[i-1],c=knots[i]
    const line=(...args)=>strip(a,c,...args)
    line(0,6,-.25,.5,paving,'bridge')
    line(0,5.88,-.52,.09,frame)
    line(0,6.1,cover-.07,.14,glass,'shelter')
    for(const s of sides){
      line(s*2.76,.26,-.74,.41,seam)
      line(s*2.8,.21,cover-.19,.26,frame)
      line(s*2.2,.068,cover-.19,.12,seam)
      line(s*2.2,.066,cover-.26,.035,lamp)
      // Two open bays connect to the road footway through the
      // belvederes. No rail or collision plane crosses these thresholds.
      if(s<0&&spencerLinks.some(([l,r])=>a>=l&&c<=r)){
        line(-5.05,4.13,-.24,.48,paving,'bridge')
        for(const x of [a,c]){
          const y=floor(x)
          b.box(x,y+.52,-5.05,.14,1.04,4.1,frame)
          ctx.solid(x,STREET+y+.52,centre-5.05,.14,1.04,4.1,{tag:'rail',grip:false})
        }
        continue
      }
      line(s*2.9,.2,.13,.26,kerb)
      line(s*2.78,.09,1.12,.081,frame)
      line(s*2.89,.15,.58,1.16,null,'rail')
      // Glazing is opaque in the paint shader. Leave the view band
      // clear between the lower pane and clerestory on the river side.
      if(s>0){
        line(2.88,.07,.66,.77,glass)
        line(2.93,.08,2.47,.5,sky)
        line(2.88,.11,2.21,.08,frame)
      }else for(const h of [.42,.68,.94])line(-2.83,.065,h,.044,frame)
    }
  }

  // Raking portal frames repeat along the crossing. The inset floor
  // lights and the breaks between panels remain visible from the river.
  for(let i=0;i<=30;i++){
    const x=start+(end-start)*i/30,h=floor(x)
    b.push(x,h,0)
    b.box(0,cover-.17,0,.17,.1,6.14,frame)
    b.box(0,cover+.012,0,.11,.036,6.12,seam)
    b.box(0,-.6,0,.23,.26,5.96,frame)
    b.box(0,.004,0,.035,.011,5.9,kerb)
    b.box(0,1.4,2.91,.094,2.8,.11,frame)
    b.beam([0,1.14,2.83],[0,2.77,3.11],.11,.11,frame)
    b.beam([0,-.56,3.08],[0,1.08,2.91],.076,.096,frame)
    if(!spencerLinks.some(([a,c])=>x>=a&&x<c)){
      b.beam([-.03,0,-2.75],[.36,1.98,-2.75],.28,.17,frame)
      b.beam([.36,1.98,-2.75],[.04,2.78,-2.75],.24,.17,frame)
      b.box(0,.034,-2.51,.22,.06,.16,lamp)
    }
    if(i<30&&!ctx.low){
      for(const d of [1,2,3]){
        const y=floor(x+d)-h
        b.box(d,y+cover-.16,0,.052,.055,6,frame)
      }
      b.box(1.92,floor(x+1.92)-h+.006,0,3.84,.012,.04,kerb)
    }
    b.pop()
  }
  // The downriver truss deepens from the middle of the span towards
  // the bearings. Leave the launch and riders clear under the centre.
  const lower=x=>floor(x)-.94-1.3*Math.max(0,1-Math.min(Math.abs(x-447),Math.abs(x-485))/20)**2
  for(const [a,c] of [[start,447],[447,485],[485,end]]){
    const n=ctx.low?12:24
    for(let j=0;j<n;j++){
      const l=a+j*(c-a)/n,r=a+(j+1)*(c-a)/n
      const lo=lower(l),hi=lower(r)
      for(const s of sides){
        const z=2.77*s
        b.beam([l,lo,z],[r,hi,z],.24,.14,seam)
        b.beam([l,lo,z],[r,floor(r)-.54,z],.126,.117,seam)
        if(!ctx.low)b.beam([l,lo,z],[l,floor(l)-.51,z],.095,.095,seam)
      }
      if(j%2===0)b.beam([l,lo,-2.77],[l,lo,2.77],.16,.13,seam)
    }
  }
  for(const x of [447,485]){
    const bearing=floor(x)-2.18
    b.box(x,-1.3,0,2.6,4.95,5.7,kerb)
    ctx.solid(x,STREET-1.25,centre,2.6,5,5.7,{tag:'pier'})
    for(const s of sides){
      b.beam([x,1,s*1.38],[x,bearing,s*2.72],.87,1.4,frame)
      b.box(x,bearing-.17,s*2.66,1.5,.41,.81,seam)
    }
    b.box(x,1.16,0,2.88,.39,6,frame)
    ctx.solid(x,STREET+(1+bearing)/2,centre,1.47,bearing-1,5.9,{tag:'pier'})
  }
  b.box(start,floor(start)+.57,0,.12,1.14,6,frame)
  ctx.solid(start,STREET+floor(start)+.57,centre,.12,1.14,6,{tag:'rail',grip:false})
  // Return to the Exhibition Centre apron below the blade. Match a
  // continuous collision slope to the visible treads at their centres.
  const rise=floor(end),run=16.5,n=Math.ceil(rise/.17)
  for(let i=0;i<n;i++){
    const y=rise*(1-(i+.5)/n),x=end+run*(i+.5)/n
    b.box(x,y-.22,0,run/n,.44,5.7,paving)
    b.box(x+run/(2*n)-.05,y+.008,0,.094,.02,5.65,i===0||i===n-1?gold:kerb)
  }
  ctx.solid(end+run/2,STREET+rise/2-.19,centre,5.7,.38,run,{yaw,slope:-rise/run,tag:'bridge'})
  for(const s of sides){
    const z=s*2.79
    b.beam([end,rise+.09,z],[end+run,.09,z],.2,.67,kerb)
    b.beam([end,rise+1.12,z],[end+run,1.12,z],.13,.11,frame)
    for(let i=0;i<=10;i++)b.box(end+i*run/10,rise*(1-i/10)+.69,z,.08,.88,.08,seam)
    ctx.solid(end+run/2,STREET+rise/2+.55,centre+z,.17,1.1,run,
      {yaw,slope:-rise/run,tag:'rail',grip:false})
  }
  b.pop()
  b.build(ctx,{name:'Spencer Street covered footbridge'})
}
