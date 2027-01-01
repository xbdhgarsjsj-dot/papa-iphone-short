// "Chor Mechanic" v2 — new house, new faces, a new camera place for every shot.
// Raw voice times -> film time: 1.2x speed, no inserted pause.
const T=r=>r/1.2;
const CAPS=[
 [0.0,2.08,'N','Raat *do baje*|chor aaya.'],
 [2.20,5.10,'N','Dadi ne usse *pankha*|*theek* karwa liya.'],
 [5.28,6.66,'N','Khidki se *ghusa* tha.'],
 [6.84,8.00,'N','Haath mein *pechkas.*'],
 [8.34,9.18,'N','Dadi *uth gayi.*'],
 [9.44,10.08,'DA','Ab aaya hai?'],
 [10.26,11.66,'DA','*Teen din* se|bula rahi hoon!'],
 [11.70,12.58,'N','Chor bola,'],
 [12.82,14.38,'CH','Ji... *traffic* tha.'],
 [14.42,15.86,'N','Main *parde ke peeche.*'],
 [15.90,16.84,'N','Bittu bola,'],
 [16.96,18.14,'BI','Bhaiya, *torch* pakdun?'],
 [18.48,19.90,'N','Chor *stool pe* chadha.'],
 [20.04,20.72,'N','Dadi boli,'],
 [20.92,21.94,'DA','*Chappal* utaar ke!'],
 [21.98,23.72,'N','Bees minute mein|*pankha chala.*'],
 [23.94,24.70,'DA','Kitna hua?'],
 [24.88,25.54,'CH','*Paanch sau.*'],
 [25.78,28.00,'DA','PAANCH SAU?|CHOR HAI KYA?','P'],
 [28.26,29.40,'N','Chor *chup.*'],
 [29.66,30.46,'N','Bittu bola,'],
 [30.72,32.38,'BI','Dadi, aapko|*kaise pata?*'],
 [32.42,34.10,'N','Dadi ne *do sau*|diye.'],
 [34.40,35.54,'N','Jaate jaate bola,'],
 [35.82,37.90,'CH','Mataji, *khidki*|band rakha karo.'],
 [38.20,39.94,'N','*Agle hafte*|fridge kharab hua.'],
 [40.16,42.00,'N','Maine kaha,|*Mechanic* bulaun?'],
 [42.20,43.10,'N','Dadi *uthi,*'],
 [43.30,44.92,'N','aur *khidki khol di.*'],
].map(c=>[T(c[0]),T(c[1]),...c.slice(2)]);
const A=(a,b,f)=>add(T(a),b>90?b-50:T(b),f);

// ---------- camera helpers
const PAN=(t,a,b,p0,p1)=>{const k=CAM(clamp((t-a)/(b-a)));return {z:p0[0]*Math.pow(p1[0]/p0[0],k),cx:540,cy:960,dx:lerp(p0[1],p1[1],k),dy:lerp(p0[2],p1[2],k)}};
const DUTCH=(s,deg)=>`<g transform="rotate(${deg.toFixed(2)} 540 960)">${s}</g>`;
const SHAKE=(t,t0,d=.35,a=14)=>t>t0&&t<t0+d?a*(1-(t-t0)/d)*Math.sin(t*95):0;
const NARR={name:'NA',sleeve:'#5A7AB0',hand:'#F6E6CF'};
// facade window geometry, used to put people behind the grill
const WX=545,WY=800;
const grillOver=()=>[-110,-55,0,55,110].map(q=>line([[WX+q,WY-206],[WX+q,WY+206]],7,'#2A2A30')).join('')+line([[WX-166,WY-60],[WX+166,WY-60]],7,'#2A2A30')+path(`M${WX-166},${WY-140} Q${WX},${WY-230} ${WX+166},${WY-140}`,'none','#2A2A30',7)
 +R(WX-166,WY+206,332,20,WOODD)+RR(WX-210,WY+226,420,34,4,'#C9C2B4',INK,8)+[-140,-70,0,70].map(q=>path(`M${WX+q},${WY+226} q10,-50 24,-40 q16,-34 30,8`,'#4F9A5E',INK,4)).join('');
