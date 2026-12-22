// A high fork below a spreading crown. Keep the lowest foliage above
// awnings, the chase camera and pedestrian heads on both grades.
const bark={kind:'wood',color:0x66504a},pale={kind:'wood',color:0x978067}
const tones=[
  [0x344d40,0x4c714b,0x64864b,0x91a95e],
  [0x374738,0x607343,0x81924d,0xa5ad61],
  [0x384f49,0x537758,0x718945,0x93a34e]
].map(row=>row.map(color=>({kind:'leaf',color})))

export function planeTree(b,x,y,z,r,shade,low){
  const phase=shade*2*Math.PI
  const palette=tones[Math.floor(3*shade)%3]
  const fork=y+3.15+shade*.68,reach=r*.51,top=y+4.52+1.12*r
  const fx=x+.14*Math.cos(phase),fz=z+.14*Math.sin(phase)
  b.rod([x,y,z],[fx,fork,fz],.23,bark,6,.142,false)
  const count=low?3:5
  for(let i=0;i<count;i++){
    const t=phase+i*2*Math.PI/count,dx=reach*Math.cos(t),dz=reach*Math.sin(t)
    const u=fx+dx,v=fz+dz,h=top+r*(.19*Math.sin(3*t+.7)-.14)
    const mid=[fx+dx*.51,fork+(h-fork)*.34,fz+dz*.51]
    if(low)b.rod([fx,fork-.12,fz],[u,h,v],.104,bark,4,.037,false)
    else{
      b.rod([fx,fork-.12,fz],mid,.113,bark,5,.088,false)
      b.rod(mid,[u,h,v],.092,i%2?bark:pale,5,.047,false)
      b.rod(mid,[u-.46*dz,h-.28,v+.46*dx],.052,bark,4,.022,false)
    }
    const size=r*(low?.74:.62+.05*Math.cos(4*t))
    b.sphere(u,h,v,size,size*.98,size,palette[i%3],low?5:6,3)
  }
  if(!low)b.sphere(fx,top+.41*r,fz,r*.74,r*.72,r*.8,palette[3],7,4)
}
