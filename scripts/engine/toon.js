// toon.js — pure functions -> SVG strings. Works in Chromium (Playwright), Remotion (<svg dangerouslySetInnerHTML>) and Node.
// Unit rule: every character size is a multiple of D = outer head diameter in px. Frame = 1080x1920.
const INK='#2A1E2C', LIMB='#2D1F38', LIMB_INK='#1E1726';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
function bez(x1,y1,x2,y2){return p=>{p=clamp(p);let a=0,b=1,s=p;for(let i=0;i<24;i++){s=(a+b)/2;const x=3*(1-s)**2*s*x1+3*(1-s)*s*s*x2+s**3;x<p?a=s:b=s}return 3*(1-s)**2*s*y1+3*(1-s)*s*s*y2+s**3}}
const CAM=bez(.46,0,.51,1), POSE=bez(.23,.15,.65,1);
const tw=(t,t0,d,a,b,e=POSE)=>lerp(a,b,e((t-t0)/d));                     // move once, then hold
const camZ=(t,t0,d,a,b)=>a*Math.pow(b/a,CAM((t-t0)/d));                   // zoom eases in log space
const nod=(t,t0,d=.33)=>t<t0||t>t0+d?0:Math.sin(Math.PI*(t-t0)/d)**2;    // syllable nod 0..1..0
const turn=(t,t0,a,b)=>t<t0?a:t<t0+.13?lerp(a,a-(b-a)*.25,POSE((t-t0)/.13)):lerp(a-(b-a)*.25,b,POSE((t-t0-.13)/.38)); // 25% anticipation
const LID=[.45,.9,1,1,.75,.25];                                           // 6-frame blink at 30 fps
const lid=(t,times,rest=0)=>{for(const b of times){const f=Math.floor((t-b)*30+1e-6);if(f>=0&&f<6)return Math.max(rest,LID[f])}return rest};
const bob=(t,D,T=2.1)=>D*.009*Math.sin(2*Math.PI*t/T);                    // idle: vertical only, rotation stays locked
const P=a=>a.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
const line=(pts,w,c,x='')=>`<polyline points="${P(pts)}" fill="none" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const path=(d,f,s,w,x='')=>`<path d="${d}" fill="${f}" stroke="${s||'none'}" stroke-width="${w||0}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const ell=(x,y,rx,ry,f,s,w,r=0,e='')=>`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${f}" stroke="${s||'none'}" stroke-width="${(w||0).toFixed(1)}" transform="rotate(${r} ${x.toFixed(1)} ${y.toFixed(1)})" ${e}/>`;

// ---------- FACE. f = +1 faces screen right, -1 left. Origin = head centre.
function eye(id,x,y,w,h,o,D){                                             // o: lid 0..1, gaze [-1..1,-1..1], pupil (share of eye width), smile
  if(o.lid>=1){const s=o.smile?-1:1;return path(`M${x-w*.42},${y+h*.12} Q${x},${y+h*.12+s*h*.26} ${x+w*.42},${y+h*.12}`,'none',INK,D*.02)}
  const pw=w*(o.pupil||.5),ph=pw*1.28,px=x+o.gaze[0]*(w-pw)*.42,py=y+o.gaze[1]*(h-ph)*.42,ly=y-h/2+h*o.lid;
  return `<clipPath id="e${id}"><ellipse cx="${x}" cy="${y}" rx="${w/2}" ry="${h/2}"/></clipPath>${ell(x,y,w/2,h/2,'#FBEAD6')}<g clip-path="url(#e${id})">${ell(px,py,pw/2,ph/2,'#33252C')}${ell(px-pw*.16,py-ph*.22,pw*.15,pw*.15,'#FFF4EA')}`
   +(o.plead?ell(px+pw*.2,py+ph*.02,pw*.07,pw*.07,'#FFF4EA')+ell(px,py+ph*.33,pw*.26,ph*.09,'#A67B6F'):'')
   +(o.lid>.02?`<g transform="rotate(${o.lidTilt||0} ${x} ${ly})"><rect x="${x-w}" y="${y-h}" width="${2*w}" height="${ly-y+h}" fill="${o.lidCol||'#EEC092'}"/>${line([[x-w,ly],[x+w,ly]],D*.014,INK)}</g>`:'')+`</g>`+ell(x,y,w/2,h/2,'none',INK,D*(o.wide?.019:.013));
}
function mouth(x,y,D,m){                                                  // m: open 0..1 (voice RMS), w, curve -1..1, teeth, tongue
  const w=D*(m.w||.15)*(1+.75*m.open),h=D*.165*m.open;
  if(m.open<.12)return path(`M${x-w/2},${y} Q${x},${y+D*.05*(m.curve||0)} ${x+w/2},${y-D*.008}`,'none',INK,D*.02);
  const top=y-h*.32,d=`M${x-w/2},${top+h*.2} Q${x-w*.45},${top} ${x-w*.2},${top} L${x+w*.25},${top+h*.05} Q${x+w/2},${top+h*.1} ${x+w/2},${top+h*.45} Q${x+w*.42},${top+h} ${x},${top+h} Q${x-w*.45},${top+h*.95} ${x-w/2},${top+h*.2}Z`;
  return `<clipPath id="mo"><path d="${d}"/></clipPath>`+path(d,'#2E232B',INK,D*.012)+`<g clip-path="url(#mo)">${m.tongue===0?'':ell(x+w*.05,top+h*1.0,w*.3,h*.36,'#E1675F')}${m.teeth?`<rect x="${x-w/2}" y="${top-2}" width="${w}" height="${h*.2}" fill="#FFEEDD"/>`:''}</g>`;
}
const brow=(x,y,w,a,D,c)=>path(`M${x-w/2},${y+D*.012} Q${x-w*.1},${y-D*.045} ${x+w/2},${y-D*.004} L${x+w*.46},${y+D*.026} Q${x-w*.08},${y-D*.012} ${x-w*.47},${y+D*.042}Z`,c||INK,c||INK,D*.006,`transform="rotate(${a} ${x} ${y})"`);

function head(c,s,D){                                                     // c = character palette + hair(), s = acting state
  const f=s.face||1,R=D/2,sw=D*.035,k=f*.075*D,ey=-.005*D,k1=s.key||-f;   // k1 = side the key light comes from
  const nx=-.165*D*f+k,fx=.17*D*f+k,nw=.24*D,nh=.265*D,fw=.2*D,fh=.232*D;
  const cg=(id,a,b,x)=>`<radialGradient id="${id}" cx="${x}" cy=".42" r=".72"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const r=R-sw/2,arc=(a0,a1,q)=>{const p=a=>[q*Math.cos(a*Math.PI/180),q*Math.sin(a*Math.PI/180)],A=p(a0),B=p(a1);return `M${A[0]},${A[1]} A${q},${q} 0 0 1 ${B[0]},${B[1]}`};
  const ex=-f*R*.93;
  return `<g transform="translate(${s.x},${s.y}) rotate(${s.rot||0} 0 ${R*.9})"><defs>${cg('sk',c.skin,c.skinShade,k1>0?.66:.34)}<clipPath id="hd"><circle r="${r}"/></clipPath></defs>`
  +(c.hairBack?c.hairBack(D,f):'')
  +(c.noEar?'':ell(ex,.07*D,.07*D,.088*D,c.skin,INK,D*.03)+path(`M${ex-.024*D},${.095*D} q${.02*D},${-.06*D} ${.046*D},${-.004*D}`,'none','#C57457',D*.018))
  +`<circle r="${r}" fill="url(#sk)"/>`
  +`<g clip-path="url(#hd)">${path(arc(k1>0?-16:128,k1>0?52:196,R-sw*1.35),'none',c.rim||'#F2CB7E',D*.024,'opacity=".9"')}`
  +path(`M${-R*.92},${R*.22} Q${-R*.55},${R*.74} ${R*.02},${R*.73} Q${R*.62},${R*.72} ${R*.95},${R*.12} L${R*1.1},${R*1.2} L${-R*1.1},${R*1.2}Z`,c.chin||'#C59482','',0,'opacity=".42"')   // hard-edged jaw crescent
  +(c.hairShadow?c.hairShadow(D,f):'')+`</g><circle r="${r-sw*.62}" fill="none" stroke="#FFF1DC" stroke-width="${D*.004}" opacity=".55"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="${sw}"/>`
  +ell(nx-f*.06*D,.165*D,.072*D,.026*D,'#F0957A','',0,f*10,'opacity=".72"')+ell(fx+f*.045*D,.16*D,.062*D,.025*D,'#F0957A','',0,f*-6,'opacity=".72"')
  +(c.freckles?[[-.03,.004],[.0,.012],[.028,-.004]].map(p=>ell(nx-f*.06*D+p[0]*D,.165*D+p[1]*D,.006*D,.006*D,'#A5553F')).join(''):'')
  +eye('n',nx,ey,nw,nh,s.eye,D)+eye('f',fx,ey+.004*D,fw,fh,s.eye,D)
  +brow(nx,ey-nh*.5-.05*D+(s.brow[0]||0)*D,.21*D,(s.brow[1]||0)*f,D,c.brow)+brow(fx,ey-fh*.5-.055*D+(s.brow[0]||0)*D,.18*D,(s.brow[2]??-(s.brow[1]||0))*f,D,c.brow)
  +mouth(k*1.25,.285*D,D,s.mouth)+(c.hair?c.hair(D,f):'')+(c.over?c.over(D,f):'')
  +(s.sweat?path(`M${-f*R*.7},${.1*D} q${.055*D},${.085*D} 0,${.115*D} q${-.055*D},${-.03*D} 0,${-.115*D}Z`,'#8FC9C4',INK,D*.012):'')+`</g>`;
}
// ---------- LIMBS: ink pass, then colour pass. Upper arm = capsule, forearm and leg = near-black tube.
const tube=(pts,D,w=.075)=>line(pts,D*(w+.03),LIMB_INK)+line(pts,D*w,LIMB);
const sleeve=(a,b,D,c)=>line([a,b],D*.172,INK)+line([a,b],D*.13,c);
const arm=(sh,el,wr,D,c)=>tube([el,wr],D)+sleeve(sh,el,D,c);                 // forearm goes UNDER the sleeve capsule
function hand(x,y,rot,D,pose,flip=1,skin='#F6E6CF'){                       // hand height = .23D
  const u=D*.23,o=D*.032,F={open:[[-.26,-.5],[-.09,-.62],[.09,-.6],[.25,-.46]],relax:[[-.2,-.42],[-.06,-.5],[.08,-.48],[.2,-.38]],point:[[-.16,-.74]],fist:[]}[pose]||[];
  const fg=F.map((p,i)=>[[(-.2+.13*i)*u,-.1*u],[p[0]*u,p[1]*u]]),th=pose==='fist'?[[.24*u,.05*u],[.06*u,.02*u]]:[[.2*u,.1*u],[.42*u,-.16*u]];
  const palm=pose==='fist'||pose==='point'?`M${-.3*u},${-.22*u} Q${-.22*u},${-.4*u} ${0},${-.36*u} Q${.32*u},${-.36*u} ${.34*u},${-.02*u} Q${.34*u},${.3*u} ${.12*u},${.4*u} L${-.14*u},${.4*u} Q${-.38*u},${.16*u} ${-.3*u},${-.22*u}Z`:`M${-.29*u},${-.16*u} L${.27*u},${-.18*u} Q${.32*u},${.2*u} ${.13*u},${.4*u} L${-.13*u},${.4*u} Q${-.32*u},${.16*u} ${-.29*u},${-.16*u}Z`;
  const w=u*.185,all=(c,e)=>fg.map(q=>line(q,w+e,c)).join('')+(pose==='fist'?'':line(th,w+e,c))+path(palm,c,c,e);
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${flip},1)">${all(INK,o)}${all(skin,0)}${path(`M${-.2*u},${.3*u} Q${0},${.38*u} ${.2*u},${.26*u}`,'none','#DDB48C',u*.09,'opacity=".8"')}`
   +(pose==='fist'||pose==='point'?[-.1,.06,.2].map(v=>line([[v*u,-.32*u],[v*u-.01*u,-.06*u]],D*.012,INK)).join('')+line([[.3*u,.1*u],[.06*u,.14*u],[-.02*u,.04*u]],D*.012,INK):[-.115,.01,.13].map(v=>line([[v*u,-.3*u],[v*u,-.12*u]],D*.011,INK)).join(''))+`</g>`;
}
function torso(c,x,y,D,w0=.4,w1=.24,h=1.15,id='t'){                       // inverted trapezoid; vertical gradient; one highlight stripe
  const a=w0*D/2,b=w1*D/2,H=h*D;
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.topA}"/><stop offset=".3" stop-color="${c.topHi||c.topA}"/><stop offset="1" stop-color="${c.topB}"/></linearGradient><g transform="translate(${x},${y})">${path(`M${-a},0 L${a},0 L${b},${H} L${-b},${H}Z`,`url(#${id})`,INK,D*.021)}${line([[-a*.8,D*.06],[-b*.76,H*.93]],D*.018,'#FFF1D2','opacity=".55"')}</g>`;
}
const neck=(c,x,y,D)=>path(`M${x-.07*D},${y-.12*D} L${x+.07*D},${y-.12*D} L${x+.075*D},${y+.05*D} L${x-.075*D},${y+.05*D}Z`,c.skinShade,INK,D*.021);
const shoe=(x,y,D,f,c='#FFF6EA')=>path(`M${x-f*.11*D},${y} L${x-f*.11*D},${y-.09*D} Q${x-f*.02*D},${y-.13*D} ${x+f*.05*D},${y-.075*D} Q${x+f*.2*D},${y-.075*D} ${x+f*.21*D},${y}Z`,c,INK,D*.022,'data-part="shoe"');
const contact=(x,y,rx,ry)=>ell(x,y,rx,ry,'#2A1230','',0,0,'opacity=".36" style="mix-blend-mode:multiply"');   // HARD edge, no blur

