import {Batch,STREET} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'
import {elevation} from './grade.js'

const basalt={kind:'stone',color:0x565966},edge={kind:'stone',color:0x888995}
const bronze={kind:'iron',color:0x42544c},patina={kind:'iron',color:0x657666}
const granite={kind:'stone',color:0xb4a79e},sandstone={kind:'stone',color:0xd9bc96}
const tau=2*Math.PI

function fountain(ctx,b){
  const x=-97.21,z=-1027.11,y=STREET+elevation(x,z)
  b.push(x,y,z)
  const disc=(a,c,r,s,m=basalt)=>b.rod([0,a,0],[0,c,0],r,m,ctx.low?24:48,s)
  disc(0,.18,6.2,6.18,edge)
  disc(.18,.55,6,5.95)
  disc(.55,.68,6.03,6,edge)
  disc(.68,.71,5.58,5.58,0x487f84)
  disc(.71,1.12,1.92,1.58)
  disc(1.12,1.31,1.64,1.64,edge)
  disc(1.31,2.52,.84,.5)
  disc(2.52,3.09,.59,1.88)
  disc(3.09,3.24,1.92,1.92,edge)
  disc(3.24,3.27,1.74,1.74,0x5c999e)
  disc(3.27,3.59,.59,.4)
  // Stone finial above the upper bowl.
  b.sphere(0,4.19,0,.25,.37,.19,edge)
  b.sphere(0,4.68,.04,.18,.2,.18,edge)
  for(const s of [-1,1]){
    b.rod([s*.16,3.57,s*.09],[s*.1,4,0],.084,edge,6,.12)
    b.rod([s*.2,4.32,0],[s*.05,4.94,.14],.07,edge,6,.05)
  }
  const spray=new Batch(),jets=[]
  for(let i=0;i<16;i++){
    const a=i*tau/16
    b.push(0,0,0,a)
    b.rod([0,2.55,.56],[0,3.07,1.77],.09,edge,5,.16)
    if(i%2===0){
      const bird=i%4===0
      b.sphere(0,1.56,1.15,.28,.32,.53,edge,8,5)
      b.rod([0,1.58,1.42],[0,1.99,1.59],bird?.09:.21,edge,7,.13)
      b.sphere(0,2,1.61,.155,.15,.19,edge)
      b.rod([0,2,1.68],[0,2,1.94],.094,basalt,6,.038)
      for(const s of [-1,1])b.rod([s*.19,1.56,1.31],[s*.33,bird?2.07:1.7,.75],.15,basalt,6,.035)
    }
    b.pop()
    if(i%2)continue
    // A ribbon along each ballistic jet. Recycle the brighter flecks below.
    for(const top of [false,true]){
      const sin=Math.sin(a),cos=Math.cos(a)
      const point=(u,s,out,index)=>{
        // The quadratic term is half gravity times flight time squared.
        const d=top?.14+u*1.32:1.94+u*2.91
        const h=top?4.94+2.5*u-4.17*u*u:2+2.7*u-3.99*u*u
        const px=d*sin+s*cos,pz=d*cos-s*sin
        if(out)out.setXYZ(index,x+px,y+h,z+pz)
        else return [px,h,pz]
      }
      const n=ctx.low?8:14
      for(let j=0;j<n;j++){
        const u=j/n,v=(j+1)/n
        b.quad(point(u,-.022),point(u,.022),point(v,.022),point(v,-.022),0x8ac8d2)
      }
      const [u,h,v]=point(1,0)
      b.sphere(u,h,v,.24,.058,.24,0xb4dfde,7,3)
      jets.push({point,speed:Math.sqrt(4.905/(top?4.17:3.99))})
      spray.quad(point(0,-.042),point(0,.042),point(.1,.042),point(.1,-.042),0xe5ffff)
    }
  }
  b.pop()
  for(const [a,c,r] of [[0,.71,6],[.71,1.31,1.64],[1.31,2.52,.74],[2.52,3.27,1.92],[3.27,4.94,.34]])
    ctx.solid(x,y+(a+c)/2,z,r*2,c-a,r*2,{r,tag:'fountain'})
  const mesh=spray.build(ctx,{name:'Stanford Fountain spray',dynamic:true})
  const pos=mesh.geometry.attributes.position
  mesh.geometry.translate(x,y,z)
  mesh.geometry.computeBoundingSphere()
  const sphere=mesh.geometry.boundingSphere
  sphere.radius+=5
  ctx.tick(t=>{
    const p=ctx.camera?.position
    mesh.visible=!p||p.distanceTo(sphere.center)<(ctx.low?65:120)
    if(!mesh.visible)return
    for(let i=0;i<jets.length;i++){
      const {point,speed}=jets[i],phase=t*speed+i*.38197
      const u=.91*(phase-Math.floor(phase))
      point(u,-.042,pos,4*i)
      point(u,.042,pos,4*i+1)
      point(u+.09,.042,pos,4*i+2)
      point(u+.09,-.042,pos,4*i+3)
    }
    pos.needsUpdate=true
  })
}

