from pathlib import Path
import hashlib,json

R=Path(__file__).resolve().parents[1];W=R/'website';(W/'cases').mkdir(parents=True,exist_ok=True)
inputs=json.loads((R/'HOLDOUT_INPUTS.json').read_text())['cases'];results=json.loads((R/'results/holdout-native/records.json').read_text())
families=['Rising line','Falling line','Single peak','Single dip','Two peaks','Slow cycle','Rippled rise','Clipped plateau','Valley','Step with ripples','Broad peak','Late narrow peak']
index={'families':families,'summary':json.loads((R/'results/holdout-native/summary.json').read_text()),'groups':[],'source_revision':json.loads((R/'SOURCE_HASHES.json').read_text())['revision']}
def save(name,data):
    b=(json.dumps(data,separators=(',',':'))+'\n').encode();(W/name).write_bytes(b);return {'file':name,'sha256':hashlib.sha256(b).hexdigest()}
for i in range(0,len(inputs),4):
    first=inputs[i];cases=[]
    for row,result in zip(inputs[i:i+4],results[i:i+4]):
        cases.append({'id':row['id'],'aspect_ratio':row['aspect_ratio'],'methods':{'native':{'features':result['native_features'],'distance_operations':result['native']['distance_operations']},'fine':{'features':result['fine_features'],'distance_operations':result['fine']['distance_operations']},'continuous':{'features':result['continuous']['features'],'distance_operations':result['continuous']['distance_operations']}},'lifetimes':result['continuous']['lifetimes']})
    data={'family':first['family'],'variant':first['variant'],'n':first['n'],'dates':first['dates'],'values':first['values'],'y_range':first['metadata']['range']['y'],'cases':cases}
    meta=save(f'cases/group-{i//4:03d}.json',data);meta.update(family=first['family'],variant=first['variant'],n=first['n']);index['groups'].append(meta)
failure=json.loads((R/'results/independent-first-failure.json').read_text());failure['input']=json.loads((R/'INPUTS.json').read_text())['cases'][16];index['original_failure']=save('original-failure.json',failure)
pin=save('index.json',index);(W/'index-pin.json').write_text(json.dumps({'sha256':pin['sha256']})+'\n')
print('Projected',len(inputs),'cases in',len(index['groups']),'lazy groups')