const burst=(t,cx,cy)=>`<g opacity=".55">${[...Array(18)].map((_,i)=>{const a=(i/18)*2*Math.PI+t*.4,b=a+Math.PI/18;return path(`M${cx},${cy} L${cx+1800*Math.cos(a)},${cy+1800*Math.sin(a)} L${cx+1800*Math.cos(b)},${cy+1800*Math.sin(b)}Z`,i%2?'#FFD27A':'#FF9A5A','',0)}).join('')}</g>`;

// S1  OUTSIDE, 2am: the burglar on the sunshade, prising the window
A(0,2.08,t=>{const m=MOOD.gully,k=clamp((t-.3)/1.2);return wrap(t,facade(t,{})
 +person(CHOR,{D:150,x:775,y:1090-2.08*150,face:-1,ex:'sly',gaze:[-.6,-.1],legs:{g:1090},blink:[.9],...PSB('holdUp','offer',k,-1,{hold:pechkas(.32,170)})},t),
 m,PAN(t,0,1.73,[1,0,0],[1.32,-120,-60]),capt(t,m))});

// S2  LOW ANGLE up at the ceiling: later that night he is fixing the fan, Dadi points
A(2.08,5.14,t=>{const m=MOOD.amber;return wrap(t,DUTCH(ceiling(t,{})+fanBottom(540,330,t,{spin:0})
 +stoolP(420,1760,1.5)
 +person(CHOR,{D:300,x:420,y:1660-2.08*300,face:1,ex:'think',gaze:[.1,-.8],legs:{g:1660},blink:[2.6],...PS('reach',1)},t)
 +person(DADI,{D:340,x:770,y:1460,face:-1,ex:'angry',gaze:[-.3,-.7],noleg:'low angle, below the frame',nods:[2.4,3.3],blink:[3.9],...PS('pointUp',-1),R:{to:[.36,.72],pose:'fist'}},t),-5),
 m,PAN(t,1.73,4.28,[1,0,40],[1.08,-20,80]),capt(t,m))});

// S3  INSIDE, facing the window: he climbs in over the sill
A(5.14,6.70,t=>{const m=MOOD.amber,y=tw(t,4.3,.6,900,820);return wrap(t,DUTCH(bg(bedroom(t,{win:1}),{k:1.5,x:380,y:650,dx:160})
 +glow('s3m',540,520,520,'#CFE0F4',.35)
 +person(CHOR,{D:300,x:540,y,face:1,ex:'sly',gaze:[Math.sin(t*3)*.7,.1],noleg:'below the window sill',R:{to:[.56,.66],pose:'open'},L:{to:[-.56,.66],pose:'open'}},t)
 +LG('s3w',[[0,'#55A596'],[1,'#3F8679']])+R(-400,1060,1900,1200,'url(#s3w)')+RR(210,1024,660,46,4,'#C9C2B4',INK,8)+R(-400,1500,1900,20,GOLD)+R(-400,1520,1900,800,DADO),-4),
 m,PAN(t,4.28,5.58,[1,0,0],[1.08,0,-30]),capt(t,m))});

// S4  INSERT: the screwdriver in his fist, moonlight behind
A(6.70,8.12,t=>{const m=MOOD.amber,D=1250,wr=[560+10*Math.sin(t*2),1020],tip=[wr[0]+60,wr[1]-430];return wrap(t,DUTCH(bg(bedroom(t,{win:1}),{k:2.4,x:380,y:560,dx:160,dy:200,b:7})
 +glow('s4m',700,520,600,'#CFE0F4',.5)
 +freeArm(CHOR,[60,2000],[300,1440],wr,D,{why:'close-up insert of his hand',pose:'fist',hold:`<g transform="translate(0,-30)">${pechkas(3.3,172)}</g>`})
 +(t>5.66&&t<6.2?`<g transform="translate(${tip[0]},${tip[1]}) scale(${(1.2*Math.sin(Math.PI*(t-5.66)/.54)).toFixed(3)})">${path('M0,-60 L10,-10 L60,0 L10,10 L0,60 L-10,10 L-60,0 L-10,-10Z','#FFFFFF','',0)}</g>`:''),8),
 m,PAN(t,5.58,6.77,[1,0,0],[1.1,0,40]),capt(t,m))});