// ---------- ATMOSPHERE, GRADE, CAPTION (screen space, never moves with the camera)
function rnd(s){return()=>(s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0,((s^s>>>13)>>>0)/4294967296)}
function dust(t,n=36,seed=7,col='#FFF3DA'){const r=rnd(seed);let o='';for(let i=0;i<n;i++){const x=r()*1080,y=r()*1920,d=2+r()*3.5,vx=(r()-.4)*20,vy=(r()-.55)*36,a=.1+r()*.22;o+=`<circle cx="${((x+vx*t+2160)%1080).toFixed(1)}" cy="${((y+vy*t+3840)%1920).toFixed(1)}" r="${(d/2).toFixed(1)}" fill="${col}" opacity="${a.toFixed(2)}"/>`}return o}
const rays=(col='#FFE9B8',op=.09)=>`<g style="mix-blend-mode:screen" opacity="${op}">`+[[60,70],[210,34],[330,96],[520,44],[660,120]].map(([x,w])=>`<path d="M${x},-20 L${x+w},-20 L${x+w-620},1060 L${x-620-w*.5},1060Z" fill="url(#ray)"/>`).join('')+`</g><linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
const grade=(m)=>`<radialGradient id="vg" gradientUnits="userSpaceOnUse" cx="540" cy="860" r="1180" gradientTransform="translate(0 0)"><stop offset=".42" stop-color="${m.vig}" stop-opacity="0"/><stop offset=".78" stop-color="${m.vig}" stop-opacity="${m.v1??.4}"/><stop offset="1" stop-color="${m.vig}" stop-opacity="${m.v2??.7}"/></radialGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m.vig}" stop-opacity="${m.top??.28}"/><stop offset=".2" stop-color="${m.vig}" stop-opacity="0"/><stop offset=".7" stop-color="${m.vig}" stop-opacity="0"/><stop offset="1" stop-color="${m.vig}" stop-opacity="${m.floor??.72}"/></linearGradient><rect width="1080" height="1920" fill="${m.tint}" opacity="${m.tintA}" style="mix-blend-mode:${m.tintMode||'multiply'}"/><rect width="1080" height="1920" fill="url(#fl)"/><rect width="1080" height="1920" fill="url(#vg)"/>`;
const scrim=(where)=>`<linearGradient id="sc" x1="0" y1="${where==='top'?0:1}" x2="0" y2="${where==='top'?1:0}"><stop offset="0" stop-color="#0A0C20" stop-opacity=".78"/><stop offset=".12" stop-color="#0A0C20" stop-opacity=".74"/><stop offset=".18" stop-color="#0A0C20" stop-opacity=".6"/><stop offset=".25" stop-color="#0A0C20" stop-opacity=".45"/><stop offset=".31" stop-color="#0A0C20" stop-opacity=".22"/><stop offset=".36" stop-color="#0A0C20" stop-opacity="0"/></linearGradient><rect width="1080" height="1920" fill="url(#sc)"/>`;
function caption(lines,o={}){                                             // lines = [[['word','hi'?],...],...]
  const S={A:{ff:'Open Sans',fw:800,fs:o.fs||70,st:11,lh:1.08,hi:'#FAD155'},B:{ff:'Open Sans',fw:800,fs:o.fs||68,st:8,lh:1.12,hi:'#FBC96E'},G:{ff:'Gelasio',fw:700,fs:o.fs||74,st:9,lh:.9,hi:'#F6C97E',it:1},C:{ff:'Open Sans',fw:700,fs:o.fs||56,st:0,lh:1.24,hi:'#FFD07A'},P:{ff:'Anton',fw:400,fs:o.fs||104,st:12,lh:1.05,hi:'url(#pg)',ls:3}}[o.style||'A'];
  const x=o.x||518,y=o.y||232,n=lines.length,k=o.age==null?1:o.style==='P'?lerp(1.08,1,clamp(o.age/.21)):1,al=o.age==null||(o.style&&o.style!=='A')?1:clamp(.1+o.age/.07);
  const tx=(dy,c,sw,extra='')=>lines.map((L,i)=>`<text x="${x}" y="${y+dy+i*S.fs*S.lh}" text-anchor="middle" font-family="${S.ff}" font-weight="${S.fw}" ${o.italic||S.it?'font-style="italic"':''} font-size="${S.fs}" letter-spacing="${S.ls||0}" paint-order="stroke" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" ${extra}>${L.map(([w,h])=>`<tspan fill="${extra?c:h?(typeof h==='string'?h:S.hi):(S.ls?S.hi:'#FFF7EF')}">${w}</tspan>`).join(' ')}</text>`).join('');
  let box='';if(o.style==='C'){const wd=Math.max(...lines.map(L=>L.map(w=>w[0]).join(' ').length))*S.fs*.545+76,h=n*S.fs*S.lh+40;box=`<rect x="${x-wd/2}" y="${y-S.fs*1.02-12}" width="${wd}" height="${h+5}" rx="18" fill="#000" opacity=".35"/><rect x="${x-wd/2}" y="${y-S.fs*1.02-16}" width="${wd}" height="${h}" rx="18" fill="#0F1120"/>`}
  return `<linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#FBE6A8"/><stop offset=".9" stop-color="#ECA045"/></linearGradient><g opacity="${al}" transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y+(al<1?4*(1-al):0)})">${box}${S.st?tx(6,'#1A0F1C',S.st,'opacity=".55"'):''}${tx(0,'#24161F',S.st)}</g>`;
}
// ---------- WALK, ACCENTS, TRANSITIONS
function ik(a,b,l1,l2,s=1){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.min(Math.hypot(dx,dy),(l1+l2)*.999),A=Math.atan2(dy,dx),q=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return [a[0]+l1*Math.cos(A-s*q),a[1]+l1*Math.sin(A-s*q)]}
function legs(t,x,hipY,g,D,f,cyc=0){                                      // cyc = seconds per full cycle: walk 1.33 sleepy, .9 normal, run .29. 0 = standing
  let o='',sh='';for(const k of [0,1]){const p=cyc?(t/cyc+k*.5)%1:k?.0:.5,st=.36*D,fx=x+(cyc?(p<.5?f*st*(.5-p*2):f*st*(-.5+(p-.5)*2)):(k?.19:-.19)*D),up=cyc&&p>=.5?Math.sin(Math.PI*(p-.5)*2)*.1*D:0,h=[x+(k?.06:-.06)*D,hipY],an=[fx,g-.09*D-up-(k?0.02*D:0)],L=g-.09*D-hipY,kn=ik(h,an,L*.52,L*.5,f);
    sh+=contact(fx+f*.05*D,g+4-(k?.02*D:0),.26*D*(1-up/D*3),.042*D*(1-up/D*3));o+=tube([h,kn,an],D)+shoe(fx,g-up-(k?.02*D:0),D,f)}return sh+o}
const ticks=(x,y,r,a=-90,c=INK)=>[-28,0,28].map(d=>{const q=(a+d)*Math.PI/180;return line([[x+r*Math.cos(q),y+r*Math.sin(q)],[x+r*1.7*Math.cos(q),y+r*1.7*Math.sin(q)]],r*.16,c)}).join(''); // contact accent, show 5-6 frames
// Pillar wipe .34 s, linear, right -> left. A = old frame svg, B = new frame svg (both full-frame groups), p 0..1
const pillar=(A,B,p)=>{const x=1230-p*1500;return `<clipPath id="pa"><rect x="0" y="0" width="${Math.max(0,x)}" height="1920"/></clipPath><clipPath id="pb"><rect x="${x}" y="0" width="1400" height="1920"/></clipPath><g clip-path="url(#pb)">${B}</g><g clip-path="url(#pa)">${A}</g><linearGradient id="pl"><stop offset="0" stop-color="#1B1730" stop-opacity="0"/><stop offset=".16" stop-color="#1B1730"/><stop offset=".34" stop-color="#6A3634"/><stop offset=".6" stop-color="#D0834A"/><stop offset=".78" stop-color="#5A2E34"/><stop offset=".88" stop-color="#1B1730"/><stop offset="1" stop-color="#1B1730" stop-opacity="0"/></linearGradient><rect x="${x-150}" y="0" width="300" height="1920" fill="url(#pl)"/>`};
const iris=(A,B,p,x,y)=>`${B}<clipPath id="ir"><circle cx="${x}" cy="${y}" r="${(1-p)*1750}"/></clipPath><g clip-path="url(#ir)">${A}</g>`; // .20 s, linear, closes on the old subject
