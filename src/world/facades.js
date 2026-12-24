// Buildings are plain quads. Wall coordinates count bays and storeys, and
// the material draws each opening, room and pane from them. Coverage is
// integrated over a pixel, so grids stay crisp nearby and calm far away.
export const styles={curtain:0,ribbon:1,stone:2,brick:3,fins:4,shop:5}
const bays=[1.75,2.6,3.3,3.1,2.2,4.6]
export const storey=3.55

export function wall(batch,style,color,a,b,y0,y1,ground=y0){
  const kind=styles[style],length=Math.hypot(b[0]-a[0],b[1]-a[1])
  const n=Math.max(1,Math.round(length/bays[kind])),u=256*kind
  // Whole storeys down from the parapet keep a full floor at the roofline.
  const top=style==='shop'?(y1-ground)/storey:Math.max(1,Math.round((y1-ground)/storey)),bottom=top-(y1-y0)/storey
  batch.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],
    {color,kind:style==='brick'?'brick':'stone'},[[u,bottom],[u+n,bottom],[u+n,top],[u,top]])
}
export function block(batch,style,color,x,z,w,d,y0,y1,ground=y0){
  const l=x-w/2,r=x+w/2,n=z-d/2,f=z+d/2
  wall(batch,style,color,[l,f],[r,f],y0,y1,ground)
  wall(batch,style,color,[r,f],[r,n],y0,y1,ground)
  wall(batch,style,color,[r,n],[l,n],y0,y1,ground)
  wall(batch,style,color,[l,n],[l,f],y0,y1,ground)
}

