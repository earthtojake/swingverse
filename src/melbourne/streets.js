import {deckStart,deckCrest,deckHeight,collinsDeck} from './collinsDeck.js'
import {spencerExchange} from './spencerExchange.js'
import {planeTree} from './planeTree.js'
import {mallFurniture} from './mallFurniture.js'
import {bridgeStart,williamPoint,williamStops} from './william.js'
import {Matrix4} from 'three'
import {bourkeTree,kerbTree,russellTree,crossStreetTree} from './avenueTrees.js'
import {lonsdaleTree,treePit} from './lonsdale.js'
import {batmanAvenue} from './batman.js'
import {outsideStairs} from './stationCuts.js'
import {springBends,springZ} from './spring.js'
import {routes,islands} from './tramStops.js'
import {footways} from './footways.js'
import {number,stopLabel} from './platformSigns.js'
import {drape,libraryCuts,roadElevation} from './grade.js'
import {Batch,rng} from '../world/batch.js'
import {lanes} from './lanes.js'
import {lines,junctions,platforms,centre,elizabethStops} from './trams.js'
import trees from './trees.json' with {type:'json'}

const road={kind:'asphalt',color:0x383748}
const stripe={kind:'paint',color:0xffeba6}
const rail={kind:'iron',color:0xc3c3cd}
const iron={kind:'iron',color:0x353347}
const stone={kind:'stone',color:0xb29991}
export const crossings=junctions
export const avenues=[-696,-464,-232,0,232]

// Poured track slabs with recessed dark channels framing each rail.
// Grade all the strips against the same triangles as the running surface.
// Stop the concrete short of the dashed line and leave a centre seam.
const slab={kind:'stone',color:0x6b686c}
const channel={kind:'iron',color:0x292632}
const seam={kind:'asphalt',color:0x34343b}
function trackBed(strip,side,level,start,end){
  const mid=(start+end)/2,length=end-start
  strip(side*1.82,level+.024,mid,3.5,.012,length,slab)
  strip(side*3.54,level+.033,mid,.085,.008,length,seam)
  for(const u of [1.2,2.6]){
    strip(side*u,level+.042,mid,.34,.01,length,channel)
    strip(side*u,level+.09,mid,.13,.04,length,rail)
  }
}

// At a junction the cross street sits lower than the avenue. Lift its
// running faces through the diamond so the avenue slab cannot hide them.
const crossingSteel={kind:'zinc',color:0x8c898b}
function diamond(strip,x,z){
  const along=strip(x,z,false),across=strip(x,z,true)
  for(const s of [-1,1]){
    across(1.82*s,.129,0,3.5,.012,19,slab)
    for(const a of [1.2,2.6]){
      across(a*s,.158,0,.34,.02,19,channel)
      across(a*s,.201,0,.13,.036,19,rail)
      for(const c of [-2.6,-1.2,1.2,2.6]){
        along(c,.168,-a*s,.78,.02,.78,crossingSteel)
        along(c,.183,-a*s,.34,.012,.78,channel)
        across(a*s,.194,c,.34,.012,.78,channel)
      }
    }
  }
}

// Rotate each street into its own frame so the grid shares the same markings.
function avenue(b,half,intersections,tracks,level,start=-half,trackStart=start,trackEnd=half,strip=b.box.bind(b),spring=false){
  strip(0,level,(half+start)/2,19,.02,half-start,road)
  for(const side of [-1,1]){
    strip(side*12.1,level+.02,(half+start)/2,5,.045,half-start,stone)
    strip(side*9.55,level+.05,(half+start)/2,.22,.08,half-start,stripe)
    if(tracks)trackBed(strip,side,level,trackStart,trackEnd)
    for(let z=start+4;z<half;z+=9){
      if((!spring||z-235< -440||z-235> -268)&&intersections.every(v=>Math.abs(v-z)>21))b.box(4.1*side,level+.04,z,.14,.02,4,stripe)
    }
    for(const z of intersections){
      if(z+side*19<start||z+side*19>half)continue
      for(let i=-8;i<=8;i+=2)b.box(i,level+.065,z+side*16,.94,.02,3.5,stripe)
      b.box(side*6.5,level+.055,z+side*19,5.3,.02,.28,stripe)
    }
  }
}

