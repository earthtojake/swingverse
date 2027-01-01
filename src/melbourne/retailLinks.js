// The 2018 City surface includes two crossings omitted from the building
// footprints. Heights here are AHD so each roof stays level across the street.
import {Batch,STREET} from '../island/water/kit.js'
import {both,milk} from '../world/bridge/landing/relief.js'

const steel={kind:'zinc',color:0xbcc9cf},enamel={kind:'paint',color:0xe4e3db}
const frame={kind:'iron',color:0x293846},liner={kind:'iron',color:0x535e68}
const glass=[0x346173,0x386b77,0x4a7c8a,0x335666].map(color=>({kind:'glass',color}))
const datum=STREET-10

// The short gallery has bowed ends. The longer Emporium link has two
// straight curtain walls. Keep the soffit above both footways and all lanes.
function gallery(ctx,b,x,z,w,d,lo,hi,n,bow){
  const step=w/n,mid=(lo+hi)/2
  const edge=i=>d/2+bow*(1-(2*i/n-1)**2)
  b.push(x,0,z)
  const lid=bow?0:.12
  b.box(0,mid-lid/2,0,w,hi-lo-lid,d-.05,liner)
  const body=(u,length,depth)=>ctx.solid(x+u,datum+mid,z,length,hi-lo,depth,{tag:'bridge'})
  if(!bow){
    body(0,w,d)
    // Cap the recess between the floor and the two glazing lines.
    b.box(0,lo-.015,0,w,.03,d,frame)
  }
  for(let i=0;i<n;i++){
    const a=i*step-w/2,c=a+step,p=edge(i),q=edge(i+1)
    if(bow)body((a+c)/2,step,p+q)
    for(const s of both){
      // The winding of each panel faces its own street approach.
      const left=(y,out=0)=>[s*a,y,s*(p+out)],right=(y,out=0)=>[s*c,y,s*(q+out)]
      const panel=(l,r,out,style)=>b.quad(left(l,out),right(l,out),right(r,out),left(r,out),style)
      panel(lo,hi,0,glass[(i+1)%4])
      panel(lo,lo+.64,.06,frame)
      panel(mid-.35,mid+.35,.04,liner)
      panel(hi-.49,hi,.055,steel)
      b.beam(left(lo,.07),left(hi,.07),.115,.13,steel)
      for(const y of [lo+.64,mid+.35,hi-.48])
        b.beam(left(y,.085),right(y,.085),.12,.12,enamel)
      if(!ctx.low)for(const y of [mid-1.15,hi-1.27])panel(y,y+.07,.03,frame)
      if(bow){
        for(const y of [hi,lo]){
          const quad=[left(y),right(y),[s*c,y,s*(d/2-.03)],[s*a,y,s*(d/2-.03)]]
          b.quad(...(y===hi?quad:quad.reverse()),liner)
        }
      }else if(i%3===0){
        const y=i%2?hi-.5:lo+.62,t=i%2?lo+.62:hi-.5
        b.beam(left(y,.13),[s*(a+step*3),t,s*(p+.13)],.25,.18,steel)
      }
    }
    if(i%2===0)b.box(a,lo-.06,0,.22,.12,d,frame)
  }
  for(const s of both){
    b.box(s*w*.31,lo-.07,0,.41,.13,d-.56,frame)
    b.box(s*w*.31,lo-.14,0,.14,.035,d-.82,milk)
  }
  b.pop()
}

// Cross-sections through the glazed barrels and the high central skylight.
// The same points drive the landing slopes and the visible roof.
function central(ctx,b){
  const x=-580.75,w=11.6,base=29.8
  gallery(ctx,b,x,-187.5,w,30.4,21.8,base,8,1.05)
  b.push(x,0,0)
  const roof=(profile,style)=>{
    for(let i=1;i<profile.length;i++){
      const [a,h]=profile[i-1],[c,k]=profile[i],mid=(h+k)/2
      const sheet=u=>[u,h,a],end=u=>[u,k,c]
      const l=-w/2,r=w/2
      b.quad(sheet(l),end(l),end(r),sheet(r),style)
      for(const s of both){
        const u=s*r
        const side=(p,q)=>b.tri([u,base,a],s>0?p:q,s>0?q:p,steel)
        if(h>base)side(sheet(u),end(u))
        if(k>base)side(end(u),[u,base,c])
      }
      for(let j=0;j<=8;j+=ctx.low?2:1)
        b.beam(sheet(l+j*w/8),end(l+j*w/8),.105,.105,enamel)
      b.beam(end(l),end(r),.095,.095,steel)
      const height=Math.max(h,k)-base+.1
      ctx.solid(x,datum+mid-height/2,(a+c)/2,w,height,c-a,
        {tag:'bridge',slope:(k-h)/(c-a)})
    }
  }
  const barrel=(z,r,h)=>roof(Array.from({length:9},(_,j)=>{
    const t=j/4-1
    return [z+t*r,base+h*(1-t*t)]
  }),glass[2])
  barrel(-199.7,2.95,1.86)
  roof([[-194.44,base],[-194.08,34.2],[-189.26,34.2],[-188.9,base]],glass[3])
  barrel(-185.3,3.58,1.11)
  barrel(-175.86,3.13,2.48)
  b.pop()
}

function emporium(ctx,b){
  const x=-464.7,z=-192.25,w=31.8,d=11.9,top=29.15
  gallery(ctx,b,x,z,w,d,19.45,top,18,0)
  b.push(x,top,z)
  b.box(0,-.07,0,w,.14,d,glass[2])
  for(let i=-9;i<=9;i++)b.box(i*w/18,.035,0,i%3?.08:.18,.08,d,steel)
  for(let j=-4;j<=4;j++)b.box(0,.042,j*d/8,w,.085,.095,enamel)
  b.pop()
}

export function retailLinks(ctx){
  const b=new Batch()
  b.push(0,datum,0)
  central(ctx,b)
  emporium(ctx,b)
  b.pop()
  b.build(ctx,{name:'Melbourne Central retail bridges'})
}
