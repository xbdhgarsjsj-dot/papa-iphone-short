// "Chor Mechanic" v2 sets: an old teal-washed house with red-oxide floors, seen from five places.
// facade (outside, night) · bedroom (window wall) · doorwall (door + almirah) · ceiling (low angle up) · kitchen.
const TEAL=['#62B3A3','#55A596','#3F8679'],DADO='#2E6B60',GOLD='#E9C46A',WOOD='#7A4A2E',WOODD='#4E2E1E';

// ---------- shared pieces
const wallTeal=(id,y0=-400,y1=1300,tone=0)=>LG(id,[[0,tone?'#6CB9A8':TEAL[0]],[.55,tone?'#5AAA9A':TEAL[1]],[1,tone?'#468E80':TEAL[2]]])+R(-400,y0,1900,y1-y0,`url(#${id})`)
 +[[80,120,150,80],[700,60,220,110],[980,420,160,90],[260,760,200,70],[620,880,240,80]].map(p=>ell(p[0],y0>0?p[1]+y0:p[1],p[2],p[3],'#8FD0C0','',0,12,'opacity=".22"')).join('')      // limewash blotches
 +[[60,300],[1010,180],[520,-120]].map(p=>path(`M${p[0]},${p[1]} l14,70 l-10,54 l18,66 l-6,40`,'none','#2E6A5E',4,'opacity=".6"')).join('');                                     // hairline cracks
const peel=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k*.6})" opacity=".55">${path('M-60,-20 Q-40,-60 10,-50 Q60,-58 70,-14 Q86,30 40,44 Q0,70 -40,40 Q-80,24 -60,-20Z','#E8B8A2',INK,5)}${path('M-30,-10 Q0,-30 30,-6 Q40,16 10,22 Q-24,26 -30,-10Z','#D49A86','',0)}${line([[-60,-20],[-72,-30]],4,INK)}</g>`;
const dado=(y=1120,h=180)=>R(-400,y,1900,h,DADO)+R(-400,y,1900,10,GOLD)+line([[-400,y],[1500,y]],5,INK,'opacity=".7"')+line([[-400,y+10],[1500,y+10]],3,'#8A6A2A','opacity=".6"');
function redFloor(y0,t=0,o={}){let s=LG('c2fl',[[0,'#B4553F'],[.5,'#9A4434'],[1,'#6E2E2A']])+R(-400,y0,1900,1400,'url(#c2fl)');
 const vx=o.vx??540;for(let i=-8;i<=18;i++){const x=vx+(i*120-600);s+=line([[vx+(x-vx)*.18,y0],[vx+(x-vx)*2.4,y0+1100]],3,'#5A2420','opacity=".55"')}
 [70,170,330,560].forEach(d=>s+=line([[-400,y0+d],[1500,y0+d]],3,'#5A2420','opacity=".5"'));
 s+=path(`M${vx-160},${y0+30} L${vx+160},${y0+30} L${vx+420},${y0+700} L${vx-420},${y0+700}Z`,'#FFE2B8','',0,'opacity=".12"');   // lamp shine on polished floor
 s+=[[-40,60,220],[760,140,300],[300,400,260]].map(p=>line([[p[0],y0+p[1]],[p[0]+p[2],y0+p[1]-8]],7,'#F4B59A','opacity=".25"')).join('');
 return s}
const zeroBulb=(x,y,t,id='zb')=>line([[x,y-220],[x,y-30]],5,INK)+ell(x,y-24,14,10,'#3A3040',INK,4)+ell(x,y,20,24,'#FF9A4A',INK,5)+ell(x-6,y-6,6,8,'#FFE2B0')+glow(id,x,y,420+20*Math.sin(t*3),'#FFB060',.5);

// ---------- props
function fan(cx,cy,t,o={}){const sp=o.spin||0,ang=sp?t*520:(o.a??24),L=o.L||250,e=L*.13;let back='',front='';
 for(let i=0;i<3;i++){const a=(ang+i*120)*Math.PI/180,tx=L*Math.cos(a),ty=e*Math.sin(a)+(sp?0:10*Math.abs(Math.cos(a))),wd=22+10*Math.abs(Math.sin(a));
  const b=path(`M${-14*Math.sign(tx||1)},-6 L${tx},${ty-wd/2} Q${tx*1.06},${ty} ${tx},${ty+wd/2} L${-14*Math.sign(tx||1)},8Z`,sp?'#8C5A3C':'#A26A46',INK,7)+line([[tx*.15,0],[tx*.9,ty-wd*.2]],3,'#D9A27A','opacity=".5"');
  if(Math.sin(a)<0)back+=b;else front+=b}
 return `<g transform="translate(${cx},${cy})">${line([[0,-300],[0,-52]],16,INK)}${line([[0,-300],[0,-52]],8,'#E8E0D0')}${ell(0,-304,40,12,'#E8E0D0',INK,6)}${back}${path('M-46,-44 Q-50,-6 -30,8 L30,8 Q50,-6 46,-44 Q0,-58 -46,-44Z','#E6DCCB',INK,8)}${line([[-42,-24],[42,-24]],5,'#A89A86')}${ell(0,10,32,10,'#B8AA94',INK,5)}${front}${sp?ell(0,2,L*1.03,e+16,'none','#FFF3DA',6,0,'opacity=".18"')+ell(0,2,L*.7,e+8,'none','#FFF3DA',4,0,'opacity=".12"'):''}</g>`}
