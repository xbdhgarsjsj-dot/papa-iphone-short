"""Mix a project's sound from audio.json.   VIDEO_PROJECT=<folder> python3 mix_master.py <workdir>
Writes master.wav, stem_*.wav and levels.json. All levels come from STYLE_LOCK.json > audio.
Needs numpy, scipy, soundfile, pyloudnorm, ffmpeg. The project folder must hold the voice file named in audio.json."""
import sys, os, json, subprocess; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import paths
import numpy as np, soundfile as sf, pyloudnorm as pl
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR = 48000; J = json.load(open(paths.proj('audio.json'), encoding='utf-8')); X = json.load(open(paths.LOCK, encoding='utf-8'))['audio']; W = sys.argv[1]; os.makedirs(W, exist_ok=True)
N = int(J['duration']*SR); M = pl.Meter(SR); db = lambda x: 10**(x/20); lufs = M.integrated_loudness; PZ = J.get('pauses', [])
flt = lambda y, f, k, o=2: sosfilt(butter(o, f, k, fs=SR, output='sos'), y, axis=0)
def fit(y): y = y[:N]; return np.pad(y, ((0, N-len(y)), (0, 0)))
def load(name, folder):
    for p in (paths.proj(name), paths.proj(name+'.wav'), paths.proj(name+'.ogg'), f'{folder}/{name}.ogg', f'{folder}/{name}.wav'):
        if os.path.isfile(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
    sys.exit(f'Sound not found: {name}. Make it with Earshot or add it to {folder}')
def dead(y, a=.12):
    """Hard silence: every stem is faded just before the hole and is exactly zero inside it"""
    y = y.copy()
    for p in PZ: s0, s1 = p['silence_from'], p['silence_to']; i, j, k = int((s0-a)*SR), int(s0*SR), int((s1-.03)*SR); y[i:j] *= np.linspace(1, 0, j-i)[:, None]**2; y[j:k] = 0
    return y
def comp(y, thr, ratio, att=.008, rel=.16):
    e = maximum_filter1d(np.abs(y).max(1), int(.012*SR)); t = np.minimum(0, (thr-20*np.log10(e+1e-7))*(1-1/ratio))[::8]; o = np.empty_like(t); a, r = np.exp(-8/(att*SR)), np.exp(-8/(rel*SR)); x = 0.
    for i, z in enumerate(t): c = a if z < x else r; x = c*x+(1-c)*z; o[i] = x
    return y*db(np.repeat(o, 8)[:len(y)])[:, None]
# ---- voice
v = load(J['voice'], paths.PROJECT)
for p in PZ: c = int(p['at']*SR); v = np.concatenate([v[:c], np.zeros((int(p['length']*SR), 2)), v[c:]])
v = dead(fit(v), .02); v *= db(-15.2-lufs(v))
act = (20*np.log10(np.sqrt(np.maximum(0, uniform_filter1d((v**2).mean(1), int(.03*SR))))+1e-7) > -38).astype(float); act = uniform_filter1d(maximum_filter1d(act, int(.34*SR)), int(.22*SR)); duck = lambda y, d: y*db(-d*act)[:, None]
# ---- ambience beds
amb = np.zeros((N, 2)); C = {}
for n, b in enumerate(J['beds']):
    y = C.setdefault(b['file'], load(b['file'], paths.SFX)); a, e = b['start'], b['end']; fi, fo = .05, .09; L = int((e-a+fo)*SR); y = np.roll(np.concatenate([y]*(1+(L+SR*5)//len(y))), -int(1.7*n*SR) % len(y), axis=0)[:L].copy(); y = flt(flt(y, b['lowpass'], 'low'), 110, 'high'); y *= db(b['lufs']-lufs(y)); x = np.arange(L)/SR; y *= (np.clip(x/fi, 0, 1)*np.clip(((e-a+fo)-x)/fo, 0, 1))[:, None]; i = int(a*SR); L = min(L, N-i); amb[i:i+L] += y[:L]
# ---- spot effects: placed by their loudest moment (or start), at the level of their kind
sfx = np.zeros((N, 2)); near = lambda y: maximum_filter1d(uniform_filter1d(np.abs(y).max(1), int(.02*SR)), 1); placed = []
for c in J['cues']:
    y = load(c['file'], paths.SFX)
    if c.get('pitch'): y = resample_poly(y, 1000, int(round(1000*2**(c['pitch']/12))), axis=0)
    if c.get('lowpass'): y = flt(y, c['lowpass'], 'low')
    if c.get('max_dur'): L = int(c['max_dur']*SR); y = y[:L].copy(); q = min(len(y), int(.35*SR)); y[-q:] *= np.linspace(1, 0, q)[:, None]
    y = y*db(X['sfx_peak_dbfs'].get(c['role'], -12)+c.get('gain_db', 0))/(np.abs(y).max()+1e-9); e = near(y); pk = int(e.argmax()); an = c.get('anchor', 'start')
    o = 0 if an == 'start' else pk if an == 'peak' else int(np.argmax(e > e.max()*.5)); i = int(c['t']*SR)-o; s = max(0, -i); y = y[s:s+N-max(0, i)]; i = max(0, i); sfx[i:i+len(y)] += y; placed.append(dict(t=c['t'], file=c['file'], hit=round((i+o-s)/SR, 4)))
mom = lambda y: max(lufs(y[i:i+int(.4*SR)]+1e-9) for i in range(0, len(y)-int(.4*SR), int(.1*SR))) if np.abs(y).max() > 0 else -99
sfx *= db(X['sfx_loudest_momentary_lufs']-0.3-mom(sfx)) if J['cues'] else 1
# ---- music: less mud, more body for phone speakers
mus = np.zeros((N, 2))
if J.get('music'): m = fit(load(J['music'], paths.BGM)); lo = sosfiltfilt(butter(1, 220, 'low', fs=SR, output='sos'), m, axis=0); hi = m-lo; pr = hi-sosfiltfilt(butter(1, 900, 'low', fs=SR, output='sos'), hi, axis=0); mus = flt(lo*.42+hi+pr*2.2, 48, 'high'); mus *= db(X['music_open_lufs']-lufs(mus))
D = X['duck_db']; S = dict(voice=v, music=duck(dead(mus), D['music']), ambience=duck(dead(amb), D['ambience']), sfx=duck(dead(sfx), D['sfx'])); mix = sum(S.values())
def lim(y, c=db(X['limiter_ceiling_db']-0.6)):
    la = int(.004*SR); g = np.minimum(1, c/(maximum_filter1d(np.abs(y).max(1), 2*la+1)+1e-9)); g = uniform_filter1d(-maximum_filter1d(-g, la), la); return np.clip(y*g[:, None], -c, c)
k = 0.
for _ in range(4): z = lim(mix*db(k)); k += X['master_lufs']-lufs(z)
z = lim(mix*db(k)); q = int(.12*SR); z[-q:] *= np.linspace(1, 0, q)[:, None]
for p in PZ: z[int(p['silence_from']*SR):int((p['silence_to']-.03)*SR)] = 0
sf.write(f'{W}/master.wav', z, SR, 'PCM_24'); on = act > .95; R = dict(master_lufs=round(lufs(z), 1), music_under_voice_lufs=round(lufs(S['music'][on]*db(k)), 1) if mus.any() else None, ambience_under_voice_lufs=round(lufs(S['ambience'][on]*db(k)), 1), sfx_loudest_momentary_lufs=round(mom(S['sfx']*db(k)), 1), voice_over_rest_db=round(lufs(v[on])-lufs((mix-v)[on]), 1), voice_line_spread_db=(json.load(open(paths.proj('voice_report.json')))['spread_db'] if os.path.exists(paths.proj('voice_report.json')) else None), silences_s=[round(p['silence_to']-.03-p['silence_from'], 2) for p in PZ])
f_ = lambda y, t: 20*np.log10(np.sqrt((y[max(0, int((t-.03)*SR)):int((t+.15)*SR)]**2).mean())+1e-7); R['buried_effects'] = [f"{p['t']:.2f} {p['file']}" for p in placed if f_(S['sfx']*db(k), p['t']) < X['sfx_min_local_db'] and f_(S['sfx'], p['t'])-f_(S['ambience'], p['t']) < 3]
for n, y in S.items(): sf.write(f'{W}/stem_{n}.wav', y*db(k)*.999, SR, 'PCM_24')
json.dump(R, open(f'{W}/levels.json', 'w'), indent=1); print(json.dumps(R, indent=1))