// S5  AT THE FOOT OF THE BED: Dadi sits up under her razai
A(8.12,9.28,t=>{const m=MOOD.amber,up=tw(t,6.77,.35,40,0),aw=t>7.05;return wrap(t,bg(bedroom(t,{win:0}),{k:1.25,x:900,y:1050,dx:-360})
 +person(DADI,{D:330,x:560,y:520+up,face:-1,rot:tw(t,6.77,.35,8,-2),ex:aw?'shock':'tired',closed:!aw,gaze:[-.7,-.05],noleg:'legs under the razai',...PS(aw?'fists':'down',-1)},t)
 +`<g>${path('M210,1010 Q560,930 900,1000 L930,1190 L180,1190Z','#8E2A36',INK,10)}${[300,420,540,660,780].map(x=>line([[x,990],[x+20,1180]],4,'#C9A24A','opacity=".7"')).join('')}${path('M230,1030 Q560,960 880,1020','none','#B8485A',8)}</g>`,
 m,PAN(t,6.77,7.73,[1.04,0,0],[1.14,30,40]),capt(t,m))});

// S6  LOW HERO ANGLE on Dadi in front of the almirah: "Ab aaya hai?"  "Teen din se..."
A(9.28,11.68,t=>{const m=MOOD.amber,sc=t>8.55;return wrap(t,DUTCH(bg(doorwall(t),{k:1.25,x:810,y:900,dx:-100,dy:80,b:3})
 +person(DADI,{D:470,x:470,y:720,face:1,rot:tw(t,8.55,.3,2,-5),ex:sc?'shout':'angry',gaze:[.6,.1],talk:talk('DA',t),nods:[7.9,8.7,9.2],blink:[8.3],legs:{g:1698},...PSB('hip','scold',clamp((t-8.45)/.3),1)},t),sc?-4:-1.5),
 m,PAN(t,8.5,8.8,[1.02,0,0],[1.12,20,-40]),capt(t,m))});

// S7  OVER DADI'S SHOULDER onto the burglar: "Ji... traffic tha."
A(11.68,14.40,t=>{const m=MOOD.amber,sh=t>10.7;return wrap(t,bg(bedroom(t,{win:1}),{k:1.15,x:380,y:700,dx:260,b:3})
 +person(CHOR,{D:380,x:660,y:760,face:-1,rot:sh?tw(t,10.7,.3,0,4):0,ex:sh?'plead':'fear',gaze:[-.6,.2],talk:talk('CH',t),blink:[10.2,11.6],legs:{g:1550},sweat:1,...PSB('fists','shrug',clamp((t-10.7)/.3),-1)},t)
 +bg(person(DADI,{D:640,x:40,y:1420,face:1,ex:'angry',gaze:[.7,-.3],noleg:'foreground over-the-shoulder, below the frame',allow:{cut:'foreground over-the-shoulder, half out of frame'}},t),{b:5}),
 m,PAN(t,9.73,12,[1,0,0],[1.06,-30,0]),capt(t,m))});

