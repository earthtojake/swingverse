// Market Street, Collins Street to Flinders Lane. The open-space project
// returned the western half of the former carriageway to the public.
import {Batch,STREET} from '../island/water/kit.js'
import {elevation,pave} from './grade.js'
import {cycle,rail} from './bicycleRails.js'
import {inset,lettering} from '../world/bridge/landing/relief.js'
import survey from './marketPark.json' with {type:'json'}

const zinc={kind:'zinc',color:0xc2c6cb},black={kind:'iron',color:0x2d3738}
const white={kind:'paint',color:0xeae6cf},green={kind:'paint',color:0x198268}
const slate={kind:'stone',color:0x6f747b},edge={kind:'stone',color:0xaca99e}
const stone={kind:'stone',color:0x888888},dark={kind:'stone',color:0x514d4d}
const grass={kind:'leaf',color:0x77974b},gravel={kind:'stone',color:0xc2b3a0}
const wood={kind:'wood',color:0xa66c41},sand={kind:'stone',color:0xbd926d}
const leaves=[0x345747,0x6e823c,0x90aa62,0x465c36].map(color=>({kind:'leaf',color}))
const sides=[-1,1]

function slab(b,x,z,u,v,y,style){
  pave(b,[[x,y,z],[x,y,v],[u,y,v],[u,y,z]],style)
}

function paving(b,low){
  // Each sample gives the east footway, park kerb and both edges of
  // the western footway. Preserve the slight skew of the street.
  for(let i=1;i<survey.sections.length;i++){
    const [x,a,c,d,e]=survey.sections[i-1],[u,f,g,h,k]=survey.sections[i]
    function strip(l,r,s,t,y,mat){
      pave(b,[[x,y,l],[x,y,r],[u,y,t],[u,y,s]],mat)
    }
    strip(a,c,f,g,.056,{kind:'asphalt',color:0x433f46})
    strip(a,a+.15,f,f+.15,.09,edge)
    strip(c-3.29,c-.02,g-3.29,g-.02,.077,slate)
    strip(c-3.4,c-3.26,g-3.4,g-3.26,.089,white)
    strip(c,d,g,h,.051,slate)
    strip(c,c+.28,g,g+.28,.12,edge)
    strip(d,e,h,k,.064,stone)
  }
  // Two 1.5 m cycle lanes between the park and the retained trees.
  // Green conflict panels and bicycle stencils meet each end crossing.
  for(let x=17;x<99;x+=3)slab(b,x,294.24,x+1.24,294.33,.105,white)
  for(const [x,z,dir] of [[22,293.51,1],[22,295.11,-1],[95,293.4,1],[95,295,-1]]){
    slab(b,x-3,z-.68,x+3,z+.68,.103,green)
    const p=(u,v)=>[x+u*dir,elevation(x+u*dir,z+v)+.142,z+v]
    const mark=(a,c,u,v,w=.043)=>b.beam(p(a,c),p(u,v),w,.043,white)
    for(const u of [-.51,.51])for(let i=0;i<12;i++){
      const a=i*Math.PI/6,r=.25
      mark(u+r*Math.cos(a),r*Math.sin(a),u+r*Math.cos(a+Math.PI/6),r*Math.sin(a+Math.PI/6))
    }
    for(const [a,c,u,v] of [[-.51,0,-.22,-.37],[-.51,0,0,.02],[-.27,-.43,0,.02],
      [0,.02,.34,-.35],[.34,-.35,.51,0],[-.22,-.37,.34,-.35],[.22,-.46,.43,-.46]])
      mark(a,c,u,v)
    mark(1.21,0,2.2,0,.077)
    for(const s of sides)mark(1.87,s*.29,2.24,0,.083)
  }
  for(const [a,c] of [[19,47.9],[50,62],[67.8,98]]){
    slab(b,a,290.45,c,292.46,.138,edge)
    slab(b,a+.24,290.67,c-.24,292.24,.143,slate)
    for(let x=a+1;x<c;x+=low?3:1.5){
      const h=elevation(x,291.44)
      b.sphere(x,h+.252,291.44,.72,.31,.69,leaves[Math.floor(x)%4],low?4:6,3)
    }
  }
  for(let i=0;i<8;i++)slab(b,62.55+i*.58,285.97,62.87+i*.58,295.74,.117,white)
  for(let x=17;x<100;x+=low?4:2)slab(b,x,296.29,x+.045,312.3,.078,dark)
  for(const z of [299.06,301.64,309.44,310.1])slab(b,17,z,100,z+.093,.084,dark)
}

