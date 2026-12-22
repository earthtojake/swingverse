// Queen Victoria Gardens public art. The council building survey locates
// the rotunda roof more precisely than the single artwork point.
import {Batch,rng} from '../world/batch.js'
import {STREET} from '../island/landmarks/kit.js'
import {elevation} from './grade.js'

const cream={kind:'stone',color:0xe7d6ba},white={kind:'stone',color:0xf6e7d3}
const copper={kind:'zinc',color:0x52817a},trim={kind:'zinc',color:0x405b59}
const granite={kind:'stone',color:0x827780},rock={kind:'stone',color:0x585761}
const stream={kind:'glass',color:0x6ba4a1},froth={kind:'glass',color:0xc2dfd5}
const tau=2*Math.PI

export const rotundaStrip=(x,z,h)=>h===10.5&&x>868&&x<871&&z> -478&&z< -475

function rotunda(ctx,b){
  const x=869.4,z=-476.25,y=STREET+elevation(x,z)
  b.push(x,y,z,0)
  function disk(r,a,c,m,tip=r){
    b.rod([0,a,0],[0,c,0],r,m,40,tip)
    ctx.solid(x,y+(a+c)/2,z,2*r,c-a,2*r,{r,grip:a>=6,tag:'monument'})
  }
  disk(5.88,-.44,-.24,granite)
  disk(5.62,-.24,-.09,cream)
  for(let j=0;j<4;j++)disk(5.36-j*.23,.06+(j-1)*.15,.06+j*.15,j%2?cream:white)
  for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12,u=3.94*Math.cos(a),v=3.94*Math.sin(a)
    for(const [h,k,r,s,m] of [[.51,.82,.43,.43,cream],[.82,1.02,.36,.29,white],
      [1.02,5.87,.29,.225,cream],[5.87,6.09,.25,.43,white],[6.09,6.31,.44,.44,cream]])
      b.rod([u,h,v],[u,k,v],r,m,12,s)
    ctx.solid(x+u,y+3.41,z+v,.62,5.8,.62,{r:.31,tag:'monument'})
    if(!ctx.low)for(let j=0;j<10;j++){
      const dx=Math.cos(j*tau/10),dz=Math.sin(j*tau/10)
      b.rod([u+.286*dx,1.06,v+.286*dz],[u+.221*dx,5.84,v+.221*dz],.021,white,4)
    }
  }
  disk(4.4,6.31,6.61,white)
  disk(4.36,6.61,7.27,cream)
  disk(4.73,7.27,7.58,white)
  const profile=[[4.7,7.58],[4.09,8.01],[3.33,8.59],[2.24,9.12],[1.03,9.38],[.47,9.53]]
  for(let i=1;i<profile.length;i++){
    const [r,h]=profile[i-1],[s,k]=profile[i]
    disk(r,h,k,copper,s)
    for(let j=0;j<24;j++){
      const a=j*tau/24,u=Math.cos(a),v=Math.sin(a)
      b.rod([r*u,h,r*v],[s*u,k,s*v],.044,trim,5)
    }
  }
  disk(.47,9.53,9.91,trim,.24)
  disk(.24,9.91,10.5,copper,.035)
  b.pop()
}

// The council's 1973 waterfall sits uphill from the perimeter path.
// Leave that path unbroken and run the outflow below it.
function waterfall(ctx,b){
  const x=845.5,z=-484.3,y=STREET+elevation(x,z),rand=rng(1091167)
  const flow=new Batch(),jets=[]
  b.push(x,y,z,0)
  for(let j=0;j<4;j++){
    const a=-1.46+j*.84,h=.39+j*.86,w=5.4-j*.64
    b.box(a,h/2-.23,0,1.16,h+.46,w,rock)
    ctx.solid(x+a,y+h/2-.23,z,1.16,h+.46,w,{tag:'monument'})
    for(let i=0;i<7;i++){
      const c=(i-3)*w/6
      b.sphere(a,h-.26,c,.54,.36,.59,i%2?rock:granite,7,4)
    }
    for(const s of [-1,1]){
      b.sphere(a,h,s*w*.51,.71,.55,.62,granite,7,4)
      b.sphere(a+.23,h+.41,s*w*.57,.6,.53,.58,{kind:'leaf',color:0x567648},7,4)
    }
    for(let i=-5;i<=5;i++){
      const v=i*.196,fall=j?.86:.44
      const p=[a+.26,h+.09,v],q=[a-.56,h+.05+rand()*.09,v],r=[a-.82,h-fall+.12,v]
      const u=x+q[0]-.06,c=z+v,H=y+q[1],D=q[1]-r[1]
      flow.quad([u-.28,H-D,c-.03],[u-.28,H-D,c+.03],[u,H,c+.03],[u,H,c-.03],froth)
      jets.push([u,H,D,rand()])
      b.beam(p,q,.23,.044,stream)
      b.beam(q,r,.22,.061,i%3?stream:froth)
      b.sphere(r[0],r[1],v,.16,.11,.19,froth,5,3)
    }
  }
  b.pop()
  const spray=flow.build(ctx,{name:'Victoria cascade spray'})
  const pos=spray.geometry.attributes.position
  ctx.tick(time=>{
    const p=ctx.camera?.position
    spray.visible=!p||(p.x-x)**2+(p.z-z)**2+(p.y-y)**2<(ctx.low?60:135)**2
    if(!spray.visible)return
    for(const [i,[u,h,d,phase]] of jets.entries()){
      const t=(time*2.4+phase)%1
      for(let j=0;j<4;j++){
        const f=j<2?Math.min(1,t+.19):t
        pos.setX(4*i+j,u-.28*f)
        pos.setY(4*i+j,h-d*f*f)
      }
    }
    pos.needsUpdate=true
  })
  // Downstream channel between the footway and the Vicmap shoreline.
  const at=(u,v)=>[u,STREET+elevation(u,v)+.046,v]
  b.box(...at(838.96,z),.46,.53,2.55,granite)
  b.box(...at(838.69,z),.1,.34,1.72,rock)
  for(let i=0;i<9;i++){
    const u=830+i,w=.96+(8-i)*.13
    b.quad(at(u,z-w),at(u,z+w),at(u+1,z+w-.13),at(u+1,z-w+.13),stream)
    for(const s of [-1,1])b.sphere(...at(u,z+s*w),.65,.23,.4,granite,6,4)
  }
}

export function victoriaArt(ctx){
  const b=new Batch()
  rotunda(ctx,b)
  waterfall(ctx,b)
  b.build(ctx,{name:'Lady Clarke rotunda and cascade'})
}
