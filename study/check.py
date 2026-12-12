"""Direct RDP interval integration; no import of either JavaScript implementation."""
from pathlib import Path
import collections, datetime, hashlib, json, math, sys

ROOT=Path(__file__).resolve().parents[1]

def geometry(row):
    size=row['metadata']['size']; diag=math.hypot(size['x'],size['y']);yr=row['metadata']['range']['y']
    first=datetime.date.fromisoformat(row['dates'][0]);last=datetime.date.fromisoformat(row['dates'][-1]);days=(last-first).days
    return [(((datetime.date.fromisoformat(d)-first).days/days)*size['x']/diag,(y-yr['min'])/(yr['max']-yr['min'])*size['y']/diag) for d,y in zip(row['dates'],row['values'])]

def farthest(points,left,right):
    ax,ay=points[left];bx,by=points[right];vx,vy=bx-ax,by-ay
    candidates=[]
    for idx in range(left+1,right):
        px,py=points[idx];den=vx*vx+vy*vy
        projection=((px-ax)*vx+(py-ay)*vy)/den if den else 0
        projection=min(1,max(0,projection));qx,qy=ax+projection*vx,ay+projection*vy
        candidates.append((math.hypot(px-qx,py-qy),-idx))
    if not candidates:return 0,None
    distance,negative=max(candidates);return distance,-negative

def direct_reference(row):
    points=geometry(row);n=len(points);events={0,.25};todo=[(0,n-1,.25)]
    while todo:
        a,b,ceiling=todo.pop();distance,pivot=farthest(points,a,b)
        if pivot is None:continue
        threshold=min(ceiling,distance);events.add(threshold)
        todo.extend([(a,pivot,threshold),(pivot,b,threshold)])
    scores=collections.defaultdict(float);point_scores=[0.0]*n
    events=sorted(events)
    for lo,hi in zip(events,events[1:]):
        if hi-lo<1e-15:continue
        epsilon=(lo+hi)/2;kept={0,n-1};stack=[(0,n-1)]
        while stack:
            a,b=stack.pop();dist,idx=farthest(points,a,b)
            if idx is not None and dist>epsilon:
                kept.add(idx);stack.extend([(a,idx),(idx,b)])
        ordered=sorted(kept)
        for idx in ordered:
            point_scores[idx]+=hi-lo
            if 0<idx<n-1:scores[f'point:{idx}:{idx}']+=hi-lo
        for a,b in zip(ordered,ordered[1:]):scores[f'trend:{a}:{b}']+=hi-lo
    return {k:v for k,v in scores.items() if v>1e-12},point_scores,len(events)-1

def id_of(f):return f"{f['kind']}:{f['a']}:{f['b']}"
def rank_id(k,scores):
    kind,a,b=k.split(':');return (-scores[k],0 if kind=='point' else 1,int(a),int(b))
def top(scores):return sorted(scores,key=lambda k:rank_id(k,scores))[:5]
def main(folder,input_file="INPUTS.json"):
    inputs=json.loads((ROOT/input_file).read_text());rows=json.loads((folder/'records.json').read_text());assert len(rows)==inputs['expected_cases']
    done=json.loads((folder/'COMPLETE.json').read_text());assert done['complete'] and done['cases']==len(rows)
    per_case=[];max_error=0
    for source,result in zip(inputs['cases'],rows):
        assert source['id']==result['id'];ref,points,intervals=direct_reference(source)
        actual={id_of(f):f['score'] for f in result['continuous']['features']};assert set(actual)==set(ref),(source['id'],set(actual)^set(ref))
        error=max([abs(actual[k]-v) for k,v in ref.items()]+[abs(a-b) for a,b in zip(points,result['continuous']['lifetimes'])]);max_error=max(max_error,error);assert error<1e-10,(source['id'],error)
        assert result['native']==result['scale_double'],('similarity scaling',source['id'])
        native={id_of(f):f['score'] for f in result['native_features']};fine={id_of(f):f['score'] for f in result['fine_features']}
        def metric(other):
            union=ref.keys()|other.keys()
            return sum(abs(ref.get(k,0)-other.get(k,0)) for k in union)/len(union)
        per_case.append({'id':source['id'],'family':source['family'],'n':source['n'],'aspect_ratio':source['aspect_ratio'],'native_mean_absolute_score_error':metric(native),'fine_mean_absolute_score_error':metric(fine),'continuous_mean_absolute_score_error':metric(actual),'native_top5_disagreement':set(top(native))!=set(top(ref)),'fine_top5_disagreement':set(top(fine))!=set(top(ref)),'reference_top5':top(ref),'native_top5':top(native),'fine_top5':top(fine),'reference_event_intervals':intervals,'native_distance_operations':result['native']['distance_operations'],'fine_distance_operations':result['fine']['distance_operations'],'continuous_distance_operations':result['continuous']['distance_operations']})
        if (source['id']+1)%48==0:print('Checked',source['id']+1,flush=True)
    def aggregate(group):
        return {'cases':len(group),**{k:sum(r[k] for r in group)/len(group) for k in ['native_mean_absolute_score_error','fine_mean_absolute_score_error','continuous_mean_absolute_score_error']},**{k:sum(r[k] for r in group) for k in ['native_top5_disagreement','fine_top5_disagreement','native_distance_operations','fine_distance_operations','continuous_distance_operations']}}
    summary=aggregate(per_case);summary.update({'max_independent_lifetime_error':max_error,'scale_double_equal_cases':len(rows),'by_family':{str(k):aggregate([r for r in per_case if r['family']==k]) for k in range(12)},'by_length':{str(k):aggregate([r for r in per_case if r['n']==k]) for k in sorted({r['n'] for r in per_case})},'by_aspect_ratio':{str(k):aggregate([r for r in per_case if r['aspect_ratio']==k]) for k in [.5,1,2,4]},'scope':'Geometric numerical persistence on authored curves; no human prominence, NLP extraction or caption quality gain established.'})
    (folder/'independent-cases.json').write_text(json.dumps(per_case,separators=(',',':'))+'\n');(folder/'summary.json').write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps(aggregate(per_case),indent=2))

if __name__=='__main__':main(Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'results/native-main',sys.argv[2] if len(sys.argv)>2 else 'INPUTS.json')