// S8  POV from behind the doorway curtain (the narrator hides)
A(14.40,15.88,t=>{const m=MOOD.amber,g=170+30*Math.sin(t*1.3);const panel=(x0,x1,dir)=>{const e=dir>0?x1:x0,o=dir>0?x0:x1,w=Math.sin(t*1.4)*14;let c=LG('s8c'+dir,[[0,'#D8506A'],[.5,'#EC7088'],[1,'#C8405A']],'x1="0" y1="0" x2="1" y2="0"')+path(`M${o},-60 L${e},-60 Q${e+w},500 ${e-dir*30},960 Q${e+w*.6},1450 ${e+dir*10},1990 L${o},1990Z`,`url(#s8c${dir})`,INK,8);for(let i=1;i<5;i++){const fx=o+(e-o)*i/5;c+=path(`M${fx},-60 Q${fx+w*.5},960 ${fx+dir*12},1990`,'none','#9A2A44',5,'opacity=".45"')+path(`M${fx+dir*16},-60 Q${fx+dir*16+w*.5},960 ${fx+dir*28},1990`,'none','#FFB0C0',4,'opacity=".35"')}for(let r=0;r<7;r++)for(let q=0;q<3;q++){const fx=o+(e-o)*(q+.5+(r%2)*.3)/3.4,fy=140+r*270;c+=[0,72,144,216,288].map(a=>ell(fx+16*Math.cos(a*Math.PI/180),fy+16*Math.sin(a*Math.PI/180),11,11,'#FFE08A',INK,2)).join('')+ell(fx,fy,8,8,'#2F8A78')}return c};
 return wrap(t,bg(bedroom(t,{win:1})
 +person(DADI,{D:260,x:340,y:1640-2.08*260,face:1,ex:'angry',gaze:[.6,0],legs:{g:1640},...PS('scold',1)},t)
 +person(CHOR,{D:260,x:720,y:1640-2.08*260,face:-1,ex:'fear',gaze:[-.5,.1],legs:{g:1640},...PS('fists',-1)},t),{k:1.0,b:3})
 +panel(-80,540-g,1)+panel(540+g,1160,-1)
 +freeArm(NARR,[1250,1500],[900,1300],[560+g+20,1020],560,{why:'point of view',pose:'fist'})
 +R(0,0,1080,1920,'#0A0810','opacity=".18"'),
 m,{z:1.02},capt(t,m))});

// S9  KID HEIGHT: Bittu slides in with the torch
A(15.88,18.16,t=>{const m=MOOD.amber,x=tw(t,13.25,.45,120,400),on=t>13.55;return wrap(t,bg(doorwall(t),{k:1.2,x:560,y:1100,dy:60,b:3})
 +person(CHOR,{D:250,x:820,y:1520-2.08*250,face:-1,ex:t>14.2?'think':'neutral',gaze:[-.6,.3],legs:{g:1520},blink:[14.6],...PS('down',-1)},t)
 +person(BITTU,{D:360,x,y:1790-2.08*360,face:1,ex:'greedy',gaze:[.5,-.15],talk:talk('BI',t),nods:[14.3,14.8],legs:{g:1790},blink:[13.8],...PS('holdUp',1,{hold:`<g transform="translate(10,-10)">${torch(.9,-18,on)}</g>`})},t),
 m,PAN(t,13.23,15.13,[1,0,0],[1.06,-30,20]),capt(t,m))});

// S10  WIDE SIDE VIEW under the fan: up onto the red stool, Bittu lights it, Dadi supervises
A(18.16,19.92,t=>{const m=MOOD.amber,k=clamp((t-15.13)/.22),g=lerp(1660,1560,k),x=lerp(440,560,k);return wrap(t,bg(bedroom(t,{win:1}),{k:1.0,b:3})
 +fan(560,300,t,{})
 +stoolP(560,1660,1.1)
 +person(CHOR,{D:250,x,y:g-2.08*250,face:1,ex:'think',gaze:[.2,-.8],legs:{g},...PS('reach',1)},t)
 +person(BITTU,{D:200,x:210,y:1700-2.08*200,face:1,ex:'greedy',gaze:[.6,-.6],legs:{g:1700},...PS('holdHigh',1,{hold:`<g transform="translate(0,-10)">${torch(.55,-52,1)}</g>`})},t)
 +person(DADI,{D:250,x:880,y:1690-2.08*250,face:-1,ex:'smug',gaze:[-.4,-.6],legs:{g:1690},blink:[15.8],...PS('hip',-1)},t),
 m,PAN(t,15.13,16.6,[1,0,0],[1.05,0,30]),capt(t,m))});

