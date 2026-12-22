// Estimate the amount of city geometry submitted with Three's sphere culling.
// Same aspect ratio, lens and poses on both tiers. This is not a GPU timing.
import {Frustum,Matrix4,PerspectiveCamera} from 'three'
export function coverage(scene,ctx){
  const camera=ctx.camera
  const lens=new PerspectiveCamera(65,16/9,.1,3000)
  const frustum=new Frustum()
  const rows={}
  for(const [name,x,y,z,yaw,pitch] of [
    ['Rialto',90,230,558,0,.4],['Collins',5,-16,132,0,0],
    ['Flinders',208,-8,-318,-2.32,-.09],['Library',-613,-5,-291,.27,.04],
    ['Southbank',333,161,392,-.9,.02],['Arts Centre',427,57,-412,-2.13,.09]
  ]){
    lens.position.set(x,y,z)
    lens.rotation.set(-pitch,yaw,0,'YXZ')
    lens.updateMatrixWorld()
    frustum.setFromProjectionMatrix(new Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse))
    ctx.camera=lens
    ctx.advance(0)
    const city=scene.children.filter(m=>(m.name==='Melbourne CBD'||m.name==='Grid storefronts')&&
      m.visible&&frustum.intersectsObject(m))
    rows[name]=city.reduce((sum,m)=>sum+m.geometry.index.count/3,0)
  }
  ctx.camera=camera
  return rows
}
