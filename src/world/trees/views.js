// Trees seen from afar, as pictures of the real ones. Each study is
// photographed once, as the map loads, from an eight by eight net of
// directions over the half sphere above it: its painted colour, how much
// of each dot it covers, and which way its leaves face. A distant tree is
// then a single card turned to the eye that shows the three pictures taken
// nearest to where it is seen from, blended by how near each is, and lit
// by the city's own sun, shade and air like the tree it stands for.
// Inspired by Ryan Brucks' octahedral impostors: https://shaderbits.com/blog/octahedral-impostors
import {
  BufferAttribute, BufferGeometry, DynamicDrawUsage, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LinearFilter, LinearMipmapLinearFilter,
  Color, DoubleSide, Mesh, NearestFilter, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector4, WebGLRenderTarget
} from 'three'

// Directions along each side of the net, and studies along each side of the sheet.
export const NET = 8, ROWS = 4
// The empty rim of a picture, how far the paint's range is folded to fit a
// byte, and how far the cutoff differs from dot to dot. (Looser, crowns turn
// grainy between pictures; tighter, the outline is seen to change.)
const rim = 1/16, range = 1.6, loose = .2

// Where the net's pictures were taken from, and which three are nearest to
// a direction. The net is the upper half of an octahedron folded flat and
// turned by an eighth: its corners lie on the horizon, its middle overhead.
const net = `
const float NET = ${NET}.;
vec3 taken(vec2 cell){
  vec2 e=cell*(2./(NET-1.))-1.;
  vec2 q=vec2(e.x+e.y,e.x-e.y)*.5;
  return normalize(vec3(q.x,1.-abs(q.x)-abs(q.y),q.y));
}
// The picture's own axes: right along the ground, up away from it.
void framed(vec3 d,vec2 half_,out vec3 right,out vec3 up,out vec2 reach){
  right=normalize(vec3(d.z,0.,-d.x));
  up=cross(d,right);
  // The bounds of the tree's cylinder (its widest, half its height).
  reach=vec2(half_.x,abs(up.y)*half_.y+length(up.xz)*half_.x);
}
`

// The same sum the net is laid out by, for the tests.
export function taken(i,j) {
  const e = 2*i/(NET-1)-1, f = 2*j/(NET-1)-1, x = (e+f)/2, z = (e-f)/2, y = 1-Math.abs(x)-Math.abs(z)
  const l = Math.hypot(x,y,z)
  return [x/l,y/l,z/l]
}
// [[i, j, share], ...]: the three pictures nearest to a direction.
export function nearest(x,y,z) {
  y = Math.max(0,y)
  const s = Math.abs(x)+y+Math.abs(z), a = x/s, b = z/s
  const u = Math.min(NET-1.001,Math.max(0,(a+b+1)/2*(NET-1))), v = Math.min(NET-1.001,Math.max(0,(a-b+1)/2*(NET-1)))
  const i = Math.floor(u), j = Math.floor(v), f = u-i, g = v-j
  return [[i,j,1-Math.max(f,g)],[i+1,j+1,Math.min(f,g)],f > g ? [i+1,j,f-g] : [i,j+1,g-f]]
}

// A study's bounds as seen turning: the widest it reaches from its trunk
// and half its height.
export function span(model) {
  const p = model.crown.attributes.position, n = p.count-8
  let wide = model.radius ?? 0, tall = 0
  for (let k = 0; k < n; k++) {
    wide = Math.max(wide,Math.hypot(p.getX(k),p.getZ(k)))
    tall = Math.max(tall,p.getY(k))
  }
  return [wide*1.01,tall*.505]
}

// How high the middle of a study's crown stands, from the middle of its height.
export function heart(model) {
  const p = model.crown.attributes.position, n = p.count-8
  let sum = 0
  for (let k = 0; k < n; k++) sum += p.getY(k)
  return sum/n-span(model)[1]
}

