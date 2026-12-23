// Trees seen from afar, as pictures of the real ones. Each study is
// photographed once, as the map loads, from an eight by eight net of
// directions over the half sphere above it: its painted colour, how much
// of each dot it covers, and which way its leaves face. A distant tree is
// then a single card turned to the eye that shows the three pictures taken
// nearest to where it is seen from, blended by how near each is, and lit
// by the city's own sun, shade and air like the tree it stands for.
// Inspired by Ryan Brucks' octahedral impostors: https://shaderbits.com/blog/octahedral-impostors
import {
  BufferGeometry, GLSL3, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter,
  Color, DoubleSide, Mesh, NearestFilter, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget
} from 'three'

// Directions along each side of the net, and studies along each side of the sheet.
export const NET = 8, ROWS = 4
// The empty rim of a picture, and how far the paint's range is folded to fit a byte.
const rim = 1/16, range = 1.6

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
// straddle a mip boundary.
export const NAME = 'Trees from afar'
// The smaller copies of the sheets stop while a picture is still eight dots
// wide: past that neighbours run into each other.
export const levels = tile => Math.max(0,Math.floor(Math.log2(Math.max(8,tile)/8)))
export const tileOf = ctx => {
  const raw = Math.max(8,Math.round((ctx.low ? 64 : 96)*(ctx.sheets?.share(NAME) ?? 1)))
  const step = 1 << levels(raw)
  return Math.max(8,Math.round(raw/step)*step)
}

// ctx: the stage; models: the studies (specimens.js); foliage, bark: their
// paintings.
export function treeViews(ctx,models,foliage,bark,tile = tileOf(ctx)) {
  const {renderer} = ctx, side = NET*tile
  const spans = models.map(span)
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
    vec2 corner=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;
    vec3 q=(right*(corner.x*reach.x)+up*(corner.y*reach.y))*1.02;
    wp=foot+turned*(q+vec3(0.,halfSize.y,0.));
    world=vec4(wp,1.);
    norm=vec3(0.,1.,0.);
    turning=vec4(turned[0].xz*lengths.x,turned[2].xz*lengths.z);
    vec2 e=d.xz/(abs(d.x)+d.y+abs(d.z));
    e=clamp((vec2(e.x+e.y,e.x-e.y)*.5+.5)*(NET-1.),0.,NET-1.001);
    vec2 cell=floor(e),f=e-cell;
    share=vec4(1.-max(f.x,f.y),min(f.x,f.y),abs(f.x-f.y),lengths.y*turned[1].y);
    vec2 cells[3]=vec2[3](cell,cell+1.,cell+(f.x>f.y?vec2(1.,0.):vec2(0.,1.)));
    vec3 hd=normalize(vec3(d.x,0.,d.z)+vec3(.0001,0.,0.));
    float top=smoothstep(.65,.95,d.y);
    vec2 block=vec2(kindred%${ROWS},kindred/${ROWS})*NET;
    for(int k=0;k<3;k++){
      vec3 n=taken(cells[k]),r,t; vec2 size;
      framed(n,halfSize,r,t,size);
      // Meet the vertical plane horizontally so the trunk stays planted across
      // the three pictures, and the picture's own plane vertically so steeper
      // views are not stretched out of their silhouette.
      vec3 pn=normalize(mix(hd,n,top));
      vec3 ah=q-d*(dot(q,pn)/max(.2,dot(d,pn)));
      vec3 an=q-d*(dot(q,n)/max(.2,dot(d,n)));
      vec2 on=vec2(dot(ah,r),dot(an,t))/size*${(1-2*rim).toFixed(4)};
      looks[k]=on; pages[k]=block+cells[k];
    }
  `
  const declare = `
    uniform vec2 treeSpan[${models.length}];
    flat out vec4 share; flat out vec4 turning; flat out vec2 pages[3]; out vec2 looks[3];
    ${net}`
  // Half a texel inside the coarsest mip keeps neighbours from bleeding in.
  const limit = (1-1/(tile/(1<<levels(tile)))).toFixed(4)
  // Read before anything else: most of a card is open sky.
  const read = `
  vec4 mark=vec4(0.),leaves=vec4(0.);
  for(int i=0;i<3;i++){
    float inside=step(max(abs(looks[i].x),abs(looks[i].y)),.99);
    vec2 at=(pages[i]+clamp(looks[i],-${limit},${limit})*.5+.5)*${(1/(NET*ROWS)).toFixed(6)};
    mark+=inside*share[i]*texture2D(card,at);
    leaves+=inside*share[i]*texture2D(leafSheet,at);
  }
  float leaf=clamp(leaves.a/max(mark.a,.001),0.,1.);
  // A trunk is thinner than a picture's dot: wood stands on slightly less
  // cover than leaves so it holds together at distance without ghosting.
  if(mark.a<mix(cutoff*.75,cutoff,leaf))discard;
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
    const m = ctx.material({name,map:colour,aerial:ctx.aerial,alphaTest:.34,bendDecl:own+declare,bend:vertex(place)+bend,finish,
      uniforms:{leafSheet:{value:shape},treeSpan:{value:spans.map(([w,h]) => new Vector2(w,h))}}})
    let s = m.fragmentShader
    s = swap(s,'uniform sampler2D card;',`uniform sampler2D card, leafSheet;
flat in vec4 share; flat in vec4 turning; flat in vec2 pages[3]; in vec2 looks[3];`)
    s = swap(s,'vec3 N = normalize(vForm);',read)
    s = swap(s,'if(!gl_FrontFacing)N=-N;','')
    s = swap(s,'vec4 mark=texture2D(card,vCard);\n  if(mark.a<cutoff)discard;','')
    // The crown takes the tree's colour, the wood keeps its own.
    m.fragmentShader = swap(s,'base*=mark.rgb;','base=mark.rgb*mix(vec3(1.),vTint,leaf);')
    // Not a cut-out to be drawn into shadow maps or packed as one.
    delete m.userData.cutoutMap
    return m
  }
  return {models,colour,shape,spans,material,sheet,take}
}

// The corners of n cards: two triangles each.
export function cards(n) {
  const index = new (n*4 > 65535 ? Uint32Array : Uint16Array)(6*n)
  for (let k = 0, v = 0; k < n; k++, v += 4) index.set([v,v+1,v+3,v,v+3,v+2],6*k)
  return index
}