export const facadeCode=/* glsl */`
float slot(float x,float a,float b,float w){
  float lo=x-.5*w,hi=x+.5*w,s=b-a;
  float F=floor(hi)*s+clamp(fract(hi)-a,0.,s),G=floor(lo)*s+clamp(fract(lo)-a,0.,s);
  return clamp((F-G)/w,0.,1.);
}
`
export const facadePaint=/* glsl */`
  if(abs(N.y)<.2){
    float style=floor(vCard.x/256.);
    vec2 g=vec2(vCard.x-style*256.,vCard.y);
    vec2 px=max(fwidth(g),vec2(.0005));
    vec2 cell=floor(g),f=fract(g);
    if(style>4.5)cell.y=0.;
    float house=hash21(floor(vTint.rg*255.+.5)+floor(vTint.b*255.+.5)*.37);
    vec4 box=vec4(.03,.97,.24,.985);   // curtain wall over a spandrel
    if(style>.5)box=vec4(0.,1.,.32,.88);
    if(style>1.5)box=house>.5?vec4(.20,.80,.22,.84):vec4(.13,.87,.10,.86);
    if(style>2.5)box=vec4(.24,.76,.24,.80);
    if(style>3.5)box=vec4(.21,.95,.12,.97);
    if(style>4.5)box=vec4(.04,.96,.05,.74);
    float across=style>.5&&style<1.5?1.:slot(g.x,box.x,box.y,px.x);
    float up=slot(g.y,box.z,box.w,px.y);
    float pane=across*up;
    if(style>4.5)pane*=step(g.y,1.)*step(0.,g.y);
    float close=1.-smoothstep(.22,.75,max(px.x,px.y));
    float id=hash21(cell+house*61.);
    float id2=hash21(cell.yx+house*17.+4.);
    // Glazing bars, one or two per opening.
    float bar=0.;
    if(style<.5)bar=1.-slot(g.y,.255,.965,px.y);
    else if(style<1.5)bar=slot(g.x,0.,.035,px.x);
    else bar=slot(g.x,.485,.515,px.x)+slot(g.y,box.w-.17,box.w-.145,px.y)*step(.5,house);
    vec2 inside=clamp((f-box.xz)/(box.yw-box.xz),0.,1.);

    vec3 tangent=normalize(cross(vec3(0.,1.,0.),N));
    // Real panes never sit perfectly flat. Each one tips its reflection.
    vec3 tipped=normalize(N+(tangent*(id-.5)+vec3(0.,id2-.5,0.))*.028*close);
    vec3 mirror=reflect(-eye,tipped);
    float fres=.045+.955*pow(1.-max(0.,dot(eye,tipped)),5.);
    vec3 sky=surroundings(mirror);

    // Look into a box behind the opening, with a ceiling and a back wall.
    vec3 into=vec3(dot(-eye,tangent),-eye.y,max(.05,dot(eye,N)));
    vec3 q=vec3(inside*vec2(1.,1.)-.5,0.);
    vec3 v=into/vec3(3.2,2.8,4.5);
    vec3 far3=vec3(abs(step(0.,v.x)-.5-q.x)/max(abs(v.x),.0001),
      abs(step(0.,v.y)-.5-q.y)/max(abs(v.y),.0001),1./v.z);
    float reach=min(far3.x,min(far3.y,far3.z));
    vec3 hit=q+v*reach;
    vec3 paintwork=mix(vec3(.72,.62,.50),vec3(.52,.58,.63),id2);
    if(far3.z<=reach+.0001)paintwork*=.80+.2*step(.12,abs(hit.x-.2+id*.4));
    else if(far3.y<=reach+.0001)paintwork*=v.y>0.?1.25:.45;
    else paintwork*=.68;
    paintwork*=mix(1.,.55,hit.z);
    float used=style>4.5?.86:mix(style<1.5?.10:.13,style<1.5?.34:.46,night);
    float on=step(1.-used,fract(id*7.31+id2*3.7));
    vec3 lampColor=mix(vec3(1.42,.82,.38),vec3(.86,1.06,1.22),step(style<1.5?.35:.82,id2));
    vec3 room=paintwork*mix(vec3(.10,.115,.15)*mix(1.,.35,night),lampColor*(.70+.35*id),on);
    // Curtains cover part of many homes.
    float drawn=style>1.5&&style<4.5?step(.42,id2)*
      step(id*.75+.12,abs(inside.x-.5)*2.):0.;
    float fold=.86+.14*sin(inside.x*44.)*(1.-smoothstep(.004,.02,px.x));
    room=mix(room,vec3(.74,.70,.63)*fold*mix(irradiance*.62,lampColor*.62,on),drawn*close);
    vec3 average=mix(vec3(.07,.08,.105)*mix(1.,.35,night),lampColor*.92,used*.62);
    room=mix(average,room,close);

    vec3 glassTint=style<.5?mix(vec3(.62,.86,1.16),mix(vec3(.60,1.06,1.05),vec3(1.16,.84,.74),step(.66,house)),step(.33,house)):vec3(.92,.97,1.);
    float silver=style<.5?.44:style>3.5&&style<4.5?.34:.17;
    if(style>4.5)silver=.08;
    if(style<4.5)silver+=.10;
    vec3 glassy=room*(1.-silver-.6*fres)+sky*glassTint*(silver+(1.-silver)*fres);
    glassy+=vec3(1.7,1.15,.62)*bright*pow(max(0.,dot(tipped,normalize(eye+sun))),900.)*2.;
    // The head and one jamb shade the recessed glass.
    float reveal=smoothstep(0.,.10,1.-inside.y)*smoothstep(0.,.06,inside.x)*smoothstep(0.,.04,1.-inside.x);
    glassy*=mix(1.,.45+.55*reveal,close*(style<.5?.35:1.));
    vec3 frame=(style<.5||style>3.5?vec3(.13,.14,.16):mix(vec3(.80,.78,.74),vec3(.16,.13,.12),step(.55,house)))*(irradiance+sunColor*bright*facing*.7);
    glassy=mix(glassy,frame,clamp(bar,0.,1.)*mix(.6,1.,close));

    vec3 shell=lit;
    if(style<.5)shell=mix(lit*.45,sky*glassTint*.36,.55);
    else{
      // Cladding joints, a sill with a drip line, and soot under it.
      float joint=slot(g.y*4.,0.,.05,px.y*4.)*.5+slot(g.x*(style<2.5?2.:3.)+.5*floor(g.y*4.),0.,.03,px.x*3.)*.35;
      if(style<2.5||style>3.5)shell*=1.-.30*joint;
      // Glazed Persian tile fills the panels below the windows of some houses.
      if(style>1.5&&style<4.5&&fract(house*5.3)>.52){
        vec2 t=vec2(g.x*6.,g.y*7.),tp=px*vec2(6.,7.);
        float near=1.-smoothstep(.25,.8,max(tp.x,tp.y));
        vec2 m=abs(fract(t)-.5);
        float star=max(max(m.x,m.y),(m.x+m.y)*.72);
        vec3 blue=mix(vec3(.05,.44,.52),vec3(.08,.20,.56),step(.76,fract(house*5.3)));
        vec3 tile=mix(blue*1.05,mix(vec3(.93,.76,.42),blue,smoothstep(.24,.29,star)),near);
        tile*=1.-.45*near*(1.-(1.-slot(t.x,0.,.05,tp.x))*(1.-slot(t.y,0.,.05,tp.y)));
        float panel=(style>3.5?1.:across)*slot(g.y,.02,box.z-.07,px.y);
        shell=mix(shell,tile*(irradiance*1.12+sunColor*bright*facing)+sky*.13,panel);
      }
      float sill=slot(g.y,box.z-.06,box.z,px.y)*across;
      shell*=1.+.22*sill;
      shell*=1.-.26*slot(g.y,box.z-.13,box.z-.06,px.y)*across;
      float slabLine=slot(g.y,0.,.045,px.y);
      shell*=1.-.22*slabLine;
      shell*=.93+.14*hash21(vec2(cell.y,house*9.));
    }
    if(style>4.5&&g.y>.76){
      // Lit fascia over the shop, a different trade on every bay.
      vec3 hue=.42+.26*cos(6.2831*(id+vec3(0.,.33,.67)));
      shell=mix(hue,vec3(gray3(hue)),.55)*mix(.8,1.05,night);
    }
    lit=mix(shell,glassy,pane);
    // Street grime fades out over the first two storeys.
    lit*=mix(.80,1.,smoothstep(0.,2.2,g.y));
  }else{
    lit*=.92;
  }
`
