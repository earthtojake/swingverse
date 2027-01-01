// City Road Segment midpoints for blocks 20065, 20078, 20080, 20082,
// 20084, 20086, 20088 and 20090. Preserve the offset from the surveyed
// centre before moving trunks off the straightened Route 86 lanes.
const centres=[-236.65,-235.25,-233.8,-233.1,-231.15,-231,-231.65,-232.05]
export function bourkeTree(x,z){
  if(z< -977||z>848)return
  const i=Math.floor((z+992)/232),d=z+992-232*i
  const side=x-centres[i]
  if(d<15||d>217||Math.abs(side)>15)return
  // The mall has no through cars. Keep its plane trees outside the
  // boarding islands but inside the shopfront pedestrian corridors.
  const offset=i===3?8.4:Math.min(13,Math.max(10.8,Math.abs(side)))
  return [-232+Math.sign(side)*offset,z]
}

// Trees already behind the kerb can stay in place. Restore the surveyed
// side and offset for trunks in the traffic envelope. Split the blocks
// at Market Street. The final Flinders segment includes rail land, so
// keep its northern trees on the near kerb of the playable road.
const latrobe=[-700.35,-699.55,-697.95,-696.65,-695.25,-694.5,-694.5,-696.15]
const collins=[-4.5,-2.9,-1.45,-.35,.55,1,.65,.55]
const flinders=[227.95,229.25,231.65,232.25,232.75,235.6,237.1,232]
export function kerbTree(x,z){
  if(z< -977||z>848)return
  const line=x< -350?-696:x<116?0:232
  if(Math.abs(x-line)>=10.25)return
  const i=Math.floor((z+992)/232),d=z+992-232*i
  if(d<15||d>217)return
  const centre=i===5&&z>297?
    (line===0?1.55:line===232?233.5:-693.85):
    (line===0?collins:line===232?flinders:latrobe)[i]
  const offset=Math.max(10.8,Math.min(12.65,Math.abs(x-centre)))
  return [line+Math.sign(x-line)*offset,z]
}

// Russell Street segments 20153 through 20146, north to south. Preserve
// each side of the road while centring the planted median on the game grid.
const russell=[-528.15,-528.5,-528.5,-528.45,-528.45,-528.85,-528.75,-529.15]
export function russellTree(x,z){
  if(x< -681||x>217)return
  const i=Math.floor((x+696)/116),d=x+696-116*i
  const side=z-russell[i]
  if(Math.abs(side)>15||Math.abs(x-232*Math.round(x/232))<15)return
  if(Math.abs(side)<3){
    // Traffic turns around at x 205 before Flinders Street.
    const gap=i%2?Math.min(d,i===7?88:95):Math.max(21,d)
    return [x+gap-d,-528,true]
  }
  return [x,-528+Math.sign(side)*Math.min(13,Math.max(10.7,Math.abs(side))),false]
}

// Midpoints of the two Road Segment polygons per block, from La Trobe
// to Flinders. Preserve the median only where the tree survey has a row.
const crossStreets=[
  [-760,[-759.65,-759.85,-759.9,-760.3,-759.9,-760.2,-760.8,-761.2]],
  [-64,[-64.45,-64.9,-64.6,-64.8,-65.2,-64.9,-65.1,-65.65]],
  [168,[166.35,167.2,167.05,167.15,167.45,167.15,166.35,166.85]],
  [400,[398.8,399.3,398.85,399.2,399.05,398.9,398.5,398.15]],
  [632,[632,631.35,631,630.8,630.85,631.15,630.85,630.3]]
]
export function crossStreetTree(x,z){
  if(x< -681||x>217||Math.abs(x-232*Math.round(x/232))<15)return
  const i=Math.floor((x+696)/116)
  for(const [line,centres] of crossStreets){
    if(Math.abs(z-line)>=10.25)continue
    const side=z-centres[i]
    if(Math.abs(side)<3&&line!==-64){
      const block=Math.floor((x+696)/232)*232-696
      // Move the full seven-tree William row back from the turn so its
      // southern grates keep the surveyed spacing.
      if(line===400&&x>180)return [x-5,line,true]
      const u=Math.max(-662,block+21,Math.min(204,block+211,x))
      return [u,line,true]
    }
    return [x,line+Math.sign(side)*Math.max(10.7,Math.abs(side)),false]
  }
}
