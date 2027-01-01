// The laneway builder raycasts the static world to place its shopfronts.
export function collectSolids(shapes){
  return function solid(x,y,z,w,h,d,{yaw=0,r=0,slope=0,grip=true,tag='building'}={}){
    shapes.push({x,y,z,w,h,d,yaw,r,slope,grip,tag,player:true,camera:true,roof:true})
  }
}