function fanBottom(cx,cy,t,o={}){const sp=o.spin||0,ang=sp?t*520:18;let s=`<g transform="translate(${cx},${cy})">${ell(0,0,70,70,'#E8E0D0',INK,8)}`;
 s+=`<g transform="rotate(${ang})">`+[0,120,240].map(a=>`<g transform="rotate(${a})">${path('M40,-22 L330,-44 Q372,0 330,44 L40,22Z',sp?'#8C5A3C':'#A26A46',INK,9)}${line([[70,0],[320,0]],5,'#D9A27A','opacity=".55"')}</g>`).join('')+`</g>`;
 return s+ell(0,0,60,60,'#E6DCCB',INK,8)+ell(0,0,26,26,'#B8AA94',INK,6)+(sp?ell(0,0,360,360,'#FFF3DA','',0,0,'opacity=".08"'):'')+`</g>`}
const stoolP=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})">${contact(0,4,120,18)}${[[-86,-116],[86,116]].map(([a,b])=>path(`M${a},-64 L${b},0 L${b+(b>0?-26:26)},0 L${a+(a>0?-14:14)},-64Z`,'#C02A32',INK,7)).join('')}${path('M-90,-64 L90,-64 L112,0 L-112,0Z','#D8343A',INK,8)}${[-50,0,50].map(q=>ell(q,-30,14,18,'#8E1C24')).join('')}${ell(0,-66,112,26,'#E84A4E',INK,8)}${ell(-30,-72,40,8,'#FF8A88','',0,0,'opacity=".6"')}</g>`;
const pechkas=(k=1,r=0)=>`<g transform="rotate(${r}) scale(${k})">${RR(-17,-74,34,74,11,'#F2B630',INK,7)}${[-52,-36,-20].map(v=>line([[-17,v],[17,v]],3,'#B8861E')).join('')}${line([[0,0],[0,92]],11,INK)}${line([[0,0],[0,92]],6,'#D9D3DC')}${path('M-7,92 L7,92 L3,106 L-3,106Z',INK,INK,2)}${line([[-6,10],[-6,80]],2,'#FFFFFF','opacity=".7"')}</g>`;
const torch=(k=1,r=0,on=1)=>`<g transform="rotate(${r}) scale(${k})">${on?path('M60,-20 L300,-110 L300,110 L60,20Z','#FFF0B0','',0,'opacity=".32"')+path('M60,-12 L220,-52 L220,52 L60,12Z','#FFF6D0','',0,'opacity=".35"'):''}${RR(-80,-20,130,40,12,'#C9C2CC',INK,8)}${[-50,-30,-10].map(v=>line([[v,-20],[v,20]],3,'#8A8490')).join('')}${path('M50,-20 L72,-30 L72,30 L50,20Z','#B0A8B4',INK,7)}${ell(72,0,8,28,on?'#FFF6D0':'#8A9098',INK,5)}${RR(-20,-28,20,10,3,'#C8323C',INK,4)}</g>`;
const notes=(k=1,r=0)=>`<g transform="rotate(${r}) scale(${k})">${[-10,10].map((q,i)=>`<g transform="translate(${q},${i*5}) rotate(${q*.9})">${RR(-82,-42,164,84,6,'#C3DDB8',INK,6)}${ell(-44,0,22,28,'#9CC49A','#5E8E64',3)}${TX(46,14,'100',30,'#3E6E4A',{ls:1})}${RR(-72,-32,144,64,3,'none','#6E9E7A',2)}</g>`).join('')}</g>`;
const chappal=(x,y,r=0,k=1)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${path('M-50,0 Q-58,-28 -22,-30 L38,-26 Q60,-24 56,-6 Q52,8 26,8 L-30,10 Q-48,10 -50,0Z','#3A6FB0',INK,7)}${path('M-50,0 Q-48,10 -30,10 L26,8 Q52,8 56,-6','none','#F2F0EA',6)}${path('M-6,-26 Q-26,-8 -34,2 M-6,-26 Q6,-6 10,4','none','#F2F0EA',7)}</g>`;
const phoneP=(k=1,r=0)=>`<g transform="rotate(${r}) scale(${k})">${RR(-60,-120,120,240,18,'#1E1E26',INK,7)}${RR(-50,-104,100,200,8,'#2A6FD0')}${ell(0,-60,22,22,'#F2F0EA')}${TX(0,-10,'MECHANIC',18,'#FFFFFF',{ls:1})}${TX(0,16,'calling…',14,'#D6E6FF',{ff:'Open Sans',fw:700,ls:0})}${ell(0,70,20,20,'#3FBF6A',INK,3)}${path('M-8,66 q4,-8 10,-2 q6,6 -2,10','none','#FFFFFF',4)}</g>`;
const alarm=(x,y,k=1,hh=2,mm=0)=>{const ha=(hh%12+mm/60)/12*2*Math.PI-Math.PI/2,ma=mm/60*2*Math.PI-Math.PI/2;return `<g transform="translate(${x},${y}) scale(${k})">${[-1,1].map(s=>ell(s*34,-50,20,14,'#C8323C',INK,5)).join('')}${line([[-30,44],[-40,60]],8,INK)}${line([[30,44],[40,60]],8,INK)}${ell(0,0,56,56,'#C8323C',INK,7)}${ell(0,0,44,44,'#FBF4E8','#B8A88E',3)}${line([[0,0],[Math.cos(ha)*22,Math.sin(ha)*22]],6,INK)}${line([[0,0],[Math.cos(ma)*34,Math.sin(ma)*34]],4,INK)}${ell(0,0,5,5,'#C8323C')}</g>`};
const wallClock=(x,y,r,hh=2,mm=0)=>{const ha=(hh%12+mm/60)/12*2*Math.PI-Math.PI/2,ma=mm/60*2*Math.PI-Math.PI/2;return `<g transform="translate(${x},${y})">${ell(0,0,r,r,'#7A4A2E',INK,r*.1)}${ell(0,0,r*.84,r*.84,'#FBF4E8','#B8A88E',r*.03)}${[...Array(12)].map((_,i)=>{const a=i/12*2*Math.PI;return line([[Math.cos(a)*r*.66,Math.sin(a)*r*.66],[Math.cos(a)*r*.76,Math.sin(a)*r*.76]],r*.06,'#5A4A44')}).join('')}${line([[0,0],[Math.cos(ha)*r*.42,Math.sin(ha)*r*.42]],r*.1,INK)}${line([[0,0],[Math.cos(ma)*r*.64,Math.sin(ma)*r*.64]],r*.06,INK)}${ell(0,0,r*.08,r*.08,'#C8323C')}</g>`};
const lizard=(x,y,r=0,k=1,t=0)=>`<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${path(`M0,-60 Q14,-40 10,0 Q8,40 ${-6+6*Math.sin(t*2)},90`,'none','#8A8A5A',14)}${ell(0,-64,14,18,'#9A9A66',INK,4)}${ell(0,-18,16,30,'#9A9A66',INK,4)}${[[-1,-34],[1,-34],[-1,6],[1,6]].map(([s,v])=>path(`M${s*12},${v} q${s*16},-6 ${s*22},${v<0?-14:12}`,'none','#8A8A5A',7)).join('')}${[-5,5].map(q=>ell(q,-70,3,3,INK)).join('')}</g>`;
const cobweb=(x,y,s=1,fl=1)=>`<g transform="translate(${x},${y}) scale(${s*fl},${s})" opacity=".55">${[0,20,45,70,90].map(a=>{const q=a*Math.PI/180;return line([[0,0],[Math.cos(q)*140,Math.sin(q)*140]],2,'#F4F0E6')}).join('')}${[40,80,120].map(r=>path(`M${r},0 Q${r*.8},${r*.35} ${r*.71},${r*.71} Q${r*.35},${r*.8} 0,${r}`,'none','#F4F0E6',2)).join('')}</g>`;
function cycle(x,y,k=1){const w=(cx)=>ell(cx,0,78,78,'none',INK,12)+ell(cx,0,78,78,'none','#3A3440',6)+[...Array(12)].map((_,i)=>{const a=i*Math.PI/6;return line([[cx,0],[cx+70*Math.cos(a),70*Math.sin(a)]],2,'#9A94A0')}).join('')+ell(cx,0,9,9,'#9A94A0',INK,3);
 return `<g transform="translate(${x},${y}) scale(${k})">${contact(0,80,220,14)}${w(-140)}${w(140)}${line([[-140,0],[-20,0],[50,-110],[-70,-110],[-140,0]],12,INK)}${line([[-140,0],[-20,0],[50,-110],[-70,-110],[-140,0]],6,'#2F6FB0')}${line([[-20,0],[-80,-130]],12,INK)}${line([[-20,0],[-80,-130]],6,'#2F6FB0')}${line([[50,-110],[140,0]],12,INK)}${line([[50,-110],[140,0]],6,'#2F6FB0')}${line([[50,-110],[40,-160],[90,-176]],10,INK)}${path('M-110,-140 h60 q10,10 0,14 h-60Z','#2A2430',INK,5)}${RR(-210,-96,110,60,6,'#6A3E24',INK,6)}${line([[-196,-88],[-116,-88]],3,'#C9A24A')}${line([[-160,-96],[-150,-130]],5,'#A9A3AE')}</g>`}
const dog=(x,y,k=1,t=0)=>`<g transform="translate(${x},${y}) scale(${k})">${contact(0,10,120,14)}${path(`M-100,0 Q-110,-60 -40,-66 Q40,-74 90,-40 Q116,-20 96,4 Z`,'#C98A4E',INK,7)}${path('M60,-50 Q100,-80 120,-40 Q122,-10 90,-6 Z','#C98A4E',INK,6)}${path('M86,-64 q8,-20 20,-6Z','#8A5A30',INK,4)}${path('M100,-30 q8,4 14,0','none',INK,4)}${path(`M-100,-6 q-30,${-10+6*Math.sin(t*2)} -22,-40`,'none','#C98A4E',14)}${[...Array(3)].map((_,i)=>TX(120+i*22,-90-i*26+((t*20)%20),'z',24+i*6,'#F4F0E6',{ls:0})).join('')}</g>`;
const kite=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k}) rotate(20)">${path('M0,-50 L34,0 L0,60 L-34,0Z','#E4572E',INK,5)}${line([[0,-50],[0,60]],3,INK)}${line([[-34,0],[34,0]],3,INK)}${path('M0,60 q-10,30 6,50 q-14,20 0,44','none','#F2B630',4)}</g>`;

