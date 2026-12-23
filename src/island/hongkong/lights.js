// The harbour's evening show: the tall fronts along both shores run with
// colour (tools/hongkong/streetlife.mjs says which), and beams swing up
// from the roofs of the towers. Only by night; by day nothing is drawn.
import {BufferAttribute,BufferGeometry,CustomBlending,CylinderGeometry,DoubleSide,FrontSide,InstancedBufferAttribute,InstancedMesh,Matrix4,
  Mesh,OneFactor,Quaternion,ShaderMaterial,Vector3,ZeroFactor} from 'three'
import {FRONTS} from './lights-data.js'

const STREET = -19.2, REACH = 640, UP = new Vector3(0,1,0)
// Where the beams stand: x, the height of the roof over the street, z.
const LAMPS = [[0,482,0],[0,482,0],[-701,410,107],[-586,236,20],[-845,480,1334],[-845,480,1334],[1948,640,473],[1948,640,473]]

// Light laid over the picture: its colour alone, never its alpha, which the
// pass after reads.
const added = {transparent:true,depthWrite:false,blending:CustomBlending,blendSrc:OneFactor,blendDst:OneFactor,blendSrcAlpha:ZeroFactor,blendDstAlpha:OneFactor}

export const lights = {
  id:'lights',
  name:'Lights over the harbour',
  build({ctx}) {
    const uniforms = {night:ctx.u.night,time:ctx.u.time}
    // The fronts, a quad each, a hand's breadth off the wall.
    const position = [], uv = [], seed = [], index = []
    for (let i = 0; i < FRONTS.length; i += 7) {
      let [ax,az,bx,bz] = FRONTS.slice(i,i+4).map(v => v/10)
      const h = FRONTS[i+4]/10, nx = FRONTS[i+5]/100, nz = FRONTS[i+6]/100, a = position.length/3
      // Its left foot first, as seen from the water.
      if ((bx-ax)*nz-(bz-az)*nx < 0) [ax,az,bx,bz] = [bx,bz,ax,az]
      const wide = Math.hypot(bx-ax,bz-az), low = STREET+h*.16, high = STREET+h-1.5
      for (const [x,y,z,u,v] of [[ax,low,az,0,0],[bx,low,bz,1,0],[bx,high,bz,1,1],[ax,high,az,0,1]]) {
        position.push(x+nx*.45,y,z+nz*.45); uv.push(u*wide,v*(high-low)); seed.push((i*.618)%1,wide,high-low)
      }
      index.push(a,a+1,a+2,a,a+2,a+3)
    }
    const g = new BufferGeometry()
    g.setAttribute('position',new BufferAttribute(new Float32Array(position),3))
    g.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2))
    g.setAttribute('front',new BufferAttribute(new Float32Array(seed),3))
    g.setIndex(index)
    const fronts = new Mesh(g,new ShaderMaterial({name:'Hong Kong light fronts',uniforms,side:DoubleSide,...added,
      vertexShader:/* glsl */`
        attribute vec3 front;varying vec2 at;varying vec3 own;varying float away;
        void main(){at=uv;own=front;vec4 p=viewMatrix*vec4(position,1.);away=-p.z;gl_Position=projectionMatrix*p;}`,
      fragmentShader:/* glsl */`
        uniform float night,time;varying vec2 at;varying vec3 own;varying float away;
        vec3 hue(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}
        float roll(float n){return fract(sin(n*91.7+own.x*37.)*4375.5);}
        void main(){
          vec2 u=at/own.yz;float t=time*.5+own.x*20.,kind=floor(own.x*5.);
          vec3 c;float on;
          if(kind<1.){c=hue(u.y*.7-t*.16);on=.8;}
          else if(kind<2.){c=mix(vec3(1.,.16,.34),vec3(1.,.72,.2),u.y);on=smoothstep(.0,.12,fract(u.y*5.-t*.5))*smoothstep(.75,.5,fract(u.y*5.-t*.5));}
          else if(kind<3.){float k=floor(at.x/3.2),a=roll(k+floor(t*1.4)),b=roll(k+floor(t*1.4)+1.);on=step(u.y,.2+.75*mix(a,b,fract(t*1.4)));c=mix(vec3(.1,.8,1.),vec3(.9,.2,1.),u.y);}
          else if(kind<4.){on=smoothstep(.32,.0,abs(fract(u.y*1.2+u.x*.35-t*.22)-.5));c=vec3(.3,1.,.72);}
          else{c=hue(own.x*7.+floor(t*.2)*.21);on=.3+.7*step(.5,fract(at.x/6.4+floor(u.y*9.)*.5+floor(t)*.5));}
          // Rows of lamps close to; from across the water they run together.
          vec2 cell=abs(fract(at/vec2(1.6,2.1))-.5);
          float lamp=mix(step(cell.x,.4)*step(cell.y,.13),.3,smoothstep(90.,320.,away));
          float haze=exp(-away*.00016);
          gl_FragColor=vec4(c*c*on*lamp*haze*1.15*smoothstep(.35,1.,night),1.);
        }`}))
    fronts.name = 'Hong Kong light fronts'
    fronts.frustumCulled = false
    // The beams.
    const cone = new CylinderGeometry(24,1.2,REACH,20,8,true).translate(0,REACH/2,0)
    const tint = new Float32Array(LAMPS.length*3)
    LAMPS.forEach((_,k) => tint.set([[.35,1,.75],[.4,.7,1],[.95,.95,1]][k%3],3*k))
    cone.setAttribute('tint',new InstancedBufferAttribute(tint,3))
    const beams = new InstancedMesh(cone,new ShaderMaterial({name:'Hong Kong beams',uniforms,side:FrontSide,...added,
      vertexShader:/* glsl */`
        attribute vec3 tint;varying vec3 dye;varying float along,edge;
        void main(){dye=tint;along=position.y/${REACH.toFixed(1)};vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);
          vec3 n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*normal);edge=abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}`,
      fragmentShader:/* glsl */`
        uniform float night;varying vec3 dye;varying float along,edge;
        void main(){gl_FragColor=vec4(dye*pow(max(edge,0.),1.8)*pow(max(1.-along,0.),1.6)*.42*smoothstep(.35,1.,night),1.);}`}),LAMPS.length)
    beams.name = 'Hong Kong beams'
    beams.frustumCulled = false
    for (const mesh of [fronts,beams]) { mesh.renderOrder = 4; mesh.visible = false; mesh.userData.dynamic = true; ctx.scene.add(mesh) }
    const m = new Matrix4(), q = new Quaternion(), way = new Vector3(), one = new Vector3(1,1,1), at = new Vector3()
    ctx.tick(t => {
      const night = ctx.u.night?.value ?? 0
      fronts.visible = beams.visible = night > .36
      if (!beams.visible) return
      LAMPS.forEach(([x,h,z],k) => {
        // Each sways over the water in its own time.
        const out = x > 900 ? -1 : 1, a = .55*Math.sin(t*.23+k*1.7), b = .7*Math.sin(t*.17+k*2.9)
        way.set(out*(.45+.35*Math.sin(t*.13+k)),1,a+b).normalize()
        beams.setMatrixAt(k,m.compose(at.set(x,STREET+h,z),q.setFromUnitVectors(UP,way),one))
      })
      beams.instanceMatrix.needsUpdate = true
    })
    return {}
  }
}
