// src/game/patrol.js
import {Vector3, MathUtils} from 'three'

const range = 105, webSpeed = 145, radius = .82
const {clamp} = MathUtils
// The camera looks at the player's back. Aim just clear of that silhouette.
export const sightX = .26

// Aim from the eye, then fly from the wrist. Both the web and the drone
// sweep the city between ticks. Only the motor moves the player.
export function patrol(motor,burst=()=>{}) {
  const {position:p,velocity:v,action,geo} = motor
  const chest = new Vector3(), aim = new Vector3(), delta = new Vector3(), end = new Vector3()
  const drone = {p:new Vector3(),v:new Vector3(),aim:new Vector3(),active:false}
  const shot = {tip:new Vector3(),dir:new Vector3(),state:'off',age:0}
  const hitTest = {}, hitch = new Vector3(), axle = new Vector3(0,1,0)
  let vehicle
  const run = {drone,shot,active:false,score:0,hits:0,message:'',punch:0,step,reset}
  let notice = 0, next = 0, wave = 0

  function say(text,duration=1.6) {
    run.message = text
    notice = duration
  }
  function reset() {
    drone.active = run.active = false
    run.score = run.hits = run.punch = next = notice = wave = 0
    run.message = ''
    shot.state = 'off'
    vehicle = null
    action.punch = action.firing = 0
  }
  function spawn(camera) {
    // Search outward from the player's chest. Even under a bridge, a
    // spawn needs a visible, clear approach and room for the entire body.
    const yaw = Math.atan2(aim.x,aim.z)
    for (const turn of [null,0,.65,-.65,1.35,-1.35,Math.PI]) {
      if (turn===null) delta.copy(camera.position).addScaledVector(aim,28).sub(chest).normalize()
      else delta.set(Math.sin(yaw+turn),.12,Math.cos(yaw+turn)).normalize()
      end.copy(chest).addScaledVector(delta,22)
      const reach = geo.cast(chest,end,radius,false)-.15
      if (reach<6 || chest.y+reach*delta.y < -18) continue
      drone.p.copy(chest).addScaledVector(delta,reach)
      drone.v.set(0,0,0)
      Object.assign(drone,{active:true,health:3,pinned:0,flash:0,phase:'track',timer:2.4,hidden:0})
      return
    }
    next = .75
    say('Move into the open',1)
  }
  function hit(damage) {
    drone.health -= damage
    drone.flash = .16
    drone.pinned = 1.35
    drone.phase = 'track'
    drone.timer = 1.65
    burst('burst',drone.p,1)
    if (drone.health>0) return
    drone.active = false
    if (shot.state==='caught') shot.state='fade'
    if (++run.score===3) {
      run.active=false
      say('Patrol clear · 3 drones down',3)
    } else next = 1.2
  }
  function advance(dt) {
    wave += dt
    drone.timer -= dt
    drone.flash = Math.max(0,drone.flash-dt)
    drone.pinned = Math.max(0,drone.pinned-dt)
    delta.subVectors(chest,drone.p)
    const distance = delta.length()
    drone.hidden=geo.occluded(chest,drone.p) ? drone.hidden+dt : 0
    if (distance>95 || drone.hidden>3) {
      drone.active=false
      next=.7
      return
    }
    delta.normalize()
    if (shot.state==='caught') {
      drone.v.lerp(delta.multiplyScalar(clamp((distance-1.6)*6,-3,42)),1-Math.exp(-12*dt))
    } else if (drone.pinned>0) drone.v.multiplyScalar(Math.exp(-10*dt))
    else if (drone.phase==='track') {
      const orbit = 4*Math.sin(1.7*wave)
      end.set(-delta.z*orbit,0,delta.x*orbit)
      end.addScaledVector(delta,clamp((distance-8)*2,-8,38))
      // Retreat horizontally after a charge. Backing away along a tilted
      // attack line can drive the hull into the pavement and pin it there.
      end.y=clamp((chest.y+.7-drone.p.y)*2+.9*Math.cos(wave*2),-26,26)
      drone.v.lerp(end,1-Math.exp(-4*dt))
      if (drone.timer<=0 && distance<17 && !drone.hidden) {
        drone.aim.copy(chest)
        drone.phase='warn'
        drone.timer=.85
      }
    } else if (drone.phase==='warn') {
      drone.v.multiplyScalar(Math.exp(-12*dt))
      if (drone.timer<=0) {
        drone.phase='rush'
        drone.timer=.6
        drone.v.subVectors(drone.aim,drone.p).normalize().multiplyScalar(32)
      }
    } else if (drone.phase==='rush' && drone.timer<=0) {
      drone.phase='track'
      drone.timer=2.2
    }
    end.copy(drone.p).addScaledVector(drone.v,dt)
    if (end.y < -19.2+radius) {
      drone.v.y=Math.max(0,drone.v.y)
      end.y=drone.p.y+drone.v.y*dt
    }
    const step = drone.v.length()*dt
    if (step>.0001) {
      const clear = geo.cast(drone.p,end,radius,false)
      if (clear<step-1e-8) {
        drone.p.addScaledVector(drone.v,Math.max(0,clear-.01)*dt/step)
        drone.v.set(0,0,0)
        drone.phase='track'
        drone.timer=1.5
      } else drone.p.copy(end)
    }
    if (drone.phase==='rush' && drone.p.distanceTo(chest)<1.6 && !geo.occluded(chest,drone.p)) {
      drone.phase='track'
      drone.v.multiplyScalar(-.28)
      drone.timer=2.3
      burst('impact',p,.5)
      if (++run.hits===3) {
        drone.active=run.active=false
        say('Patrol lost · J to retry',3)
      }
    }
  }
  function fire(camera,wrist) {
    vehicle=null
    shot.state='flying'
    shot.age=0
    shot.tip.copy(wrist)
    end.copy(camera.position).addScaledVector(aim,range)
    const distance = geo.cast(camera.position,end,.035)
    end.copy(camera.position).addScaledVector(aim,distance)
    // A small cone compensates for the shoulder camera. A wall still
    // intercepts the actual projectile before the target.
    if (drone.active) {
      delta.subVectors(drone.p,camera.position)
      const along = delta.dot(aim)
      if (along>0 && along<distance && delta.addScaledVector(aim,-along).length()<radius+along*.04)
        end.copy(drone.p)
    }
    shot.dir.subVectors(end,wrist).normalize()
    shot.left=Math.min(range,end.distanceTo(wrist)+.2)
  }
  function web(dt,input) {
    if (shot.state==='off') return
    shot.age+=dt
    if (shot.state==='flying') {
      const travel=Math.min(webSpeed*dt,shot.left)
      end.copy(shot.tip).addScaledVector(shot.dir,travel)
      const clear=geo.cast(shot.tip,end,.055,false,0,hitTest)
      if (drone.active) {
        delta.subVectors(drone.p,shot.tip)
        const along=clamp(delta.dot(shot.dir),0,clear)
        if (delta.addScaledVector(shot.dir,-along).length()<radius && !geo.occluded(shot.tip,drone.p)) {
          shot.tip.copy(drone.p)
          shot.state='caught'
          shot.age=0
          hit(1)
          return
        }
      }
      shot.tip.addScaledVector(shot.dir,clear)
      shot.left-=travel
      if (clear<travel-.0001 || shot.left<.0001) {
        shot.state=clear<travel-.0001 ? 'stuck' : 'fade'
        shot.age=0
        if (shot.state==='stuck') {
          burst('burst',shot.tip,.55)
          if (hitTest.solid?.dynamic) {
            vehicle=hitTest.solid
            hitch.subVectors(shot.tip,vehicle).applyAxisAngle(axle,-vehicle.yaw)
          }
        }
      }
      return
    }
    if (shot.state==='fade') {
      if (shot.age>.13) shot.state='off'
      return
    }
    if (shot.state==='caught') shot.tip.copy(drone.p)
    if (vehicle) {
      end.copy(hitch).applyAxisAngle(axle,vehicle.yaw).add(vehicle)
      // A route can wrap or leave the traffic grid between ticks.
      if (!geo.present(vehicle) || end.distanceToSquared(shot.tip)>9) {
        shot.state='fade'
        shot.age=0
        return
      }
      shot.tip.copy(end)
    }
    delta.subVectors(shot.tip,chest)
    const span = delta.length()
    if (!input.shoot || input.dive || input.grip || span>range+12 ||
        (shot.state==='caught' && !drone.active) || geo.occluded(chest,shot.tip,vehicle?.id)) {
      shot.state='fade'
      shot.age=0
    } else if (shot.state==='stuck' && span>2 && shot.age>.08) {
      delta.normalize()
      const pull = clamp((span-2)*3-v.dot(delta),0,91*dt)
      v.addScaledVector(delta,pull)
      input.reeling = pull>0 && delta.y>.15
    }
  }
  function step(dt,input,camera,wrist) {
    if (notice>0 && (notice-=dt)<=0) run.message=''
    if (input.patrol) {
      const start=!run.active
      reset()
      run.active=start
      if (!start) say('Patrol ended')
    }
    if (input.strike && !run.punch) run.punch=.36
    if (!run.active && !run.punch && !input.shootDown && shot.state==='off') {
      action.firing=action.punch=0
      return
    }
    chest.copy(p).y+=1.13
    camera.updateWorldMatrix(true,false)
    aim.set(sightX,0,.5).unproject(camera).sub(camera.position).normalize()
    if (run.active && !drone.active && (next-=dt)<=0) spawn(camera)
    if (input.shootDown) fire(camera,wrist)
    web(dt,input)
    if (run.punch>0) {
      const previous=run.punch
      run.punch=Math.max(0,previous-dt)
      if (previous>.24 && run.punch<=.24 && drone.active) {
        delta.subVectors(drone.p,chest)
        if (delta.length()<2.65 && delta.normalize().dot(aim)>.15 && !geo.occluded(chest,drone.p)) hit(3)
      }
    }
    action.punch=Math.sin(Math.PI*run.punch/.36)
    action.firing=shot.state==='off' ? 0 : shot.state==='fade' ? Math.max(0,1-shot.age/.13) : 1
    if (drone.active) advance(dt)
  }
  reset()
  return run
}
