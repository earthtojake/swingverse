// One analytic evening sky feeds the dome, the haze and every reflection,
// so a window always mirrors the same light that falls on its wall.
export const heaven = /* glsl */`
vec3 heaven(vec3 d){
  float h=max(0.,d.y);
  float toward=max(0.,dot(d,sun));
  vec2 flatD=d.xz*inversesqrt(dot(d.xz,d.xz)+.00001);
  float west=pow(.5+.5*dot(flatD,normalize(sun.xz)),2.2);
  vec3 horizon=mix(vec3(.70,.50,.74),vec3(1.06,.53,.40),west);
  vec3 middle=mix(vec3(.42,.42,.80),vec3(.86,.38,.60),west);
  vec3 zenith=vec3(.13,.22,.62);
  vec3 day=mix(horizon,middle,smoothstep(0.,.22,h));
  day=mix(day,zenith,smoothstep(.12,.72,h));
  day+=vec3(.50,.27,.06)*pow(toward,7.)*.62+vec3(.9,.62,.32)*pow(toward,90.)*.55;
  vec3 low=mix(vec3(.12,.15,.36),vec3(.42,.20,.36),west);
  vec3 dark=mix(low,vec3(.022,.040,.135),smoothstep(0.,.42,h));
  return mix(day,dark,night);
}
`
// Clear mountain air. Distant streets soften without washing out the
// towers in the foreground, and dust settles below the upper floors.
export const aerial = heaven + /* glsl */`
vec3 air(vec3 rgb, vec3 worldPoint){
  vec3 ray=worldPoint-cameraPosition;
  float reach=length(ray);
  ray/=max(.025,reach);
  float lowest=min(worldPoint.y,cameraPosition.y)+20.;
  float middle=.5*(worldPoint.y+cameraPosition.y)+20.;
  float density=(.00020+.00025*exp(-max(0.,.5*(lowest+middle))/210.))*mix(1.,.72,night);
  float haze=1.-exp(-max(0.,reach-25.)*density);
  vec3 veil=heaven(normalize(vec3(ray.x,max(.035,ray.y*.5),ray.z)));
  veil=veil*mix(vec3(.80,.84,1.),vec3(1.),.35);
  return mix(rgb,veil,min(.93,haze));
}
`
