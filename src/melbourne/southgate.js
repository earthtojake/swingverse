import {ShapeUtils,Vector2} from 'three'
// Southgate Avenue. Survey-derived office setbacks, with a continuous
// retail frontage and a raised public walk from Hamer Hall to the hotel.
import {edges,ngon,bands,outline} from '../island/landmarks/kit.js'
import {rectangles} from '../island/polygon.js'
import {lettering,inset} from '../world/bridge/landing/relief.js'
import outlines from './southgate.json' with {type:'json'}

const stone={kind:'stone',color:0xb49a84},red={kind:'stone',color:0x905548}
const steel={kind:'iron',color:0x2e3642},glass={kind:'glass',color:0x326077}
const zinc={kind:'zinc',color:0xb5bec1},oak={kind:'wood',color:0x96604b}
const glow={kind:'light',color:0xffdd9b},ivory={kind:'paint',color:0xf6e7cc}
const leaf={kind:'leaf',color:0x58804d},copper={kind:'iron',color:0xc68151}

function tower(id,name,x,z,main,top){
  const hotel=id==='809212',wall=hotel?stone:red
  return {name,at:[x,z],entry:hotel?[462,-80.5]:[x,z],contains:()=>false,mirror:[[x,z,44,39,top,0]],
    build(b,block,solid,low){
      let base=hotel?14.5:0
      for(const [key,h,ring] of outlines){
        if(key!==id)continue
        // The small rooftop vent has its own footprint outside the shaft.
        if(hotel&&h===18){
          block(509,16.25,-69.5,3.3,3.5,4.5,steel)
          continue
        }
        const boxes=rectangles([ring],0,1.5,40)
        for(let i=0;i<boxes.length;i+=4){
          const [l,a,r,c]=boxes.slice(i,i+4)
          solid((l+r)/2,(base+h)/2,(a+c)/2,r-l,h-base,c-a)
        }
        const points=[]
        for(let j=0;j<ring.length;j+=2)points.push(new Vector2(ring[j],ring[j+1]))
        const at=i=>[points[i].x,h,points[i].y]
        for(const [l,m,n] of ShapeUtils.triangulateShape(points,[]))b.tri(at(n),at(m),at(l),steel)
        edges(b,ring,(b,len,i)=>{
          inset(b,0,(h+base)/2,0,len,h-base,wall)
          if(h>main||len<1)return
          const n=Math.max(1,Math.round(len/2.8))
          for(let y=hotel?15.5:3.1;y<main;y+=hotel?3.25:4){
            const a=Math.max(base,y),c=Math.min(y+2.65,h)
            if(c<=a)continue
            if(hotel){
              for(let j=0;j<n;j++){
                const u=len*((j+.5)/n-.5)
                inset(b,u,(a+c)/2,.06,len/n*.73,(c-a)*.83,glass)
                inset(b,u,a+.24,.08,len/n*.8,.12,ivory)
              }
            }else inset(b,0,(a+c)/2,.05,len-.18,c-a,glass)
            if(len>6&&(Math.round(y)+i)%9===1)
              inset(b,len*.21,(a+c)/2,.075,len/n*.72,(c-a)*.72,glow)
          }
          if(!low&&!hotel)for(let j=1;j<n;j++)inset(b,len*(j/n-.5),(h+base)/2,.095,.12,h-base,steel)
          if(!hotel&&h===main&&len>16&&i===(name==='HWT Centre'?5:0)){
            b.box(0,h-3,.18,14,5.6,.35,steel)
            lettering(b,name.split(' ')[0],0,h-3,.4,3.6,ivory)
          }
        })
        bands(b,ring,[h-.35],wall,{h:.68,d:.27})
        if(h===main)outline(b,ring,h,copper,.16)
        base=h
      }
    }}
}