// Pave over the traffic markings from Swanston to Elizabeth. Leave the
// rail heads exposed and keep each boarding platform clear of furniture.
function mallPaving(b){
  const paver={kind:'stone',color:0x807b84}
  for(let i=0;i<49;i++){
    const z=-276+4*i
    b.box(0,.19,z,30,.04,3.96,i%4?paver:stone)
    for(const s of [-1,1]){
      b.box(s*3.3,.217,z,.18,.01,4,stripe)
      b.box(s*9.7,.219,z,.33,.01,4,iron)
    }
  }
}

function canopy(ctx,street){
  const rand=rng(308)
  // Keep the survey order for colour variation but give each tile a
  // tight bounding sphere. A street view can cull whole blocks behind it.
  const tiles=new Map()
  for(const [originalX,original,r] of trees){
    const id=Math.floor(originalX/400)+','+Math.floor(original/400)
    if(!tiles.has(id))tiles.set(id,new Batch())
    const b=tiles.get(id)
    // Keep trunks clear of the moving traffic and the track pair.
    const row=russellTree(originalX,original)??crossStreetTree(originalX,original)
    const [x,along,median]=row??lonsdaleTree(originalX,original)??
      bourkeTree(originalX,original)??kerbTree(originalX,original)??[originalX,original]
    let z=along
    if(median){
      b.push(x,0,z,row?Math.PI/2:0)
      treePit(b,0,street+.125,0,ctx.low)
      b.pop()
    }
    if(x> -440&&x< -268&&Math.abs(z+992)<14){
      const side=Math.sign(z-springZ(x))
      const edge=springZ(x,side*9.55)+side*.83
      if(side*(z-edge)<0)z=edge
    }
    // The council honey locust row runs down the middle of Hardware
    // Lane. Fork the trunks overhead to leave the walking level clear.
    if(x>-342&&x< -246&&Math.abs(z-71)<1){
      const y=street+5.95+rand()*.72
      const wood={kind:'wood',color:0x694737}
      b.rod([x,street,z],[x,y-1.4,z],.1,wood,6,.077)
      for(const s of [-1,1]){
        b.rod([x,y-2.1,z],[x+s*.61,y,z+s*.55],.069,wood,5,.027)
        b.sphere(x+s*.61,y,z+s*.55,1.18,1.27,1.4,
          {kind:'leaf',color:s===1?0x7c9346:0x536937},7,4)
      }
      continue
    }
    // Keep the surveyed tree beside the Block Arcade door but lift
    // its canopy above the approach and the third-person camera.
    const entrance=Math.hypot(x+10.3,z+130.2)<.5||Math.hypot(x+644.4,z+305.4)<.5
    // Keep the chase camera clear of the lower foliage on sloping roads.
    const shade=rand()
    const market=x>16&&x<100&&z>290&&z<312
    if(market||!entrance&&(Math.abs(x+232)<14||Math.abs(x)<14)&&r>=2.25&&z>=-977&&z<=848){
      planeTree(b,x,street,z,r,shade,ctx.low)
      continue
    }
    const y=street+(entrance?5.7:4.4)+r*1.12
    b.rod([x,street,z],[x,y,z],.21,{kind:'wood',color:0x5a4142},5,.12)
    b.sphere(x,y,z,r,r*1.12,r,{kind:'leaf',color:shade<.45?0x466450:0x707d43},6,4)
    if(Math.abs(x)<135){
      b.sphere(x-r*.48,y+r*.42,z+r*.28,r*.74,r*.72,r*.75,
        {kind:'leaf',color:shade<.45?0x899852:0xb5a44d},6,3)
    }
  }
  for(const b of tiles.values())drape(b.build(ctx,{name:'Melbourne street trees'},true),true)
}

