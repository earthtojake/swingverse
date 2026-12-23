// Hong Kong's race, in one place, in the shape of manhattan.js: the same
// names, read the same way. Distances are metres, in the map's frame (x
// north up Nathan Road, z east down the harbour, Two International Finance
// Centre at the origin). This file has no imports: the game and the
// Worker's leaderboard both read it.
//
// The movement's own version, as in course.js.
export const physics = '2.8'
// The key of this course's leaderboard and of its best times kept in the
// browser. It never changes, so its board and stored bests are kept.
export const version = 'hongkong-1-p2.8'
export const title = 'Central Loop'
// North on the race map, a direction on the ground (x, z).
export const north = [1,0]

// The race starts on the plate at the head of the harbour tower's mast: the
// clock runs from the moment you leave it until you enter the last sphere.
export const start = {x:0,y:465.9,z:0,r:16}

// The checkpoints, in order: x, y, z, radius, then a kind (manhattan.js).
// Off the tower and down the gap to Pedder Street, west with the trams along
// Des Voeux Road, round the corner at Sheung Wan, then back under the signs
// the length of Queen's Road Central to the foot of the banks. Each hangs
// over the middle of its street, in sight of the last.
const S = 'sphere'
export const rings = [
  [-66,290,-24,13,S],
  [-222,85,-110,13,S], [-335,32,-212,13,S], [-175,28,-296,13,S], [-14,32,-370,13,S], [93,30,-450,13,S],
  [218,36,-583,13,S], [105,34,-631,13,S], [-30,28,-528,13,S], [-166,34,-431,13,S], [-330,30,-350,13,S],
  [-516,30,-248,13,S], [-585,28,-140,13,S], [-630,12,100,13,S]
]

// Each leg's name must fit the timer's label, about 90 px of its type.
export const legs = [['The Drop',0],['Central',2],['Des Voeux',5],['Sheung Wan',7],
  ['Queens Road',11],['The Banks',rings.length-1]].map(([name,end])=>({name,end}))

// What the course test's two pilots should take, in seconds (manhattan.js).
export const windows = {novice:[140,260],expert:[85,150],ratio:.85}

// How far outside the painted edge a pass still counts.
export const margin = 3
// The server's floors for a genuine run, as in course.js.
export const topSpeed = 200
export const pace = 150

const flat = (a,b)=>Math.hypot(b[0]-a[0],b[2]-a[2])
const from = [start.x,start.y,start.z,start.r]
const before = i=>i ? rings[i-1] : from

// The way through each checkpoint: between the way in and the way out, as
// Hong Kong's streets keep to no grid.
export function facing(i) {
  const a = before(i), b = rings[i], c = rings[Math.min(rings.length-1,i+1)]
  let x = 0, z = 0
  for (const [p,q] of [[a,b],[b,c]]) {
    const d = flat(p,q)
    if (d) { x += (q[0]-p[0])/d; z += (q[2]-p[2])/d }
  }
  const l = Math.hypot(x,z)
  return l ? [x/l,z/l] : [0,1]
}

// From the plate through every checkpoint.
export const length = rings.reduce((sum,ring,i)=>sum+flat(before(i),ring),0)

// Leaderboard floor for each split, in hundredths of a second (manhattan.js).
export const fastest = rings.map((ring,i)=>
  Math.floor(100*Math.max(0,flat(before(i),ring)-ring[3]-before(i)[3]-2*margin)/topSpeed))
export const fastestRun = Math.floor(fastest.reduce((sum,leg)=>sum+leg,0)*topSpeed/pace)
