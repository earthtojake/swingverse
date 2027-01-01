import {Batch,STREET,rng,planks} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'
import {elevation,pave} from './grade.js'

const bluestone={kind:'stone',color:0x565969},trim={kind:'stone',color:0x878793}
const steel={kind:'zinc',color:0xd8e2e7},bronze={kind:'iron',color:0x475247}
const water={kind:'glass',color:0x438898},patina={kind:'iron',color:0x68735e}

function coles(ctx,b){
  const x=-389.3,z=-1088.91,y=STREET+elevation(x,z)+.55
  // Steps disappear into the uphill side. The basin stays horizontal.
  for(let i=0;i<=9;i++){
    const r=6.12+i*.36,h=y-.15*i
    b.rod([x,h-.17,z],[x,h,z],r,i%2?trim:bluestone,64)
    ctx.solid(x,h-.085,z,2*r,.17,2*r,{r,grip:false})
  }
  const flow=new Batch(),streams=[],random=rng(1981)
  // Leave one side open towards the diagonal path to the crossing.
  const corner=(i,r,h)=>{
    const a=-2.27+(i+.5)*Math.PI/4
    return [x+Math.sin(a)*r,y+h,z+Math.cos(a)*r]
  }
  for(let i=0;i<8;i++){
    const p=(r,h)=>corner(i,r,h),q=(r,h)=>corner(i+1,r,h)
    const [u,,v]=p(4.9,0)
    b.rod(p(4.9,0),p(4.9,3.3),.095,steel,10)
    b.rod(p(4.9,0),p(4.9,.18),.17,trim,8)
    ctx.solid(u,y+1.68,v,.24,3.36,.24,{r:.12})
    b.beam(p(2.6,.012),p(6.1,.012),.045,.022,trim)
    if(i===7)continue
    b.quad(p(3.26,.037),q(3.26,.037),q(5.52,.037),p(5.52,.037),water)
    for(const r of [3.28,5.51])b.beam(p(r,.045),q(r,.045),.14,.09,trim)
    b.rod(p(4.9,3.3),q(4.9,3.3),.1,steel,10)
    b.rod(p(4.9,3.3),p(3.91,3.3),.068,steel,8)
    b.rod(p(3.91,3.3),q(3.91,3.3),.065,steel,8)
    const [a,,c]=q(4.9,0),yaw=Math.atan2(v-c,a-u)
    ctx.solid((u+a)/2,y+3.3,(v+c)/2,Math.hypot(a-u,c-v),.2,.2,{yaw})
    const n=ctx.low?18:40
    for(let j=0;j<n;j++){
      const r=j%2?3.91:4.9,t=(j+.5)/n
      const [ax,,az]=p(r,0),[bx,,bz]=q(r,0)
      const px=ax+(bx-ax)*t,pz=az+(bz-az)*t
      if(j%4===0){
        b.sphere(px,y+.06,pz,.23,.048,.23,0xc4eeef,6,3)
        b.sphere(px,y+.091,pz,.097,.042,.097,{kind:'light',color:i%2?0x72ceff:0xaea5ff,glow:-1},5,3)
      }
      // Break each jet into uneven falling ribbons. They lengthen as
      // the water accelerates, with small lateral offsets in the spray.
      const count=ctx.low?4:6,phase=random(),speed=1.22+random()*.08
      for(let k=0;k<count;k++){
        const w=(ctx.low?.015:.008)*(.42+random()),dx=(bx-ax)*w,dz=(bz-az)*w
        const sx=px+.052*(random()-.5),sz=pz+.052*(random()-.5)
        const tint=[0xb4e8f6,0xf5ffff,0x87c5df,0xd2f4fe][Math.floor(random()*4)]
        flow.quad([sx-dx,y,sz-dz],[sx+dx,y,sz+dz],[px+dx*.65,y+3.3,pz+dz*.65],
          [px-dx*.65,y+3.3,pz-dz*.65],tint)
        streams.push([phase+k/count,speed,(.42+random()*.58)/count])
      }
    }
  }
  b.rod(corner(7,4.9,3.3),corner(7,3.91,3.3),.068,steel,8)
  const mesh=flow.build(ctx,{name:'Coles Fountain curtain',dynamic:true,transparent:true,opacity:.74})
  const pos=mesh.geometry.attributes.position
  mesh.geometry.computeBoundingSphere()
  const center=mesh.geometry.boundingSphere.center
  ctx.tick(t=>{
    const camera=ctx.camera?.position
    mesh.visible=!camera||camera.distanceTo(center)<(ctx.low?65:125)
    if(!mesh.visible)return
    for(let i=0;i<streams.length;i++){
      const [phase,speed,length]=streams[i],u=phase+t*speed,f=u-Math.floor(u)
      const top=y+3.24-3.18*f*f,bottom=Math.max(y+.06,y+3.24-3.18*(f+length)**2)
      pos.setY(i*4,bottom)
      pos.setY(i*4+1,bottom)
      pos.setY(i*4+2,top)
      pos.setY(i*4+3,top)
    }
    pos.needsUpdate=true
  })
}