// La Trobe shelters share a single mesh. Short sections keep the roof
// contact and fascia together where the fall changes near Swanston.
function laTrobeRoof(ctx,b,street,x,z,side){
  const u=x+.18*side
  const green={kind:'paint',color:0x147b62},lamp={kind:'light',color:0xffefcf}
  const screen={kind:'glass',color:0x508083}
  for(let k=-10;k<=10;k+=4){
    const v=z+k,a=street+roadElevation(u,v-2),c=street+roadElevation(u,v+2)
    const m=new Matrix4(),slope=(c-a)/4
    m.elements[9]=slope
    m.setPosition(u,(a+c)/2,v)
    b.push(m)
    b.box(0,3.35,0,2.62,.17,4,green)
    b.box(0,3.21,0,2.54,.12,4,lamp)
    b.box(.94*side,1.81,-1.94,.1,3.04,.12,iron)
    if(k===10)b.box(.94*side,1.81,1.94,.1,3.04,.12,iron)
    b.box(.94*side,1.71,0,.043,1.49,3.8,screen)
    if(!ctx.low){
      b.box(-1.26*side,3.18,0,.074,.13,4,rail)
      b.box(.89*side,1.5,0,.07,.088,3.84,stripe)
      for(const t of [-1,1])b.box(t*.91,3.438,0,.081,.046,4,rail)
    }
    b.pop()
    ctx.solid(u,(a+c)/2+3.35,v,2.62,.17,4,{slope,tag:'shelter'})
    ctx.solid(u+.94*side,(a+c)/2+1.69,v,.11,1.63,4,{slope,grip:false,tag:'prop'})
  }
}

function stop(ctx,b,paving,shelters,street,line,route,z,side,name,length){
  const x=line+side*4.9
  function solid(u,y,v,w,h,d){
    const a=x+side*u,c=z+side*v
    const l=roadElevation(a,c-d/2),r=roadElevation(a,c+d/2)
    ctx.solid(a,street+y+(l+r)/2,c,w,h,d,{slope:(r-l)/d})
  }
  // Split the surface and safety stripe at every change of grade.
  function top(u,w,h,style){
    const a=x+side*u-w/2,c=a+w,l=z-length/2,r=z+length/2,y=street+h
    outsideStairs(paving,[[a,y,l],[a,y,r],[c,y,r],[c,y,l]],style)
  }
  top(0,2.9,.3,stone)
  top(-1.34,.19,.32,stripe)
  const paired=line===-696&&z!==-939
  if(paired)laTrobeRoof(ctx,shelters,street,x,z,side)
  else solid(.18,3.35,0,2.62,.17,14)
  b.push(side*4.9,0,z,side>0?0:Math.PI)
  for(const s of [-1,1])b.box(s*1.43,.15,0,.04,.29,length,stone)
  for(const v of [-6,0,6]){
    solid(.97,.54,v,.64,.55,3.4)
    if(v!==0){
      b.box(1.18,1.65,v,.13,3.3,.12,iron)
      solid(1.18,1.65,v,.13,3.3,.12)
    }
    for(const k of [-1,1])b.box(.98,.54,v+k*1.3,.48,.5,.09,iron)
    for(let k=0;k<4;k++)b.box(.72+k*.15,.78,v,.13,.09,3.4,stone)
    b.box(1.22,1.08,v,.08,.49,3.4,iron)
  }
  for(const s of [-1,1]){
    // Short ramp from the track paving to each end of the boarding strip.
    const l=length/2
    b.quad([-1.45,.3,s*l],[1.45,.3,s*l],[1.45,.13,s*(l+2)],[-1.45,.13,s*(l+2)],stone)
    b.box(.03,.31,s*(l-.52),2.58,.018,.44,stripe)
    for(let v=7;v<l-2;v+=2)b.box(1.36,.87,s*v,.06,1.14,.08,iron)
    solid(1.36,.86,s*(l+4)/2,.08,1.16,l-8)
    b.box(1.36,1.4,s*(l+4)/2,.08,.08,l-8,iron)
    b.box(1.36,.6,s*(l+4)/2,.08,.08,l-8,iron)
  }
  b.push(.76,2.66,0,-Math.PI/2)
  b.box(0,0,0,9.9,.85,.16,iron)
  for(const yaw of [0,Math.PI]){
    b.push(0,0,0,yaw)
    stopLabel(b,name,.096,.46,stripe)
    b.pop()
  }
  b.pop()
  for(const v of [3.5-length/2,length/2-3.5]){
    b.box(1,1.68,v,.12,2.93,.12,iron)
    b.box(1,3,v,.94,1.04,.16,0x167d56)
    b.box(1,3.39,v,.96,.12,.18,stripe)
    for(const yaw of [0,Math.PI]){
      b.push(1,2.93,v,yaw)
      number(b,route,0,0,.1,.58,stripe)
      b.pop()
    }
  }
  if(!paired)b.box(.18,3.35,0,2.62,.17,14,{kind:'paint',color:0x1b846a})
  if(!paired)b.box(.18,3.19,0,2.5,.14,13.9,{kind:'light',color:0xffebba})
  b.pop()
}

