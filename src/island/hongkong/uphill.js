// The towers on the slopes over Central and Kowloon, as the far tier draws
// buildings (farCity.js, buildFarBlocks): each from the ground of the hill
// it stands on up to the top the survey gives it.
import {UPHILL} from './hills-data.js'
import {hillAt} from './hills.js'
import {heightAt} from '../scale.js'
import {MODERN,HOUSING,SUPERTALL} from '../classify.js'

export function shoreBlocks() {
  const out = []
  for (let i = 0; i < UPHILL.length; i += 6) {
    const [x,z,w,d,yaw,top] = UPHILL.slice(i,i+6), c = Math.cos(yaw/100), s = Math.sin(yaw/100)
    // Its foot at the lowest of the ground under it, a floor into the slope.
    const ring = [[-1,-1],[-1,1],[1,1],[1,-1]].flatMap(([u,v]) => [x+u*w/2*c+v*d/2*s,z-u*w/2*s+v*d/2*c])
    let base = hillAt(x,z)
    for (let k = 0; k < 8; k += 2) base = Math.min(base,hillAt(ring[k],ring[k+1]))
    base = Math.max(0,base-3)
    const height = heightAt(top,x,z)-base
    if (height < 9) continue
    out.push({id:77e5+i,ring:Float32Array.from(area(ring) > 0 ? ring : [...ring.slice(6),...ring.slice(4,6),...ring.slice(2,4),...ring.slice(0,2)]),
      height,family:top-base/1.35 > 240 ? SUPERTALL : height > 62 ? MODERN : HOUSING,base})
  }
  return out
}
function area(r) { let a = 0; for (let i = 0; i < r.length; i += 2) { const j = (i+2)%r.length; a += r[i]*r[j+1]-r[j]*r[i+1] } return a/2 }
