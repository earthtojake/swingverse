// Old Customs House, 400 Flinders St. Council structure 814997.
// The Ionic portico projects beyond the wings toward the river.
import {both,glass,iron,lettering,brass} from '../world/bridge/landing/relief.js'
import {arch} from './east.js'

const stone={kind:'stone',color:0xe6cfaa},cream={kind:'stone',color:0xffebc9}
const shadow={kind:'stone',color:0x997e6d},roof={kind:'zinc',color:0x586073}
const door={kind:'wood',color:0x513832},banner={kind:'paint',color:0xa62c49}
const z0=347.9

function face(b,x,z,yaw,width,n,centre=false){
  b.push(x,0,z,yaw)
  for(const [y,h,d,c] of [[.36,.72,.23,shadow],[5.2,.24,.35,shadow],[5.5,.39,.51,cream],
    [14.6,.35,.37,cream],[15.77,.24,.45,shadow],[16.08,.43,.67,cream],[17.39,.22,.41,cream]])
    b.box(0,y,.02,width,h,d,c)
  for(let i=0;i<n;i++){
    const u=width*((i+.5)/n-.5),entry=centre&&Math.abs(u)<5
    arch(b,u,entry?.12:1,1.96,entry?4.37:3.49,entry?door:glass)
    b.box(u,9.46,.05,1.96,5.83,.14,shadow)
    b.box(u,9.46,.13,1.64,5.52,.06,glass)
    for(const s of both)b.box(u+s*.99,9.46,.2,.2,5.86,.31,cream)
    b.box(u,9.46,.19,.075,5.5,.08,iron)
    for(const y of [8.36,10.38])b.box(u,y,.19,1.68,.09,.09,iron)
    for(const y of [6.48,12.43,12.79])b.box(u,y,.24,2.55,.23,.51,cream)
    b.box(u,13.57,.12,1.94,.68,.12,shadow)
  }
  b.pop()
}

function build(b,block,solid,low,interior){
  block(194.5,8.75,z0,29.4,17.5,25.4,stone)
  for(const s of both){
    const z=z0+s*19.5
    block(193.55,8.75,z,31.5,17.5,14.4,stone)
    block(193.55,8.75,z0+s*26.77,26.5,17.5,.8,stone)
    face(b,209.3,z,Math.PI/2,14.4,4)
    face(b,177.8,z,-Math.PI/2,14.4,4)
    face(b,193.55,z0+s*27.17,s>0?0:Math.PI,26.5,7)
    b.box(193.55,17.51,z,30,.05,12.9,roof)
    for(const side of both)b.box(209.5,10,z+side*6.68,.61,9,1,cream)
  }
  face(b,179.8,z0,-Math.PI/2,25.4,7)
  face(b,209.2,z0,Math.PI/2,23.1,5,true)
  b.box(194,17.51,z0,26,.05,23,roof)
  // Walkable recess below the entablature, with separate column contacts.
  block(211,15.93,z0,3.8,3.14,23.3,stone)
  for(const [y,h,c] of [[14.5,.41,cream],[15.76,.21,shadow],[16.1,.4,cream],[17.38,.24,cream]])
    b.box(211.22,y,z0,4.14,h,23.96,c)
  for(let i=0;i<6;i++){
    const z=z0+(i-2.5)*4.62*.92
    solid(212,7.17,z,1.26,14.34,1.26)
    b.box(212,2.66,z,1.55,5.32,1.55,stone)
    b.rod([212,5.52,z],[212,14.1,z],.65,cream,low?8:14,.51)
    for(const [y,w,h] of [[.39,1.8,.78],[5.35,1.93,.51],[5.77,1.52,.32],[14.12,1.66,.52]])
      b.box(212,y,z,w,h,w,cream)
    for(const s of both)b.rod([212,13.85,z+s*.55],[212.76,13.85,z+s*.55],.26,stone,10)
  }
  interior(d=>{
    d.push(213.02,0,z0,Math.PI/2)
    lettering(d,'CUSTOMS HOUSE',0,15.16,.02,.68,shadow)
    for(const s of both){
      const u=s*14.3
      d.box(u,7.12,-2.94,2.43,7.8,.14,banner)
      for(const [y,label] of [[8.6,'IMMIGRATION'],[8.18,'MUSEUM']])
        lettering(d,label,u,y,-2.83,.23,cream)
      for(const y of [3.24,11])d.box(u,y,-3.24,2.57,.1,.92,brass)
    }
    d.pop()
    for(let j=0;j<6;j++)for(let i=1;i<10;i++)
      d.box(212.78,i*.51,z0+(j-2.5)*4.62*.92,.035,.04,1.53,shadow)
    for(let i=-23;i<=23;i++)d.box(212.91,15.56,z0+i*.49,.27,.24,.27,cream)
  },'portico details')
}

export const customs={name:'Immigration Museum',at:[194.5,z0],build,
  contains:(x,z,h)=>x>177&&x<214&&z>320&&z<376&&h===17.5,
  mirror:[[194.5,z0,29.4,23.3,17.5,0],...both.map(s=>[193.55,z0+s*19.5,31.5,14.4,17.5,0])]}