// Narrow island platforms leave the outer lanes clear for traffic.
function trackPlatforms(ctx,b,street,stops,centre,end){
  const green={kind:'paint',color:0x087252}
  const amber={kind:'paint',color:0xfbb648}
  const milk={kind:'light',color:0xffefce}
  for(const [x,name,,id] of stops)for(const side of [-1,1]){
    if(stops===elizabethStops&&x===180&&side===1)continue
    const z=u=>centre(u)+4.28*side
    const y=u=>street+roadElevation(u,z(u))
    // Shear the shelter to the grade. Posts stay vertical on the
    // Princes Bridge approach. Split the boarding edge at each ramp.
    function frame(u,v,h,k){
      const slope=(k-h)/(v-u)
      const m=new Matrix4().makeRotationY(side===1?0:Math.PI)
      m.elements[1]=slope*side
      m.elements[2]=(z(v)-z(u))/(v-u)*side
      m.setPosition((u+v)/2,(h+k)/2,(z(u)+z(v))/2)
      b.push(m)
      return slope
    }
    const cuts=[x-20,x-17,x,x+17,x+20]
    if(id===302208){
      cuts.push(...libraryCuts(x-20,x+20,z(x)))
      cuts.sort((a,b)=>a-b)
    }
    const deck=u=>y(u)+.36-.08*Math.max(0,Math.abs(u-x)-17)
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],c=cuts[i],h=deck(a),k=deck(c)
      const slope=frame(a,c,h,k)
      b.box(0,-.126,0,c-a,.252,1.84,stone)
      b.box(0,.014,-.78,c-a,.028,.18,amber)
      b.pop()
      ctx.solid((a+c)/2,(h+k)/2-.126,(z(a)+z(c))/2,1.84,.252,c-a,
        {yaw:Math.PI/2,slope,tag:'bridge',grip:false})
    }
    frame(x-8,x+8,y(x-8),y(x+8))
    for(const u of [-7,0,7]){
      b.box(u,1.8,.66,.12,3,.13,iron)
      b.box(u,.78,.34,2.6,.12,.43,iron)
    }
    b.box(0,3.45,0,16,.19,1.95,green)
    b.box(0,3.32,0,14,.06,.18,milk)
    b.box(0,2.96,.67,Math.max(7,name.length*.35+.52),.73,.18,iron)
    for(const yaw of [0,Math.PI]){
      b.push(0,2.96,.67,yaw)
      stopLabel(b,name,.1,.4,milk)
      b.pop()
    }
    for(const u of [-14,14]){
      b.box(u,1.87,.53,.13,3.2,.13,iron)
      b.box(u,3.31,.53,.89,.82,.13,green)
      b.box(u,3.65,.53,.92,.12,.15,amber)
      b.box(u,1.79,.53,.63,.96,.15,stripe)
    }
    b.pop()
  }
  // Wires cross above Princes Bridge and follow the ramp independently
  // of the ground beneath. Do not run support poles through tram crossings.
  for(const side of [-1,1]){
    for(let x=-780;x<end;x+=5){
      const point=v=>{
        const u=Math.min(v,end)
        return [u,street+6.96+roadElevation(u,centre(u)),centre(u)+side*1.9]
      }
      b.rod(point(x),point(x+5),.034,iron,4)
    }
  }
  for(let x=-760;x<end-10;x+=40){
    if(avenues.some(v=>Math.abs(x-v)<16))continue
    const z=centre(x),y=street+roadElevation(x,z)
    const w=x>310&&x<522?13.9:9.75
    for(const d of [-w,w])b.rod([x,y,z+d],[x,y+7.5,z+d],.1,iron,6,.06)
    b.box(x,y+7.06,z,.06,.065,2*w,iron)
  }
}