function precinct(b,block,solid,low){
  // The raised slab and its collision share the same top throughout.
  function slab(l,r,a,c,y=5.8){
    block((l+r)/2,y-.25,(a+c)/2,r-l,.5,c-a,stone)
    b.box(l,y-.23,(a+c)/2,.15,.49,c-a,steel)
  }
  function rail(x,a,c){
    if(!low)for(let z=a;z<c;z+=1.65)b.box(x,6.34,z,.09,1.08,.09,steel)
    b.box(x,6.86,(a+c)/2,.13,.13,c-a,zinc)
    b.box(x,6.31,(a+c)/2,.07,.07,c-a,zinc)
    solid(x,6.34,(a+c)/2,.13,1.08,c-a)
  }
  function sign(x,y,z,text,size,width,yaw=-Math.PI/2){
    b.push(x,y,z,yaw)
    b.box(0,0,0,width,1.75*size,.16,steel)
    b.box(0,-.86*size,.09,width,.055,.08,copper)
    lettering(b,text,0,0,.11,size,ivory,.85)
    b.pop()
  }
  // Hamer Hall's existing riverside steps return onto the upper gallery.
  slab(481,494,-244,-238.3)
  slab(481,487.6,-238.3,-215)
  slab(487.6,493,-225,-215)
  slab(481,499,-215,-192)
  slab(482,498,-192,-162)
  slab(470,482,-170,-130)
  slab(459,478,-130,-121)
  slab(459,469,-121,-47)
  slab(451,464,-47,-19)
  slab(456,464,-19,-6)
  sign(458.83,5.06,-80.5,'SOUTHGATE',.89,10.8)
  sign(480.85,5.02,-203.5,'HAMER HALL',.8,10)
  sign(450.82,5.04,-31,'RIVER TERRACE',.59,9)
  for(let x=461;x<469;x+=2)for(const z of [-83.5,-77.5])
    b.box(x,5.258,z,1.65,.08,.21,glow)
  for(let z=-212;z< -170;z+=3){
    b.box(490,5.22,z,15,.17,.18,steel)
    for(const x of [485,495])b.box(x,5.11,z,1.46,.06,.14,glow)
  }
  rail(481,-244,-192)
  rail(482,-192,-170)
  rail(470,-170,-130)
  rail(459,-130,-47)
  rail(451,-47,-19)
  for(const [x,z] of [[482,-239],[482,-218],[482,-197],[484,-188],[496,-188],
    [485,-173],[496,-173],[471,-165],[471,-146],[471,-133]]){
    block(x,2.65,z,.58,5.3,.58,steel)
    for(const s of [-1,1])b.rod([x,3.4,z],[x,5.34,z+s*2.1],.12,zinc,5)
  }
  for(let i=0;i<29;i++){
    const h=.2*(i+1)
    block(453.5,h/2,-6.175-i*.45,4.8,h,.46,stone)
    b.box(453.5,h+.012,-5.98-i*.45,4.8,.022,.045,ivory)
  }
  for(const x of [451.2,455.8]){
    b.rod([x,1.06,-6],[x,6.86,-19],.07,zinc,6)
    for(let j=0;j<=7;j++)b.box(x,.54+j*.83,-6-j*1.85,.08,1.08,.08,steel)
  }

  // Southgate Avenue passes under the hotel and the glass roof. Keep
  // its ground floor open, with columns flanking the surveyed corridor.
  slab(498,526,-76,-13,14.5)
  for(const x of [498,511]){
    for(let z=-73;z< -12;z+=8){
      block(x,7.1,z,.55,14.2,.55,steel)
      b.box(x+(x===498?.6:-.6),4.1,z,1.34,.16,.26,glow)
    }
  }
  block(518.8,7,-44.5,14.4,14,63,stone)
  b.push(470.5,48,-23,-Math.PI/2)
  b.box(0,0,-.12,16,3.3,.46,steel)
  lettering(b,'THE LANGHAM',0,0,.16,1.42,ivory)
  b.pop()

  // Recess the riverfront glazing behind the two levels of dining terraces.
  // X is the glass line and the last two values are ends along the Yarra.
  for(const [x,back,a,c] of [[478,498,-162,-121],[469,498,-121,-85],
    [465,498,-76,-47],[461,498,-47,-13],[461,474,-13,-6]]){
    const len=c-a
    block((x+back)/2,7.25,(a+c)/2,back-x,14.5,len,steel)
    b.push(x,0,(a+c)/2,-Math.PI/2)
    const n=Math.round(len/4)
    for(const [y,h] of [[0,5.2],[5.8,4.3],[10.6,3.6]]){
      for(let j=0;j<n;j++){
        const u=len*((j+.5)/n-.5),w=len/n
        inset(b,u,y+h/2,.045,w-.11,h-.16,glass)
        inset(b,u,y+h-.73,.1,w-.12,.07,glow)
        b.box(u-w/2,y+h/2,.18,.18,h,.38,zinc)
        if(!low){
          inset(b,u,y+h/2,.09,.07,h,steel)
          b.box(u,y+h*.69,.14,w,.11,.12,steel)
        }
      }
    }
    for(const y of [5.45,10.32,14.5])b.box(0,y,1.32,len,.44,2.9,steel)
    for(let i=0;i<n;i+=2){
      const u=len*((i+.5)/n-.5)
      b.box(u,2.65,4.62,.32,5.3,.32,steel)
      b.box(u,5.1,2.55,.14,.24,4.7,zinc)
      b.box(u,4.97,2.55,.09,.07,3.86,glow)
    }
    b.pop()
  }
  // Paired doors, transoms and menu panels at each restaurant entrance.
  for(const [x,z] of [[478,-142],[469,-100],[465,-57],[461,-33]]){
    b.push(x,0,z,-Math.PI/2)
    for(const floor of [0,5.8]){
      b.box(0,floor+1.68,.16,2.86,3.36,.21,steel)
      for(const s of [-1,1]){
        inset(b,s*.676,floor+1.65,.29,1.25,3.15,glass)
        b.box(s*.15,floor+1.23,.36,.045,1.05,.05,copper)
      }
      b.box(2.06,floor+1.48,.16,.92,1.39,.23,oak)
      inset(b,2.06,floor+1.48,.29,.82,1.29,ivory)
      for(let j=0;j<8;j++)inset(b,2.06,floor+1.06+j*.12,.296,j%3?.54:.39,.023,steel)
      b.box(0,floor+3.39,.86,4.14,.19,1.8,copper)
      b.box(0,floor+3.21,1.66,4.14,.27,.19,steel)
      b.box(0,floor+3.09,1.62,3.78,.047,.1,glow)
    }
    b.pop()
  }
  // Survey 804083 has a higher octagonal pavilion and long glazed roof.
  block(490,15.95,-112,16,2.9,46,steel)
  block(489,18.96,-110,9,3.12,41,glass)
  for(let z=-129;z< -89;z+=3)b.box(489,20.58,z,9.2,.15,.14,zinc)
  for(const [r,y,h] of [[13.6,14.5,22],[9.4,22,30.5]]){
    const rim=ngon(489,-147,r,8,Math.PI/8)
    b.rod([489,y,-147],[489,h,-147],r,glass,8)
    solid(489,(h+y)/2,-147,r*2,h-y,r*2,0,r*.94)
    bands(b,rim,[y+.22,h-.22],zinc,{h:.45,d:.2})
    edges(b,rim,(b,len)=>b.box(-len/2,(h+y)/2,0,.33,h-y,.33,steel))
  }

  // The atrium is a public east-west passage between the two podiums.
  // Keep the central 9 m at grade clear to Southgate Avenue.
  for(const s of [-1,1]){
    const z=-80.5+s*4.5
    for(let x=462;x<=510;x+=4){
      b.rod([x,14.5,z],[x,18.4,-80.5],.11,zinc,6)
      if(x<510)b.quad([x,14.5,z],[x,18.4,-80.5],[x+4,18.4,-80.5],[x+4,14.5,z],glass)
      if(x%8===6)block(x,7.25,z,.29,14.5,.29,zinc)
    }
    for(let i=0;i<6;i++){
      const x=471+i*7
      b.box(x,2.42,z-s*.21,6.72,4.84,.16,glass)
      b.box(x,3.9,z-s*.33,6.75,.09,.12,glow)
    }
  }
  b.push(462,0,-80.5,-Math.PI/2)
  for(const s of [-1,1])b.rod([s*6,5.8,0],[s*5,16.5,0],.26,zinc,8)
  b.box(0,14.8,0,18,3.45,.7,steel)
  lettering(b,'SOUTHGATE',0,14.85,.4,1.94,ivory,.85)
  for(let i=-5;i<=5;i++)b.box(i,9.32,0,.09,7,.12,zinc)
  b.box(0,9.32,-.1,11,7,.11,glass)
  b.pop()
  for(const sign of [-1,1])solid(486,16.28,-80.5+sign*2.25,48,.34,4.5,0,0,-sign*3.9/4.5)
  solid(462,10.3,-80.5,.45,9,11)
  solid(462,14.8,-80.5,.72,3.45,18)
}

