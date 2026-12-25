#!/usr/bin/env python3
"""The quality lock. A video is deliverable only when this prints PASS.

  python gate.py script.txt scene.json out_dir
"""
import json, os, re, subprocess, sys
import cv2

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import rigs  # noqa: E402

# locks.json may only be STRICTER than these.
HARD = dict(min_props_per_shot=2, min_human_height=.22, min_animal_height=.11, min_actor_visible=.8,
            min_mouth_shapes=3, max_caption_over_face=0, min_camera_move=.05, max_shot_sec=5.0, min_edge_density=.02)

WORDS = {   # script word -> what must be on screen
    'boy': r'ladka|ladke|ladko|boy|beta|bachcha', 'girl': r'ladki|girl|beti|bachchi',
    'woman': r'maa|mummy|mom|mother|aurat|mahila|nani|dadi', 'man': r'papa|pita|pitaji|dad|aadmi|dada|nana|uncle',
    'hare': r'khargosh|rabbit', 'tortoise': r'kachhua|kachua|kachhue|tortoise',
    'house': r'ghar|makaan|makan|house|jhopdi', 'tree': r'ped|pedh|tree|jungle', 'bed': r'bistar|bed|palang',
    'window': r'khidki|window', 'table': r'mez|table', 'school': r'school', 'building': r'building|imarat',
    'flag': r'jhanda|flag', 'flower_pot': r'gamla', 'bush': r'jhaadi',
    'dog': r'kutta|kutte|dog', 'cat': r'billi|cat', 'cow': r'gaay|gaaye|cow', 'car': r'gaadi|gadi|car',
    'cycle': r'cycle', 'book': r'kitab|book', 'lion': r'sher|lion', 'monkey': r'bandar|monkey',
    'crocodile': r'magarmachh|crocodile', 'fox': r'lomdi|fox', 'elephant': r'hathi|elephant', 'boat': r'naav|boat',
    'ball': r'gend|ball', 'train': r'train',
}
SETTINGS = [(r'raat', 'night setting', lambda bg, fx: 'night' in bg),
            (r'kamra|kamre|room', 'indoor room', lambda bg, fx: bg.startswith('room')),
            (r'gaon|village', 'outdoor village', lambda bg, fx: not bg.startswith('room')),
            (r'baarish|barish|rain', 'rain', lambda bg, fx: fx == 'rain')]
ACTION = r'\b(ghoom\w*|bhaag\w*|daud\w*|chal rah\w*|walk\w*)\b'


def has(pattern, text):
    return re.search(r'\b(' + pattern + r')\b', text)


