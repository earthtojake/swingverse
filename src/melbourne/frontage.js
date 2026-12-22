// Generic exterior shop bays for exposed survey walls along the Hoddle Grid.
// Keep these separate from the named laneway shops and landmark entrances.
import {inset} from '../world/bridge/landing/relief.js'
import {inside} from '../island/polygon.js'
import segments from './lanes.json' with {type:'json'}
import {avenues,crossings} from './streets.js'
import {elevation} from './grade.js'

const frames={kind:'iron',color:0x292839}
const sill={kind:'stone',color:0x90766e}
const brass={kind:'iron',color:0xe3b77d}
const panes=[0x26334a,0x36415a,0x485567,0x524459,0x513938].map(color=>({kind:'glass',color}))
const cloth=[0x0b5852,0x963932,0x313044,0x94632d,0x345064].map(color=>({kind:'cloth',color}))

// Test the original curved road polygons rather than a grid centre line.
// Chinatown and the hill up to Spring Street have individual façades.
const sideRoads=segments.filter(([,name])=>
  ['Flinders Lane','Little Collins Street','Little Bourke Street','Little Lonsdale Street'].includes(name))
  .map(([,name,ring])=>{
    const x=ring.filter((_,i)=>i%2===0),z=ring.filter((_,i)=>i%2)
    return {name,ring,minX:Math.min(...x),maxX:Math.max(...x),minZ:Math.min(...z),maxZ:Math.max(...z)}
  })

function facesLane(x,z){
  return sideRoads.some(r=>x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ&&
    !(r.name==='Little Bourke Street'&&z< -296)&&inside([r.ring],x,z))
}

export function facesStreet(x,z,angle,front){
  if(x>310||x< -780||z< -1040||z>930)return false
  const s=Math.sin(angle),c=Math.cos(angle)
  return Math.abs(s)>.95&&avenues.some(v=>Math.abs((v-x)/s-front-17)<6)||
    Math.abs(c)>.95&&crossings.some(v=>Math.abs((v-z)/c-front-17)<6)||
    Math.abs(s)>.9&&facesLane(x+(front+2)*s,z+(front+2)*c)
}

export function storefront(b,x,z,angle,front,a,seed,low){
  const s=Math.sin(angle),c=Math.cos(angle)
  const floor=u=>elevation(x+front*s+u*c,z+front*c-u*s)-elevation(x,z)
  function panel(l,r,y,t,d,style){
    const v=front+d
    b.quad([l,y,v],[r,y,v],[r,t,v],[l,t,v],style)
  }
  const count=Math.min(low?5:10,Math.max(1,Math.round(a/3.6)))
  for(let i=0;i<count;i++){
    const l=2*a*i/count-a,r=l+2*a/count,m=(l+r)/2
    const y=floor(m),e=y+3.56
    const tone=cloth[(seed+Math.floor(i/2))%cloth.length]
    // Step the shelter and transom with the shop. Run glazing and kick
    // plates below the downhill corner so no daylight shows underneath.
    const foot=Math.min(floor(l),y,floor(r))-.16
    panel(l,r,foot,e,.025,panes[(seed+i)%panes.length])
    panel(l,r,foot,y+.28,.05,sill)
    panel(l,r,e-.85,e-.73,.06,frames)
    panel(l,l+.15,foot,e,.07,frames)
    panel(r-.15,r,foot,e,.07,frames)
    if(!low){
      const door=l+Math.min(1.65,(r-l)*.4)
      panel(door-.08,door+.08,foot,e-.75,.08,frames)
      panel(door-.27,door-.21,y+.82,y+1.42,.09,brass)
      for(let u=door+1.7;u<r-.6;u+=1.7)panel(u,u+.075,y+.25,e,.08,frames)
    }
    const depth=seed%4===0?.26:1.46
    const v=front+depth
    for(const h of [e,e-.13]){
      const q=[[l,h,front],[l,h,v],[r,h,v],[r,h,front]]
      b.quad(...(h===e?q:q.reverse()),tone)
    }
    panel(l,r,e-.41,e+.02,depth,tone)
    if(!low)panel(l,r,e-.39,e-.34,depth+.01,brass)
  }
}

