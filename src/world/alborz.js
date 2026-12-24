import {Batch} from './batch.js'
import {skin} from './surface.js'

const seed=(x,z)=>{
  const n=Math.sin(x*127.1+z*311.7)*43758.5453
  return n-Math.floor(n)
}
function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z)
  let u=x-i,v=z-j
  u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10)
  const a=seed(i,j),b=seed(i+1,j),c=seed(i,j+1),d=seed(i+1,j+1)
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
}
// Ridged noise folds into spurs and gullies that run down to the city.
export function height(x,z){
  const back=(-1420-z)/1900
  let sum=0,gain=1,freq=1/820,mask=1
  const wx=x+260*noise(x/900+9,z/900),wz=z+260*noise(x/900,z/900+5)
  for(let i=0;i<7;i++){
    const r=1-Math.abs(2*noise(wx*freq+i*17,wz*freq*.82+i*7)-1)
    sum+=gain*r*r*mask
    mask=Math.min(1,.4+r*.8)
    gain*=.5;freq*=2.03
  }
  const rise=Math.min(1,Math.max(0,back*1.7))
  const crest=.62+.66*Math.exp(-(((x-160)/980)**2))+.18*Math.sin(x/1300+1)
  return 40+rise**1.05*crest*(190+sum*372)
}

export function alborz(ctx){
  const b=new Batch(),rows=[]
  for(let i=0;i<=84;i++){
    const z=-1400-i*28-Math.max(0,i-50)*14,row=[]
    for(let j=0;j<=400;j++){const x=-5600+j*28;row.push([x,height(x,z),z])}
    rows.push(row)
  }
  skin(b,rows.map(r=>r.slice().reverse()),{color:0x8a7a6c,kind:'sand'})
  b.build(ctx,{name:'Alborz • Tochal',shadow:false,finish:/* glsl */`
    {
      vec4 rough=texture2D(strokeSheet,p.xz*.0021);
      vec4 fine=texture2D(strokeSheet,vec2(p.x+p.z*.4,p.y*1.6)*.0093);
      float slope=N.y;
      vec3 light=irradiance+sunColor*(1.-night)*max(0.,dot(normalize(N+(fine.rgb-.5)*.55),sun))*1.1;
      vec3 rock=mix(vec3(.37,.28,.40),vec3(.60,.44,.44),rough.g)*(.72+.56*fine.r);
      vec3 scrub=mix(vec3(.34,.33,.34),vec3(.50,.40,.36),fine.g);
      rock=mix(rock,scrub,smoothstep(.55,.8,slope)*(1.-smoothstep(190.,480.,p.y)));
      float line=520.+190.*(rough.r-.5)+150.*(fine.b-.5);
      float snow=smoothstep(line-60.,line+120.,p.y)*smoothstep(.40,.70,slope+.25*(fine.g-.5));
      lit=mix(rock,vec3(.90,.93,.98),snow)*light*mix(vec3(1.),vec3(.42,.46,.62),night);
    }
  `}).renderOrder=3
}
