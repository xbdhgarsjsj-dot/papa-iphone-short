#!/usr/bin/env python3
"""After the user APPROVES a video: raise the floors to its level. Floors never go down.

  python ratchet.py out_dir --approved
"""
import datetime, json, os, sys

path = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'references', 'locks.json')
if '--approved' not in sys.argv:
    sys.exit('Only run after the user says the video is good (add --approved).')
res = json.load(open(os.path.join(sys.argv[1], 'gate_result.json')))
if not res['passed']:
    sys.exit('That video did not pass the gate.')
data = json.load(open(path))
f = data['floors']
new = {'min_edge_density': round(res['min_density'] * .8, 4), 'min_props_per_shot': min(res['min_props'], 4)}
for k, v in new.items():
    if v > f.get(k, 0):
        data['history'].append(dict(date=str(datetime.date.today()), floor=k, old=f.get(k), new=v))
        f[k] = v
        print('raised', k, '->', v)
json.dump(data, open(path, 'w'), indent=1)
