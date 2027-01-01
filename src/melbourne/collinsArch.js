// Collins Arch, 447 Collins Street. City building 900617 has 39
// overlapping profiles, including the small stair core on the crown.
import {area,rectangles} from '../island/polygon.js'
import {inset} from '../world/bridge/landing/relief.js'
import {elevation,split} from './grade.js'
import {surveyTier} from './surveyTier.js'
import {archCourt} from './archCourt.js'
import tiers from './arch.json' with {type:'json'}

const aluminium={kind:'zinc',color:0xaebdc3},edge={kind:'iron',color:0x485664}
const soffit={kind:'iron',color:0x313c4c},stone={kind:'stone',color:0xc5bfad}
const grille={kind:'iron',color:0x23303e},sky={kind:'glass',color:0x668ca9}
const windows=[0x243f59,0x456486,0x264d6d,0x407690,0x4584a4].map(color=>({kind:'glass',color}))
const pearl={kind:'paint',color:0xd3d9d9},gold={kind:'light',color:0xffdf9c,glow:.61}
const leaves=[0x497243,0x668943,0x88a74a].map(color=>({kind:'leaf',color}))
const timber={kind:'wood',color:0xc38e63},trunk={kind:'wood',color:0x685443}

// The surveyed rings join the two wings along Collins Street down to
// ground level. Continue the centre court through to Collins below the
// eight-level bridge. The two cuts miss the small notches at the jambs.
const entry=[100,342]
export const archBase=elevation(...entry),bridgeFloor=108.4
const east=334.87,west=348.98,undercroft=10.9
function sections(ring){
  const points=[]
  for(let i=0;i<ring.length;i+=2)points.push([ring[i],ring[i+1]])
  return [split(points,p=>p[1]-east)[0].flat(),split(points,p=>p[1]-west)[1].flat()]
}

function curtain(b,w,a,p,base,top,low){
  const height=top-base,y=(base+top)/2
  const z=p.y-Math.sin(a)*w/2
  const bridge=z>east&&z<west,hotel=z<=east+.05
  const step=p.x>35&&Math.sin(a)>.55&&top>47
  const plant=top>140||height<1.1
  const podium=top===19.3
  const hue=bridge?0:hotel?1:3
  inset(b,w/2,y,0,w,height,plant?grille:windows[hue])
  if(plant){
    if(w>1.5)for(let u=.29;u<w;u+=low?1.13:.54)inset(b,u,y,.02,.1,height,edge)
    return
  }
  // Glazed bays alternate with metal fins on the east hotel tower.
  // The western commercial floors have much finer vertical joints.
  const count=Math.max(1,Math.round(w/(podium?1.56:low?3.18:1.89)))
  const pitch=w/count
  if(w>1.38)for(let i=0;i<count;i++){
    const u=i*pitch,fin=podium||hotel&&i%3===0
    if(i%4===1||!low&&i%5===2)
      inset(b,u+pitch/2,y,.013,pitch-.05,height,windows[hue+1])
    if(height>2.8&&!low){
      const light=(i*17+Math.round(top*3)+Math.round(p.x))%19
      if(light===0)inset(b,u+pitch*.55,top-1.04,.033,pitch*.55,.078,gold)
      if(hotel&&i%3===1)inset(b,u+.64*pitch,y,.031,.43*pitch,height,windows[0])
    }
    if(fin&&!low){
      b.quad([u,y-height/2,.017],[u+.18,base,.24],
        [u+.18,top,.24],[u,top,.017],edge)
      inset(b,u+.24,y,.24,.12,height,podium?stone:aluminium)
    }else inset(b,u,y,.036,fin?.19:.065,height,fin?aluminium:edge)
  }
  const floors=podium?2:Math.max(1,Math.round(height/3.85))
  for(let j=1;j<=floors;j++){
    const h=base+height*j/floors
    inset(b,w/2,h-.37,.045,w,.68,bridge?soffit:edge)
    inset(b,w/2,h-.079,.066,w,.15,podium?stone:aluminium)
    if(!low&&w>2.2)inset(b,w/2,h-1.34,.042,w,.072,aluminium)
  }
  if(step){
    b.box(w/2,top-.131,.067,w+.092,.26,.48,pearl)
    inset(b,w/2,top+.41,.065,w,.78,sky)
    inset(b,w/2,top+.85,.07,w,.098,aluminium)
  }
}