// ---------- 1. FACADE: outside the house at night
function facade(t,o={}){const win=o.win||0;let s=LG('c2sky',[[0,'#142046'],[.6,'#27386E'],[1,'#3E4E86']])+R(-400,-400,1900,2200,'url(#c2sky)');
 s+=ell(850,150,60,60,'#F6ECCA')+glow('c2mn',850,150,300,'#CFE0F4',.45)+[[120,90],[300,220],[460,60],[640,180],[990,300],[760,40],[200,330],[1040,80]].map(p=>ell(p[0],p[1],3,3,'#EAF0FF','',0,0,`opacity="${(.5+.5*Math.sin(t*2+p[0])).toFixed(2)}"`)).join('');
 s+=city(640,['#1E2A52','#253260'],'#FFD08A',9);
 // neighbours
 s+=path('M-400,520 L160,520 L160,1620 L-400,1620Z','#7A5060',INK,8)+[[-300,640],[-120,640],[-300,980],[-120,980]].map(p=>RR(p[0],p[1],120,170,4,'#2A2240',INK,6)+line([[p[0]+60,p[1]],[p[0]+60,p[1]+170]],4,INK)).join('')
   +RR(-60,420,140,100,14,'#1C1C24',INK,6)+line([[-60,450],[80,450]],4,'#3A3A46')                                            // black water tank
   +path('M930,600 L1500,600 L1500,1620 L930,1620Z','#8A7448',INK,8)+[[990,720],[1170,720],[990,1060],[1170,1060]].map(p=>RR(p[0],p[1],120,170,4,p[0]>1100&&p[1]<900?'#FFC870':'#2A2240',INK,6)).join('')
   +path('M1100,600 L1100,520 M1060,540 L1140,500 M1070,560 L1130,530','none',INK,5)+ell(1200,560,40,14,'#8A8A96',INK,4,-20);  // antenna + dish
 // main house
 s+=LG('c2hs',[[0,'#3A7A72'],[1,'#1F4A4A']])+path('M160,400 L930,400 L930,1620 L160,1620Z','url(#c2hs)',INK,10);
 s+=R(150,380,790,30,'#2E6B60')+line([[150,380],[940,380]],6,INK)+[190,300,410,520,630,740,850].map(x=>R(x,340,40,40,'#2E6B60')+line([[x,340],[x+40,340]],5,INK)).join('');   // parapet
 
 // first-floor window (the khidki)
 const wx=545,wy=800;s+=RR(wx-190,wy-230,380,460,8,WOODD,INK,12)+R(wx-166,wy-206,332,412,win||o.lit?'#FFC86A':'#2A2240');
 if(win||o.lit)s+=glow('c2wl',wx,wy,420,'#FFB04E',.55)+path(`M${wx-166},${wy-206} q40,120 0,412 h-0Z`,'#E4572E','',0,'opacity=".0"')+[-1,1].map(q=>path(`M${wx+q*166},${wy-206} Q${wx+q*110},${wy} ${wx+q*150},${wy+206} L${wx+q*166},${wy+206}Z`,'#D9577A',INK,5)).join('');
 s+=[-110,-55,0,55,110].map(q=>line([[wx+q,wy-206],[wx+q,wy+206]],7,'#2A2A30')).join('')+line([[wx-166,wy-60],[wx+166,wy-60]],7,'#2A2A30')+path(`M${wx-166},${wy-140} Q${wx},${wy-230} ${wx+166},${wy-140}`,'none','#2A2A30',7);
 if(win)s+=[-1,1].map(q=>path(`M${wx+q*190},${wy-230} L${wx+q*330},${wy-210} L${wx+q*330},${wy+210} L${wx+q*190},${wy+230}Z`,WOOD,INK,10)+[.25,.62].map(v=>RR(wx+q*(q>0?205:315),wy-180+v*360,110,110,4,'#8A5A3A','#4E2E1E',5)).join('')).join('');
 else s+=[-1,1].map(q=>path(`M${wx},${wy-206} L${wx+q*166},${wy-206} L${wx+q*166},${wy+206} L${wx},${wy+206}Z`,WOOD,INK,8,'opacity=".92"')+[.08,.55].map(v=>RR(wx+(q>0?18:-150),wy-190+v*380,132,150,4,'#8A5A3A','#4E2E1E',5)).join('')).join('');
 s+=RR(wx-210,wy+226,420,34,4,'#C9C2B4',INK,8)+`<g>${[-140,-70,0,70].map(q=>path(`M${wx+q},${wy+226} q10,-50 24,-40 q16,-34 30,8`,'#4F9A5E',INK,4)).join('')}</g>`;   // sill + plants
 // chajja over the door + door + porch bulb + nameplate
 s+=path('M190,1090 L900,1090 L940,1150 L150,1150Z','#C9C2B4',INK,10)+R(150,1150,790,26,'#8A8478','opacity=".8"');
 s+=RR(400,1230,290,390,6,WOODD,INK,10)+[0,1].map(i=>[.08,.55].map(v=>RR(414+i*140,1244+v*360,118,150,4,WOOD,INK,5)).join('')).join('')+ell(530,1440,9,9,GOLD,INK,4)+ell(560,1440,9,9,GOLD,INK,4);
 s+=ell(750,1240,14,18,'#FFE2A0',INK,4)+glow('c2pb',750,1240,260,'#FFC061',.55)+RR(210,1270,150,56,6,'#F2E4C4',INK,6)+TX(285,1308,'SHANTI NIWAS',20,'#7A3B34',{ls:1});
 // drainpipe + wires + kite
 s+=R(890,420,30,1200,'#7A8A86')+line([[890,420],[890,1620]],4,INK)+line([[920,420],[920,1620]],4,INK)+[560,900,1240].map(y=>R(882,y,46,18,'#5A6A66')).join('');
 s+=path('M-400,300 Q300,420 1500,330','none','#151320',5)+path('M-400,340 Q400,470 1500,380','none','#151320',4)+kite(1020,360,.9);
 // street: lamp, road, cycle, dog
 s+=line([[60,1640],[60,760]],22,INK)+line([[60,1640],[60,760]],12,'#4A4A56')+path('M60,760 q0,-60 90,-60','none',INK,22)+path('M60,760 q0,-60 90,-60','none','#4A4A56',12)+path('M120,690 h100 l24,40 h-148Z','#3A3440',INK,8)+ell(170,736,52,14,'#FFD890')+path('M118,740 L222,740 L420,1640 L-80,1640Z','#FFC870','',0,'opacity=".14"')+glow('c2sl',170,740,520,'#FFB04E',.55);
 s+=R(-400,1620,1900,60,'#6A6A70')+line([[-400,1620],[1500,1620]],6,INK)+LG('c2rd',[[0,'#34343E'],[1,'#1C1C26']])+R(-400,1680,1900,700,'url(#c2rd)')+[0,1,2,3].map(i=>R(-200+i*420,1900,220,22,'#E9E2C8','opacity=".5"')).join('');
 s+=(o.cycle===0?'':cycle(300,1560,.82))+dog(760,1620,.8,t);
 return s}

