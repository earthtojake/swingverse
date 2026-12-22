// Hamer Hall. Join the 5.8 m Southgate gallery to the Princes Bridge
// landing, with the river-side edge inset from the bend of the quay.
import {lettering,inset} from '../world/bridge/landing/relief.js'

const concrete={kind:'stone',color:0xb9a996},tile={kind:'stone',color:0xb4ac9f}
const steel={kind:'iron',color:0x353545},bronze={kind:'zinc',color:0xae784c}
const light={kind:'light',color:0xffd498},pane={kind:'glass',color:0x1d4351}
const sections=[[244,481,505],[256,484,509],[265,488,534],[270,492,547],[275,496,547],[282,501,547]]
export const hallLevel=z=>5.8-Math.max(0,-z-275)*.8/7

export function hallWalk(b,block,solid,low){
  for(let i=1;i<sections.length;i++){
    const [a,l,r]=sections[i-1],[c,u,v]=sections[i]
    const at=d=>{
      const t=(d-a)/(c-a)
      return [l+t*(u-l),r+t*(v-r),hallLevel(-d)]
    }
    for(let d=a;d<c;d++){
      const [x,w,y]=at(d),[p,q,k]=at(d+1)
      b.quad([x,y+.018,-d],[w,y+.018,-d],[q,k+.018,-d-1],[p,k+.018,-d-1],d%4?tile:concrete)
      b.quad([x,y-.48,-d],[p,k-.48,-d-1],[q,k-.48,-d-1],[w,y-.48,-d],concrete)
      b.quad([x,y,-d],[p,k,-d-1],[p,k-.48,-d-1],[x,y-.48,-d],concrete)
      b.quad([w,y,-d],[w,y-.48,-d],[q,k-.48,-d-1],[q,k,-d-1],concrete)
      solid((x+w+p+q)/4,(y+k)/2-.24,-d-.5,(w+q-x-p)/2,.48,1,0,0,y-k)
      if(!low&&d%2===0)b.rod([x,y,-d],[x,y+1.1,-d],.041,steel,6)
      if(!low&&d%4===0)b.beam([x,y+.031,-d],[w,y+.031,-d],.036,.014,steel)
    }
    const h=hallLevel(-a),k=hallLevel(-c),yaw=Math.atan((l-u)/(c-a))
    for(const y of [.36,1.09])b.rod([l,h+y,-a],[u,k+y,-c],.058,steel,6)
    solid((l+u)/2,(h+k)/2+.54,-(a+c)/2,.12,1.08,Math.hypot(u-l,c-a),yaw,0,(h-k)*Math.cos(yaw)/(c-a))
  }
  // Retain the walk below the bridge. Turn the terrace rail at the
  // abutment and leave the St Kilda Road approach clear south of it.
  for(const h of [5.4,6.07])b.box(511.5,h,-281.94,21,.093,.13,steel)
  for(let j=0;j<=14;j++)b.box(501+j*1.5,5.55,-281.94,.085,1.1,.097,steel)
  solid(511.5,5.53,-281.94,21,1.06,.12)
  b.box(524,4.77,-281.97,46,.46,.12,concrete)
  for(const [x,z] of [[488,-248],[492,-259],[501,-270]]){
    b.rod([x,0,z],[x,5.35,z],.48,concrete,12,.68)
    solid(x,2.66,z,1.07,5.32,1.07,0,.535)
    b.rod([x,4.56,z],[x-2.2,5.32,z],.38,concrete,8,.52)
  }
  // A row of stone seats faces the river, on the inland side of the rail.
  for(const [x,z] of [[485,-250],[488,-260],[492,-266],[500,-275]]){
    const y=hallLevel(z)
    b.box(x,y+.23,z,.86,.46,2.88,concrete,-.4)
    for(let j=-2;j<=2;j++)b.box(x+j*.148,y+.49,z+j*.063,.132,.06,2.8,bronze,-.4)
    solid(x,y+.26,z,.86,.52,2.88,-.4)
  }
  // Angled supports and a glazed foyer below the public terrace.
  for(let i=0;i<6;i++){
    const z=-244-i*4.44,x=493.1+i*.81
    b.push(x,0,z,-Math.PI/2-.18)
    inset(b,0,2.67,0,4.56,5.34,pane)
    for(const s of [-1,1])b.box(s*1.1,2.69,.09,.08,5.38,.19,steel)
    b.beam([-2.15,0,.17],[i%2?-.6:-3.68,5.31,.34],.59,.68,concrete)
    b.box(0,4.44,.15,4.6,.12,.15,bronze)
    if(i===2)lettering(b,'HAMER HALL',0,3.7,.22,.42,light)
    b.pop()
    solid(x,2.66,z,4.56,5.32,.28,-Math.PI/2-.18)
  }
  // Entrance glazing, timber soffit and a broad, sheltering canopy.
  b.push(527,0,-272.16,Math.PI)
  for(let i=-3;i<=3;i++){
    const x=i*2.32
    b.box(x,8.07,-.91,2.34,4.54,2,pane)
    for(const s of [-1,1]){
      b.box(x+s*1.13,8.09,.16,.093,4.58,.17,bronze)
      b.box(x+s*.11,7.21,.24,.06,.91,.13,light)
    }
    b.box(x,9.17,.15,2.32,.12,.18,bronze)
  }
  b.box(0,10.51,2.07,19.2,.43,5.76,bronze)
  b.box(0,10.45,4.91,19.25,.43,.21,steel)
  b.box(0,10.33,5.03,19.25,.06,.05,light)
  for(let j=-17;j<=17;j++){
    b.box(j*.53,10.26,2.43,.13,.13,4.85,bronze)
    if(j%3===0)b.box(j*.53,10.17,2.43,.14,.06,2.78,light)
  }
  b.pop()
  solid(527,8.07,-271.25,16.24,4.54,2)
  solid(527,10.51,-274.23,19.2,.43,5.76)
}
