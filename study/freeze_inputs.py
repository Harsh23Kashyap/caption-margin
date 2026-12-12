"""Author trajectories independently of detector outputs."""
from pathlib import Path
import datetime, hashlib, json, math

ROOT = Path(__file__).resolve().parents[1]

def value(kind, x, variant):
    shift = (variant - 1.5) * .025
    t = x + shift
    bump = lambda center, width: math.exp(-((t-center)/width)**2)
    curves = [
        lambda: t,
        lambda: 1-t,
        lambda: bump(.45,.10),
        lambda: -bump(.55,.13),
        lambda: bump(.28,.09)+.8*bump(.72,.13),
        lambda: math.sin(2*math.pi*t),
        lambda: math.sin(6*math.pi*t)*.25+t,
        lambda: min(.7,max(.2,t))*2,
        lambda: abs(t-.48),
        lambda: .5*math.tanh((t-.5)*15)+.03*math.sin(18*math.pi*t),
        lambda: bump(.5,.23)+.02*math.sin(30*math.pi*t),
        lambda: .3*math.sin(4*math.pi*t)+.6*bump(.82,.035),
    ]
    return curves[kind]() + .005*variant*math.cos(10*math.pi*x)

def build():
    rows=[]
    for family in range(12):
        for variant in range(4):
            for n in [49,51,101]:
                dates=[(datetime.date(2020,1,1)+datetime.timedelta(days=i)).isoformat() for i in range(n)]
                values=[value(family,i/(n-1),variant) for i in range(n)]
                lo,hi=min(values),max(values)
                for ratio in [.5,1,2,4]:
                    rows.append({'id':len(rows),'family':family,'variant':variant,'n':n,'aspect_ratio':ratio,'dates':dates,'values':values,'metadata':{'range':{'x':{'min':dates[0],'max':dates[-1]},'y':{'min':lo-.05*(hi-lo),'max':hi+.05*(hi-lo)}},'size':{'x':400*ratio,'y':400}}})
    return {'authored':True,'cases':rows,'families':12,'expected_cases':576,'selection':'Full declared factorial; no detector-output selection'}

if __name__=='__main__':
    data=build();raw=(json.dumps(data,separators=(',',':'))+'\n').encode()
    (ROOT/'INPUTS.json').write_bytes(raw)
    print(len(data['cases']),hashlib.sha256(raw).hexdigest())
