// Apply the same selection to detailed blocks and skyline exclusions.
// Retain the existing survey margin, plus building outlines reaching play.
export function detailed(points,properties){
  const [x,z]=points[0]
  return x>=-780&&x<=1150&&z>=-1150&&z<=1020||
    // Bridge decks need underside clearance. Southern Cross has a custom shed.
    properties.footprint_type==='Structure'&&properties.structure_id!=='812676'&&
    points.some(([a,b])=>a>=-745&&a<=1100&&b>=-1190&&b<=1020)
}
