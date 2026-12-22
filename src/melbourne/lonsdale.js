// Midpoints of the City of Melbourne Road Segment bounds, east to west.
// The game straightens the carriageway to x -464. Retain the planted
// block and side, including the distinct centre row in the tree survey.
const centres=[-468.55,-467.8,-465.55,-464.6,-463.75,-463.6,-463.35,-464]
export function lonsdaleTree(x,z){
  if(x< -484||x> -448||z< -977||z>848)return
  const i=Math.floor((z+992)/232),a=-992+i*232,d=z-a
  const side=x-centres[i]
  if(d<15||d>217||Math.abs(side)>15)return
  if(Math.abs(side)<3){
    // Keep tree pits away from zebra crossings and signal stop lines.
    // The eastern circuit turns back just before Spring Street.
    return [-464,a+Math.max(i===0?25:21,Math.min(211,d)),true]
  }
  return [-464+Math.sign(side)*Math.max(10.7,Math.min(13,Math.abs(side))),z,false]
}

const edge={kind:'stone',color:0xad9d87},iron={kind:'iron',color:0x423d39}
export function treePit(b,x,y,z,low){
  // The street batch is draped after construction, including the rim.
  b.box(x,y+.035,z,1.62,.085,2.74,edge)
  b.box(x,y+.08,z,1.36,.027,2.47,iron)
  b.box(x,y+.099,z,.75,.018,.87,{kind:'wood',color:0x694737})
  if(!low)for(const s of [-1,1])for(let j=0;j<5;j++)
    b.box(x,y+.1,z+s*(.54+j*.15),1.29,.02,.045,edge)
}