// S11  FLOOR LEVEL: his feet on the stool, one slipper flies at us; Dadi in the back
A(19.92,21.96,t=>{const m=MOOD.amber,f=clamp((t-16.72)/.33),gone=t>16.72,D=820;const foot=(x,bare)=>bare?path(`M${x-40},1818 Q${x-46},1784 ${x-6},1780 L${x+60},1788 Q${x+80},1800 ${x+60},1822Z`,'#E0B892',INK,8):chappal(x+10,1822,0,2.1);
 return wrap(t,bg(bedroom(t,{win:0}),{k:1.15,x:560,y:1300,dy:-120,b:5})
 +person(DADI,{D:230,x:260,y:1480-2.08*230,face:1,ex:'angry',gaze:[.6,.5],talk:talk('DA',t),legs:{g:1480},...PS(t>17.0?'scold':'pointDown',1)},t)
 +stoolP(620,2010,2.3)
 +[560,700].map(x=>path(`M${x-70},700 L${x+70},700 L${x+58},1740 L${x-58},1740Z`,'#2A2838',INK,9)+[900,1120,1380].map(v=>path(`M${x-40},${v} q30,26 64,0`,'none','#1A1826',6)).join('')+RR(x-64,1716,128,40,8,'#3A3650',INK,7)+R(x-28,1756,56,34,'#E0B892')+line([[x-28,1756],[x-28,1790]],6,INK)+line([[x+28,1756],[x+28,1790]],6,INK)).join('')
 +R(440,590,400,130,'#2C2634')+[610,650].map(v=>line([[440,v],[840,v]],24,'#D9D3DC')).join('')+R(440,690,400,40,'#6A3E24')+line([[440,690],[840,690]],5,INK)+RR(660,680,60,80,6,'#8A5430',INK,6)+line([[700,680],[720,600]],14,'#A9A3AE')
 +foot(560,0)+foot(700,gone)
 +(gone&&f<1?chappal(lerp(720,240,f),lerp(1820,1720,f)-Math.sin(Math.PI*f)*380,f*-300,lerp(2.1,3.2,f)):'')+(f>=1?chappal(240,1860,-24,3.2):'')
 +RG('s11v',540,1100,1250,[[0,'#1A1020',0],[.45,'#1A1020',0],[1,'#1A1020',.75]])+R(-400,-400,1900,2900,'url(#s11v)'),
 m,{z:1,dx:SHAKE(t,17.05,.25,10)},capt(t,m))});

// S12  LOW ANGLE again: the fan spins, the clock races twenty minutes, he cheers
A(21.96,23.74,t=>{const m=MOOD.amber,mm=Math.min(20,Math.max(0,(t-18.3)/.6*20));return wrap(t,DUTCH(ceiling(t,{hh:2,mm})+fanBottom(540,330,t,{spin:t>18.4?1:0})
 +person(CHOR,{D:430,x:560,y:1250,face:1,ex:'soft',closed:t>19.2,smile:1,curve:.8,gaze:[.1,-.8],noleg:'low angle, below the frame',sweat:1,...PS('reach',1)},t),4),
 m,PAN(t,18.3,19.78,[1.06,0,0],[1.0,0,0]),capt(t,m))});

// S13  EYE-LEVEL TWO-SHOT by the door: "Kitna hua?"  "Paanch sau."
A(23.74,25.56,t=>{const m=MOOD.amber,p=t>20.6;return wrap(t,bg(doorwall(t),{k:1.08,x:400,y:1000,dx:60,b:3})
 +person(DADI,{D:330,x:300,y:1690-2.08*330,face:1,ex:'think',gaze:[.6,.05],talk:talk('DA',t),legs:{g:1690},blink:[20.2],...PS(p?'hip':'talk',1)},t)
 +person(CHOR,{D:330,x:770,y:1690-2.08*330,face:-1,ex:p?'plead':'neutral',gaze:[-.6,.05],talk:talk('CH',t),legs:{g:1690},...PS(p?'wave':'down',-1)},t),
 m,PAN(t,20.4,21.2,[1.02,30,0],[1.12,-60,-20]),capt(t,m))});