function memorial(ctx,b,x,z,seated){
  const y=STREET+elevation(x,z),base=seated?1.48:3.86,stone=seated?sandstone:granite
  b.push(x,y,z)
  for(const [bottom,top,w] of [[0,.18,3.4],[.18,.36,3.04],[.36,.55,2.63],
    [.55,base-.23,2.1],[base-.23,base-.12,2.36],[base-.12,base,2.22]]){
    b.box(0,(bottom+top)/2,0,w,top-bottom,w,stone)
  }
  if(!seated)for(let i=0;i<4;i++){
    b.push(0,0,0,i*tau/4)
    b.box(0,1.65,1.07,1.72,1.49,.07,bronze)
    for(let j=-3;j<=3;j++)b.sphere(j*.21,1.58,1.11,.11,.36+.11*Math.cos(j),.058,patina,5,4)
    b.pop()
  }
  lettering(b,seated?'ADAM LINDSAY':'GENERAL',0,base-.47,1.064,.155,bronze)
  lettering(b,'GORDON',0,base-.72,1.064,.21,bronze)
  b.push(0,base,0)
  b.box(0,.045,0,1.57,.09,1.65,bronze)
  const hip=seated?.81:1.51
  if(seated){
    b.box(0,.68,-.24,1,.12,.92,bronze)
    b.box(0,1.11,-.66,1,.93,.1,bronze)
  }
  b.rod([0,hip,-.16],[0,hip+.82,0],.37,bronze,9,.425)
  b.rod([0,hip+.8,0],[0,hip+1.11,.05],.155,bronze)
  b.sphere(0,hip+1.2,.08,.216,.291,.237,patina)
  b.sphere(0,hip+1.34,.025,.238,.19,.245,bronze)
  b.sphere(0,hip+1.17,.305,.047,.072,.056,patina,5,4)
  for(const s of [-1,1]){
    if(seated)for(const v of [-.6,.12])b.box(.4*s,.36,v,.08,.66,.08,bronze)
    const foot=[s*.31,.24,seated?.59:s*.21],knee=[s*.27,.79,seated?.55:s*.13]
    b.box(foot[0],.17,foot[2]+.1,.27,.18,.49,bronze)
    b.rod(foot,knee,.11,bronze,7,.154)
    b.rod(knee,[s*.18,hip,-.16],.151,bronze,7,.21)
    const elbow=[s*.48,hip+.31,.08],hand=[s*.23,hip+(seated?.22:s<0?1.06:.64),.42]
    b.rod([s*.32,hip+.74,0],elbow,.177,bronze,7,.133)
    b.rod(elbow,hand,.13,bronze,7,.096)
    b.sphere(...hand,.094,.124,.105,patina,6,4)
  }
  if(seated)b.box(0,1,.44,.64,.07,.46,patina)
  else b.rod([.37,.1,.48],[.23,2.19,.42],.033,bronze,6)
  b.pop()
  b.pop()
  ctx.solid(x,y+.18,z,3.4,.36,3.4,{})
  ctx.solid(x,y+(base+.36)/2,z,2.36,base-.36,2.36,{})
  ctx.solid(x,y+base+(hip+1.53)/2,z,1.1,hip+1.53,1.22,{})
}

export function gordonReserve(ctx){
  const b=new Batch()
  fountain(ctx,b)
  memorial(ctx,b,-110.91,-1012.37,true)
  memorial(ctx,b,-67.16,-1015,false)
  b.build(ctx,{name:'Gordon Reserve'})
}
