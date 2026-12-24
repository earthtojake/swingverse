export const street=-19.2
export const level=z=>street+Math.max(0,-240-z)*.084
// Milad stands between Azadi and Valiasr, as it does on the map.
export const summit=[-360,460,-160]
// Real landmarks on the compressed grid. Valiasr runs north along x=0 and
// Enghelab runs west to Azadi along z=160. Values are block centres.
export const places={
  theatre:[40,200],university:[-120,120],enghelab:[-160,160],golestan:[200,440],melli:[120,440],
  majlis:[440,360],mosalla:[120,-200],eskan:[40,-440],bank:[200,-440],sepehr:[200,40],international:[-120,-120]
}
export const reserved=(x,z)=>Math.hypot(x-summit[0],z-summit[2])<110||Math.hypot(x+400,z-160)<112||
  Object.entries(places).some(([name,[a,b]])=>name!=='enghelab'&&Math.abs(x-a)<41&&Math.abs(z-b)<41)||
  // Clear the slope beneath the Tochal cables.
  x>90&&x<250&&z<-950
export const valiasr=[-1.5,0,13.5]
export const metroZ=(t,i)=>-235+(i*20+22*t)%1420