// S14  EXTREME CLOSE-UP, dutch, burst: "PAANCH SAU? CHOR HAI KYA?"
A(25.56,28.0,t=>{const m=MOOD.amber,s=SHAKE(t,21.5,.4,18);return wrap(t,DUTCH(bg(doorwall(t),{k:1.6,x:700,y:700,b:7})+burst(t,540,980)
 +`<g transform="translate(${s.toFixed(1)},0)">`+person(DADI,{D:690,x:540,y:930,face:1,rot:tw(t,21.5,.3,6,-3),ex:'shout',gaze:[.35,-.05],talk:talk('DA',t),nods:[21.7,22.6],blink:[22.1],noleg:'extreme close-up',...PS('shock',1)},t)+`</g>`
 +(t>21.5&&t<21.9?`<g transform="translate(610,880)">${path('M0,-40 L8,-8 L40,0 L8,8 L0,40 L-8,8 L-40,0 L-8,-8Z','#FFFFFF','',0)}</g>`:''),8),
 m,PAN(t,21.3,21.6,[1.0,0,0],[1.1,0,0]),capt(t,m))});

// S15  SIDE CLOSE-UP, lamp dimmed: the burglar goes quiet
A(28.0,29.42,t=>{const m=MOOD.amber,dy=((t-23.33)*110)%160;return wrap(t,bg(bedroom(t,{win:1}),{k:1.6,x:380,y:620,dx:-40,b:7})
 +R(-400,-400,1900,2900,'#140E1C','opacity=".22"')+glow('s15',640,700,600,'#FFF4D6',.9)
 +person(CHOR,{D:640,x:560,y:880,face:-1,rot:2,ex:'tired',gaze:[-.2,.85],closed:t>23.9,noleg:'close-up',...PS('down',-1)},t)
 +path(`M${560-.42*640+40},${880+dy} q14,22 0,34 q-14,-12 0,-34Z`,'#9FD8E8',INK,4),
 m,PAN(t,23.33,24.52,[1,0,0],[1.06,0,-20]),capt(t,m))});

// S16  LOW ANGLE from Bittu: Dadi towers, then shifts her eyes
A(29.42,32.4,t=>{const m=MOOD.amber,g=t>26.0;return wrap(t,bg(doorwall(t),{k:1.15,x:560,y:700,dy:260,b:3})
 +person(DADI,{D:520,x:360,y:600,face:1,rot:g?3:0,ex:g?'sly':'smug',gaze:g?[-.8,-.2]:[.6,.5],sweat:t>26.4,blink:[25.2],legs:{g:1682},...PS(g?'fists':'hip',1)},t)
 +person(BITTU,{D:400,x:820,y:1250,face:-1,ex:'plead',gaze:[-.5,-.7],talk:talk('BI',t),nods:[25.7,26.4],noleg:'foreground, below the frame',...PS('talk',-1)},t),
 m,PAN(t,24.52,27,[1,0,0],[1.06,-20,-20]),capt(t,m))});

// S17  INSERT: two hundred rupees, hand to hand
A(32.4,34.12,t=>{const m=MOOD.amber,D=700,k=clamp((t-27.0)/.35),pass=t>27.15,hw=[lerp(380,420,k),1010],cw=[lerp(760,690,k),1070];return wrap(t,bg(bedroom(t,{win:0}),{k:1.9,x:900,y:1060,dx:-360,b:7})
 +freeArm(DADI,[-160,1500],[160,1210],hw,D,{why:'close-up insert of her hand',pose:pass?'open':'fist',hold:pass?'':notes(1.5,-8)})
 +freeArm(CHOR,[1260,1520],[960,1250],cw,D,{why:'close-up insert of his hand',pose:pass?'fist':'open',flip:-1,hold:pass?notes(1.5,10):''}),
 m,PAN(t,27.0,28.43,[1,0,0],[1.08,0,0]),capt(t,m))});

// S18  OUTSIDE AGAIN: on the sunshade, he turns back to Dadi at the lit window
A(34.12,37.92,t=>{const m=MOOD.gully;return wrap(t,facade(t,{win:1})
 +person(DADI,{D:170,x:WX-20,y:WY-10,face:1,ex:'think',gaze:[.7,.3],noleg:'behind the window sill',blink:[29.6,30.9],...PS('down',1)},t)+grillOver()
 +person(CHOR,{D:150,x:800,y:1090-2.08*150,face:-1,ex:'sly',gaze:[-.6,-.4],talk:talk('CH',t),legs:{g:1090},blink:[29.2,30.6],...PS(t>29.8?'pointUp':'down',-1)},t),
 m,PAN(t,28.43,31.6,[1.5,-60,80],[1.75,-140,120]),capt(t,m))});

