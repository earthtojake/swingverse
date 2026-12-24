uniform sampler2D film, depths, aura1, aura2, aura3, aura4;
uniform sampler2D shafts;
uniform sampler2D reflected;
uniform mat4 invProj;
uniform vec2 shaftPx;
uniform vec2 stepSize;
uniform float nearZ,farZ,focus,paint,night,vision,inkLoad;
uniform vec3 sunRay;
varying vec2 point;
vec4 filmDepths;
float actorMask;

float meters(vec2 p){
  float d=texture2D(depths,p).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  return nearZ*farZ/(farZ*d+nearZ*(1.-d));
  #else
  return nearZ*farZ/(farZ*(1.-d)+nearZ*d);
  #endif
}
float gray(vec3 c){return dot(c,vec3(.265,.61,.125));}
vec4 litAir(vec2 uv, float d) {
  vec4 v=texture2D(shafts,uv);
  float ratio=1./(1.+820.*(v.z-d)*(v.z-d));
  return vec4(v.rg,1.,v.a)*ratio;
}
float hash(vec2 p){
  vec3 q  = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q+=dot(q,q.yzx + 33.33);
  return fract((q.x+q.y)*q.z);
}
/* water */
/* gesture */
/* contact */
// Contrast-adaptive sharpening. It strengthens window grids and lettering
// but holds back where neighbouring pixels are already far apart.
vec3 crisp(vec2 p,float z){
  vec2 px=stepSize;
  vec4 center=texture2D(film,p);
  actorMask=clamp(1.-center.a,0.,1.);
  vec3 c=min(center.rgb,vec3(3.));
  vec3 a=min(texture2D(film,p+vec2(px.x,0.)).rgb,vec3(3.));
  vec3 b=min(texture2D(film,p-vec2(px.x,0.)).rgb,vec3(3.));
  vec3 d=min(texture2D(film,p+vec2(0.,px.y)).rgb,vec3(3.));
  vec3 e=min(texture2D(film,p-vec2(0.,px.y)).rgb,vec3(3.));
  vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));
  vec3 room=sqrt(clamp(min(lo,1.-min(hi,vec3(1.)))/max(hi,vec3(.001)),0.,1.));
  // Ease off far behind the runner, where fine grids would start to shimmer.
  vec3 k=-room*.155*paint*mix(1.,.6,smoothstep(focus*40.,focus*220.,z));
  return max(vec3(0.),(c+(a+b+d+e)*k)/(1.+4.*k));
}
// Neutral through the midtones with a soft shoulder for sun and lamps.
vec3 shoulder(vec3 x){
  vec3 over=max(vec3(0.),x-.72);
  return min(x,vec3(.72))+over/(1.+over*3.1);
}
void main(){
  vec2 p=point;
  float z=meters(p);
  vec3 col=crisp(p,z);
  if(loadOnWall>.001)col=palmShadows(col,p,z);
  if(rainy && z<36. && paint>.001)col=wetPaper(col,p,z);
  filmDepths=vec4(z);
  float grain=hash(gl_FragCoord.xy);
  // Speed only smears the picture slightly, so the city stays readable.
  if(paint>.001)col=mix(col,rush(col,p,z,.5),.22);
  vec3 work=col;
  if(z<3200.){
    // Resolve the dithered half-size buffer against the depth of this pixel.
    float d=z/(z+66.);
    vec2 w=shaftPx*1.1,v=vec2(w.x,-w.y);
    vec4 shaft=(litAir(p,d)*2.+litAir(p+w,d)+litAir(p-w,d)+litAir(p+v,d)+litAir(p-v,d)+
      litAir(p+vec2(w.x*2.,0.),d)+litAir(p-vec2(w.x*2.,0.),d)+litAir(p+vec2(0.,w.y*2.),d)+litAir(p-vec2(0.,w.y*2.),d))*.1;
    float ao=smoothstep(.05,.95,shaft.w/max(.35,shaft.z));
    work*=1.-vec3(.60,.58,.50)*ao*(1.-.7*actorMask);
    vec3 ray=normalize((invProj*vec4(p*2.-1.,0.,1.)).xyz);
    float toward=pow(max(0.,dot(ray,sunRay)),6.);
    work+=vec3(1.,.66,.33)*shaft.x/max(.35,shaft.z)*(.02+.12*toward)*(1.-night)*smoothstep(4.,60.,z)*(1.-actorMask);
    work+=texture2D(reflected,p).rgb*night*.32*(1.-actorMask);
  }
  vec3 veil=texture2D(aura1,p).rgb*.30+texture2D(aura2,p).rgb*.28+
     texture2D(aura3,p).rgb*.24+texture2D(aura4,p).rgb*.18;
  work+=veil*(.20+.22*night)*(1.-.5*clamp(work,0.,1.));
  // Open the exposure in the shade of the streets.
  float low=gray(work);
  work*=1.+paint*(.62-.22*night)*exp(-low*3.6);
  // Cool shadows against warm light, with a gentle contrast curve.
  float y=gray(work);
  work*=mix(vec3(.95,.97,1.10),vec3(1.05,1.,.96),smoothstep(.10,.72,y));
  vec3 bounded=clamp(work,0.,1.);
  work+=.30*(bounded*bounded*(3.-2.*bounded)-bounded);
  work=max(vec3(0.),mix(vec3(gray(work)),work,1.15));
  vec2 frame=p*(1.-p)*4.;
  work*=1.-.13*(1.-pow(max(0.,frame.x*frame.y),.32));
  work+=(grain-.5)*.008;
  col=mix(col,work,paint);
  gl_FragColor=vec4(shoulder(max(col,vec3(0.))),1.);
}
