// Council structure 800617. Local d follows King Street towards Crown.
// The 5 m and 11 m survey extrusions describe separate carriageways.
const yaw=Math.atan2(1,.264),x=Math.sin(yaw),z=Math.cos(yaw)
export const kYaw=yaw
export const kPoint=(d,u=0)=>[365+x*d+z*u,634+z*d-x*u]
export const kings=['Kings Bridge',...kPoint(-12),...kPoint(129),40]
export const upper=[[-56,0],[-12,3.9],[20,6.4],[60,9],[100,10.6],[130,11],[152,11],[183,11.5],[205,12],[225,12.5],[245,13],[322,13]]
export const lower=s=>[[-29,0],[-7,4.2],[12,5],[106,5],[s>0?119:135,4.9],[s>0?143:154,3.5],[s>0?180:191,0]]
const west=lower(-1),east=lower(1)
export function kLevel(d,spans){
  if(d<spans[0][0])return 0
  for(let i=1;i<spans.length;i++){
    const [a,h]=spans[i-1],[b,k]=spans[i]
    if(d<=b)return h+(k-h)*(d-a)/(b-a)
  }
  return 0
}
export function kingsGround(a,b){
  const d=(a-365)*x+(b-634)*z,u=(a-365)*z-(b-634)*x
  if(d>=upper[0][0]&&d<=upper.at(-1)[0]&&Math.abs(u-wayOffset(d))<9.5)
    return kLevel(d,upper)
  const side=u>0?east:west
  if(Math.abs(u)<=20&&d>=side[0][0]&&d<=side.at(-1)[0])return kLevel(d,side)
}

// Midpoints between the two Kings Way road reserve edges, in bridge axes.
// The last section overlaps the existing 13 m viaduct at Whiteman Street.
export const way=[[152,0],[183,.8],[205,1.7],[225,3.5],[245,6.4],
  [260,9.5],[275,13.5],[290,18.6],[305,24.5],[322,32.5]]
export const wayOffset=d=>kLevel(Math.min(d,way.at(-1)[0]),way)
export const passageWidth=d=>Math.max(13,Math.min(22,22-(d-192)*.2))
export const wayPoint=(d,u=0)=>kPoint(d,wayOffset(d)+u)