// The broader terraces retreat in steps to the north. Place planting
// within the exposed strips, away from both sides of the landing line.
function terraces(b,solid,low){
  // Minimum outer x across the full depth of each planter bay. The
  // terrace edge is stepped in plan as well as in elevation.
  const limits=[
    [133.9,52.6,54.5,55.7],[130.7,59.3,60.3,61.3],[127.4,64.6,66.3,67.1],
    [124.1,71.2,72.7,73.5],[121.1,76.6,77.3,78],[117.8,82.4,83.6,84.3],
    [115.1,87.6,88,88.6],[112.3,92.9,93.6,93.6]
  ]
  for(const [i,[y,...edge]] of limits.entries()){
    for(const [j,z] of [353.6,363.9,371.5].entries()){
      const u=edge[j]-.18
      b.box(u-1.67,y+.01,z,3.18,.02,5.3,timber)
      b.box(u-.84,y+.26,z,1.26,.52,4.33,aluminium)
      b.box(u-.84,y+.59,z,1.13,.24,4.21,leaves[0])
      solid(u-.84,y+.31,z,1.25,.62,4.31)
      if(!low)for(let j=-2;j<=2;j++){
        const t=.16*Math.cos(j+3*i)
        b.sphere(u-.84+t,y+.83+t,z+j*.77,.47,.44+t,.56,leaves[(i+j+3)%3],5,3)
      }
      if(i%2||z!==363.9)continue
      b.rod([u-.84,y+.52,z],[u-.84,y+2.91,z],.083,trunk,5)
      b.sphere(u-.84,y+3,z,1.22,1.62,1.08,leaves[1],7,4)
      b.sphere(u-1.23,y+3.43,z+.42,.85,1.12,.98,leaves[2],6,3)
    }
  }
}

function tower(b,solid,low){
  for(const [id,bottom,top,profile] of tiers){
    const base=id===41701?undercroft:bottom
    const rings=base<bridgeFloor?sections(profile):[profile]
    for(const ring of rings){
      if(Math.abs(area(ring))<.1)continue
      surveyTier(b,ring,top,.045,top>=140?aluminium:stone,(w,a,p)=>{
        curtain(b,w,a,p,base,top,low)
      })
      // Support the player on each setback without filling the gap
      // underneath. Axis-aligned slices follow the stepped terrace lips.
      const boxes=rectangles([ring],0,3,22)
      for(let i=0;i<boxes.length;i+=4){
        const [x,z,u,v]=boxes.slice(i,i+4)
        solid((x+u)/2,(base+top)/2,(z+v)/2,u-x,top-base,v-z)
      }
      if(id===41701||base===bridgeFloor||id===41700)
        surveyTier(b,ring,base,.045,soffit,null,true)
    }
  }
  // Ribbed bronze ceiling inside the arch, recessed into the glass jambs.
  for(let i=0;i<14;i++){
    const x=21.89+i*1.97
    b.box(x,bridgeFloor-.135,341.8,.15,.27,14.57,aluminium)
    if(!low&&i%2)for(let z=336;z<348;z+=3)b.box(x,bridgeFloor-.28,z,.18,.041,.83,gold)
  }
  for(const z of [335.42,341.6,347.9])b.box(34.55,bridgeFloor-.15,z,27,.32,.21,edge)
}

export const collinsArch={
  name:'Collins Arch',at:[56,345],entry,contains:()=>false,
  mirror:[[59.8,361,80,24,108,0],[43,324,44,21,115,0],[32,362,22,31,148.3,0]],
  build(b,block,solid,low,interior){
    tower(b,solid,low)
    terraces(b,solid,low)
    interior(detail=>archCourt(b,detail,solid,low,archBase,undercroft),'centre court')
  }
}
