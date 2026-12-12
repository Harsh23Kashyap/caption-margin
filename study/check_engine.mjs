import fs from 'node:fs';
import assert from 'node:assert/strict';
import {ranking,review,curveCSV,featureCSV} from '../website/engine.mjs';
const root=new URL('../',import.meta.url),read=p=>JSON.parse(fs.readFileSync(new URL(p,root)));
const index=read('website/index.json');let cases=0,targets=0;
for(const meta of index.groups){
  const g=read('website/'+meta.file);
  const curve=curveCSV(g).trim().split('\n').slice(1).map(line=>line.split(','));assert.equal(curve.length,g.n);for(let i=0;i<g.n;i++){assert.equal(curve[i][0],g.dates[i]);assert.equal(Number(curve[i][1]),g.values[i]);}
  const all=featureCSV(g).trim().split('\n').slice(1);let expected=0;
  for(let i=0;i<4;i++){
    const c=g.cases[i];cases++;
    for(const [method,arm] of Object.entries(c.methods)){
      expected+=arm.features.length;
      for(let j=0;j<arm.features.length;j++){
        const f=arm.features[j];assert.deepEqual(ranking(arm.features,f),{rank:j+1,score:f.score});
        const r=review(g,i,method,f,'A literal <draft> & quotation "','source-bound review');assert.deepEqual(r.selected_case,c);assert.deepEqual(r.authored_series.values,g.values);assert.equal(r.target_across_ratios[i].rank,j+1);assert.equal(r.caption_draft,'A literal <draft> & quotation "');targets++;
      }
      assert.deepEqual(ranking(arm.features,{kind:'point',a:0,b:0}),{rank:null,score:0});
    }
  }
  assert.equal(all.length,expected);
  for(const line of all){const [id,ratio,method,kind,a,b,score]=line.split(',');const c=g.cases.find(c=>c.id===Number(id));assert.equal(c.aspect_ratio,Number(ratio));assert(c.methods[method].features.some(f=>f.kind===kind&&f.a===Number(a)&&f.b===Number(b)&&f.score===Number(score)));}
}
assert.equal(cases,384);console.log('Verified384sourcecases,',targets,'feature targets, all ranks and exact curve/feature export values');
