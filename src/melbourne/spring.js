// Spring Street narrows beside the garden. The footway survey puts
// the two kerbs near -989.5 and -981 here. Interpolate back to the grid
// before each stop line. All offsets run from the old centre towards +z.
export const springBends=[-440,-430,-410,-400,-348,-328,-288,-268]
export function springZ(x,offset=0){
  const f=Math.min((x+440)/40,(-268-x)/80)
  if(f<=0)return -992+offset
  // Piecewise-linear easing keeps the road and fleet on the same chords.
  const t=f>=1?1:f<.25?f*.5:f>.75?.5*f+.5:1.5*f-.25
  const u=Math.abs(offset),s=Math.sign(offset)
  const kerb=-985.25+s*4.25
  const z=u<=2.6?-985.25+offset:u<9.55?kerb-s*1.65*(9.55-u)/6.95:
    kerb+(-992+s*14.6-kerb)*(u-9.55)/5.05
  return -992+offset+t*(z+992-offset)
}

// Cars share the track corridor through the pinch point. No tram service
// currently runs along these rails. Keep both signal approaches unchanged.
export function springLane(x,side){
  const t=(springZ(x)+992)/6.75
  return springZ(x)+side*(5.8-3.9*t)
}