// S19  A WEEK LATER, KITCHEN: the fridge dies, Dadi on her peedha stares
A(37.92,39.96,t=>{const m=MOOD.amber,br=t>31.8;return wrap(t,kitchen2(t,{broken:br?1:0})
 +RR(340,1620,200,34,6,'#A8744E',INK,6)+R(360,1654,20,46,WOODD)+R(500,1654,20,46,WOODD)
 +person(DADI,{D:300,x:430,y:1700-1.75*300,face:1,ex:br?'shock':'tired',gaze:[.7,-.2],sit:{g:1700},blink:[32.5],...PS(br?'fists':'think',1)},t),
 m,PAN(t,31.6,33.3,[1.05,160,0],[1.05,-60,0]),capt(t,m))});

// S20  POV with the phone: "Mechanic bulaun?"  Dadi raises a hand: no
A(39.96,42.02,t=>{const m=MOOD.amber,st=t>34.0;return wrap(t,bg(kitchen2(t,{broken:1}),{k:1.2,x:700,y:1200,dx:-120,b:5})
 +RR(300,1660,200,34,6,'#A8744E',INK,6)+R(320,1694,20,46,WOODD)+R(460,1694,20,46,WOODD)
 +person(DADI,{D:330,x:400,y:1740-1.75*330,face:1,ex:st?'smug':'think',gaze:[.7,.1],sit:{g:1740},blink:[33.8],...PS(st?'wave':'think',1)},t)
 +freeArm(NARR,[1240,2100],[980,1720],[800,1400],700,{why:'point of view',pose:'fist',hold:`<g transform="translate(-10,-60)">${phoneP(1.6,-8)}</g>`}),
 m,PAN(t,33.3,35.02,[1,0,0],[1.05,0,-20]),capt(t,m))});

// S21  Dadi gets up with purpose and heads for the bedroom
A(42.02,43.14,t=>{const m=MOOD.amber,k=clamp((t-35.02)/.35),go=t>35.4;return wrap(t,bg(kitchen2(t,{broken:1}),{k:1.1,x:540,y:1200,b:3})
 +RR(300,1640,200,34,6,'#A8744E',INK,6)+R(320,1674,20,46,WOODD)+R(460,1674,20,46,WOODD)
 +(k<1?person(DADI,{D:330,x:400,y:lerp(1720-1.75*330,1720-2.08*330,k),face:1,ex:'smug',gaze:[.5,-.2],sit:{g:1720},...PS('down',1)},t)
  :person(DADI,{D:330,x:go?400-(t-35.4)*260:400,y:1720-2.08*330,face:-1,ex:'smug',gaze:[-.6,0],legs:{g:1720,cyc:go?.9:0},...PS('down',-1)},t)),
 m,{z:1.04},capt(t,m))});

// S22  OUTSIDE, the loop: she throws the window open; down the street, he stops and looks back
A(43.14,47,t=>{const m=MOOD.gully,op=t>36.7;return wrap(t,facade(t,{win:op?1:0,cycle:0})
 +(op?person(DADI,{D:170,x:WX,y:WY-10,face:1,ex:'soft',smile:1,curve:.8,gaze:[.8,.4],closed:t>37.9&&t<38.3,noleg:'behind the window sill',...PS('wave',1)},t)+grillOver():'')
 +cycle(960,1700,.34)
 +person(CHOR,{D:80,x:895,y:1705-2.08*80,face:-1,ex:'sly',gaze:[-.5,-.6],legs:{g:1705},allow:{cut:'revealed at the edge as the camera pulls out'},...PS(t>37.6?'wave':'down',-1)},t),
 m,PAN(t,36.0,38.6,[1.55,-10,200],[1.0,0,0]),capt(t,m))});

// full-frame inserts the colour gate skips (1-based shot numbers), each with a reason
const LOOK_EXEMPT={4:'screwdriver insert, almost all hand and dark glass',8:'curtain POV insert',14:'extreme close-up with comic burst',17:'hand-to-hand insert'};