def main():
    script_path, scene_path, out = sys.argv[1:4]
    text = open(script_path, encoding='utf-8').read().lower()
    scene = json.load(open(scene_path))
    video = os.path.join(out, 'video.mp4')
    fails, notes = [], []
    locks = json.load(open(os.path.join(HERE, '..', 'references', 'locks.json')))['floors']
    for k, v in HARD.items():
        weaker = locks.get(k, v) > v if k.startswith('max_') else locks.get(k, v) < v
        if weaker:
            fails.append(f'locks.json was weakened: {k}={locks[k]} (hard floor {v})')
    F = {**HARD, **locks}
    if len(rigs.KINDS) < 4 or len(rigs.POSES) < 9:
        fails.append('rigs.py was cut down (needs 4 human kinds and 9 poses)')
    if not os.path.exists(video) or not os.path.exists(os.path.join(out, 'report.json')):
        sys.exit('FAIL: render the video with engine.py first')
    rep = json.load(open(os.path.join(out, 'report.json')))

    cast = scene['cast']
    kind_of = lambda c: c.get('kind', 'boy') if c['type'] == 'human' else c['type']
    rendered = set()
    for sh in rep['shots']:
        rendered |= {kind_of(cast[a]) for a, r in sh['actors'].items() if a in cast and r['visible'] >= F['min_actor_visible']}
        rendered |= {p['type'] for p in sh['props'] if p['visible'] >= .35}
    declared = {kind_of(cast[a['id']]) for s in scene['shots'] for a in s.get('actors', [])} | {p['type'] for s in scene['shots'] for p in s.get('props', [])}

    # 1. everything the script mentions is on screen
    waived = {w['word'].lower(): w.get('reason', '') for w in scene.get('offscreen', [])}
    for thing, pat in WORDS.items():
        found = {m.group(0) for m in re.finditer(r'\b(' + pat + r')\b', text)}
        live = {w for w in found if not waived.get(w)}
        for w in found - live:
            notes.append(f'WAIVED "{w}": {waived[w]}  (tell the user)')
        if live and (thing not in declared or thing not in rendered):
            fails.append(f'script says {sorted(live)} but no visible "{thing}" in the video')
    for pat, name, ok in SETTINGS:
        if has(pat, text) and not any(ok(s['bg'], s.get('effect')) for s in scene['shots']):
            fails.append(f'script needs {name}')
    if has(ACTION[3:-3], text) and not any(r['walking'] for s in rep['shots'] for r in s['actors'].values()):
        fails.append('script has walking/running but nobody moves')
    for item in scene.get('manifest', []):
        if item not in declared | set(cast) or (item in declared and item not in rendered):
            fails.append(f'manifest item "{item}" is not visible')

    # 2. per-shot quality floors
    spoke = {(i, ln['who']) for i, s in enumerate(scene['shots']) for ln in s.get('lines', []) if ln.get('who')}
    cap = cv2.VideoCapture(video)
    start, densities, prop_counts = 0, [], []
    for i, (sh, r) in enumerate(zip(scene['shots'], rep['shots'])):
        tag = f'shot {i + 1}'
        n = int(round(sh['dur'] * 30))
        cap.set(cv2.CAP_PROP_POS_FRAMES, start + n // 2)
        ok, fr = cap.read()
        start += n
        if not ok:
            fails.append(f'{tag}: video is shorter than the scene')
            continue
        dens = float((cv2.Canny(cv2.GaussianBlur(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY), (5, 5), 0), 40, 110) > 0).mean())
        densities.append(dens)
        prop_counts.append(len(sh.get('props', [])))
        if dens < F['min_edge_density']:
            fails.append(f'{tag}: too little detail ({dens:.3f} < {F["min_edge_density"]:.3f})')
        if len(sh.get('props', [])) < F['min_props_per_shot']:
            fails.append(f'{tag}: needs at least {F["min_props_per_shot"]} props')
        cam = sh.get('camera', {})
        if abs(cam.get('to', 1.08) - cam.get('from', 1.0)) < F['min_camera_move']:
            fails.append(f'{tag}: camera is static')
        if sh['dur'] > F['max_shot_sec']:
            fails.append(f'{tag}: longer than {F["max_shot_sec"]} s')
        if r['caption_over_face'] > F['max_caption_over_face']:
            fails.append(f'{tag}: caption covers a face in {r["caption_over_face"]} frames')
        for aid, a in r['actors'].items():
            if aid not in cast:
                fails.append(f'{tag}: scene.json changed after render ({aid} removed); render again')
                continue
            floor = F['min_human_height'] if cast[aid]['type'] == 'human' else F['min_animal_height']
            if a['height'] < floor:
                fails.append(f'{tag}: {aid} is too small ({a["height"]:.2f} of frame)')
            if a['visible'] < F['min_actor_visible']:
                fails.append(f'{tag}: {aid} is cut off (only {a["visible"]:.0%} visible)')
            if (i, aid) in spoke:
                if len(a['mouths']) < F['min_mouth_shapes']:
                    fails.append(f'{tag}: {aid} speaks without real lip-sync')
                if not set(a['poses']) - {'rest'}:
                    fails.append(f'{tag}: {aid} speaks with no hand gesture')
        for who in {w for j, w in spoke if j == i} - set(r['actors']):
            fails.append(f'{tag}: {who} has a line but is not on screen')

    # 3. file
    probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height,avg_frame_rate,codec_type', '-of', 'json', video],
                                      capture_output=True, text=True).stdout)['streams']
    v = next(s for s in probe if s['codec_type'] == 'video')
    if (v['width'], v['height'], v['avg_frame_rate']) != (1080, 1920, '30/1'):
        fails.append('video must be 1080x1920 at 30 fps')
    log = subprocess.run(['ffmpeg', '-nostats', '-i', video, '-vf', 'blackdetect=d=0.2', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', log)[-1])
    if abs(lufs + 14) > 1.5:
        fails.append(f'loudness {lufs} LUFS (want -14)')
    if 'black_start' in log:
        fails.append('black frames found')

    json.dump(dict(passed=not fails, fails=fails, min_density=min(densities), min_props=min(prop_counts)), open(os.path.join(out, 'gate_result.json'), 'w'), indent=1)
    for n_ in notes:
        print(n_)
    print('detail per shot:', [round(d, 3) for d in densities], '| loudness', lufs)
    print('PASS' if not fails else 'FAIL\n - ' + '\n - '.join(fails))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
