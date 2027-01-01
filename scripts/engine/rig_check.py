"""Rig and pose check. Draws every 2nd frame in the browser and measures hands, shoes and heads where they really land on screen, after camera and nesting.
  VIDEO_PROJECT=<folder> python3 rig_check.py [--json out.json] [--step 2]
Exit 1 = something is cut, stretched, overlapping or missing. A shot may allow one finding with a written reason:  person(C,{..., allow:{cut:'rides out of frame'}}, t)
Keys for allow: cut, reach, face, overlap, elbow, tilt, caption."""
import sys,json,argparse,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import render as Rn
JS=r"""([n,step])=>{const W=1080,H=1920,root=document.getElementById('r'),out=[];
const rc=e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height,cx:b.x+b.width/2,cy:b.y+b.height/2}};
const vis=b=>{const w=Math.max(0,Math.min(W,b.x+b.w)-Math.max(0,b.x)),h=Math.max(0,Math.min(H,b.y+b.h)-Math.max(0,b.y));return w*h/(b.w*b.h||1)};
for(let i=0;i<n;i+=step){const t=i/30+1e-4;root.innerHTML=frame(t);const sh=SH.findIndex(q=>t>=q[0]&&t<q[1]);const P=[...root.querySelectorAll('[data-person]')].map(g=>{const h=[...g.querySelectorAll('[data-part=head] circle')].sort((a,b)=>rc(b).w-rc(a).w)[0];return{n:g.dataset.person,g,legs:g.dataset.legs,back:g.dataset.back==='1',al:JSON.parse(g.dataset.allow||'{}'),head:h&&rc(h),rot:+(g.querySelector('[data-part=head]')||{dataset:{}}).dataset.rot||0,hands:[...g.querySelectorAll('[data-part=hand]')].map(e=>({...rc(e),s:e.dataset.side,reach:+e.dataset.reach,inn:+e.dataset.in})),shoes:[...g.querySelectorAll('[data-part=shoe]')].map(rc)}});
const add=(p,k,m,v)=>{if(!(p.al[k]))out.push([sh,t,p.n,k,m,+v.toFixed(2)])};
const caps=[...root.querySelectorAll('text[paint-order]')].map(rc);
for(const p of P){const D=p.head?p.head.w:300;
 if(p.head){const v=vis(p.head);if(v<.97)add(p,'cut','head cut at the frame edge',1-v);if(Math.abs(p.rot)>16.5)add(p,'tilt','head tilted past 16 degrees',p.rot);for(const c of caps){const ox=Math.min(c.x+c.w,p.head.x+p.head.w)-Math.max(c.x,p.head.x),oy=c.y+c.h*.8-p.head.y;if(ox>0&&oy>.06*D&&c.y<p.head.y+p.head.h*.9){add(p,'caption','caption on the head',oy/D);break}}}
 for(const h of p.hands){const v=vis(h);if(v<.93)add(p,'cut',`hand ${h.s} cut at the frame edge`,1-v);if(h.reach>.70)add(p,'reach',`hand ${h.s} target out of reach`,h.reach);if(h.inn>.02)add(p,'elbow',`elbow ${h.s} crosses the body`,h.inn);for(const q of P)if(q.head&&(q===p||!q.back)&&!p.back){const d=Math.hypot(h.cx-q.head.cx,h.cy-q.head.cy)/q.head.w;if(d<.36)add(p,'face',`hand ${h.s} covers the face of ${q===p?'the same person':q.n}`,d)}}
 if(p.legs==='drawn'){if(!p.shoes.length)add(p,'legs','no shoes drawn',1);for(const s of p.shoes){const v=vis(s);if(v>.02&&v<.95){add(p,'cut','shoe cut at the frame edge',1-v);break}}if(p.head&&p.shoes.every(q=>vis(q)<=.02)&&p.head.cy+1.72*D<H)add(p,'cut','legs cut below the knee: show the shoes, or frame above the knee',(H-p.head.cy)/D)}
 for(const q of P)if(q!==p&&q.head&&p.head&&!p.back&&!q.back&&P.indexOf(q)>P.indexOf(p)){const d=Math.hypot(p.head.cx-q.head.cx,p.head.cy-q.head.cy)/((p.head.w+q.head.w)/2);if(d<.93)add(p,'overlap',`head overlaps ${q.n}`,d)}}}
return out}"""
def run(step=2):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b,g=Rn.page(p);o=g.evaluate(JS,[Rn.frames(),step]);b.close()
    G={}
    for s,t,n,k,m,v in o:
        e=G.setdefault((s,n,k,m),dict(shot=s+1,person=n,key=k,what=m,start=round(t,2),end=0,frames=0,worst=v));e['end']=round(t,2);e['frames']+=1;e['worst']=(min if k in('face','overlap') else max)(e['worst'],v)
    return sorted((e for e in G.values() if e['frames']*step>=4),key=lambda e:(e['shot'],e['start']))
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--json');a.add_argument('--step',type=int,default=2);q=a.parse_args();R=run(q.step)
    for e in R:print(f"shot {e['shot']:2d}  {e['start']:6.2f}-{e['end']:6.2f}s  {e['person']:3s} {e['key']:8s} {e['what']}  ({e['worst']})")
    if q.json:json.dump(R,open(q.json,'w'),indent=1)
    print('RIG CHECK:','PASS' if not R else f'FAIL ({len(R)})');sys.exit(bool(R))
