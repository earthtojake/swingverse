// North side of Bourke Street Mall. The GPO arcade continues around
// Elizabeth Street. Columns and the floor above are separate solids.
import {bands,rect,edges} from '../island/landmarks/kit.js'
import {inset,slash,lettering,brass,glass,iron,milk,pitch,both} from '../world/bridge/landing/relief.js'
import {mansard} from './east.js'

const stone={kind:'stone',color:0xe1b792},trim={kind:'stone',color:0xffe8c6}
const white={kind:'ceramic',color:0xf6efe5},grey={kind:'stone',color:0xbcb7bd}
const slate={kind:'zinc',color:0x45516a},black={kind:'ceramic',color:0x20202e}
const red={kind:'ceramic',color:0xb14337}

function pane(b,x,y,w,h,z=.04){
  inset(b,x,y,z,w,h,glass)
  inset(b,x,y,z+.03,.09,h,grey)
  inset(b,x,y+h*.22,z+.04,w,.1,grey)
  inset(b,x,y-h/2,z+.04,w+.3,.19,trim)
}

function colonnade(b,solid,x,z,n,turn,low){
  const len=n*4
  b.push(x,0,z,turn)
  for(let j=0;j<=n;j++){
    const u=4*j-len/2
    if(j||turn){
      solid(x+(turn?0:u),3.25,z-(turn?u:0),1,6.5,1)
      b.box(u,.48,0,1,.96,1,stone)
      b.rod([u,.96,0],[u,4,0],.43,stone,low?6:10,.34)
      b.box(u,4,0,1,.36,1,trim)
    }
    for(const y of [7,14]){
      b.rod([u,y,.19],[u,y+5.7,.19],.32,trim,8,.26)
      b.box(u,y+5.7,.24,.8,.43,.8,trim)
    }
    if(j===n)continue
    const a=u+2
    for(let k=0;k<10;k++){
      const p=(i,r)=>[a+r*Math.cos(i*Math.PI/10),4.1+r*Math.sin(i*Math.PI/10),.45]
      b.quad(p(k,1.61),p(k,2),p(k+1,2),p(k+1,1.61),trim)
      const l=p(k,2),r=p(k+1,2)
      b.quad(l,[l[0],6.6,.45],[r[0],6.6,.45],r,stone)
      b.quad(p(k,1.61),p(k+1,1.61),[...p(k+1,1.61).slice(0,2),-.36],[...p(k,1.61).slice(0,2),-.36],stone)
    }
    b.box(a,5.98,.48,.4,.72,.25,trim)
    pane(b,a,9.9,1.94,3.9)
    pane(b,a,16.8,1.85,3.36)
    for(const s of both)slash(b,a+1.38*s,12,a,12.68,.17,.23,trim)
    if(!low){
      for(let i=-3;i<=3;i++)inset(b,a+i*.37,13.95,.14,.11,.86,trim)
      b.box(a,14.41,.21,3.65,.14,.35,trim)
      b.box(a,6.38,-2,1.3,.12,.51,milk)
    }
  }
  b.pop()
}