// ---------- 2. BEDROOM: window wall, bed, side table
function bedroom(t,o={}){const wo=o.win??1;let s=wallTeal('c2bw');
 s+=peel(960,160,.9)+zeroBulb(560,40,t,'c2zb');
 // tubelight over window
 s+=RR(180,296,400,26,10,'#F2F0EA',INK,6)+RR(210,300,340,16,8,o.tube?'#FFFFFF':'#DCE6E4');
 // window
 const wx=380,wy=650;s+=path(`M${wx-230},${wy-300} L${wx+230},${wy-300}`,'none','#8A6A4A',10)+RR(wx-200,wy-250,400,500,8,WOODD,INK,12);
 s+=LG('c2ws',[[0,'#15224A'],[1,'#324C86']])+R(wx-176,wy-226,352,452,'url(#c2ws)')+ell(wx+90,wy-120,40,40,'#F6ECCA')+glow('c2wm',wx+90,wy-120,200,'#CFE0F4',.4)
   +[[-120,-160],[-40,-190],[30,-80],[-140,-40],[120,-20]].map(p=>ell(wx+p[0],wy+p[1],3,3,'#EAF0FF')).join('')
   +[[-176,60,90,200],[-80,110,70,150],[10,30,110,230],[130,90,50,170]].map(p=>R(wx+p[0],wy+p[1],p[2],p[3],'#1A1838')+[0,1,2].map(i=>R(wx+p[0]+12+i*26,wy+p[1]+20,12,16,i%2?'#FFD08A':'#3A3560','opacity=".8"')).join('')).join('');
 s+=[-120,-60,0,60,120].map(q=>line([[wx+q,wy-226],[wx+q,wy+226]],7,'#2A2A30')).join('')+line([[wx-176,wy-70],[wx+176,wy-70]],7,'#2A2A30')+path(`M${wx-176},${wy-150} Q${wx},${wy-240} ${wx+176},${wy-150}`,'none','#2A2A30',7);
 if(wo)s+=[-1,1].map(q=>path(`M${wx+q*176},${wy-226} L${wx+q*250},${wy-240} L${wx+q*250},${wy+240} L${wx+q*176},${wy+226}Z`,WOOD,INK,9)).join('');
 else s+=[-1,1].map(q=>path(`M${wx},${wy-226} L${wx+q*176},${wy-226} L${wx+q*176},${wy+226} L${wx},${wy+226}Z`,WOOD,INK,8)+[.05,.55].map(v=>RR(wx+(q>0?16:-160),wy-210+v*420,144,170,4,'#8A5A3A','#4E2E1E',5)).join('')).join('');
 // floral curtains
 const cur=(x,dir)=>{let c='';for(let i=0;i<4;i++){const fx=x+dir*i*34,sw=5*Math.sin(t*1.2+i);c+=path(`M${fx},${wy-300} Q${fx+dir*18+sw},${wy} ${fx+sw*.5},${wy+300} L${fx+dir*34+sw*.5},${wy+300} Q${fx+dir*18+sw},${wy} ${fx+dir*34},${wy-300}Z`,i%2?'#E97A8E':'#F29AA8',INK,5)}
  for(let j=0;j<6;j++)c+=ell(x+dir*(20+(j%2)*60),wy-240+j*100,13,13,'#FFE08A',INK,3)+ell(x+dir*(20+(j%2)*60),wy-240+j*100,5,5,'#C8323C');return c};
 s+=cur(wx-250,1)+cur(wx+250,-1);
 s+=RR(wx-220,wy+250,440,30,4,'#C9C2B4',INK,8);
 // mirror with bindis + calendar + switchboard with Good Knight
 s+=`<g transform="translate(110,930)">${ell(0,0,64,80,WOOD,INK,8)}${ell(0,0,52,68,'#BFE0E6')}${line([[-20,-40],[10,-50]],6,'#FFFFFF','opacity=".6"')}${[[-14,10],[0,18],[14,10],[-6,30]].map(p=>ell(p[0],p[1],5,5,'#C8323C')).join('')}</g>`;
 s+=`<g transform="translate(860,470)">${line([[0,-130],[0,-104]],5,'#5A4A44')}${RR(-100,-104,200,250,4,'#F4EAD8',INK,7)}${R(-92,-96,184,110,'#6AA6D8')}${path('M-92,14 L-40,-50 L0,-10 L40,-66 L92,14Z','#F2F0EA')}${path('M-92,14 L-50,-30 L-10,14Z','#4F8A5E')}${TX(0,44,'JANUARY 2027',22,'#7A3B34',{ls:1})}${[60,84,108,132].map(v=>line([[-84,v],[84,v]],2,'#C9B8A4')).join('')}${[-60,-20,20,60].map(u=>line([[u,52],[u,138]],2,'#C9B8A4')).join('')}</g>`;
 s+=`<g transform="translate(580,930)">${RR(-56,-70,112,140,6,'#ECE4D4',INK,6)}${[-24,0,24].map(q=>RR(q-9,-52,18,34,3,'#D4C8B4',INK,3)).join('')}${RR(-40,4,80,52,8,'#F2F0EA',INK,5)}${ell(0,30,8,8,`${Math.sin(t*4)>0?'#FF8A30':'#FFB060'}`)}${glow('c2gk',580,960,60,'#FF8A30',.5)}${path('M-30,70 q-20,80 -60,110','none',INK,4)}</g>`;
 s+=dado(1120,180);
 // bed
 s+=`<g>${path('M640,1060 Q640,880 800,870 L1100,870 Q1170,870 1170,960 L1170,1060Z',WOODD,INK,10)}${path('M670,1050 Q680,920 810,910 L1090,910 Q1140,912 1140,980 L1140,1050Z',WOOD,INK,5)}${path('M720,980 q180,-80 360,0','none','#A8744E',6)}`
   +`${RR(600,1040,600,110,14,'#FFF6EC',INK,9)}${[[660,1080],[760,1110],[860,1072],[960,1106],[1060,1078],[1150,1110]].map(p=>ell(p[0],p[1],22,18,'#D84A5A',INK,3)+ell(p[0]+26,p[1]+4,10,6,'#4F9A5E')).join('')}`
   +`${RR(700,990,200,70,26,'#F2F0EA',INK,7)}${RR(900,1010,260,70,18,'#8E2A36',INK,7)}${[930,980,1030,1080,1130].map(x=>line([[x,1014],[x,1076]],3,'#C9A24A','opacity=".8"')).join('')}`
   +`${R(600,1150,600,130,'#F2E8DA')}${line([[600,1150],[1200,1150]],6,INK)}${[640,1160].map(x=>R(x-14,1280,28,60,WOODD)).join('')}</g>`;
 // side table with alarm, glass, spectacle case, strip
 s+=`<g>${RR(470,1110,170,20,4,'#A8744E',INK,6)}${R(486,1130,138,170,WOOD)}${line([[486,1130],[486,1300]],5,INK)}${line([[624,1130],[624,1300]],5,INK)}${RR(500,1160,110,60,4,'#8A5A3A',INK,4)}${ell(555,1190,8,8,GOLD)}</g>`+alarm(520,1060,.7,o.hh??2,o.mm??0)+`<g>${path('M588,1110 L584,1044 L620,1044 L616,1110Z','#D9D3DC',INK,5)}${R(586,1060,32,10,'#BFE0E6','opacity=".7"')}${RR(462,1094,60,18,8,'#7A3B34',INK,4)}</g>`;
 s+=redFloor(1300,t,{vx:540})+path('M120,1380 L460,1380 L500,1520 L80,1520Z','#C9A46A',INK,6)+[0,1,2,3,4].map(i=>line([[120+i*4,1396+i*26],[460+i*8,1396+i*26]],4,'#8A6A3A','opacity=".7"')).join('')+chappal(700,1330,8,.7)+chappal(770,1338,-6,.7);
 return s}

