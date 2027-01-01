// Upper West Side, between Lonsdale Street and Little Bourke Street.
// The four towers share a garden podium but have separate plant rooms.
import {Batch,STREET} from '../island/water/kit.js'
import {inset} from '../world/bridge/landing/relief.js'
import {surveyTier} from './surveyTier.js'
import survey from './upperWest.json' with {type:'json'}
import {storefront} from './frontage.js'
import {elevation} from './grade.js'

export const upperDatum=elevation(-406,777)
const heights=new Set(Object.values(survey).flatMap(t=>Object.keys(t).map(Number)))
export const upperStrip=(x,z,h)=>x> -450&&x< -352&&z>718&&z<849&&heights.has(h)
const slate={kind:'tar',color:0x535964},white={kind:'stone',color:0xdfdad0}
const dark={kind:'iron',color:0x232b36},gold={kind:'paint',color:0xde903b}
const green={kind:'leaf',color:0x647d44},paving={kind:'stone',color:0xbfae98}
const glass=[0x192333,0x25364d,0x314f69,0x427399,0x6998b2,0x9cbac9].map(color=>({kind:'glass',color}))

function section(b,shops,id,base,top,floors,low){
  const podium=top===16.6,plant=!floors,mid=(base+top)/2,h=top-base
  surveyTier(b,survey[id][top.toFixed(1)],top,.38,podium?green:slate,(w,angle,p,i)=>{
    const shade=1+Math.round(1+Math.sin(angle+.4))
    const bays=Math.max(1,Math.round(w/(low?4.4:2.65))),unit=w/bays
    const ribbon=id===813286||id===810128||id===818417&&Math.cos(angle)<0
    const frame=ribbon?white:dark
    if(plant||w<1.2){
      inset(b,w/2,mid,0,w,h,plant?slate:frame)
      if(plant&&w>3)for(let j=.45;j<h;j+=low?1.4:.57)inset(b,w/2,base+j,.02,w,.085,dark)
      return
    }
    for(let j=0;j<bays;j++){
      const x=(j+.5)*unit
      inset(b,x,mid,0,unit,h,glass[shade+(j+i)%2])
      inset(b,j*unit,mid,.025,.114,h,frame)
      if(!low&&floors>10){
        // Broken reflections and intermittent amber infill panels.
        for(let k=1+(i+j*3)%5;k<floors;k+=5){
          const seed=(k*7+j*17+i)%13
          inset(b,x,base+(k+.5)*h/floors,.015,unit-.16,h/floors-.23,
            seed===0?gold:glass[seed%6])
        }
      }
    }
    for(let k=1;k<=floors;k++){
      const y=base+k*h/floors
      inset(b,w/2,y-.13,.046,w,ribbon?.32:.17,frame)
      if(!low&&ribbon)inset(b,w/2,y-.46,.04,w,.31,dark)
    }
    if(podium&&w>7){
      const x=p.x+w/2*Math.cos(angle),z=p.y-w/2*Math.sin(angle)
      shops.push(x,STREET+elevation(x,z),z,angle)
      storefront(shops,x,z,angle,.12,w/2,i,low)
      shops.pop()
      b.box(w/2,6,.48,w,.24,1.05,dark)
      // Staggered rows of blue and silver panels along the retail podium.
      for(let k=0;k<(low?4:10);k++){
        const m=low?4:10
        for(let j=0;j<bays;j++){
          const seed=(j*13+k*23+i)%11
          inset(b,(j+.5)*unit,6.3+(k+.5)*10/m,.08+.04*(seed%4),
            unit-.06,10/m-.1,seed<2?white:glass[seed%6])
        }
      }
    }
  })
}

export function upperWest(ctx){
  const b=new Batch(),shops=new Batch()
  b.push(0,STREET+upperDatum,0)
  for(const [id,start,tiers] of [
    [818417,-3,[[16.6,4],[25.2,3],[139.5,41],[145,2],[149.3],[150.7],[153]]],
    [809143,16.6,[[140.1,43],[148.2]]],
    [810128,-3,[[117.4,41],[122.1],[124]]],
    [813286,16.6,[[76.8,21],[80.9],[82.7]]],
    [809143,-3,[[7.3,2]]],[809143,-3,[[7.1,2]]]
  ]){
    let base=start
    for(const [top,floors] of tiers){
      section(b,shops,id,base,top,floors,ctx.low)
      base=top
    }
  }
  // Level garden paths leave the centre of the deck open for landings.
  for(const [x,z,w,d] of [[-404,764,46,2.1],[-401.5,750,2.2,26],[-383,780,2.1,34],[-420,798,51,2]])
    b.box(x,16.61,z,w,.025,d,paving)
  const leaves=[0x846c39,0x3e643b,0x758a44,0x9ca45b].map(color=>({kind:'leaf',color}))
  const seat={kind:'wood',color:0xa25c39},lamp={kind:'light',color:0xffd392}
  for(const [x,z,len] of [[-425,756,31],[-425,770,25],[-396,771,13],[-393,749,18],[-418,762,12]]){
    b.box(x,16.76,z,len,.32,1.53,paving)
    for(let i=0;i<len;i+=ctx.low?2:1){
      const u=x-len/2+i+.5
      b.sphere(u,17,z,.88,.48+.09*(i%5),.83,leaves[(i*3+len)%4],ctx.low?4:6,3)
      if(i%8===4){
        b.rod([u,17,z],[u,19.46,z],.118,seat,6,.076)
        b.sphere(u,19.65,z,1.34,1.67,1.31,leaves[i%3+1],ctx.low?5:8,4)
      }
    }
  }
  for(const [x,z] of [[-423,766.4],[-411,766.4],[-395,766.4],[-392,761.5],[-409,761.5]]){
    for(const u of [-1,1])b.box(x+u,16.83,z,.14,.46,.6,dark)
    for(const u of [-.22,0,.22])b.box(x,17.09,z+u,2.6,.09,.19,seat)
    b.box(x+1.8,17,z,.22,.8,.22,dark)
    b.box(x+1.8,17.43,z,.23,.13,.23,lamp)
  }
  b.pop()
  b.build(ctx,{name:'Upper West Side'})
  const mesh=shops.build(ctx,{name:'Upper West Side retail'})
  mesh.geometry.computeBoundingBox()
  ctx.tick(()=>{
    if(ctx.camera)mesh.visible=mesh.geometry.boundingBox.distanceToPoint(ctx.camera.position)<(ctx.low?110:195)
  })
}