// A study's outline as it spins: up to six [how far out, how high] rings, from
// foot to top, whose hull holds all of it. Heights are from its middle.
export const RINGS = 6
export function rings(model) {
  const half = span(model)[1], all = []
  for (const [part,loose] of [['crown',8],['wood',0]]) {
    const p = model[part]?.attributes.position
    if (p) for (let k = 0; k < p.count-loose; k++) all.push([Math.hypot(p.getX(k),p.getZ(k)),p.getY(k)-half])
  }
  all.sort((a,b) => a[1]-b[1] || a[0]-b[0])
  const turn = (a,b,c) => (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]), hull = []
  for (const p of all) {
    while (hull.length > 1 && turn(hull.at(-2),hull.at(-1),p) <= 0) hull.pop()
    hull.push(p)
  }
  // Two neighbours give way to the point where the sides beyond them meet,
  // where that adds least.
  while (hull.length > RINGS) {
    let best = null
    for (let k = 0; k+3 < hull.length; k++) {
      const [a,b,c,d] = hull.slice(k,k+4), u = [b[0]-a[0],b[1]-a[1]], v = [d[0]-c[0],d[1]-c[1]]
      const across = u[0]*v[1]-u[1]*v[0]
      // (the sides of a hull always lean together: one pair at least does meet)
      if (across <= 0) continue
      const t = ((c[0]-a[0])*v[1]-(c[1]-a[1])*v[0])/across, met = [a[0]+t*u[0],a[1]+t*u[1]], more = turn(b,met,c)
      if (!best || more < best.more) best = {k,met,more}
    }
    hull.splice(best.k+1,2,best.met)
  }
  while (hull.length < RINGS) hull.push(hull.at(-1))
  return hull
}

