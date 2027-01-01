"""Even, loud voice. Every line gets the same loudness, each speaker a small pitch change, then a slow leveller, de-esser, compressor and limiter.
  VIDEO_PROJECT=<folder> python3 voice_level.py <raw voice.mp3>      run after CAPS is written in film.js
Reads voice.json: {"speed":1.2,"pauses":[[raw_s,length_s]],"pitch":{"G":1.0},"boost":{"FAIL":1.5},"extra":[[start,end,"N","FAIL"]],"silences":[[a,b]],"soften":[[a,b,db]]}  (film seconds except pauses)
Writes voice.wav, env.js (mouth) and voice_report.json."""
import sys,os,json,subprocess,numpy as np,soundfile as sf,pyloudnorm as pl;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import paths,render as Rn
from scipy.signal import butter,sosfilt
from scipy.ndimage import uniform_filter1d as uf,maximum_filter1d as mf
SR=48000;J=json.load(open(paths.proj('voice.json'),encoding='utf-8'));X=json.load(open(paths.LOCK,encoding='utf-8'))['audio']['voice_line'];sp=J.get('speed',1.2);PZ=sorted(J.get('pauses',[]));f=lambda x,c,k:sosfilt(butter(2,c,k,fs=SR,output='sos'),x);db=lambda x:10**(x/20)
def ren(st):
    af=f'rubberband=tempo={sp}:pitch={2**(st/12):.6f}:formant=preserved:pitchq=quality';o=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-af',af,'-f','f32le','-'],capture_output=True,check=True).stdout;y=np.frombuffer(o,np.float32).astype(float)
    for r,l in reversed(PZ):i=int(r/sp*SR);y=np.concatenate([y[:i],np.zeros(int(l*SR)),y[i:]])
    return y
from playwright.sync_api import sync_playwright
with sync_playwright() as p:b,g=Rn.page(p);C=[tuple(c[:4]) for c in g.evaluate('CAPS')];n=Rn.frames();b.close()
N=n*SR//30;fit=lambda y:np.pad(y,(0,max(0,N-len(y))))[:N];C=sorted(C+[tuple(e) for e in J.get('extra',[])]);pit=lambda k:J.get('pitch',{}).get(k,0.)
old=fit(ren(0.));env=lambda y:uf(np.abs(y),480)[::48];V={}
for s in {pit(c[2]) for c in C}:
    y=fit(ren(s));a,b_=env(old),env(y);L=range(-80,81);k=L[int(np.argmax([np.dot(a[100:-100],np.roll(b_,k)[100:-100]) for k in L]))];V[s]=np.roll(y,k*48)          # pitch shifting may move the voice by some ms: put it back
q=uf(old**2,960);cut=[0]
for a,b_ in zip(C,C[1:]):i,j=int((a[1]-.12)*SR),max(int((a[1]-.12)*SR)+1,int((b_[0]+.12)*SR));cut.append(i+int(np.argmin(q[i:j])))
cut.append(N);M=pl.Meter(SR,block_size=.2);y=np.zeros(N)
for c,i,j in zip(C,cut,cut[1:]):
    s=f(V[pit(c[2])],85,'high')[i:j].copy();m=min(240,len(s)//4);s[:m]*=np.linspace(0,1,m);s[-m:]*=np.linspace(1,0,m);l=M.integrated_loudness(s) if len(s)>.2*SR else -99
    if l>-60:s*=db(X['line_lufs']+J.get('boost',{}).get(c[3].replace('*',''),J.get('boost',{}).get(c[2],0))-l)
    y[i:j]=s
e=10*np.log10(np.maximum(0,uf(y**2,int(.28*SR)))+1e-9);act=mf((e>-36).astype(float),int(.1*SR));y*=db(uf(np.clip((X['line_lufs']-1-e)*.6,-5,6)*act,int(.12*SR)))
y=y+.38*f(f(y,2300,'high'),5000,'low')-.18*f(f(y,220,'high'),420,'low')
for a,b_,d in J.get('soften',[]):w=np.ones(N);w[int(a*SR):int(b_*SR)]=db(d);y=y*uf(w,int(.02*SR))
ss=f(f(y,5200,'high'),10500,'low');es=20*np.log10(uf(np.abs(ss),240)+1e-7);y=y-ss*(1-db(uf(np.minimum(0,(-33-es)*.6),480)))
def comp(y,thr,ra,att,rel):
    e=mf(np.abs(y),int(.01*SR));t=np.minimum(0,(thr-20*np.log10(e+1e-7))*(1-1/ra))[::8];o=np.empty_like(t);a,r=np.exp(-8/(att*SR)),np.exp(-8/(rel*SR));x=0.
    for i,z in enumerate(t):c=a if z<x else r;x=c*x+(1-c)*z;o[i]=x
    return y*db(np.repeat(o,8)[:len(y)])
y=comp(y,-20,3.2,.005,.13);y*=db(-15-pl.Meter(SR).integrated_loudness(y));c=db(-2.5);la=int(.003*SR);g=np.minimum(1,c/(mf(np.abs(y),2*la+1)+1e-9));y=np.clip(y*uf(-mf(-g,la),la),-c,c)
for a,b_ in J.get('silences',[]):y[int(a*SR):int(b_*SR)]=0
sf.write(paths.proj('voice.wav'),y,SR,'PCM_24');L=[(c[3],round(M.integrated_loudness(y[int(c[0]*SR):int(c[1]*SR)]),1)) for c in C if c[1]-c[0]>.21];v=[l for _,l in L];R=dict(lines=len(L),quietest=min(v),loudest=max(v),spread_db=round(max(v)-min(v),1),per_line=L);json.dump(R,open(paths.proj('voice_report.json'),'w'),indent=1,ensure_ascii=False)
r=np.sqrt((y.reshape(n,-1)**2).mean(1));lo,hi=np.percentile(r[r>1e-3],12),np.percentile(r[r>1e-3],95);e=np.clip((r-lo)/(hi-lo),0,1);e=(e+np.r_[e[1:],0])/2;open(paths.proj('env.js'),'w').write('const ENV='+json.dumps([round(float(x),2) for x in e])+';\n');print({k:R[k] for k in('lines','quietest','loudest','spread_db')})