function inventory(b,solid,low){
  for(const [x,z,type] of survey.items){
    const base=elevation(x,z)
    if(type==='rail'){
      const yaw=x>105?.287:Math.PI/2,parked=x>108.95&&x<109.05||x<96
      b.push(x,base+.052,z,yaw)
      rail(b,true,zinc,low)
      if(parked){
        b.push(0,0,.14)
        cycle(b,Math.floor(x),low)
        b.pop()
      }
      b.pop()
      solid(x,base+.44,z,parked?1.77:.84,.87,parked?.43:.094,yaw)
    }else if(type==='post'){
      b.rod([x,base+.033,z],[x,base+.99,z],.099,black,low?5:8,.082)
      b.rod([x,base+.83,z],[x,base+.91,z],.102,zinc,low?5:8)
      solid(x,base+.52,z,.2,.98,.2,0,.1)
    }else{
      for(const s of sides)b.box(x+s*.92,base+.27,z,.09,.46,.56,black)
      b.box(x,base+.48,z,2.38,.128,.64,zinc)
      b.box(x,base+.81,z-.284,2.38,.48,.084,zinc)
      solid(x,base+.27,z,2.38,.54,.64)
      solid(x,base+.79,z-.284,2.38,.5,.084)
    }
  }
}

function gardens(b,solid,low){
  // The lawn terraces follow the fall towards Flinders Lane. Each long
  // edge follows the same plane as its walking surface.
  function bed(x,z,u,v,dy,lawn=false){
    const a=elevation(x,(z+v)/2)+dy,c=elevation(u,(z+v)/2)+dy
    const at=(s,w,h)=>[s,(s===x?a:c)+h,w]
    b.quad(at(x,z,0),at(x,v,0),at(u,v,0),at(u,z,0),lawn?grass:dark)
    for(const s of [x,u]){
      b.quad(at(s,z,-dy-.15),at(s,v,-dy-.15),at(s,v,0),at(s,z,0),stone)
      b.box(s,(s===x?a:c)-.07,(z+v)/2,.21,.16,v-z+.17,edge)
    }
    for(const w of [z,v]){
      b.quad(at(x,w,0),at(u,w,0),at(u,w,-dy-.15),at(x,w,-dy-.15),slate)
      b.beam(at(x,w,-.077),at(u,w,-.077),.24,.168,edge)
    }
    solid((x+u)/2,(a+c-dy)/2,(z+v)/2,v-z+.12,dy,u-x+.1,Math.PI/2,0,(c-a)/(u-x))
    if(lawn)return
    const n=Math.ceil((u-x)/(low?1.66:.87)),rows=Math.ceil((v-z)/1.34)
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const f=(i+.5)/n,h=a+(c-a)*f,seed=Math.cos(i+3*j+x)
      b.sphere(x+(u-x)*f,h+.16,z+(v-z)*(j+.5)/rows+.12*seed,
        (u-x)*.64/n,.42+.13*seed,(v-z)*.69/rows,leaves[(i+3*j)%4],low?4:6,3)
    }
  }
  // Raised lawns at the Collins address and along the edge of the
  // water play terrace. Leave the two through paths on the natural slope.
  bed(20.4,303,34.65,309.49,.346,true)
  // Single shallow tread into each raised lawn.
  for(const [x,z,depth] of [[35.14,306.45,4.7],[25.36,322.54,7.18]]){
    const h=elevation(x,z)
    b.box(x,h+.091,z,1.01,.193,depth,stone)
    solid(x,h+.091,z,1.01,.193,depth)
  }
  bed(25.87,316,34.41,329.08,.414,true)
  bed(29.1,302.91,33.9,303.77,.55)
  bed(18.17,296.51,32.36,298.56,.32)
  bed(33.03,296.52,47.49,298.54,.37)
  bed(50.02,296.4,61.4,298.6,.37)
  bed(68,296.42,76.18,298.61,.37)
  bed(77.04,296.47,98.8,298.61,.31)
  bed(60.3,303.72,61.13,309.24,.44)
  bed(68.53,303.06,71.77,309.44,.34)
  bed(79.27,303.43,99,305.76,.39)
  bed(84.14,308.62,98.86,309.82,.33)
  // Rails flank the central crossing and the accessible entrance.
  for(const x of [61.57,67.6]){
    const g=z=>elevation(x,z)
    b.beam([x,g(302)+.94,302],[x,g(306)+.94,306],.074,.073,zinc)
    for(let z=302;z<=306;z+=2)b.rod([x,g(z),z],[x,g(z)+.94,z],.044,zinc,6)
    solid(x,(g(306)+g(302))/2+.49,304,.115,.98,4)
  }
  for(const [x,z,w] of [[23.6,303.1,5.21],[31,309.4,6.4],[30.4,315.97,7.64],
    [69.98,303.14,2.73],[87,308.62,4.1],[93.3,308.62,4.1]]){
    const h=elevation(x,z)
    b.box(x,h+.286,z,w,.48,.64,stone)
    solid(x,h+.281,z,w,.57,.66)
    for(let j=0;j<5;j++)b.box(x,h+.55,z+(j-2)*.127,w+.02,.057,.119,wood)
  }
  const h=elevation(20.05,306.3)
  b.push(20.05,h,306.3,-Math.PI/2)
  b.box(0,.87,0,2.74,1.58,.17,black)
  inset(b,0,1.51,.1,2.29,.063,green)
  for(const [i,label] of ['MARKET','STREET','PARK'].entries())
    lettering(b,label,0,1.26-i*.403,.11,.272,white)
  b.pop()
  solid(20.05,h+.858,306.3,.17,1.61,2.74)
}

