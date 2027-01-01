// "Chor Mechanic" — a 2am burglar who turns out to be the fan repairman Dadi has been calling for three days.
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
const chappal=(x,y,r=0,k=1)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${path('M-46,0 Q-54,-26 -20,-28 L34,-24 Q56,-22 52,-6 Q48,6 24,6 L-28,8 Q-44,8 -46,0Z','#6A3A44',INK,7)}${path('M-10,-24 Q-30,-6 -34,2','none','#D6AEB6',6)}${ell(-2,-10,10,6,'#8A4A54')}</g>`;

// S1  chor has entered the dark room, pechkas in hand
A(0,2.08,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{winopen:1,lamp:[150,1340]}),{k:1.08,b:0})
 +person(CHOR,{D:430,x:560,y:800,face:1,rot:-2,ex:'sly',gaze:[.45,.15],blink:[T(1.2)],R:{to:[.5,.9],pose:'fist',rot:18,hold:pechkas(1.1,12)},L:{to:[-.4,1.1]}},t),
 m,push(t,T(.4),1,1.07,560,980),capt(t,m))});

// S2  Dadi points up at the drooping fan; chor looks up, sheepish
A(2.08,5.14,t=>{const m=MOOD.amber,P=place([1,1],{zoom:1.04,ground:1460});return wrap(t,bg(room(t,{lamp:[160,1350]}),{k:1.02,b:3})
 +fan(540,300,t,{spin:0})
 +person(DADI,{...P[0],face:1,rot:-3,ex:'angry',gaze:[.35,-.55],nods:[T(2.6),T(3.4)],blink:[T(4.2)],R:{to:[.52,.18],pose:'point',rot:-34},L:{to:[-.4,1.1],pose:'fist'}},t)
 +person(CHOR,{...P[1],face:-1,rot:3,ex:'fear',gaze:[-.3,-.6],blink:[T(3.1)],R:{to:[.4,1.1]},L:{to:[-.46,.9],pose:'relax',rot:-30,hold:pechkas(.8,-40)}},t),
 m,punch(t,T(2.9),1.06,540,560),capt(t,m))});

// S3  close: coming in through the barred window
A(5.14,6.70,t=>{const m=MOOD.amber;return wrap(t,bg(room(t),{k:1.3,b:7})
 +khidki(540,680,1.55,{open:1})
 +person(CHOR,{D:300,x:540,y:1040,face:1,rot:-4,ex:'sly',gaze:[.5,-.1],noleg:'below the window sill',R:{to:[.52,.6],pose:'open',rot:70,flip:-1},L:{to:[-.5,.56],pose:'open',rot:-70}},t),
 m,push(t,T(5.3),1,1.08,540,820),capt(t,m))});

// S4  close: screwdriver in his hand
A(6.70,8.12,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[120,1320]}),{k:1.2,b:3})
 +person(CHOR,{D:500,x:540,y:1090,face:1,rot:-3,ex:'sly',gaze:[.2,-.2],blink:[T(7.4)],noleg:'chest-up close shot',R:{to:[.34,.2],pose:'fist',rot:6,hold:pechkas(1.4,-10)},L:{to:[-.42,.9]}},t)
 +glow('g4',620,560,220,'#FFE08A',.5),
 m,push(t,T(6.8),1.04,1.14,600,560),capt(t,m))});

// S5  Dadi wakes on the charpai
A(8.12,9.28,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[860,1250]}),{k:1.1,b:0})
 +charpai(300,1260,1.0)
 +person(DADI,{D:400,x:620,y:880,face:1,rot:3,ex:'tired',gaze:[.35,.15],blink:[T(8.3),T(8.9)],R:{to:[.46,.42],pose:'open',rot:30},L:{to:[-.42,1.02]}},t),
 m,push(t,T(8.2),1,1.06,540,900),capt(t,m))});

// S6  Dadi scolds: "you came now? I've been calling three days!"
A(9.28,11.68,t=>{const m=MOOD.amber,sc=t>T(10.2);return wrap(t,bg(room(t,{lamp:[160,1340]}),{k:1.08,b:3})
 +person(DADI,{D:430,x:520,y:900,face:1,rot:tw(t,T(10.2),.3,2,-4),ex:'angry',gaze:[.55,.1],talk:talk('DA',t),nods:[T(9.5),T(10.4),T(11.0)],blink:[T(9.9)],R:{to:[sc?.56:.3,sc?.34:1.06],pose:sc?'point':'fist',rot:sc?8:200},L:{to:[-.44,1.04],pose:'fist'}},t),
 m,punch(t,T(10.2),1.08,500,560),capt(t,m))});

// S7  chor's excuse: "sir... there was traffic"
A(11.68,14.40,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[860,1250]}),{k:1.08,b:0})
 +person(CHOR,{D:480,x:540,y:820,face:-1,rot:3,ex:'fear',gaze:[-.5,.25],talk:talk('CH',t),blink:[T(12.4),T(13.6)],R:{to:[.5,.34],pose:'open',rot:18,flip:-1},L:{to:[-.4,1.08],pose:'relax',rot:-30,hold:pechkas(.7,-46)}},t),
 m,push(t,T(12.8),1,1.06,540,560),capt(t,m))});

// S8  POV: the narrator peeks from behind the curtain
A(14.40,15.88,t=>{const m=MOOD.amber,P=place([.7,.7],{zoom:1,ground:1430,cx:540});return wrap(t,bg(room(t,{lamp:[160,1340]}),{k:1.12,b:3})
 +person(DADI,{...P[0],face:1,rot:-2,ex:'angry',gaze:[.5,.1],R:{to:[.5,.5],pose:'point',rot:14},L:{to:[-.4,1.06]}},t)
 +person(CHOR,{...P[1],face:-1,rot:2,ex:'fear',gaze:[-.4,.2],R:{to:[.4,1.1]},L:{to:[-.46,.9],pose:'relax',rot:-30}},t)
 +parda(-60,0,470,1920,t)+parda(680,0,470,1920,t)
 +`<g>${path(`M${660+4*Math.sin(t*2)},560 q-40,40 -30,150`,'none','#2D1F38',34)}${path(`M${660+4*Math.sin(t*2)},560 q-40,40 -30,150`,'none','#F6E6CF',20)}${hand(632,712,128,300,'open',-1)}</g>`,
 m,{},capt(t,m))});

// S9  Bittu offers to hold the torch
A(15.88,18.16,t=>{const m=MOOD.amber,P=place([1,.78],{zoom:1.04,ground:1460});return wrap(t,bg(room(t,{lamp:[860,1250]}),{k:1.06,b:3})
 +stool(P[0].x+260,1360,.9)
 +person(CHOR,{...P[0],face:-1,rot:2,ex:'think',gaze:[-.4,-.3],blink:[T(16.6)],R:{to:[.4,1.1]},L:{to:[-.5,.5],pose:'open',rot:-40}},t)
 +person(BITTU,{...P[1],face:1,rot:-5,ex:'greedy',gaze:[.4,-.2],talk:talk('BI',t),nods:[T(17.0),T(17.6)],R:{to:[.46,.16],pose:'fist',rot:12,hold:torch(.85,-18,1)},L:{to:[-.4,1.1]}},t),
 m,push(t,T(17.0),1,1.05,P[1].x,760),capt(t,m))});

// S10  chor climbs onto the stool, reaching up toward the fan
A(18.16,19.92,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[160,1340]}),{k:1.04,b:3})
 +fan(540,300,t,{spin:0})
 +stool(540,1330,1.05)
 +person(CHOR,{D:300,x:540,y:1300-2.08*300,face:1,rot:-5,ex:'think',gaze:[.25,-.7],legs:{g:1300},R:{to:[.46,.42],pose:'fist',rot:24,hold:pechkas(.85,-24)},L:{to:[-.44,.62],pose:'open',rot:-30}},t),
 m,push(t,T(18.3),1,1.06,540,560),capt(t,m))});

// S11  Dadi: "take your slippers off!"  a chappal flies off
A(19.92,21.96,t=>{const m=MOOD.amber,fly=clamp((t-T(20.4))/.5);return wrap(t,bg(room(t,{lamp:[860,1250]}),{k:1.05,b:3})
 +stool(700,1340,1.0)
 +person(CHOR,{D:280,x:700,y:1310-2.08*280,face:1,rot:-3,ex:'fear',gaze:[.1,.6],legs:{g:1310},R:{to:[.44,.5],pose:'fist',rot:22,hold:pechkas(.8,-28)},L:{to:[-.42,.66],pose:'open',rot:-26}},t)
 +person(DADI,{D:360,x:250,y:980,face:1,rot:tw(t,T(20.4),.3,2,-5),ex:'angry',gaze:[.6,.5],talk:talk('DA',t),R:{to:[.56,.6],pose:'point',rot:40},L:{to:[-.4,1.04],pose:'fist'}},t)
 +chappal(lerp(560,430,fly),lerp(1300,1120,fly)-Math.sin(Math.PI*fly)*140,fly*-220,1.1),
 m,punch(t,T(20.4),1.06,480,620),capt(t,m))});

// S12  twenty minutes later: the fan spins, chor wipes his brow
A(21.96,23.74,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[160,1340]}),{k:1.06,b:3})
 +fan(540,300,t,{spin:1})
 +person(CHOR,{D:400,x:540,y:920,face:1,rot:2,ex:'tired',gaze:[.3,-.4],closed:t>T(22.6)&&t<T(23.0),smile:1,curve:.5,blink:[T(23.3)],R:{to:[.46,.56],pose:'open',rot:40},L:{to:[-.42,1.06]},sweat:1},t),
 m,push(t,T(22.0),1,1.05,540,620),capt(t,m))});

// S13  "how much?" / "five hundred"
A(23.74,25.56,t=>{const m=MOOD.amber,P=place([1,1],{zoom:1.04,ground:1460});return wrap(t,bg(room(t,{lamp:[860,1250]}),{k:1.05,b:3})
 +person(DADI,{...P[0],face:1,rot:-2,ex:'think',gaze:[.55,.1],talk:talk('DA',t),blink:[T(24.2)],R:{to:[.3,1.06],pose:'fist',rot:200},L:{to:[-.4,1.06]}},t)
 +person(CHOR,{...P[1],face:-1,rot:3,ex:'plead',gaze:[-.5,.1],talk:talk('CH',t),R:{to:[.5,.3],pose:'open',rot:8,flip:-1},L:{to:[-.4,1.08]}},t),
 m,punch(t,T(24.9),1.06,P[1].x,560),capt(t,m))});

// S14  Dadi explodes: "FIVE HUNDRED? ARE YOU A THIEF?!"  (the irony punch)
A(25.56,28.0,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[160,1340]}),{k:1.5,b:7,x:300})
 +`<g transform="translate(${t<T(25.9)?5*Math.sin(t*90):0},0)">`+person(DADI,{D:600,x:520,y:900,face:1,rot:tw(t,T(25.9),.3,4,-4),ex:'shout',gaze:[.4,-.05],talk:talk('DA',t),nods:[T(26.0),T(27.0)],blink:[T(26.3)],R:{to:[.58,.2],pose:'open',rot:12},L:{to:[-.58,.2],pose:'open',rot:-12}},t)+`</g>`,
 m,push(t,T(25.6),1.1,1.16,520,560),capt(t,m))});

// S15  chor goes silent (deadpan beat)
A(28.0,29.42,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[860,1250]}),{k:1.1,b:0})
 +person(CHOR,{D:480,x:540,y:820,face:-1,rot:1,ex:'tired',gaze:[-.2,.8],closed:t>T(28.6),R:{to:[.4,1.08]},L:{to:[-.42,1.06],pose:'relax',rot:-14,hold:pechkas(.7,-50)}},t),
 m,{},capt(t,m))});

// S16  Bittu's innocent question: "Dadi, how do you know?"
A(29.42,32.4,t=>{const m=MOOD.amber,P=place([1,.78],{zoom:1.04,ground:1460});return wrap(t,bg(room(t,{lamp:[160,1340]}),{k:1.06,b:3})
 +person(DADI,{...P[0],face:-1,rot:2,ex:'smug',gaze:[-.4,.1],blink:[T(30.2)],R:{to:[.3,1.06],pose:'fist',rot:200},L:{to:[-.4,1.06]}},t)
 +person(BITTU,{...P[1],face:1,rot:-5,ex:'plead',gaze:[.5,-.2],talk:talk('BI',t),nods:[T(31.0),T(31.8)],R:{to:[.46,.6],pose:'open',rot:40},L:{to:[-.4,1.1]}},t),
 m,push(t,T(31.0),1,1.05,P[1].x,760),capt(t,m))});

// S17  Dadi hands over two hundred
A(32.4,34.12,t=>{const m=MOOD.amber,P=place([1,1],{zoom:1.04,ground:1460}),gv=clamp((t-T(32.7))/.5);return wrap(t,bg(room(t,{lamp:[860,1250]}),{k:1.05,b:3})
 +person(DADI,{...P[0],face:1,rot:-2,ex:'tired',gaze:[.5,.2],R:{to:[lerp(.4,.6,gv),lerp(.7,.5,gv)],pose:'fist',rot:30,hold:notes(.9,6)},L:{to:[-.4,1.06]}},t)
 +person(CHOR,{...P[1],face:-1,rot:2,ex:'soft',gaze:[-.5,.2],R:{to:[.52,.5],pose:'open',rot:74,flip:-1},L:{to:[-.4,1.08]}},t),
 m,push(t,T(32.5),1,1.05,540,620),capt(t,m))});

// S18  at the window, leaving: "Madam, keep the window shut"
A(34.12,37.92,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{winopen:1}),{k:1.18,b:5})
 +khidki(560,700,1.4,{open:1})
 +person(CHOR,{D:320,x:560,y:1010,face:-1,rot:4,ex:'sly',gaze:[-.5,.1],talk:talk('CH',t),blink:[T(35.0),T(36.6)],noleg:'climbing out over the sill',R:{to:[.5,.4],pose:'point',rot:-6},L:{to:[-.5,.56],pose:'open',rot:-60}},t),
 m,push(t,T(35.8),1,1.06,560,760),capt(t,m))});

// S19  a week later: the fridge has broken (steam)
A(37.92,39.96,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{fridge:2,lamp:[200,1340]}),{k:1.04,b:3})
 +person(DADI,{D:380,x:360,y:980,face:1,rot:-3,ex:'think',gaze:[.6,.1],nods:[T(38.4)],blink:[T(39.0)],R:{to:[.34,.5],pose:'relax',rot:40},L:{to:[-.4,1.04]}},t),
 m,push(t,T(38.0),1,1.05,600,820),capt(t,m))});

// S20  "I said, should I call a mechanic?"
A(39.96,42.02,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{fridge:1,lamp:[860,1250]}),{k:1.06,b:3})
 +person(DADI,{D:420,x:520,y:920,face:1,rot:tw(t,T(41.0),.3,-2,3),ex:'smug',gaze:[.5,.1],blink:[T(40.6)],R:{to:[.52,.6],pose:'open',rot:40},L:{to:[-.4,1.04]}},t),
 m,push(t,T(40.0),1,1.05,520,620),capt(t,m))});

// S21  Dadi gets up
A(42.02,43.14,t=>{const m=MOOD.amber;return wrap(t,bg(room(t,{lamp:[200,1340]}),{k:1.06,b:3})
 +person(DADI,{D:400,x:600,y:tw(t,T(42.2),.5,980,900),face:-1,rot:tw(t,T(42.2),.5,4,-3),ex:'think',gaze:[-.5,0],R:{to:[.4,.9],pose:'open',rot:40},L:{to:[-.4,1.06]}},t),
 m,push(t,T(42.1),1,1.06,600,820),capt(t,m))});

// S22  ...and opened the window  (the loop)
A(43.14,47,t=>{const m=MOOD.amber,op=clamp((t-T(43.6))/.7);return wrap(t,bg(room(t,{winopen:op>.5?1:0}),{k:1.2,b:3})
 +khidki(560,690,1.45,{open:op>.5?1:0})
 +person(DADI,{D:340,x:560,y:1060,face:1,rot:-3,ex:'soft',gaze:[.4,-.3],closed:t>T(45.6),smile:1,curve:.5,blink:[T(44.6)],noleg:'below the window sill',R:{to:[.5,.4],pose:'open',rot:70,flip:-1},L:{to:[-.5,.5],pose:'open',rot:-70}},t)
 +(op>.6?glow('g22',700,560,300,'#CFE0F4',.4):''),
 m,push(t,T(43.6),1,1.1,560,760),capt(t,m))});

const LOOK_EXEMPT={3:'window close-up, mostly dark glass',4:'screwdriver close-up, deep shadow',8:'curtain POV insert'};