// ---------- 3. DOOR WALL: door, almirah, clock, shoe rack, meter board
function doorwall(t,o={}){let s=wallTeal('c2dw',-400,1300,1)+peel(120,280,.8)+zeroBulb(700,40,t,'c2dzb');
 s+=`<g transform="translate(560,230)">${RR(-130,-70,260,140,6,'#5A5A62',INK,7)}${RR(-110,-50,100,100,4,'#E8E0D0',INK,4)}${ell(-60,0,30,30,'#F2F0EA',INK,3)}${line([[-60,0],[-44,-14]],3,INK)}${[30,70,100].map(x=>RR(x-12,-40,24,60,4,'#2A2A30',INK,3)).join('')}${path('M-130,70 q-40,60 -20,200 M0,70 q10,80 -30,220 M120,70 q30,60 60,180','none',INK,4)}</g>`;
 s+=wallClock(870,300,74,o.hh??2,o.mm??0);
 s+=[[200,480,'#C9B79A'],[330,500,'#B8A48A']].map(p=>`<g transform="translate(${p[0]},${p[1]})">${RR(-54,-68,108,136,4,'#5A3424',INK,7)}${RR(-42,-56,84,112,2,p[2],INK,4)}${ell(0,-14,22,26,'#7E6A60')}${path('M-34,50 Q0,0 34,50Z','#7E6A60')}</g>`).join('');
 // door
 s+=RR(110,620,420,680,6,WOODD,INK,12)+[0,1].map(i=>[.06,.38,.7].map(v=>RR(130+i*200,640+v*640,180,180,4,WOOD,INK,5)+RR(146+i*200,656+v*640,148,148,3,'none','#A8744E',3)).join('')).join('')+line([[320,620],[320,1300]],7,INK);
 s+=RR(300,900,70,22,6,GOLD,INK,5)+ell(290,960,10,10,GOLD,INK,4)+ell(350,960,10,10,GOLD,INK,4)+RR(140,600,360,30,4,'#F29AA8',INK,5)+[...Array(9)].map((_,i)=>path(`M${160+i*40},630 l-14,40 l28,0Z`,i%2?'#F2B630':'#4F9A5E',INK,3)).join('');  // toran
 // almirah
 s+=`<g>${RR(640,470,340,830,10,'#7E9A92',INK,12)}${line([[810,480],[810,1290]],6,INK)}${RR(656,500,138,760,6,'#8FAAA2','#5E7A72',4)}${RR(826,500,138,760,6,'#8FAAA2','#5E7A72',4)}${RR(836,520,118,380,6,'#CFE8EE',INK,4)}${line([[850,560],[880,520]],8,'#FFFFFF','opacity=".6"')}${RR(792,820,36,80,8,'#C9C2CC',INK,5)}${ell(810,880,7,7,INK)}${line([[810,880],[830,910]],5,GOLD)}</g>`
   +RR(660,380,200,92,8,'#8E2A36',INK,7)+RR(690,400,140,20,4,'#C9A24A')+RR(870,410,110,62,4,'#C9A46A',INK,6)+line([[870,440],[980,440]],3,'#8A6A3A');
 // shoe rack + umbrella + jhola between door and almirah
 s+=`<g>${RR(540,1180,96,120,4,WOOD,INK,6)}${line([[540,1240],[636,1240]],5,INK)}</g>`+chappal(570,1232,0,.5)+chappal(610,1292,0,.5)+`<g>${line([[560,700],[620,700]],6,'#5A4A44')}${path('M570,704 q-10,160 10,240 q10,20 20,0','none','#1E1E26',10)}${path('M600,704 q30,10 24,110 q-6,60 -40,70 q-30,-10 -24,-80Z','#C98A4E',INK,6)}${line([[590,720],[610,800]],3,'#8A5A30')}</g>`;
 s+=dado(1300,0)+redFloor(1300,t,{vx:560});
 return s}