function dining(b,solid,low){
  // Keep furniture against the glass so the upper walk stays continuous.
  for(const [x,a,c] of [[476,-158,-134],[467,-117,-88],[459.8,-41,-26]]){
    for(let z=a;z<c;z+=5.5){
      if(Math.abs(z+142)<2||Math.abs(z+100)<2||Math.abs(z+33)<2)continue
      b.box(x,6.17,z,.15,.74,.15,steel)
      b.box(x,6.56,z,1.3,.1,1.36,oak)
      b.sphere(x,6.77,z,.115,.18,.115,glow,6,4)
      for(const s of [-1,1]){
        b.box(x,6.05,z+s*.98,.74,.5,.5,steel)
        b.box(x,6.32,z+s*.98,.79,.07,.52,copper)
        b.box(x,6.58,z+s*1.21,.74,.63,.08,oak)
      }
      solid(x,6.18,z,1.25,.76,2.45)
      b.box(x,6.18,z+2.72,1.92,.76,.67,steel)
      b.box(x,6.7,z+2.72,1.88,.37,.66,leaf)
      if(!low)for(const u of [-.58,0,.58])b.sphere(x+u,6.93,z+2.72,.41,.31,.35,leaf,6,4)
      solid(x,6.33,z+2.72,1.92,1.06,.67)
    }
  }
  for(const [x,a,c] of [[470,-157,-134],[459,-121,-92],[455,-68,-50],[449,-43,-24]]){
    for(let z=a;z<=c;z+=5.4){
      solid(x,.43,z,1.94,.86,1.94)
      b.rod([x,0,z],[x,3.62,z],.054,steel,6)
      b.rod([x,2.64,z],[x,3.59,z],2.46,ivory,8,.13)
      b.rod([x,.74,z],[x,.86,z],1.05,oak,12)
      for(let i=0;i<4;i++){
        const u=x+1.31*Math.cos(i*Math.PI/2),v=z+1.31*Math.sin(i*Math.PI/2)
        b.box(u,.27,v,.53,.54,.51,copper)
        b.box(u,.57,v,.6,.09,.56,oak)
      }
    }
    solid(x-2.2,.56,(a+c)/2,.7,1.12,c-a+3.2)
    b.box(x-2.2,.42,(a+c)/2,.7,.84,c-a+3.2,steel)
    b.box(x-2.2,.98,(a+c)/2,.66,.41,c-a+3.2,leaf)
  }
}

export const southgate=[
  {name:'Southgate',at:[462,-80.5],build(b,block,solid,low,interior){
    precinct(b,block,solid,low)
    interior(detail=>dining(detail,solid,low),'terrace dining')
  },contains:()=>false,mirror:[[489,-147,21,21,30.5,0],[486,-82,48,150,14.5,0]]},
  tower('804609','HWT Centre',581,-104,101.5,106.5),
  tower('812639','IBM Tower',580,-45,126,131.5),
  tower('809212','The Langham',512,-26,75.5,84.5)
]
