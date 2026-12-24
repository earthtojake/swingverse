uniform float time, wind, paint, night, coverage, cutoff;
uniform vec3 sun;
uniform sampler2D strokeSheet;
#ifdef MEMBRANE
uniform sampler2D feltWeather;
#endif
#ifdef CARD
uniform sampler2D card;
#endif
#ifdef SURFACES
uniform highp sampler2DArray weave;
#endif
uniform vec4 lantern[6], flare[6];
uniform int lightCount;
varying vec3 vPoint, vForm, vTint, vSurface, vBoard;
varying vec2 vCard;
/* aerial */
/* shadows */

const float tileSize[16]=float[16](2.,2.4,2.,1.6,1.5,1.5,1.5,2.,3.,.6,1.,1.,3.,2.,1.,1.);
const float finish[16]=float[16](.11,.04,.098,.24,.36,.65,.135,.16,.69,.055,.152,.069,.105,.048,.43,0.);

vec3 lamplight(vec3 p,vec3 n,vec3 eye,vec3 base,float rough){
  vec3 lit=vec3(0.);
  for (int i=0;i<6;i++){
    if(i>=lightCount)break;
    vec3 d=lantern[i].xyz-p;
    float rad2=dot(d,d);
    float fang=max(0.,1.-rad2*lantern[i].w);
    vec3 l=d*inversesqrt(.001+rad2);
    float hot=max(dot(n,normalize(eye+l)),0.);
    hot*=hot; hot*=hot; hot*=hot;
    vec3 pool=flare[i].rgb*fang*fang*flare[i].w;
    lit+=pool*((.18+.82*max(0.,dot(n,l)))*(.10+.67*base)+rough*hot*hot*.75);
  }
  return lit;
}

float hash21(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float gray3(vec3 c){return dot(c,vec3(.3,.59,.11));}
// What a polished surface sees: evening sky above a dark, uneven skyline.
vec3 surroundings(vec3 r){
  float turn=atan(r.x,r.z)*9.;
  float roofs=mix(hash21(vec2(floor(turn),3.)),hash21(vec2(floor(turn*2.7),7.)),.45)*.30-.02;
  vec3 city=mix(vec3(.25,.20,.36),vec3(.060,.062,.15),night)*(.75+.5*clamp(r.y+.5,0.,1.));
  return mix(city,heaven(r),smoothstep(roofs-.012,roofs+.012,r.y));
}

void main(){
  vec3 p = vPoint;
  vec3 N = normalize(vForm);
  if(!gl_FrontFacing)N=-N;
  int k=clamp(int(vSurface.x+.5),0,15);
  vec3 base=vTint;
  float alpha=coverage;
#ifdef CARD
  vec4 mark=texture2D(card,vCard);
  if(mark.a<cutoff)discard;
#ifdef CARD_TRANSPARENT
  alpha*=mark.a;
#endif
  base*=mark.rgb;
#endif
  vec3 an=abs(N);
  vec2 page=(an.y>max(an.x,an.z))? vBoard.xz : (an.z>an.x?vBoard.xy:vBoard.zy);
  vec3 toCamera=cameraPosition-p;
  float dist=length(toCamera);
  vec3 eye=toCamera/max(.0001,dist);
  // Enamel, glass, chrome and lamps stay clean. Masonry, roads and bark
  // keep their grain and a little weathering.
  float grit=(k==3||k==4||k==8||k==15)?0.:(k==0?.35:1.);
  vec4 w=vec4(.5);
#ifdef SURFACES
  w=texture(weave,vec3(page/tileSize[k],float(k)));
#endif
  vec4 b=texture2D(strokeSheet,page*vec2(.203,.174));
  vec4 s=texture2D(strokeSheet,page*vec2(.021,.017)+.52);
  vec3 dx=dFdx(p), dy=dFdy(p);
  float height=(w.b-.5)*.007*grit;
  vec3 u1=cross(dy,N),u2=cross(N,dx);
  float det=dot(dx,u1);
  vec3 scratch=(dFdx(height)*u1+dFdy(height)*u2)*sign(det)/max(.000001,abs(det));
  vec3 n=normalize(N-scratch*(1.-smoothstep(8.,40.,dist)));
  float grip=vSurface.z;
  float glow=vSurface.y;
  if(k==15&&glow==0.)glow=1.;
  if(glow<0.)glow=-glow*mix(.35,1.,night);
  float spec=finish[k]*(w.a*1.58+.21);
  float silk=k==10?1.:0.;
  base*=1.+grit*((w.r-.5)*.62+(s.g-.5)*.22+(b.g-.5)*.08);
  base+=grit*(w.g-.5)*vec3(.05,.01,-.04)*base;
  float subtle=1.-smoothstep(.35,1.,glow);
  float openSky=clamp(n.y*.5+.5,0.,1.);
  // Street level sees less of the sky than the roofs.
  float above=smoothstep(-19.,42.,p.y);
  float shadow=1.;
  if(subtle>.001&&night<.999)shadow=sunlit(p,N);
  float bright=(1.-night)*shadow;
  float facing=max(0.,dot(n,sun));
  float edge=1.-clamp(dot(eye,n),0.,1.);
  float leafLight=silk*(.30+.55*pow(max(0.,-dot(eye,sun)),2.)*smoothstep(-.3,.6,-dot(n,sun)));
  vec3 skylight=mix(vec3(.60,.46,.56),vec3(.62,.73,1.),openSky)*mix(.88,1.05,above);
  // The side facing the sunset collects a wide, warm glow without a hard edge.
  skylight+=vec3(.30,.10,.05)*max(0.,dot(N,normalize(vec3(sun.x,.12,sun.z))));
  vec3 evening=vec3(.135,.155,.27)+vec3(.05,.07,.13)*openSky;
  evening+=vec3(.20,.125,.055)*(1.-smoothstep(-19.,16.,p.y));
  vec3 irradiance=mix(skylight,evening,night);
  vec3 sunColor=vec3(1.34,.80,.40);
  vec3 lit=base*(irradiance+sunColor*bright*(facing+leafLight));
  float halo=max(0.,dot(n,normalize(eye+sun)));
  float fresnel=.045+.955*pow(edge,5.);
  vec3 mirror=reflect(-eye,n);
  if(k==3){
    // Lacquer: colour underneath, a hard clear coat above.
    lit+=surroundings(mirror)*(.09+.91*fresnel)+sunColor*bright*(pow(halo,420.)*2.2+pow(halo,40.)*.16);
  }else if(k==4){
    lit=mix(lit,surroundings(mirror)*(.35+base),.68)+sunColor*bright*pow(halo,160.);
  }else if(k==8){
    lit=lit*.42+surroundings(mirror)*(.20+.80*fresnel)*mix(vec3(1.),base*1.7,.35)+sunColor*bright*pow(halo,600.)*2.4;
  }else{
    lit+=sunColor*bright*spec*pow(halo,22.)*.55+irradiance*spec*pow(edge,4.)*.22;
  }
  if(lightCount>0 && dist<50.)lit+=lamplight(p,n,eye,base,spec)*(.49+.69*night)*(1.-smoothstep(30.,50.,dist));
  lit*=grip;
  lit=mix(lit,base*max(1.,glow),clamp(glow,0.,1.));
  /* finish */
  gl_FragColor=vec4(air(max(lit,vec3(.002)),p),alpha);
}
