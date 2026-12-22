import {bicycleRails} from './bicycleRails.js'
import {Batch,STREET,WATER,crossing,planks,steel,dark,rng} from '../island/water/kit.js'
import {lettering} from '../world/bridge/landing/relief.js'
import {gardenFurniture} from './gardenFurniture.js'
import quay from './quay.json' with {type:'json'}
import survey from './northbank.json' with {type:'json'}

const grass={kind:'leaf',color:0x758b48},stone={kind:'stone',color:0xb29c87}
const bark={kind:'wood',color:0xb79c82},pine={kind:'wood',color:0xad7351}
const copper={kind:'iron',color:0x668578},metal={kind:'zinc',color:0xb4bbbe}
const leaves=[0x556d4b,0x486d57,0x728447,0x80945e].map(color=>({kind:'leaf',color}))

function parkFloor(ctx,bank){
  const b=new Batch()
  for(const [lo,hi,edge] of [[325,395,()=>291],[415,510,()=>263],
    [650,845,z=>Math.min(329,329-.36*Math.max(0,z-770))]]){
    const y=STREET+.016
    for(let z=lo;z<hi;z+=5){
      const end=t=>bank(t,0)-(lo===325?13:4.8)
      b.quad([edge(z),y,z],[edge(z+5),y,z+5],[end(z+5),y,z+5],[end(z),y,z],grass)
    }
  }
  for(const p of survey.paths){
    const at=i=>[p[i],STREET+.052,p[i+1]]
    for(let j=4;j<p.length;j+=2)b.tri(at(0),at(j),at(j-2),stone)
  }
  b.build(ctx,{name:'Enterprize and Batman park paths',shadow:false})
}

function canopy(ctx,west){
  const b=new Batch(),random=rng(west?41:58)
  for(const [x,z,r,gum] of survey.trees){
    if((z>600)!==west)continue
    const h=3+r*(gum?1.45:1),wood=gum?bark:planks
    b.push(x,STREET,z,random()*6)
    b.rod([0,0,0],[.2,h*.59,0],.25,wood,7,.15)
    ctx.solid(x,STREET+h*.29,z,.45,h*.58,.45,{r:.225,tag:'tree',grip:false})
    for(let i=0;i<3;i++){
      const a=i*2.094,u=r*.52*Math.sin(a),v=r*.52*Math.cos(a),y=h+i*.58
      b.rod([.18,h*.54,0],[u,y,v],.14,wood,5,.055)
      if(!ctx.low)b.sphere(u,y,v,.78*r,.66*r,.8*r,leaves[(i+gum)%4],6,4)
    }
    if(ctx.low)b.sphere(0,h+.55,0,1.14*r,.81*r,1.14*r,leaves[gum],6,4)
    b.pop()
  }
  b.build(ctx,{name:west?'Batman Park river gums':'Enterprize Park grove'})
}

// Abstract timber silhouettes only. The register locates 27 of the 30
// original Scar poles. Leave the painted panels to the original artists.
function poles(ctx,b){
  const random=rng(2001)
  for(const [x,z] of survey.scar){
    const h=5+random(),r=.27+.1*random()
    b.push(x,0,z,random()-.5)
    b.rod([0,0,0],[0,h,0],r,random()<.5?pine:planks,10,r*.86)
    b.rod([0,h,0],[0,h+.03,0],r*.72,bark,10)
    b.sphere(r*.85,h*.47,0,.066,h*.28,r*.54,dark,8,6)
    b.rod([0,.04,0],[0,.2,0],r+.05,steel,10)
    b.pop()
    ctx.solid(x,STREET+h/2,z,r*2,h,r*2,{r,tag:'pole'})
  }
}

// Footway RPSP0813138 turns back along the basin. Its edge is up to
// 1.6 m beyond the river mesh here, so carry the motor on a real deck.
function basinReturn(ctx,b){
  const {frame,world,yaw}=crossing([300.4,410.8],[29.3,-4.2])
  const length=Math.hypot(29.3,4.2),width=3.6,top=.078
  b.push(frame)
  b.box(width/2,top-.27,length/2,width,.54,length,planks)
  ctx.solid(...world(width/2,STREET+top-.27,length/2),width,.54,length,{yaw,tag:'bridge'})
  b.box(-.035,-.31,length/2,.12,.58,length,pine)
  b.box(.08,top+.02,length/2,.16,.04,length,metal)
  const boards=ctx.low?50:105
  for(let j=1;j<boards;j++)
    b.box(width/2,top+.004,j*length/boards,width-.24,.009,.021,dark)
  for(let j=0;j<6;j++){
    const d=.69+j*(length-1.38)/5
    b.rod([-.16,WATER-STREET-.35,d],[-.16,.38,d],.21,planks,9)
    b.rod([-.16,.32,d],[-.16,.43,d],.226,steel,9)
    b.box(-.23,-.5,d,.34,.8,.34,dark)
    ctx.solid(...world(-.16,STREET-.3,d),.44,1.46,.44,{yaw,r:.22,grip:false,tag:'pier'})
  }
  b.pop()
}