// Stagger bay widths and materials along the shopping streets. Use long
// intersecting strips instead of a quad per pane. The small sash bars,
// sills and shaded windows share the storefront distance cut-off.
const trims=[0xdebc90,0x945d49,0xd4bda1,0x917971,0xb7927a,0xb5abaa].map(color=>({kind:'stone',color}))
const iron={kind:'iron',color:0x474654}
const lintel={kind:'stone',color:0xe7d0ac}
const dusk={kind:'glass',color:0xc59367}

export function windowBays(b,detail,a,front,h,base,seed,low){
  const stone=h<=55,kind=seed%6,start=Math.max(base+.12,4.35)
  const n=Math.max(2,Math.min(24,Math.round(a*2/(stone?2.5+kind*.27:3.4))))
  const rows=Math.max(1,Math.round((h-start-.6)/(stone?3.62:4.06)))
  const dx=2*a/n,dy=(h-start-.6)/rows
  const finish=stone?trims[kind]:frames
  const width=stone?dx*(kind%2?.28:.19):.14
  const top=Math.min(h-.6,start+8*dy,38)
  const shade=panes[(kind+1)%panes.length]
  // One continuous recess. Partial floors on narrow parapets are avoided.
  inset(b,0,(start+h-.6)/2,front,2*a,h-start-.6,shade)
  for(let i=0;i<=n;i++){
    const x=i*dx-a
    const edge=i===0||i===n
    const w=edge?Math.min(.53,width):width
    const u=edge?x+(i===0?1:-1)*w/2:x
    inset(b,u,(h+start)/2,front+.064,w,h-start,finish)
    if(i===n||low||top<=start)continue
    const mid=x+dx*.5
    inset(detail,mid,(top+start)/2,front+.045,.082,top-start,iron)
    const j=(seed+7*i)%Math.min(8,rows)
    if((i+kind)%3===0)inset(detail,mid,start+(j+.5)*dy,front+.019,dx-width,dy-.22,(seed+i)%7?panes[(kind+3)%5]:dusk)
    if(stone)inset(detail,x+width*.5,(start+top)/2,front+.085,.09,top-start,sill)
  }
  for(let j=0;j<rows;j++){
    const y=start+j*dy
    const cap=stone?.93:.63
    inset(b,0,y+cap*.5,front+.074,2*a,cap,finish)
    if(y>=top||low)continue
    inset(detail,0,y+cap,front+.103,2*a,.16,stone?lintel:iron)
    inset(detail,0,y+dy*.77,front+.053,2*a,.086,iron)
  }
  inset(b,0,h-.42,front+.085,2*a+.32,.63,stone?lintel:iron)
  if(stone&&!low&&start<38)inset(detail,0,start-.22,front+.112,2*a+.32,.38,lintel)
}
// A continuous mitred parapet has no buried bottom or end caps. One
// outward face, coping and inward face per edge replace four closed boxes.
const zinc={kind:'zinc',color:0xb5a7a0}
export function roofTrim(b,w,d,h,low){
  for(let i=0;i<4;i++){
    b.push(0,h,0,i*Math.PI/2)
    const a=(i%2?d:w)/2,z=(i%2?w:d)/2
    const c=a-.24,l=z-.24
    b.quad([-a,0,z],[a,0,z],[a,.38,z],[-a,.38,z],zinc)
    b.quad([-a,.38,z],[a,.38,z],[c,.38,l],[-c,.38,l],zinc)
    b.quad([c,0,l],[-c,0,l],[-c,.38,l],[c,.38,l],zinc)
    b.pop()
  }
  b.box(0,h+.64,0,4,1.28,3,zinc)
  if(low)return
  // Inset octagonal grilles flush with the top of each air handling unit.
  const y=h+1.298
  for(const x of [-1,1]){
    const p=(u,v)=>[x+u,y,v]
    for(const sign of [-1,1]){
      const a=sign*.33,z=sign*.8
      b.quad(p(-z,a),p(-a,z),p(a,z),p(z,a),frames)
    }
    b.quad(p(-.8,-.33),p(-.8,.33),p(.8,.33),p(.8,-.33),frames)
  }
}
