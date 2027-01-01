"""python3 gate.py hero.png [--mood warm|dusk|cool]   measures a hero frame against ranges taken from 389 reference frames"""
import sys,cv2,numpy as np
def feats(f):
    s=cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(s,cv2.COLOR_BGR2GRAY).astype(float);h=cv2.cvtColor(s,cv2.COLOR_BGR2HSV);b,_,r=[s[...,k].astype(float) for k in range(3)]
    c=g[220:400,100:260].mean();cn=np.mean([g[:50,:40].mean(),g[:50,-40:].mean(),g[-50:,:40].mean(),g[-50:,-40:].mean()]);dk=g<=np.percentile(g,5)
    big=cv2.resize(f,(720,1280),interpolation=cv2.INTER_AREA)
    return dict(luma_p1=np.percentile(g,1),luma_p50=np.percentile(g,50),luma_p99=np.percentile(g,99),sat_mean_pct=h[...,1].mean()/2.55,corner_to_centre=cn/c,floor_to_centre=g[-64:].mean()/c,
      shadow_B_minus_R=(b[dk]-r[dk]).mean(),edge_density_pct=(cv2.Canny(cv2.cvtColor(big,cv2.COLOR_BGR2GRAY),60,150)>0).mean()*100,ink_share_pct=(g<48).mean()*100,pure_black_pct=(s.max(2)<6).mean()*100)
# p5-p95 of the references, widened by about 10%. Keys: any = all three videos.
R={'any':dict(luma_p1=(10,34),luma_p50=(47,128),luma_p99=(197,248),sat_mean_pct=(29,54),corner_to_centre=(.13,.75),floor_to_centre=(.09,.60),shadow_B_minus_R=(-5,28),edge_density_pct=(1.8,5.7),ink_share_pct=(7,50),pure_black_pct=(0,.05)),
 'warm':dict(luma_p1=(22,36),luma_p50=(62,135),sat_mean_pct=(39,56),corner_to_centre=(.27,.52),floor_to_centre=(.20,.45)),
 'dusk':dict(luma_p1=(10,28),luma_p50=(43,108),sat_mean_pct=(29,52),corner_to_centre=(.12,.43),floor_to_centre=(.08,.45),shadow_B_minus_R=(12,28)),
 'cool':dict(luma_p1=(15,25),luma_p50=(47,125),sat_mean_pct=(28,48),corner_to_centre=(.30,.95),floor_to_centre=(.24,.70),shadow_B_minus_R=(5,30))}
if __name__=='__main__':
    m=sys.argv[sys.argv.index('--mood')+1] if '--mood' in sys.argv else 'any';v=feats(cv2.imread(sys.argv[1]));bad=0
    for k,(a,b) in {**R['any'],**R[m]}.items():
        ok=a<=v[k]<=b;bad+=not ok;print(f"{'PASS' if ok else 'FAIL'}  {k:18s} {v[k]:7.2f}   allowed {a} to {b}")
    print('HERO GATE:','PASS' if not bad else f'FAIL ({bad})');sys.exit(bool(bad))