// Five nautical figureheads in copper, steel and pine. Keep the wide
// passage between the wharf posts and the river clear for runners.
function wharf(ctx,b,bank){
  for(let z=320;z<405;z+=5){
    const a=bank(z,0),c=bank(z+5,0),y=.068
    b.quad([a-12,y,z],[c-12,y,z+5],[c,y,z+5],[a,y,z],planks)
    b.quad([a+.03,y,z],[c+.03,y,z+5],[c+.03,-.64,z+5],[a+.03,-.64,z],pine)
    if(!ctx.low)for(let j=0;j<10;j++){
      const x=a+(c-a)*j/10
      b.box(x-6,.071,z+j/2,11.94,.008,.026,dark)
    }
    b.rod([a+.22,WATER-STREET,z],[a+.22,.51,z],.27,planks,9)
    b.rod([a+.22,.4,z],[a+.22,.54,z],.29,steel,9)
  }
  for(const [i,[x,z]] of survey.wharf.entries()){
    b.push(x,0,z,-.15)
    b.rod([0,0,0],[0,3.15,0],.54,pine,10,.42)
    for(const y of [.25,2.45,2.87])b.rod([0,y,0],[0,y+.12,0],.56,dark,10)
    b.beam([-1,2.6,0],[1.48,4.15,0],.42,.42,metal)
    b.sphere(.77,3.69,0,.85,.84,.59,copper,7,5)
    b.sphere(1.34,4.4,0,.53,.58,.45,i%2?pine:copper,7,5)
    for(const s of [-1,1]){
      b.rod([-.92,2.64,0],[.93,4.1,s*.75],.095,metal,6)
      if(i===2)b.tri([1,3.8,0],[-1.4,4.83,s*1.27],[-.7,3.47,s*.86],copper)
      else if(i===0||i===4)b.rod([1.25,4.52,s*.28],[.69,5.14,s*.42],.17,metal,6,.02)
      else b.rod([.66,3.86,s*.51],[1.62,3.4,s*.95],.16,pine,6)
    }
    if(i%2===0)b.rod([1.45,4.41,0],[2.37,4.24,0],.32,pine,7,.06)
    b.pop()
    ctx.solid(x,STREET+1.5,z,1.08,3,1.08,{r:.54,tag:'pole'})
    ctx.solid(x+.57,STREET+3.97,z+.09,2.94,2,1.44,{yaw:-.15,tag:'sculpture'})
  }
}

// Council footways 1494692 and 1494700 run together to Sandridge.
// Keep the waterside path clear, with seats on the wider inland apron.
function bridgeWalk(ctx,bank){
  const b=new Batch()
  b.push(0,STREET,0)
  for(let z=-25;z<90;z+=5){
    const p=(t,w)=>[bank(t,0)-w,.056,t]
    b.quad(p(z,9),p(z+5,9),p(z+5,4.97),p(z,4.97),stone)
    b.beam(p(z,5),p(z+5,5),.17,.024,metal)
    b.beam(p(z,8.9),p(z+5,8.9),.22,.04,dark)
  }
  for(let z=-16;z<=80;z+=16){
    const x=bank(z,0)-7.8
    for(const s of [-1,1])b.box(x,.29,z+s*1.13,.6,.5,.14,steel)
    for(let j=0;j<4;j++)b.box(x-.27+.18*j,.55,z,.159,.09,3,planks)
    for(let j=0;j<3;j++)b.box(x-.32,.79+j*.17,z,.075,.14,3,planks)
    ctx.solid(x,STREET+.31,z,.71,.62,3,{tag:'seat'})
    const u=x+.23,v=z+4
    b.box(u,.32,v,1.97,.61,3.5,copper)
    b.box(u,.63,v,1.86,.05,3.36,grass)
    ctx.solid(u,STREET+.325,v,1.97,.65,3.5,{tag:'planter'})
    b.rod([u,.62,v],[u,4.3,v],.172,bark,7)
    for(let j=0;j<3;j++){
      const a=u+1.2*Math.cos(j*2+z),c=v+1.2*Math.sin(j*2+z)
      b.rod([u,2.85,v],[a,4.5,c],.087,bark,5)
      b.sphere(a,5.1+j*.52,c,2.34,2.13,2.24,leaves[j],7,5)
    }
  }
  for(const [z,name] of [[-22,'FLINDERS WALK'],[72,'SANDRIDGE']]){
    const x=bank(z,0)-5.4
    b.push(x,1.27,z,Math.PI/2)
    b.box(0,-.52,0,.19,1.48,.15,steel)
    b.box(0,.21,0,2.96,.74,.15,copper)
    lettering(b,name,0,.21,.086,.218,stone)
    b.pop()
    ctx.solid(x,STREET+.95,z,.18,1.9,.19,{tag:'pole'})
  }
  b.pop()
  b.build(ctx,{name:'Flinders Walk to Sandridge'})
}

export function northbank(ctx,bank){
  bridgeWalk(ctx,bank)
  parkFloor(ctx,bank)
  canopy(ctx,false)
  canopy(ctx,true)
  const b=new Batch()
  b.push(0,STREET,0,0)
  poles(ctx,b)
  wharf(ctx,b,bank)
  basinReturn(ctx,b)
  gardenFurniture(ctx,{items:quay},'North bank park furniture')
  bicycleRails(ctx)
  for(const [x,z,type,yaw] of quay){
    if(type==='seat')ctx.solid(x,STREET+.48,z,1.94,.94,.53,{yaw,tag:'bench'})
    if(type==='table'||type==='grill')
      ctx.solid(x,STREET+.44,z,2,.86,type==='grill'?.83:1.66,{yaw,tag:'table'})
  }
  b.pop()
  b.build(ctx,{name:'Enterprize Wharf'})
}
