// Carriageways, kerbs and pavements follow the eighty metre city grid.
export const groundPaint=/* glsl */`
  {
    vec2 q=mod(p.xz+40.,80.)-40.;
    vec2 a=abs(q);
    float highway=step(abs(p.x-320.),40.)*step(-240.,p.z);
    float halfX=mix(8.2,13.,highway);
    float outX=a.x-halfX,outZ=a.y-8.2;
    float inside=min(outX,outZ);
    vec2 px=max(fwidth(p.xz),vec2(.001));
    float aa=max(px.x,px.y);
    float plaza=min(length(p.xz-vec2(-400.,160.))-78.,length(p.xz-vec2(0.,-800.))-58.);
    float walk=smoothstep(-aa,aa,min(inside,plaza));
    float rail=step(abs(p.x+242.7),4.);
    walk*=1.-rail;
    vec3 light=irradiance+sunColor*bright*facing;
    // Square concrete pavers with a yellow tactile strip near the kerb.
    vec2 tile=p.xz/.6,tw=max(fwidth(tile),vec2(.001));
    float joints=1.-(1.-slot(tile.x,0.,.05,tw.x))*(1.-slot(tile.y,0.,.05,tw.y));
    float slab=hash21(floor(tile));
    float show=1.-smoothstep(.2,.9,max(tw.x,tw.y));
    vec3 paving=vec3(.50,.485,.455)*(1.+(slab-.5)*.20*show)*(.86+.28*s.g);
    paving*=1.-.42*joints*mix(.5,1.,show);
    float strip=smoothstep(-aa,aa,.2-abs(inside-1.1));
    paving=mix(paving,vec3(.70,.56,.20)*(.9+.1*slab),strip*.8);
    float curb=smoothstep(-aa,aa,.13-abs(inside-.13));
    paving=mix(paving,vec3(.64,.63,.60),curb);
    // Old tar repairs and tyre-polished lanes on the asphalt.
    vec3 tar=base*(.80+.36*s.g)*(.88+.24*b.r);
    float lane=abs(mod(p.x+1.35,2.7)-1.35);
    tar*=1.-.10*smoothstep(.75,.2,abs(lane-.75))*step(outX,0.);
    float patchy=smoothstep(.60,.64,s.r)*.22;
    tar*=1.-patchy;
    vec3 surface=mix(tar,paving,walk)*light;
    // A dusty sheen toward the sun.
    float glance=pow(1.-max(0.,eye.y),5.);
    surface+=heaven(reflect(-eye,N))*glance*.26*(1.-.6*walk);
    float gutter=smoothstep(.7,0.,abs(inside+.1));
    surface*=1.-.30*gutter;
    lit=surface;
    if(lightCount>0&&dist<60.)lit+=lamplight(p,n,eye,base,.1)*(.25+.9*night);
  }
`
