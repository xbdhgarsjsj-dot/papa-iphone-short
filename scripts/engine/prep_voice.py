"""Voice-over -> project voice and mouth data.
  VIDEO_PROJECT=<folder> python3 prep_voice.py <voice.mp3> [--speed 1.2] [--pause RAW_SECONDS:LENGTH ...] [--tail 1.5]
Writes voice.wav (48 kHz mono) and env.js (mouth opening per video frame). Raw time r becomes r/speed plus every pause that comes before it: write the same rule as T(r) in film.js."""
import argparse,os,subprocess,json,numpy as np,soundfile as sf
a=argparse.ArgumentParser();a.add_argument('src');a.add_argument('--speed',type=float,default=1.2);a.add_argument('--pause',nargs='*',default=[]);a.add_argument('--tail',type=float,default=1.5);q=a.parse_args()
P=os.environ.get('VIDEO_PROJECT','.');SR=48000;os.makedirs(P,exist_ok=True)
raw=subprocess.run(['ffmpeg','-v','error','-i',q.src,'-ac','1','-ar',str(SR),'-af',f'rubberband=tempo={q.speed}','-f','f32le','-'],capture_output=True,check=True).stdout;y=np.frombuffer(raw,np.float32).copy()
for p in sorted((tuple(map(float,x.split(':'))) for x in q.pause),reverse=True): i=int(p[0]/q.speed*SR);y=np.concatenate([y[:i],np.zeros(int(p[1]*SR),np.float32),y[i:]])
y=np.concatenate([y,np.zeros(int(q.tail*SR),np.float32)]);n=int(np.ceil(len(y)/SR*30));y=np.pad(y,(0,n*SR//30-len(y)));sf.write(f'{P}/voice.wav',y,SR,'PCM_16')
r=np.sqrt((y.reshape(n,-1)**2).mean(1));lo,hi=np.percentile(r[r>1e-4],10),np.percentile(r[r>1e-4],95);e=np.clip((r-lo)/(hi-lo),0,1);e=(e+np.r_[e[1:],0])/2
open(f'{P}/env.js','w').write('const ENV='+json.dumps([round(float(v),2) for v in e])+';\n');print(f'{P}/voice.wav',round(n/30,3),'s',n,'frames')