function gpo(b,block,solid,low){
  block(-298,3.25,-102.5,92,6.5,33,stone)
  block(-296,13.25,-100.5,96,13.5,37,stone)
  const plan=rect(-296,-100.5,48,18.5)
  bands(b,plan,[6.65,13.35,19.7,20.26],trim,{d:.72,h:.4})
  edges(b,plan,(b,len,k)=>{
    if(k===2||k===1)return
    for(let u=-len/2+2;u<len/2;u+=4)for(const y of [9.9,16.8])pane(b,u,y,2,3.5)
  })
  colonnade(b,solid,-296,-82,24,0,low)
  colonnade(b,solid,-248,-100,9,Math.PI/2,low)
  for(let x=-258;x>-344;x-=4)b.box(x,2.7,-85.98,3.5,5.4,.12,glass)
  for(let z=-88;z>-119;z-=4)b.box(-251.96,2.7,z,.12,5.4,3.55,glass)
  block(-296,22,-101,87,4,25,slate)
  for(const [x,z,h] of [[-252,-115,33],[-295,-87,32.8],[-329,-103,28.1]]){
    block(x,22.25,z,8,4.5,8,stone)
    mansard(b,solid,x,z,24.5,8.4,h-26,slate)
  }
  const x=-252,z=-86
  block(x,30,z,8.4,20,8.4,stone)
  bands(b,rect(x,z,4.2,4.2),[21,27,28,34.9,39.6,40],trim,{d:.52,h:.4})
  for(let i=0;i<4;i++){
    b.push(x,0,z,i*Math.PI/2)
    for(const s of both){
      b.box(3.64*s,30.5,4.25,.72,18.5,.63,trim)
      pane(b,s*1.34,24.1,1.65,4.2,4.26)
      pane(b,s*1.15,37.35,1.37,3.45,4.26)
    }
    b.pop()
  }
  mansard(b,solid,x,z,40,9,7,slate)
  block(x,48,z,3.35,2,3.35,trim)
  b.rod([x,49,z],[x,52,z],2,slate,8,.24)
  b.rod([x,52,z],[x,53.1,z],.13,brass)
  solid(x,50.5,z,2,3,2)
  solid(x,52.55,z,.26,1.1,.26)
}

// Shop windows below the continuous cantilevered canopies.
function display(b,solid,z,width,name,low){
  b.push(-248,0,z,Math.PI/2)
  const n=Math.round(width/4)
  for(let j=0;j<n;j++){
    const u=width*((j+.5)/n-.5),w=width/n-.19
    inset(b,u,2,.06,w,3.92,pitch)
    inset(b,u,2,.08,w-.23,3.53,glass)
    inset(b,u,3.6,.1,w-.25,.1,milk)
    if(Math.abs(u)<3){
      for(const s of both){
        inset(b,u+s*.87,1.59,.14,1.64,3.15,black)
        inset(b,u+s*.21,1.4,.16,.06,1.27,brass)
      }
    }else if(!low){
      b.box(u,.45,.22,w-.46,.44,.37,grey)
      for(const s of both){
        const a=u+s*.74
        b.sphere(a,2.83,.18,.18,.24,.16,trim,7,4)
        b.rod([a,1.19,.19],[a,2.53,.19],.49,j%2?red:slate,6,.29)
        for(const t of both)b.box(a+t*.14,.93,.2,.15,.6,.14,trim)
      }
    }
  }
  b.box(0,4.22,1.63,width,.38,3.26,black)
  solid(-246.37,4.22,z,3.26,.38,width)
  b.box(0,4.22,3.22,width,.73,.12,pitch)
  b.box(0,4.02,2.9,width,.06,.13,milk)
  lettering(b,name,0,4.22,3.31,.5,milk,1)
  b.pop()
}

function rear(b,z,d,h){
  b.push(-344,0,z,-Math.PI/2)
  for(let u=-d/2+2;u<d/2;u+=4)
    for(let y=3;y<h-1.7;y+=4.3)pane(b,u,y,2.7,2.66)
  b.pop()
}

function myer(b,block,solid,low){
  block(-296,19.95,-150.5,96,39.9,61,grey)
  block(-321,41.95,-150.5,42,4.1,56,slate)
  block(-256.5,41.6,-131,11,3.4,22,white)
  rear(b,-150.5,61,39.9)
  display(b,solid,-150.5,61,'MYER',low)
  b.push(-248,0,-150.5,Math.PI/2)
  for(let j=-7;j<=7;j++){
    const u=4*j
    inset(b,u,21,.035,3.35,32,slate)
    for(let i=0;i<8;i++){
      const y=6.65+i*4.05
      pane(b,u,y,3.13,2.96,.08)
      if(!low)for(const s of both)inset(b,u+s*.88,y,.13,.09,2.96,grey)
    }
  }
  for(let j=-7.5;j<=7.5;j++){
    const tall=Math.abs(j)<2||Math.abs(j)>7,h=tall?40.7:39.7
    b.box(j*4,(h+4.6)/2,.27,tall?.98:.76,h-4.6,.67,white)
    if(!low)b.box(j*4,h-3,.65,.19,6,.21,trim)
  }
  b.box(0,38.61,.23,61,1.34,.48,white)
  for(const u of [-24,24]){
    b.box(u,20.3,1.74,.59,18,3.38,pitch)
    for(const s of both){
      b.push(u,20.3,1.74,s*Math.PI/2)
      for(let i=0;i<4;i++)lettering(b,'MYER'[i],0,6.16-4.1*i,.32,3,milk)
      b.pop()
    }
    solid(-246.26,20.3,-150.5-u,3.38,18,.59)
  }
  b.pop()
}

