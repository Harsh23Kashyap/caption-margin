from pathlib import Path
import hashlib,json

R=Path(__file__).resolve().parents[1];W=R/'website'
seal=json.loads((R/'EVIDENCE_SEAL.json').read_text())
for p,h in seal.items():assert hashlib.sha256((R/p).read_bytes()).hexdigest()==h,p
index=json.loads((W/'index.json').read_text());assert hashlib.sha256((W/'index.json').read_bytes()).hexdigest()==json.loads((W/'index-pin.json').read_text())['sha256']
inputs=json.loads((R/'HOLDOUT_INPUTS.json').read_text())['cases'];rows=json.loads((R/'results/holdout-native/records.json').read_text());assert index['summary']==json.loads((R/'results/holdout-native/summary.json').read_text())
ids=[];features=0;values=0
for meta in index['groups']:
    raw=(W/meta['file']).read_bytes();assert hashlib.sha256(raw).hexdigest()==meta['sha256'];g=json.loads(raw)
    assert all(g[k]==meta[k] for k in ['family','variant','n'])
    for c in g['cases']:
        row=inputs[c['id']];saved=rows[c['id']];ids.append(c['id'])
        assert (g['dates'],g['values'],g['y_range'])==(row['dates'],row['values'],row['metadata']['range']['y']);assert c['aspect_ratio']==row['aspect_ratio']
        assert c['lifetimes']==saved['continuous']['lifetimes']
        for method,field in [('native','native_features'),('fine','fine_features'),('continuous',None)]:
            expected=saved[field] if field else saved['continuous']['features'];assert c['methods'][method]['features']==expected
            assert c['methods'][method]['distance_operations']==saved[method]['distance_operations'];features+=len(expected)
        values+=len(g['values'])
assert sorted(ids)==list(range(384));failure=index['original_failure'];raw=(W/failure['file']).read_bytes();assert hashlib.sha256(raw).hexdigest()==failure['sha256'];a=json.loads(raw);assert a['input']==json.loads((R/'INPUTS.json').read_text())['cases'][16];assert {k:v for k,v in a.items() if k!='input'}==json.loads((R/'results/independent-first-failure.json').read_text())
print('All384cases,',values,'series values,',features,'feature scores and original failure match;',len(seal),'scientific seals unchanged')