const photograph = {
  vertexShader:`
    ${net}
    uniform vec2 halfSize;
    in vec3 color;
    in vec3 surface;
    out vec2 leafUv;
    out vec3 paint_, facing;
    void main(){
      vec2 cell=vec2(gl_InstanceID%${NET},gl_InstanceID/${NET});
      vec3 d=taken(cell),right,up; vec2 reach;
      framed(d,halfSize,right,up,reach);
      vec3 q=position-vec3(0.,halfSize.y,0.);
      vec4 at=projectionMatrix*vec4(0.,0.,dot(q,d)/length(halfSize)-1.5,1.);
      at.xy=vec2(dot(q,right),dot(q,up))/reach*(1.-2.*${rim.toFixed(4)});
      at.xy=(cell+at.xy*.5+.5)/NET*2.-1.;
      // The number tag hangs on few trees and shows on none from afar.
      if(surface.x==4.)at=vec4(2.,2.,2.,1.);
      leafUv=uv; paint_=color; facing=normal;
      gl_Position=at;
    }`,
  fragmentShader:`
    uniform sampler2D map;
    uniform float leaf;
    in vec2 leafUv;
    in vec3 paint_, facing;
    layout(location=0) out vec4 seen;
    layout(location=1) out vec4 shape;
    void main(){
      vec4 mark=texture(map,leafUv);
      if(leaf>.5&&mark.a<.29)discard;
      vec3 c=mark.rgb*paint_;
      // (the shade from a spray's stem to its tip: trees.js, flutter)
      if(leaf>.5)c*=mix(vec3(.70,.54,.81),vec3(1.05,1.09,1.),fract(leafUv.y*6.+.001));
      vec3 n=normalize(facing);
      if(!gl_FrontFacing)n=-n;
      seen=vec4(c/${range.toFixed(1)},1.);
      shape=vec4(n*.5+.5,leaf);
    }`
}
// Two dots of the photograph along each side of every dot kept.
const shrink = {
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
    uniform sampler2D a,b;
    uniform vec2 corner;
    layout(location=0) out vec4 seen;
    layout(location=1) out vec4 shape;
    void main(){
      ivec2 p=2*ivec2(gl_FragCoord.xy-corner);
      seen=shape=vec4(0.);
      for(int k=0;k<4;k++){
        ivec2 q=p+ivec2(k&1,k>>1);
        seen+=.25*texelFetch(a,q,0);
        shape+=.25*texelFetch(b,q,0);
      }
    }`
}

// Dots along a side of one picture: fewer on the light setting, and at the
// share the device's painted sheets go to the card at (render/budget.js),
// rounded to a whole multiple of its coarsest mip step so pictures never
// straddle a mip boundary. No more than the card can hold in one sheet.
export const NAME = 'Trees from afar'
// The smaller copies of the sheets stop while a picture is still eight dots
// wide: past that neighbours run into each other.
export const levels = tile => Math.max(0,Math.floor(Math.log2(Math.max(8,tile)/8)))
export const tileOf = ctx => {
  const most = Math.floor((ctx.renderer?.capabilities?.maxTextureSize ?? 4096)/(NET*ROWS))
  const raw = Math.max(8,Math.min(most,Math.round((ctx.low ? 64 : 96)*(ctx.sheets?.share(NAME) ?? 1))))
  const step = 1 << levels(raw)
  return Math.max(8,Math.round(raw/step)*step)
}

// ctx: the stage; models: the studies (specimens.js); foliage, bark: their
// paintings.
export function treeViews(ctx,models,foliage,bark,tile = tileOf(ctx)) {
  const {renderer} = ctx, side = NET*tile
  const spans = models.map(span), hearts = models.map(heart), outlines = models.map(rings)
  const sheet = new WebGLRenderTarget(ROWS*side,ROWS*side,{count:2,depthBuffer:false,
    generateMipmaps:false,minFilter:LinearMipmapLinearFilter,magFilter:LinearFilter})
  const [colour,shape] = sheet.textures
  colour.name = NAME+' · colour'
  shape.name = NAME+' · leaves'
  function take() {
    const large = new WebGLRenderTarget(2*side,2*side,{count:2,minFilter:NearestFilter,magFilter:NearestFilter})
    const lens = new OrthographicCamera(-1,1,1,-1,.1,3)
    const painter = new ShaderMaterial({...photograph,glslVersion:GLSL3,side:DoubleSide,
      uniforms:{map:{value:null},leaf:{value:0},halfSize:{value:new Vector2()}}})
    const printer = new ShaderMaterial({...shrink,glslVersion:GLSL3,depthTest:false,depthWrite:false,
      uniforms:{a:{value:large.textures[0]},b:{value:large.textures[1]},corner:{value:new Vector2()}}})
    const page = new Mesh(new PlaneGeometry(2,2),printer), scene = new Scene(), body = new Mesh(new BufferGeometry(),painter)
    page.frustumCulled = body.frustumCulled = false
    const plate = new Scene()
    scene.add(body)
    plate.add(page)
    const target = renderer.getRenderTarget(), clear = renderer.autoClear, tone = new Color(), alpha = renderer.getClearAlpha()
    renderer.getClearColor(tone)
    const spent = []
    try {
      renderer.autoClear = false
      renderer.setClearColor(0,0)
      renderer.initRenderTarget(sheet)
      const gl = renderer.getContext()
      for (const t of sheet.textures) {
        renderer.state.bindTexture(gl.TEXTURE_2D,renderer.properties.get(t).__webglTexture)
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,levels(tile))
      }
      renderer.state.unbindTexture()
      renderer.setRenderTarget(sheet)
      renderer.clear()
      // Mipmaps are made once, after the last picture.
      models.forEach((model,s) => {
        renderer.setRenderTarget(large)
        renderer.clear()
        painter.uniforms.halfSize.value.set(...spans[s])
        for (const [part,map,leaf] of [['wood',bark,0],['crown',foliage,1]]) {
          const from = model[part], g = new InstancedBufferGeometry()
          for (const name of ['position','normal','uv','color','surface']) if (from.attributes[name]) g.setAttribute(name,from.attributes[name].clone())
          g.setIndex(from.index.clone())
          // (without the two loose leaves at its end)
          g.setDrawRange(0,from.index.count-(leaf ? 12 : 0))
          g.instanceCount = NET*NET
          body.geometry = g
          painter.uniforms.map.value = map
          painter.uniforms.leaf.value = leaf
          renderer.render(scene,lens)
          spent.push(g)
        }
        const x = (s%ROWS)*side, y = Math.floor(s/ROWS)*side
        if (s === models.length-1) for (const t of sheet.textures) t.generateMipmaps = true
        sheet.viewport.set(x,y,side,side)
        printer.uniforms.corner.value.set(x,y)
        renderer.setRenderTarget(sheet)
        renderer.render(plate,lens)
      })
    } finally {
      for (const t of sheet.textures) t.generateMipmaps = false
      renderer.setRenderTarget(target)
      sheet.viewport.set(0,0,ROWS*side,ROWS*side)
      renderer.setClearColor(tone,alpha)
      renderer.autoClear = clear
      for (const g of spent) g.dispose()
      page.geometry.dispose()
      painter.dispose()
      printer.dispose()
      large.dispose()
    }
  }
  // The island takes the pictures once its paintings are cut to their shares
  // and marked to be let go (index.js): the camera would send them whole and
  // keep them. A lost context reloads the page, so they are taken once.

  // The card's corners and what each dot reads. place: GLSL that gives
  // `foot` (the tree's root), `turned` (its axes, scaled) and `kindred` (its study).
  const vertex = place => `
    ${place}
    vec2 halfSize=treeSpan[kindred];
    vec3 lengths=1./vec3(dot(turned[0],turned[0]),dot(turned[1],turned[1]),dot(turned[2],turned[2]));
    vec3 sight=(cameraPosition-foot-turned[1]*halfSize.y)*turned*lengths;
    // Never from below: a tree is not photographed from under the ground.
    vec3 d=normalize(vec3(sight.x,max(sight.y,0.),sight.z)+vec3(.0001,0.,0.)),right,up; vec2 reach;
    framed(d,halfSize,right,up,reach);
    // Six corners close round the tree, for every dot of open sky is read before
    // it is let go: a box as high as its outline is from here, without the two
    // empty corners beside the trunk. rim_: how far the outline reaches up, down
    // and slantwise down.
    vec3 rim_=vec3(-1e6);
    float back=length(up.xz),slanted=length(vec2(.6,.8*back));
    for(int k=0;k<${RINGS/2};k++){
      vec4 ring=treeRings[kindred*${RINGS/2}+k];
      vec2 high=ring.yw*up.y;
      rim_=max(rim_,max(vec3(high.x+ring.x*back,ring.x*back-high.x,ring.x*slanted-.8*high.x),
        vec3(high.y+ring.z*back,ring.z*back-high.y,ring.z*slanted-.8*high.y)));
    }
    // (some to spare, more from higher up: the pictures were taken a little to
    // the side of here)
    rim_+=(.06+.2*back)*halfSize.y;
    vec2 box=reach*1.02;
    rim_.xy=min(rim_.xy,vec2(box.y));
    int tier=(gl_VertexID%6)/2;
    vec2 corner=tier==2?vec2(box.x,rim_.x):tier==1?vec2(box.x,max(-rim_.y,(.6*box.x-rim_.z)/.8)):
      vec2(min(box.x,(rim_.z-.8*rim_.y)/.6),-rim_.y);
    if((gl_VertexID%6)%2==0)corner.x=-corner.x;
    vec3 q=right*corner.x+up*corner.y;
    wp=foot+turned*(q+vec3(0.,halfSize.y,0.));
    world=vec4(wp,1.);
    norm=vec3(0.,1.,0.);
    turning=vec4(turned[0].xz*lengths.x,turned[2].xz*lengths.z);
    vec2 e=d.xz/(abs(d.x)+d.y+abs(d.z));
    e=clamp((vec2(e.x+e.y,e.x-e.y)*.5+.5)*(NET-1.),0.,NET-1.001);
    vec2 cell=floor(e),f=e-cell;
    share=vec4(1.-max(f.x,f.y),min(f.x,f.y),abs(f.x-f.y),lengths.y*turned[1].y);
    vec2 cells[3]=vec2[3](cell,cell+1.,cell+(f.x>f.y?vec2(1.,0.):vec2(0.,1.)));
    vec2 block=vec2(kindred%${ROWS},kindred/${ROWS})*NET;
    // The three pictures differ in where they were taken, so each has to be
    // told where on the tree a dot of the card lies. Sideways that is the
    // upright plane through the trunk, which every picture shows in one place
    // (from almost overhead, where that plane is seen edge on, the picture's
    // own). Upward it is the picture's own plane through the middle of the
    // crown: the upright one would draw leaves near and far out into streaks.
    // But that plane leaves the trunk by its foot, so from the crown's middle
    // down lean carries it back to the trunk. The two meet there: no seam.
    vec3 upright=normalize(vec3(d.x,0.,d.z)+vec3(.0001,0.,0.));
    float overhead=smoothstep(.75,.97,d.y);
    vec3 middle=vec3(0.,treeHeart[kindred],0.);
    rise=dot(q-middle,up);
    for(int k=0;k<3;k++){
      vec3 n=taken(cells[k]),r,t; vec2 size;
      framed(n,halfSize,r,t,size);
      vec2 dots=${(1-2*rim).toFixed(4)}/size;
      vec3 m=normalize(mix(upright,n,overhead));
      vec3 across=q-d*(dot(q-middle*overhead,m)/max(.2,dot(d,m)));
      float slant=1./max(.2,dot(d,n));
      vec3 along=q-d*(dot(q-middle,n)*slant);
      looks[k]=vec2(dot(across,r),dot(along,t))*dots; pages[k]=block+cells[k];
      lean[k]=(1.-overhead)*(t.y/max(.1,up.y)-dot(up,t)+dot(d,t)*dot(up,n)*slant)*dots.y;
    }
  `
  const declare = `
    uniform vec2 treeSpan[${models.length}];
    uniform float treeHeart[${models.length}];
    uniform vec4 treeRings[${models.length*RINGS/2}];
    flat out vec4 share; flat out vec4 turning; flat out vec2 pages[3]; flat out vec3 lean; out vec2 looks[3]; out float rise;
    ${net}`
  // A picture is read up to half a dot of its coarsest copy from its edge: past
  // that its neighbour bleeds in. (Not held there: that would smear the foot of
  // a trunk down the card.)
  const limit = (1-1/(tile/(1<<levels(tile)))).toFixed(4)
  // Read before anything else: much of a card is open sky, which only the
  // cover can tell. Which way the leaves face is read where there are any, at
  // a sharpness worked out before the sky is let go: past that a dot's
  // neighbours may be gone, and the card could not tell how small it is drawn.
  const read = `
  vec4 mark=vec4(0.),leaves=vec4(0.);
  vec2 spots[3]; float weights[3],sharp[3];
  for(int i=0;i<3;i++){
    vec2 look=looks[i]+vec2(0.,lean[i]*min(rise,0.));
    float inside=step(max(abs(look.x),abs(look.y)),${limit});
    vec2 at=(pages[i]+look*.5+.5)*${(1/(NET*ROWS)).toFixed(6)};
    vec2 dx=dFdx(at)*${(ROWS*side).toFixed(1)},dy=dFdy(at)*${(ROWS*side).toFixed(1)};
    spots[i]=at;
    weights[i]=inside*share[i];
    sharp[i]=.5*log2(max(max(dot(dx,dx),dot(dy,dy)),.0001));
    mark+=weights[i]*texture2D(card,at);
  }
  // Half way between two pictures one outline gives way to the other. With one
  // cutoff for every dot all of it would change at once, up to a fifth of the
  // crown: a loose stipple lets it change dot by dot over a few degrees. (Not
  // the stipple of transition() in profiles.js: where a card fades in, that
  // one would keep only the dots with a low cutoff.)
  float speck=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  float enough=cutoff+(speck-.5)*${loose};
  if(mark.a<enough*.6)discard;
  for(int i=0;i<3;i++)leaves+=weights[i]*textureLod(leafSheet,spots[i],sharp[i]);
  float leaf=clamp(leaves.a/max(mark.a,.001),0.,1.);
  // A trunk is thinner than a picture's dot: wood stands on slightly less
  // cover than leaves so it holds together at distance without ghosting.
  if(mark.a<enough*mix(.6,1.,leaf))discard;
  leaves/=mark.a;
  mark.rgb*=${range.toFixed(1)}/mark.a;
  vec3 told=leaves.xyz*2.-1.;
  vec3 N=normalize(vec3(turning.x*told.x+turning.z*told.z,share.w*told.y,turning.y*told.x+turning.w*told.z)+vec3(0.,.0001,0.));`
  const swap = (source,from,to) => {
    if (!source.includes(from)) throw new Error('views.js: the painted shader no longer holds '+from)
    return source.replace(from,to)
  }
  // options: as ctx.material's, its bend run after the card is placed.
  function material(name,{place,declare:own = '',bend = '',finish = ''}) {
    const m = ctx.material({name,map:colour,aerial:ctx.aerial,alphaTest:.5,bendDecl:own+declare,bend:vertex(place)+bend,finish,
      uniforms:{leafSheet:{value:shape},treeSpan:{value:spans.map(([w,h]) => new Vector2(w,h))},treeHeart:{value:hearts},
        treeRings:{value:outlines.flatMap(o => [0,2,4].map(k => new Vector4(...o[k],...o[k+1])))}}})
    let s = m.fragmentShader
    s = swap(s,'uniform sampler2D card;',`uniform sampler2D card, leafSheet;
flat in vec4 share; flat in vec4 turning; flat in vec2 pages[3]; flat in vec3 lean; in vec2 looks[3]; in float rise;`)
    s = swap(s,'vec3 N = normalize(vForm);',read)
    s = swap(s,'if(!gl_FrontFacing)N=-N;','')
    s = swap(s,'vec4 mark=texture2D(card,vCard);\n  if(mark.a<cutoff)discard;','')
    // A card is always leaves and never near: what the shader works out for
    // windows, metal and the brush's relief (gone by 36 m) comes to nothing
    // here. Told so, the compiler leaves it out.
    s = swap(s,'int k=clamp(int(vSurface.x+.5),0,15);','const int k=10;')
    s = swap(s,'float grip=vSurface.z;','const float grip=1.;')
    s = swap(s,'float glow=vSurface.y;','float glow=.065;')
    s = swap(s,'vec3 n=normalize(N-scratch*relief*(1.-smoothstep(8.,36.,dist)));','vec3 n=N;')
    // The crown takes the tree's colour, the wood keeps its own.
    m.fragmentShader = swap(s,'base*=mark.rgb;','base=mark.rgb*mix(vec3(1.),vTint,leaf);')
    // Not a cut-out to be drawn into shadow maps or packed as one.
    delete m.userData.cutoutMap
    return m
  }
  return {models,colour,shape,spans,material,sheet,take}
}

// The corners of n cards, in pairs from the foot up: four triangles each.
export const CORNERS = 6, STEPS = 12
export function cards(n) {
  const index = new (n*CORNERS > 65535 ? Uint32Array : Uint16Array)(STEPS*n)
  for (let k = 0, v = 0; k < n; k++, v += CORNERS) index.set([v,v+1,v+3,v,v+3,v+2,v+2,v+3,v+5,v+2,v+5,v+4],STEPS*k)
  return index
}

// A layer of up to `far` trees, one card each, of either city's studies. Every
// tree brings its matrix, its colour and its study, and what `extra` names.
// Returns the mesh and what sends its first n trees to the card.
export function afar(views,name,far,{extra = [],declare = '',bend,finish}) {
  const geometry = new BufferGeometry()
  for (const part of ['position','normal','color']) geometry.setAttribute(part,new BufferAttribute(new Float32Array(3*CORNERS).fill(1),3))
  geometry.setIndex(new BufferAttribute(cards(1),1))
  const own = Object.fromEntries(['study',...extra].map(key =>
    [key,new InstancedBufferAttribute(new Float32Array(far),1).setUsage(DynamicDrawUsage)]))
  for (const key in own) geometry.setAttribute(key,own[key])
  const mesh = new InstancedMesh(geometry,views.material(name,{
    declare:'attribute float study;\n#define surface vec3(10.,.065,1.)\n'+declare,
    place:'int kindred=int(study+.5); vec3 foot=m[3].xyz; mat3 turned=basis;',bend,finish}),far)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(3*far),3).setUsage(DynamicDrawUsage)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.name = name
  mesh.userData.dynamic = true
  const sent = [mesh.instanceMatrix,mesh.instanceColor,...Object.values(own)]
  return {mesh,...own,show(n) {
    mesh.count = n
    for (const attribute of sent) {
      attribute.clearUpdateRanges()
      if (n) { attribute.addUpdateRange(0,n*attribute.itemSize); attribute.needsUpdate = true }
    }
  }}
}
