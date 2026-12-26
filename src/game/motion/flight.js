// src/game/motion/flight.js
import {MathUtils} from 'three'

const {clamp,smoothstep} = MathUtils

// Metres and seconds. A standing launch rises about 70 m under city gravity.
export const LIFT_OFF = 59

// Gravity has already acted. Rotate the velocity in pitch and yaw, then
// spend some of its length on drag. Pulling up trades speed for altitude.
export function sail(v,forward,input,dt,gravity=0) {
  const speed = v.length()
  if (speed < .001) return 0
  const flat = Math.hypot(v.x,v.z)
  const lift = smoothstep(speed,8,25)
  const pitch = Math.atan2(v.y,flat)
  const stick = input.y || 0
  const target = -.07-stick*(stick>0 ? .14 : .62)
  const bank = input.x || 0
  // Gravity turns the nose down by g*cos(pitch)/speed radians per second.
  // Balance that turn at cruising speed. A slow wing still needs to fall
  // to pick up enough speed to recover.
  const support = lift*gravity*flat/(speed*speed)
  const change = clamp((target-pitch)*4+support,-2.5,2.15*lift)
  const angle = pitch+dt*change
  const turn = input.run ? Math.min(2.6,88/speed) : Math.min(2.1,64/speed)
  const yaw = (flat>.01 ? Math.atan2(v.x,v.z) : Math.atan2(forward.x,forward.z))
    - bank*dt*turn
  const drag = .023+.000021*speed*speed+.04*Math.abs(bank)
  const next = speed*Math.exp(-drag*dt)
  const across = next*Math.cos(angle)
  v.set(across*Math.sin(yaw),next*Math.sin(angle),across*Math.cos(yaw))
  return bank
}