// City footway 1467004. The long edge meets the path past Coles Fountain.
// Interpolate in the survey quadrilateral before splitting at grade cells.
function memorialPaving(b){
  const dark={kind:'stone',color:0x373c4f},silver={kind:'stone',color:0xb4ada2}
  function point(u,v,h){
    const x=-359.7+2.5*u-v*(1.4-.1*u),z=-1094.2+4.3*u+.7*v
    return [x,STREET+h,z]
  }
  const slab=(u,w,v,d,h,m)=>pave(b,[point(u,v,h),point(u+w,v,h),point(u+w,v+d,h),point(u,v+d,h)].reverse(),m)
  slab(0,1,0,1,.068,dark)
  for(let i=0;i<10;i++){
    const u=i/10
    slab(u+.003,.094,.016,.927,.073,i%2?bluestone:trim)
    slab(u+.003,.094,.564,.379,.078,dark)
    // A simplified diamond border. The figurative etching is omitted.
    for(const [a,r,h,m] of [[.044,.16,.083,silver],[.03,.107,.088,bluestone]]){
      const c=u+.05
      pave(b,[point(c-a,.75,h),point(c,.75-r,h),point(c+a,.75,h),point(c,.75+r,h)].reverse(),m)
    }
  }
  slab(0,1,.95,.042,.078,silver)
}

function nicholls(ctx,b){
  memorialPaving(b)
  const x=-358.21,z=-1092.45,y=STREET+elevation(x,z),yaw=-1.15
  b.push(x,y,z,yaw)
  b.box(0,.03,0,3.68,.48,2.74,bluestone)
  b.box(0,.53,0,2.62,.54,1.56,bluestone)
  b.box(0,.815,0,2.71,.05,1.64,trim)
  lettering(b,'SIR DOUG AND LADY GLADYS',0,.615,.797,.102,trim)
  lettering(b,'NICHOLLS',0,.432,.797,.15,trim)
  for(const s of [-1,1]){
    const dress=s>0
    b.push(s*.51,.84,dress?-.19:.15,-s*.15)
    for(const side of [-1,1]){
      const stride=dress?.06:side*.23
      b.box(side*.122,.058,stride+.056,.143,.116,.27,bronze)
      b.rod([side*.122,.088,stride],[side*.105,.94,0],.069,bronze,8,.123)
      b.rod([side*.205,1.37,0],[side*.296,1.08,.047],.092,bronze,7,.078)
      const hand=[side*(dress?.115:.219),dress?.93:1.17,.31]
      b.rod([side*.296,1.08,.047],hand,.075,bronze,7,.053)
      b.sphere(...hand,.063,.086,.07,patina,6,4)
    }
    if(dress)b.rod([0,.29,0],[0,1,0],.299,bronze,12,.181)
    b.rod([0,.77,0],[0,1.41,0],.244,bronze,10,.233)
    b.rod([0,1.39,0],[0,1.56,0],.087,patina)
    b.sphere(0,1.633,.02,.145,.185,.153,patina)
    b.sphere(0,1.72,-.021,.16,.14,.158,bronze)
    b.sphere(0,1.622,.164,.028,.04,.04,patina,6,4)
    for(const side of [-1,1])b.beam([side*.133,1.415,.18],[0,1.127,.241],.048,.026,patina)
    b.pop()
  }
  b.pop()
  ctx.solid(x,y+.03,z,3.68,.48,2.74,{yaw})
  ctx.solid(x,y+.555,z,2.71,.57,1.64,{yaw})
  ctx.solid(x,y+1.77,z,1.64,1.86,.92,{yaw})
}

export function parliamentGardens(ctx){
  const b=new Batch()
  // Small rectangular pads on the two long surveyed garden walks.
  for(const [x,z,yaw] of [[-360.2,-1060.4,.2],[-367.05,-1080.9,.48],
    [-372,-1090.2,.48],[-377.05,-1102.1,.31],[-408.5,-1061.4,1.09],[-415.45,-1065,1.09]]){
    const h=STREET+elevation(x,z)
    b.push(x,h,z,yaw)
    for(const s of [-1,1]){
      b.box(0,.21,.76*s,.49,.56,.1,bronze)
      b.box(-.25,.71,.76*s,.056,.52,.08,bronze)
      b.box(0,.71,.76*s,.54,.055,.06,bronze)
    }
    for(let i=-1;i<=1;i++){
      b.box(.17*i,.51,0,.15,.077,1.97,planks)
      b.box(-.23,.801+.133*i,0,.084,.113,1.97,planks)
    }
    b.pop()
    ctx.solid(x,h+.49,z,.59,.98,1.97,{tag:'bench',yaw})
  }
  coles(ctx,b)
  nicholls(ctx,b)
  b.build(ctx,{name:'Parliament Gardens'})
}