// ---------- 4. CEILING: low angle looking up at the fan
function ceiling(t,o={}){let s=LG('c2cl',[[0,'#EDE8DA'],[1,'#CFE3DA']])+R(-400,-400,1900,1000,'url(#c2cl)');
 s+=path('M-400,600 L1500,600 L1500,2300 L-400,2300Z',TEAL[1]);
 s+=path('M760,560 L1500,420 L1500,2300 L760,2300Z',TEAL[2])+path('M-400,420 L760,560 L760,2300 L-400,2300Z',TEAL[0]);
 s+=path('M-400,420 L760,560 L1500,420','none','#F2EEE2',26)+path('M-400,420 L760,560 L1500,420','none',INK,6)+line([[760,560],[760,2300]],6,INK,'opacity=".6"');
 s+=[...Array(9)].map((_,i)=>{const x=-300+i*140;return line([[x,436+ (760-x)*.12*(x<760?1:-1)*0],[x*1.0+(x-760)*.35,2300]],3,'#2E6A5E','opacity=".3"')}).join('');
 s+=cobweb(760,560,1,-1)+cobweb(760,560,.8,1)+lizard(1010,980,-14,1.1,t)+wallClock(250,940,78,o.hh??2,o.mm??0)+`<g transform="translate(1180,700) rotate(-8)">${RR(-220,-18,440,36,12,'#F2F0EA',INK,6)}${RR(-196,-10,392,20,8,o.tube?'#FFFFFF':'#DCE6E4')}</g>`;
 s+=ell(540,-40,520,120,'#FFF6E6','',0,0,'opacity=".35"');
 return s}

