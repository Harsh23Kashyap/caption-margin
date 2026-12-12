import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {native,variant} from './native.mjs';
import {continuous,rank,identity} from './continuous.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const rows=JSON.parse(fs.readFileSync(root+(process.argv[3]||'INPUTS.json'))).cases;
const out=process.argv[2]||root+'results/native-main';fs.mkdirSync(out,{recursive:true});
function features(r,result) {
  return result.features.filter(f=>f.prominence>1e-5).map(f=>{
    const dates=Array.isArray(f.dates)?f.dates:[f.dates];
    const a=r.dates.indexOf(dates[0]),b=r.dates.indexOf(dates.at(-1));
    if(a<0||b<0)throw Error('Returned unknown date');
    return {kind:dates.length===1?'point':'trend',a,b,score:f.prominence};
  }).sort(rank);
}
const records=[];
try {
  for(const r of rows) {
    const a=native(r),b=native(r,'fine'),c=continuous(r),scaled=native(r,'native',2);
    records.push({id:r.id,native:a,fine:b,continuous:c,native_features:features(r,a),fine_features:features(r,b),scale_double:scaled});
    if(records.length%48===0)console.log('Recorded',records.length,'/',rows.length);
  }
  fs.writeFileSync(path.join(out,'records.json'),JSON.stringify(records)+'\n');
  fs.writeFileSync(path.join(out,'COMPLETE.json'),JSON.stringify({complete:true,cases:records.length,source_variant:variant},null,2)+'\n');
  console.log('Complete',records.length);
} catch(error) {
  fs.writeFileSync(path.join(out,'FIRST_FAILURE.json'),JSON.stringify({completed:records.length,message:String(error),stack:error.stack},null,2)+'\n');
  fs.writeFileSync(path.join(out,'partial-records.json'),JSON.stringify(records)+'\n');
  throw error;
}