// Above the William Street crest, bend along Flinders Lane then return
// to the Market Street alignment. Terminate at the bridge platform rails.
function marketRails(b,street){
  const end=bridgeStart-58
  const at=(d,u,h)=>{
    const [x,z]=williamPoint(d,u)
    return [x,street+roadElevation(x,z)+h,z]
  }
  const bed={kind:'asphalt',color:0x514d54}
  for(let a=92;a<end;a+=2){
    const c=Math.min(a+2,end)
    const y=d=>.092+.062*Math.max(0,Math.min(1,(d-270)/15,(end-d)/15))
    b.quad(at(a,-3.45,y(a)),at(c,-3.45,y(c)),at(c,3.45,y(c)),at(a,3.45,y(a)),bed)
    for(const s of [-1,1]){
      for(const u of [1.18,2.62])
        b.beam(at(a,s*u,y(a)+.056),at(c,s*u,y(c)+.056),.145,.052,rail)
      b.rod(at(a,s*1.9,6.96),at(c,s*1.9,6.96),.034,iron,4,.034,false)
    }
  }
  for(const d of [108,139,172,206,230,264,301]){
    for(const s of [-1,1])b.rod(at(d,s*5.6,0),at(d,s*5.6,7.4),.096,iron,6,.065)
    b.rod(at(d,-5.6,7.05),at(d,5.6,7.05),.05,iron,4)
  }
}

