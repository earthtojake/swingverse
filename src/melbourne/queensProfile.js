// Centreline from council structure 809752 and footways 1389575/1387960.
// d follows the track south, u is positive towards Sandridge Bridge.
const len=Math.hypot(91,31)
export const qx=91/len,qz=31/len,qYaw=Math.atan2(qx,qz)
export const qSpans=Array.from({length:11},(_,i)=>{
  const t=i/10
  return [96*t,4*1.65*t*(1-t)]
})
export function qLevel(d){
  if(d<=0||d>=96)return 0
  const i=Math.min(9,Math.floor(d/9.6)),[a,y]=qSpans[i],[c,h]=qSpans[i+1]
  return y+(h-y)*(d-a)/(c-a)
}
export function queensGround(x,z){
  const dx=x-319,dz=z-302
  if(Math.abs(dx*qz-dz*qx)>15)return 0
  return qLevel(dx*qx+dz*qz)
}
export const qPoint=(d,u=0)=>[319+qx*d+qz*u,302+qz*d-qx*u]
export const qStops=[[-36,'1  FLINDERS ST'],[137,'115  CASINO']]
