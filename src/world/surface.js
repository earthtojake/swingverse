import {Vector3} from 'three'

const N=new Vector3(),A=new Vector3(),B=new Vector3(),P=new Vector3()

// Emit a grid of points as one smooth skin. style(i,j) picks the finish of
// a cell, or null for a hole, while shading stays continuous between cells.
export function skin(batch,rows,style,{normal,uv}={}){
  const m=rows.length,n=rows[0].length,normals=[]
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    if(normal){normals.push(new Vector3().fromArray(normal(i,j)).normalize());continue}
    const a=rows[Math.min(m-1,i+1)][j],b=rows[Math.max(0,i-1)][j]
    const c=rows[i][Math.min(n-1,j+1)],d=rows[i][Math.max(0,j-1)]
    A.set(a[0]-b[0],a[1]-b[1],a[2]-b[2])
    B.set(c[0]-d[0],c[1]-d[1],c[2]-d[2])
    N.crossVectors(A,B)
    normals.push(N.lengthSq()>1e-14?N.clone().normalize():new Vector3(0,1,0))
  }
  for(let i=0;i<m-1;i++)for(let j=0;j<n-1;j++){
    const s=typeof style==='function'?style(i,j):style
    if(s==null)continue
    batch._reserve(4,6,s)
    const base=batch._count
    for(const [x,y] of [[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){
      batch._normal(normals[x*n+y])
      const t=uv?uv(x,y):[y/(n-1),x/(m-1)]
      batch._vertex(P.fromArray(rows[x][y]),t[0],t[1])
    }
    batch._face(base,base+1,base+2)
    batch._face(base,base+2,base+3)
  }
}

// An elliptical tube through a list of [x,y,z,rx,rz] sections.
export function tube(batch,sections,style,segments=16){
  skin(batch,sections.map(([x,y,z,rx,rz=rx])=>Array.from({length:segments+1},(_,j)=>{
    const a=-j*2*Math.PI/segments
    return [x+rx*Math.sin(a),y,z+rz*Math.cos(a)]
  })),style)
}