// ---------- 5. KITCHEN: tiles, platform, stove, utensils, old fridge
function kitchen2(t,o={}){const br=o.broken||0;let s=wallTeal('c2kw',-400,760);
 s+=R(-400,760,1900,540,'#F0D890');for(let x=-400;x<1500;x+=70)s+=line([[x,760],[x,1300]],3,'#B89A58');for(let y=760;y<1300;y+=70)s+=line([[-400,y],[1500,y]],3,'#B89A58');
 s+=R(-400,760,1900,34,'#3A6FB0')+line([[-400,760],[1500,760]],5,INK)+line([[-400,794],[1500,794]],3,INK);
 s+=`<g transform="translate(330,520)">${RR(-150,-130,300,260,6,WOODD,INK,10)}${R(-130,-110,260,220,'#1C2A52')}${[-60,0,60].map(q=>line([[q,-110],[q,110]],6,'#2A2A30')).join('')}${ell(80,-60,20,20,'#F6ECCA')}</g>`;
 s+=`<g transform="translate(110,300)">${ell(0,0,62,62,'#8A8490',INK,7)}<g transform="rotate(${br?0:t*300})">${[0,120,240].map(a=>`<g transform="rotate(${a})">${path('M0,-8 L46,-16 L46,16 L0,8Z','#C9C2CC',INK,4)}</g>`).join('')}</g>${ell(0,0,10,10,INK)}</g>`;
 s+=`<g>${line([[440,300],[700,300]],8,'#9A94A0')}${[470,520,570,620,670].map((x,i)=>ell(x,340,i%2?26:34,i%2?26:34,'#C9C2CC',INK,5)+ell(x,340,i%2?14:20,i%2?14:20,'#E8E4EA')).join('')}${line([[440,420],[700,420]],8,'#9A94A0')}${[470,530,590,650].map(x=>path(`M${x-18},424 L${x+18},424 L${x+14},484 L${x-14},484Z`,'#D9D3DC',INK,4)).join('')}</g>`;
 s+=`<g transform="translate(700,560)">${line([[0,-130],[0,-104]],5,'#5A4A44')}${RR(-80,-104,160,190,4,'#F4EAD8',INK,6)}${R(-74,-98,148,40,'#C8323C')}${TX(0,-70,'JAN',26,'#FFF1DC',{ls:2})}${[...Array(20)].map((_,i)=>TX(-56+(i%5)*28,-34+Math.floor(i/5)*30,String(i+1),16,i===7?'#C8323C':'#5A4A44',{ls:0,ff:'Open Sans',fw:700})).join('')}${ell(-56+2*28,-34+30-6,16,14,'none','#C8323C',3)}</g>`;
 s+=`<g>${R(-400,1150,1060,40,'#1E1E26')}${line([[-400,1150],[660,1150]],6,INK)}${R(-400,1190,1060,240,'#3A2218')}${[-300,-60,180,420].map(x=>RR(x,1206,220,210,4,'#5A3020',INK,5)+ell(x+200,1300,7,7,GOLD)).join('')}</g>`;
 s+=`<g>${RR(80,1100,260,50,8,'#2A2A30',INK,7)}${[140,280].map(x=>ell(x,1100,44,12,'#3A3A46',INK,4)).join('')}${path('M200,1100 L200,1010 Q200,980 240,980 L320,980 Q350,980 350,1010 L350,1100Z','#C9C2CC',INK,7)}${RR(236,958,80,26,8,'#2A2A30',INK,5)}${line([[350,1030],[420,1020]],12,INK)}${path('M-60,1100 Q-60,1020 20,1020 Q80,1020 80,1100Z','#D9D3DC',INK,6)}${line([[-40,1026],[-70,990]],8,INK)}</g>`;
 // fridge
 const fx=870,fy=1400;s+=`<g transform="translate(${fx},${fy})">${contact(0,6,190,22)}${RR(-170,-740,340,740,30,'#9CCFE0',INK,12)}${line([[-170,-520],[170,-520]],7,INK)}${RR(120,-700,20,150,8,'#C9C2CC',INK,5)}${RR(120,-480,20,200,8,'#C9C2CC',INK,5)}${RR(-60,-760,120,24,6,'#B8B0A4',INK,5)}`
   +`${[[-110,-640,'#E4572E'],[-60,-600,'#3FA0FF'],[-120,-440,'#F2B630'],[-40,-380,'#4F9A5E']].map(p=>RR(p[0],p[1],40,30,6,p[2],INK,4)).join('')}${RR(-10,-470,110,140,4,'#FFFFFF',INK,5)}${path('M10,-360 l20,-60 l20,40 l20,-50 l20,70','none','#3FA0FF',5)}${ell(50,-440,14,14,'#F2B630')}`
   +`${RR(-150,-860,200,110,8,'#8A8490',INK,8)}${ell(-20,-810,10,10,br?'#FF3A3A':'#3FFF7A',INK,3)}${RR(-130,-840,70,14,3,'#5A5660')}${[80,130].map(x=>RR(x-14,-880,28,130,8,'#9FD8E8',INK,5)).join('')}`
   +(br?`${path('M170,-500 L230,-470 L230,-40 L170,-10Z','#2A2A34',INK,8)}${ell(0,16,240,26,'#9FC8E8','',0,0,'opacity=".55"')}${[[-80,10],[60,22],[180,14]].map(p=>ell(p[0],p[1],14,7,'#BFE0F0')).join('')}${[0,1,2,3].map(i=>{const ph=(t*.55+i*.25)%1;return path(`M${-60+i*40},${-880-ph*120} q${14*Math.sin(t*3+i)},-34 0,-68`,'none','#E8F0F4',8,`opacity="${(.5*(1-ph)).toFixed(2)}"`)}).join('')}${[0,1].map(i=>{const ph=(t*1.4+i*.5)%1;return ell(150,-40+ph*60,6,9,'#9FC8E8')}).join('')}`:'')+`</g>`;
 for(let j=0;j<10;j++)for(let i=0;i<18;i++)s+=R(-400+i*110,1300+j*110,110,110,(i+j)%2?'#E8CFA0':'#B4553F');
 s+=line([[-400,1300],[1500,1300]],6,INK);
 return s}

// ---------- over-the-shoulder back of Dadi's head (foreground, blurred by the shot)
const dadiBack=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})">${path('M-260,520 Q-250,300 -120,260 L120,260 Q250,300 260,520Z','#F0DFBC',INK,12)}${line([[-200,330],[160,500]],26,'#8E2A36')}${ell(0,60,200,220,'#F2E4C4',INK,12)}${path('M-200,60 Q-190,-160 0,-162 Q190,-160 200,60','none','#8E2A36',22)}${ell(0,60,150,160,'#DAD4DE','',0)}${[-80,-30,20,70].map(q=>line([[q,-60],[q*1.3,180]],5,'#A8A0AE')).join('')}</g>`;
