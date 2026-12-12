import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const ledger=JSON.parse(fs.readFileSync(root+'SOURCE_HASHES.json'));
for(const f of ledger.files)if(f.path.startsWith('upstream/')) {
  const bytes=fs.readFileSync(root+'sources/'+f.path);
  if(crypto.createHash('sha256').update(bytes).digest('hex')!==f.sha256)throw Error('Source hash mismatch: '+f.path);
}
const read=p=>fs.readFileSync(root+'sources/upstream/'+p,'utf8');
const original=read('public/js/prominent-feature-finder.js');
if(!original.includes('const EPSILON_STEP = 0.02;')||!original.includes("if (data_n['x'].length > 50)"))throw Error('Variant anchors changed');
const fine=original.replace('const EPSILON_STEP = 0.02;','const EPSILON_STEP = 0.001;').replace("if (data_n['x'].length > 50)",'if (false)');
export const variant={step:.001,preliminary_simplification:false,source_sha256:crypto.createHash('sha256').update(fine).digest('hex')};
const environments={};
for(const [name,source] of [['native',original],['fine',fine]]) {
  const ctx=vm.createContext({console});
  for(const script of [read('public/js/utils.js'),read('public/third-party/rdp/rdp.js'),source])vm.runInContext(script,ctx);
  vm.runInContext('var distance_operations=0; var original_distance=sqSegmentDist; sqSegmentDist=function(...args){distance_operations++;return original_distance(...args)};',ctx);
  environments[name]=ctx;
}
export function native(row,arm='native',scale=1) {
  const ctx=environments[arm];
  ctx.input=JSON.stringify({dates:row.dates,values:row.values,metadata:row.metadata,scale});
  return JSON.parse(vm.runInContext(`(()=>{const r=JSON.parse(input);const data={date:r.dates.map(genISODate),value:r.values};r.metadata.size.x*=r.scale;r.metadata.size.y*=r.scale;distance_operations=0;const features=_getProminentFeatures(data,r.metadata);return JSON.stringify({features,distance_operations})})()`,ctx,{timeout:30000}));
}
