// Long axis of the western tennis courts in the council projection.
export const parkYaw=-.4905
export function parkPoint(u,v){
  const c=Math.cos(parkYaw),s=Math.sin(parkYaw)
  return [1000+c*u+s*v,-1060-s*u+c*v]
}

export const westernBanks=[
  [5,-185,105],[6,-232,105],[7,-194,136],[8,-237,136],
  [10,-201,167],[11,-244,167],[12,-196,197],[13,-240,197],
  [14,-284,197],[15,-284,228]
]

// Shared by paving, foot traffic and the motor checks. Join the western
// banks to the two show courts, then follow the front of Margaret Court
// Arena and skirt the south side of Rod Laver Arena.
// Council tram stop canopy 806905.
export const shelterLine=[[621.7,-1035.6],[677.7,-1072.1],[692.2,-1081.6],
  [726,-1107.3],[746.5,-1123.3],[762.3,-1131.65],[808.7,-1167.6]]

export const courtWalks=[
  [[-258,88],[-110,88]],
  [[-267,120],[-110,120]],
  [[-267,151.5],[-110,151.5]],
  [[-267,182],[-178,182]],
  [[-307,212],[-177,212]],
  [[-258,88],[-258,116],[-267,120],[-267,151.5],[-267,182],[-262,182],[-262,212]],
  [[-110,22],[-110,88],[-110,112],[-110,153]],
  [[-110,112],[-32,131.55],[-26,139],[15,139],[65,75],[91,56],[91,20]]
].map(path=>path.map(([u,v])=>parkPoint(u,v)))
courtWalks.push([shelterLine[3],parkPoint(-258,88)])

// Melbourne Park precinct plan. The central grass is on the arena side
// of Court 3. Reach it from the end of the covered tram approach.
const squareWalks=[
  [[-180,11],[-158,22],[-110,22]],
  [[-180,11],[-158,-20],[-151,-29],[-139,-38],[-124,-41],
    [-110,-38],[-99,-30],[-93,-17],[-94,6],[-110,22]],
  [[-158,-20],[-158,22]],
  [[-94,6],[-87,6]]
].map(path=>path.map(([u,v])=>parkPoint(u,v)))
courtWalks.push([shelterLine.at(-1),squareWalks[0][0]],...squareWalks)
// Garden Square's upper path runs past the planted wedge on the precinct plan.
courtWalks.push(...[
  [[-158,-20],[-146,-45],[-119,-62],[-105,-62],[-100,-47],[-99,-30]],
  [[-100,-47],[-97,-41],[-99,-30]]
].map(path=>path.map(([u,v])=>parkPoint(u,v))))