// Shallow runnels, worn boulders and the timber benches on the play
// terrace. A narrow triplet of highlights travels downhill in each rill.
function playTerrace(b,solid,low,ctx){
  slab(b,37.16,302.22,58.26,309.41,.091,gravel)
  const lines=[
    [[38.81,305.65],[40.06,304.31],[40.84,304.04],[42.56,304.38],
      [43.45,305.44],[43.5,306.49],[44.58,307.31],[46.07,307.48],[47.71,306.76]],
    [[49,304.36],[50.11,303.58],[51.32,303.77],[52.23,304.94],[52.44,306.52],
      [53.23,307.65],[54.58,307.77],[55.41,307.28],[56.4,305.89]]
  ]
  const water={kind:'glass',color:0x5a918c},foam={kind:'light',color:0x9addd6,glow:.42}
  for(const path of lines){
    for(const [i,[x,z]] of path.entries()){
      const h=elevation(x,z)
      b.rod([x,h+.077,z],[x,h+.127,z],.35,dark,10)
      b.rod([x,h+.127,z],[x,h+.147,z],.234,water,10)
      if(!i)continue
      const [u,v]=path[i-1],k=elevation(u,v)
      b.beam([x,h+.102,z],[u,k+.102,v],.7,.045,dark)
      b.beam([x,h+.133,z],[u,k+.133,v],.472,.021,water)
    }
  }
  for(const [i,[x,z,r]] of [[38.52,304.4,.64],[41.13,306.63,.77],[43.3,308.28,.52],
    [46.96,305.41,.8],[50.24,305.63,.56],[52.3,303.6,.63],[55.7,304.28,.85],
    [56.38,307.75,.59]].entries()){
    const y=elevation(x,z),h=r*.64
    b.rod([x,y+.02,z],[x,y+h,z],r,i%2?edge:sand,low?5:7,r*.66)
    solid(x,y+h/2,z,r*1.5,h,r*1.5,0,r*.75)
  }
  for(const [x,z] of [[39.17,308.28],[46.26,303.07],[49.85,308.28],[57.78,304.03]]){
    const h=elevation(x,z)+.314
    b.rod([x-.99,h,z],[x+.99,h-.06,z],.253,wood,low?6:9)
    solid(x,h-.013,z,2,.48,.49)
  }
  if(low)return
  const flow=new Batch()
  for(const path of lines)for(let i=0;i<3;i++)flow.quad([0,0,0],[0,0,.07],[.32,0,.07],[.32,0,0],foam)
  const mesh=flow.build(ctx,{name:'Market Street Park runnels',dynamic:true,shadow:false})
  const pos=mesh.geometry.attributes.position
  mesh.frustumCulled=false
  ctx.tick(t=>{
    const p=ctx.camera?.position
    mesh.visible=!p||Math.hypot(p.x-48,p.y+16,p.z-306)<63
    if(!mesh.visible)return
    for(const [n,path] of lines.entries()){
      for(let j=0;j<12;j++){
        // Wrap all four corners together so a highlight never spans
        // the entire channel when its leading edge reaches the drain.
        const head=(t*.83+Math.floor(j/4)*2.6)%(path.length-1+.23)
        const d=Math.min(path.length-1,Math.max(0,head-(j%4<2?.23:0)))
        const i=Math.min(path.length-2,Math.floor(d)),f=d-i,[a,c]=path[i],[u,v]=path[i+1]
        const dx=u-a,dz=v-c,len=Math.hypot(dx,dz),s=(j%4===0||j%4===3?-.052:.052)/len
        const x=a+f*dx-s*dz,z=c+f*dz+s*dx
        pos.setXYZ(n*12+j,x,STREET+elevation(x,z)+.174,z)
      }
    }
    pos.needsUpdate=true
  })
}

export function marketPark(ctx){
  const b=new Batch()
  b.push(0,STREET,0)
  const solid=(x,y,z,w,h,d,yaw=0,r=0,slope=0)=>
    ctx.solid(x,STREET+y,z,w,h,d,{yaw,r,slope,tag:'fixture'})
  paving(b,ctx.low)
  inventory(b,solid,ctx.low)
  gardens(b,solid,ctx.low)
  playTerrace(b,solid,ctx.low,ctx)
  b.pop()
  const mesh=b.build(ctx,{name:'Market Street Park'})
  ctx.tick(()=>{
    const p=ctx.camera?.position
    mesh.visible=!p||Math.hypot(p.x-58,p.y+17,p.z-303)<(ctx.low?178:286)
  })
}
