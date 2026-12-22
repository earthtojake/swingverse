// Local chainage starts where the Spencer bridge approach meets Clarendon.
// Fit a tangent and a 52 m arc between the DTP line pairs. Stop 125 is
// the midpoint of directional records 18184 and 19304, to within 0.4 m.
const radius=52,turn=Math.atan(2)
export const junctionStop=225
export function junctionPoint(d,offset=0){
  const t=Math.min(turn,Math.max(0,(d-110.5)/radius)),q=d-110.5-radius*t
  const s=Math.sin(t),c=Math.cos(t)
  return [706.5+(radius+offset)*s+c*q,862+radius-(radius+offset)*c+s*q,Math.PI/2-t]
}

const [cx,cz,heading]=junctionPoint(junctionStop)
const s=Math.sin(heading),c=Math.cos(heading)
export function junctionRise(x,z){
  if(x<760||x>798||z<914||z>969)return 0
  const u=Math.abs((x-cx)*c-(z-cz)*s)
  if(Math.abs(u-4.85)>1.44)return 0
  const d=Math.abs((x-cx)*s+(z-cz)*c)
  return d<=23?.32-Math.max(0,d-19)*.06:0
}
