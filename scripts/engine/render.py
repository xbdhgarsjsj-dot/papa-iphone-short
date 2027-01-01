"""Draw frames of a project.   VIDEO_PROJECT=<folder with film.js, env.js, voice.wav>
  python3 render.py still <outdir> <seconds> [...]      PNG stills (name = milliseconds)
  python3 render.py video <out.mp4> [--jobs 2]          silent 1080x1920 30 fps video; refuses while rig_check.py finds a cut hand or foot
  python3 render.py check                               draws every 4th frame as text: finds NaN and script errors without a picture"""
import sys,os,glob,json,subprocess,tempfile
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));K=os.path.dirname(os.path.dirname(H));P=os.environ.get('VIDEO_PROJECT','.');FPS=30
def files():return [f'{H}/{n}.js' for n in('toon','rig','stage')]+sorted(glob.glob(f'{K}/libraries/backgrounds/*.js')+glob.glob(f'{K}/libraries/characters/*.js'))+sorted(glob.glob(f'{P}/lib_*.js'))+[f'{P}/env.js',f'{P}/film.js']
def js():return '\n'.join(open(f,encoding='utf-8').read() for f in files())
def page(p):
    b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1920});g.on('pageerror',lambda e:sys.exit(f'script error: {e}'))
    f=''.join(f"@font-face{{font-family:'{n}';src:url(data:font/ttf;base64,{__import__('base64').b64encode(open(x,'rb').read()).decode()});font-weight:{w};font-style:{s}}}" for n,w,s,x in FONTS if os.path.exists(x))
    g.set_content(f'<style>{f}</style><body style="margin:0;background:#120E24"><div id=r></div><script>{js()}</script></body>');g.evaluate('Promise.all([...document.fonts].map(f=>f.load()))');return b,g
V=f'{K}/libraries/vfx_ui/fonts/';FONTS=[('Anton',400,'normal',V+'Anton.ttf'),('Open Sans','300 800','normal',V+'OpenSans.ttf'),('Gelasio','400 700','italic',V+'Gelasio-Italic.ttf')]
def draw(g,t):g.evaluate('t=>{document.getElementById("r").innerHTML=frame(t)}',t)
def frames():return len(json.loads(open(f'{P}/env.js').read().split('=',1)[1].strip().rstrip(';')))
def part(a):
    from playwright.sync_api import sync_playwright
    i0,i1,out=a
    with sync_playwright() as p:
        b,g=page(p);f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-r',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','16','-g','30','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
        for i in range(i0,i1):draw(g,i/FPS+1e-4);f.stdin.write(g.screenshot(type='jpeg',quality=95))
        f.stdin.close();f.wait();b.close()
    return out
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    c=sys.argv[1]
    if c=='still':
        os.makedirs(sys.argv[2],exist_ok=True)
        with sync_playwright() as p:
            b,g=page(p)
            for t in map(float,sys.argv[3:]):draw(g,t);g.screenshot(path=f'{sys.argv[2]}/{round(t*1000):06d}.png')
            b.close()
    elif c=='check':
        with sync_playwright() as p:
            b,g=page(p);n=frames();bad=g.evaluate('n=>{const o=[];for(let i=0;i<n;i+=4){try{if(/NaN|undefined/.test(frame(i/30+1e-4)))o.push((i/30).toFixed(2)+" NaN")}catch(e){o.push((i/30).toFixed(2)+" "+e.message)}}return o}',n);sh=g.evaluate('SH.map(s=>[s[0],s[1]])');b.close()
        gap=[(round(a[1],3),round(z[0],3)) for a,z in zip(sh,sh[1:]) if abs(a[1]-z[0])>1e-6];print('frames',n,'shots',len(sh),'gaps',gap,'errors',bad[:8]);sys.exit(bool(bad or gap or sh[-1][1]<n/30-.04))
    elif c=='video':
        if '--skip-rig' not in sys.argv:                                           # no full render while a hand or foot is cut
            for x in ([sys.executable,__file__,'check'],[sys.executable,f'{H}/rig_check.py']):
                if subprocess.run(x).returncode:sys.exit('Not rendered. Fix the shots listed above first.')
        j=int(sys.argv[sys.argv.index('--jobs')+1]) if '--jobs' in sys.argv else 2;n=frames();d=tempfile.mkdtemp();cut=[round(n*i/j) for i in range(j+1)]
        with ThreadPoolExecutor(j) as ex:o=list(ex.map(lambda i:subprocess.run([sys.executable,__file__,'_part',str(cut[i]),str(cut[i+1]),f'{d}/{i}.mp4'],check=True) and f'{d}/{i}.mp4',range(j)))
        open(f'{d}/l','w').write(''.join(f"file '{x}'\n" for x in o));subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{d}/l','-c','copy',sys.argv[2]],check=True);print(sys.argv[2],n,'frames')
    elif c=='_part':part((int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]))
