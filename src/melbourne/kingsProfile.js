// Council structure 800617. Local d follows King Street towards Crown.
// The 5 m and 11 m survey extrusions describe separate carriageways.
const yaw=Math.atan2(1,.264),x=Math.sin(yaw),z=Math.cos(yaw)
export const kYaw=yaw
export const kPoint=(d,u=0)=>[365+x*d+z*u,634+z*d-x*u]
export const kings=['Kings Bridge',...kPoint(-12),...kPoint(129),40]
// The 2018 City cloud separates three longitudinal profiles. Translate
// all three together so the 9.60 m AHD road meets the 11 m Crown entry.
const measured=rows=>rows.map(([d,h])=>[d,h+1.4])
export const upper=[[-56,0],...measured([[-12,2.51],[0,3.10],[20,4.04],
  [35,4.64],[60,5.72],[85,6.75],[105,7.59],[130,8.69],[152,9.60]]),
  [183,11.5],[205,12],[225,12.5],[245,13],[322,13]]
// The low roads crest separately. Blend the last exposed sections above
// the promenade into the covered surface lanes below the high viaduct.
const west=[[-29,0],...measured([[-7,2.36],[0,2.77],[20,3.82],[40,4.59],
  [50,5.11],[65,5.22],[85,5.01],[100,4.66],[115,3.71]]),
  [135,3.92],[154,2.84],[191,0]]
const east=[[-29,0],...measured([[-7,2.66],[0,3.05],[20,4.02],[40,4.66],
  [55,4.90],[65,4.91],[85,4.46],[95,4],[105,3.13]]),
  [119,3.92],[143,2.79],[180,0]]
export const lower=s=>s>0?east:west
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
