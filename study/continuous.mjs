// Geometric feature lifetimes, computed once from the recursive split tree.
export function continuous(row) {
  const {x:width,y:height}=row.metadata.size;
  const diagonal=Math.hypot(width,height),range=row.metadata.range.y;
  const xs=row.values.map((_,i)=>i/(row.n-1)*width/diagonal);
  const ys=row.values.map(v=>(v-range.min)/(range.max-range.min)*height/diagonal);
  const lifetimes=Array(row.n).fill(0);
  lifetimes[0]=lifetimes[row.n-1]=.25;
  let operations=0;
  function split(a,b,ceiling) {
    if(b-a<2)return;
    const dx=xs[b]-xs[a],dy=ys[b]-ys[a],norm=dx*dx+dy*dy;
    let far=-1,index=-1;
    for(let i=a+1;i<b;i++) {
      operations++;
      const t=norm?Math.max(0,Math.min(1,((xs[i]-xs[a])*dx+(ys[i]-ys[a])*dy)/norm)):0;
      const distance=(xs[i]-xs[a]-t*dx)**2+(ys[i]-ys[a]-t*dy)**2;
      if(distance>far){far=distance;index=i;}
    }
    const lifetime=Math.min(ceiling,Math.sqrt(Math.max(0,far)));
    lifetimes[index]=lifetime;
    split(a,index,lifetime);split(index,b,lifetime);
  }
  split(0,row.n-1,.25);
  const features=[];
  for(let i=1;i<row.n-1;i++)if(lifetimes[i]>1e-12)features.push({kind:'point',a:i,b:i,score:lifetimes[i]});
  for(let a=0;a<row.n-1;a++) {
    let interior=0;
    for(let b=a+1;b<row.n;b++) {
      const score=Math.max(0,Math.min(lifetimes[a],lifetimes[b])-interior);
      if(score>1e-12)features.push({kind:'trend',a,b,score});
      interior=Math.max(interior,lifetimes[b]);
    }
  }
  features.sort(rank);
  return {lifetimes,features,distance_operations:operations};
}
export function rank(a,b){return b.score-a.score||(a.kind==='point'?0:1)-(b.kind==='point'?0:1)||a.a-b.a||a.b-b.b;}
export const identity=f=>`${f.kind}:${f.a}:${f.b}`;