export function streets(ctx,street){
  const b=new Batch()
  const paving=new Batch(),shelters=new Batch()
  const strip=(x,z,across,target=paving)=>(a,y,c,w,h,d,style)=>{
    const point=(u,v)=>across?[x+v,street+y+h/2,z-u]:[x+u,street+y+h/2,z+v]
    const l=a-w/2,r=a+w/2,m=c-d/2,n=c+d/2
    if(!across&&x===0&&n>deckStart){
      const cuts=[m,...[deckStart,deckCrest].filter(q=>q>m&&q<n),n]
      const at=(u,v)=>[u,street+y+h/2+deckHeight(v),v]
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],c=cuts[j]
        outsideStairs(target,[at(l,a),at(l,c),at(r,c),at(r,a)],style)
      }
      return
    }
    if(across&&z===-992){
      const cuts=[x+m,...springBends.filter(q=>q>x+m&&q<x+n),x+n]
      const at=(q,u)=>[q,street+y+h/2,springZ(q,-u)]
      for(let j=1;j<cuts.length;j++){
        const a=cuts[j-1],c=cuts[j]
        outsideStairs(paving,[at(a,l),at(c,l),at(c,r),at(a,r)],style)
      }
      return
    }
    outsideStairs(target,[point(l,m),point(l,n),point(r,n),point(r,m)],style)
  }
  // Continue Swanston Street across Princes Bridge to St Kilda Road.
  b.push(821,street,-298,Math.PI/2)
  const south=strip(821,-298,true)
  south(0,.04,0,49,.045,598,road)
  avenue(b,299,[-206,99],true,.10,-299,-299,299,south)
  for(const s of [-1,1]){
    south(s*17,.085,0,1.4,.12,598,stone)
    south(s*25,.075,0,5,.1,598,stone)
    for(let i=-281;i<=281;i+=36){
      b.rod([s*17,0,i],[s*17,8,i],.13,iron,6)
      b.box(s*17,7.9,i,.72,.45,.72,{kind:'light',color:0xffedaa})
    }
  }
  b.pop()
  for(const z of crossings){
    b.push(-235,street,z,Math.PI/2)
    // William terminates at Flinders. Extending this strip through
    // Enterprize Park put the west footway over the turning basin.
    const end=z===400?485:z===-760?500:z===-64?480:545
    avenue(b,end,avenues.map(x=>x+235),[-992,-296,-64,400,864].includes(z),.018,-545,-545,z===864?500:z===-64?435:z===400?327:545,strip(-235,z,true),z===-992)
    b.pop()
  }
  for(const x of avenues){
    b.push(x,street,0)
    if(x===-232)mallPaving(b)
    // The western leg of Bourke is the elevated pedestrian bridge.
    // End the road and its markings at the far kerb of Spencer Street.
    avenue(b,x===-232?873.6:1020,crossings,x!==-464,.115,-982,x===232?-720:-965,x===-232?838:1020,strip(x,0,false))
    b.pop()
  }
  const plates=new Batch()
  for(const x of avenues)for(const z of [-296,-64,400,864]){
    if(x===-464||x===-232&&z===864||x===232&&(z===-64||z===400))continue
    diamond((u,v,across)=>strip(u,v,across,plates),x,z)
  }
  plates.build(ctx,{name:'Tram crossing diamonds'})
  for(const [line] of lines){
    b.push(line,street,0)
    for(const z of line===232?[]:line===-232?[-939,811]:[-939]){
      const sign=z<0?1:-1
      for(const d of [-.7,.7])b.rod([-1.9*sign+d,.205,z],[1.9*sign+d,.205,z+36*sign],.08,rail,5)
    }
    for(const [z,s,label,length,route=routes.get(line).number] of islands(line))
      stop(ctx,b,paving,shelters,street,line,route,z,s,label,length)
    const end=line===-232?838:1020
    for(let z=line===232?-690:-920;z<end;z+=46){
      if(crossings.some(v=>Math.abs(v-z)<15))continue
      for(const x of [-9.7,9.7]){
        b.rod([x,0,z],[x,8,z],.125,iron,6,.075)
        b.box(x*.92,6.5,z,1.68,.1,.14,iron)
        b.box(x*.85,6.39,z,.79,.18,.37,{kind:'light',color:0xffcd75})
      }
      b.box(0,7,z,19.4,.045,.045,iron)
    }
    for(const x of [-1.9,1.9]){
      const last=line===232?-520:end
      if(last<end)b.box(x,6.96,(end+last)/2,.05,.05,end-last,iron)
      for(let v=line===232?-720:-965;v<last;v+=5){
        const span=Math.min(5,last-v)
        b.box(x,6.96,v+span/2,.05,.05,span,iron)
      }
    }
    b.pop()
  }
  lanes(ctx,avenues,crossings)
  footways(ctx)
  mallFurniture(ctx)
  const transit=new Batch()
  trackPlatforms(ctx,transit,street,platforms,centre,1120)
  const william=new Batch()
  trackPlatforms(ctx,william,street,williamStops,()=>400,92)
  marketRails(william,street)
  william.build(ctx,{name:'William Street tram platforms and wires'})
  const elizabeth=new Batch()
  trackPlatforms(ctx,elizabeth,street,elizabethStops,()=>-64,200)
  // A northbound car leaves the terminal on the arrival track and
  // takes this crossover on the flat approach to Collins Street.
  for(const side of [-1,1]){
    elizabeth.rod([100,street+.11,-62.1+side*.7],[148,street+.11,-65.9+side*.7],.066,rail,5)
    elizabeth.box(200,street+.53,-64+side*1.9,.24,1.05,2.64,iron)
    elizabeth.box(199.8,street+.9,-64+side*1.9,.19,.24,2.61,stripe)
  }
  elizabeth.rod([100,street+6.96,-62.1],[148,street+6.96,-65.9],.034,iron,4)
  elizabeth.build(ctx,{name:'Elizabeth Street tram platforms and wires'})
  batmanAvenue(ctx)
  spencerExchange(ctx)
  transit.build(ctx,{name:'Swanston tram platforms and wires'})
  shelters.build(ctx,{name:'La Trobe Street shelters'})
  paving.build(ctx,{name:'Graded roads'})
  drape(b.build(ctx,{name:'Hoddle Grid'}),true)
  collinsDeck(ctx)
  canopy(ctx,street)
}