function jones(b,block,solid,low){
  block(-296,14.5,-201,96,29,40,white)
  block(-260.5,10.5,-226,25,21,10,black)
  block(-312.5,33,-218,47,8,6,slate)
  block(-320,30,-191,21,2,16,grey)
  rear(b,-201,40,29)
  display(b,solid,-206,50,'DAVID JONES',low)
  b.push(-248,0,-201,Math.PI/2)
  // Edwardian emporium. Paired pilasters, projecting bays and pediments.
  for(let i=-2;i<=2;i++){
    const u=7.8*i
    for(let j=0;j<5;j++){
      const y=6.75+j*4.25
      pane(b,u,y,6.37,3.46)
      for(const s of both)inset(b,u+s*1.88,y,.14,.15,3.46,white)
      b.box(u,y-1.82,.28,7.36,.32,.61,trim)
    }
    for(const s of both){
      b.rod([u+s*3.51,5,.36],[u+s*3.51,24,.36],.35,white,8,.27)
      b.box(u+s*3.51,24,.36,.8,.76,.85,trim)
    }
    if(i%2===0){
      b.tri([u-3.85,26,.23],[u+3.85,26,.23],[u,29.7,.23],trim)
      for(const s of both)slash(b,u+3.85*s,26,u,29.7,.3,.49,stone)
      b.sphere(u,27.4,.35,.68,.81,.22,brass,8,4)
    }else pane(b,u,27.24,5.9,1.88)
  }
  b.box(0,25.01,.23,40,1.68,.85,white)
  lettering(b,'DAVID JONES',0,25,.7,1.11,pitch,1)
  b.pop()
  // Black faience and radial enamel spandrels of the 1933 Men's Store.
  b.push(-248,0,-226,Math.PI/2)
  for(let i=0;i<3;i++){
    const y=6.54+5.02*i
    for(let j=-2;j<=2;j++)pane(b,j*1.68,y,1.53,3.45)
    for(let j=-8;j<=8;j++){
      const x=j*.51
      slash(b,x*.76,y+1.92,x,y+2.96,.16,.24,j%2?red:brass)
    }
    for(const s of both)slash(b,s*4.11,y+3.01,0,y+2,.18,.18,white)
  }
  b.pop()
}

export const mall=[
  {name:'Melbourne GPO',at:[-252,-86],build:gpo,
    dial:[-252,31.4,-86,2.84,[4.26,4.26,4.26,4.26]],
    contains:(x,z)=>x< -246&&x> -345&&z> -120&&z< -80,
    mirror:[[-296,-100.5,96,37,20,0],[-252,-86,8.4,8.4,53.1,0]]},
  {name:'Myer',at:[-296,-150.5],build:myer,
    contains:(x,z)=>x< -246&&x> -345&&z> -181&&z<=-120,
    mirror:[[-296,-150.5,96,61,39.9,0],[-321,-150.5,42,56,44,0]]},
  {name:'David Jones',at:[-296,-201],build:jones,
    contains:(x,z)=>x< -246&&x> -345&&(z> -222||x> -273&&z> -231.5)&&z<=-181,
    mirror:[[-296,-201,96,40,29,0],[-260.5,-226,25,10,21,0]]}
]
