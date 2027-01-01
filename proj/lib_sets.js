// Sets and props of the "Chor Mechanic" reel: a night bedroom with a barred window and a ceiling fan.
// Kept in the project until the user locks them. Three depths, landmark = fan + window, warm amber lamp glow.

// --- ceiling fan. spin 0 = drooping still, 1 = spinning (blurred blades). t drives rotation.
function fan(cx,cy,t,o={}){const spin=o.spin||0,ang=spin?(t*680)%360:0,sag=spin?2:9,bl=3;
 let blades='';for(let i=0;i<bl;i++){blades+=`<g transform="rotate(${i*360/bl})">`
   +path(`M0,-12 L248,${-22-sag} Q282,${-6-sag} 252,14 L0,12Z`,spin?'#7E4E58':'#9A6570',INK,8)
   +line([[26,-2],[238,-14-sag]],4,'#C98A92','opacity=".5"')+`</g>`}
 return `<g transform="translate(${cx},${cy})">`
   +line([[0,-268],[0,-44]],16,INK)+line([[0,-268],[0,-44]],8,'#4A4560')
   +ell(0,-272,28,11,'#5A5268',INK,6)
   +ell(0,-40,42,24,'#6A4048',INK,9)
   +`<g transform="rotate(${ang})">`+blades+ell(0,-40,20,15,'#8A5560',INK,6)+`</g>`
   +(spin?ell(0,-16,150,150,'none','#FFF3DA',5,0,'opacity=".07"'):'')+`</g>`}

// --- barred window with moonlight. open 1 = shutters swung out.
function khidki(x,y,k=1,o={}){const op=o.open??0,mo=o.moon??1,id='rk'+Math.round(x)+Math.round(y);
 return `<g transform="translate(${x},${y}) scale(${k})">`
   +RR(-152,-192,304,384,6,'#7A4A52',INK,13)
   +R(-126,-166,252,332,'#1A284A')
   +(mo?ell(72,-88,44,44,'#F3E4C0')+glow(id,x+72*k,y-88*k,250*k,'#CFE0F4',.5):'')
   +[[-84,-122],[18,-58],[92,-140],[-40,-24],[56,-16],[-104,-40]].map(p=>ell(p[0],p[1],3,3,'#EAF0FF')).join('')
   +path('M-126,166 L126,166 L44,-24 L-44,-24Z','#9FB8E8','',0,'opacity=".12"')
   +[-42,42].map(q=>line([[q,-166],[q,166]],8,'#7A4A52')).join('')+line([[-126,0],[126,0]],8,'#7A4A52')
   +(op?[-1,1].map(s=>path(`M${s*126},-166 L${s*248},-150 L${s*248},150 L${s*126},166Z`,'#5A3A42',INK,9)+[.28,.6].map(q=>RR(s*140,-120+q*240,76,92,4,'#6A4650','#3A2630',5)).join('')).join(''):'')
   +RR(-152,190,304,26,4,'#5A3A42',INK,8)+`</g>`}

// --- wall clock, hands at hh:mm
const clock=(x,y,r,hh=2,mm=0)=>{const ha=(hh%12+mm/60)/12*2*Math.PI-Math.PI/2,ma=mm/60*2*Math.PI-Math.PI/2;
 return `<g transform="translate(${x},${y})">${ell(0,0,r,r,'#EDE3D6',INK,r*.09)}${ell(0,0,r*.84,r*.84,'#FBF4E8','#B8A88E',r*.03)}`
   +[...Array(12)].map((_,i)=>{const a=i/12*2*Math.PI;return line([[Math.cos(a)*r*.7,Math.sin(a)*r*.7],[Math.cos(a)*r*.78,Math.sin(a)*r*.78]],r*.05,'#5A4A44')}).join('')
   +line([[0,0],[Math.cos(ha)*r*.42,Math.sin(ha)*r*.42]],r*.09,INK)+line([[0,0],[Math.cos(ma)*r*.66,Math.sin(ma)*r*.66]],r*.06,INK)+ell(0,0,r*.08,r*.08,'#B4353F')+`</g>`};

// --- wall calendar (a paper pad with a red header)
const calen=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})">${line([[0,-96],[0,-70]],5,'#5A4A44')}${ell(0,-96,7,7,'#8A7A6E',INK,4)}${RR(-64,-70,128,170,4,'#F4EAD8',INK,8)}${R(-60,-66,120,44,'#B4353F')}${TX(0,-34,'2 AM',30,'#FFF1DC',{ls:2})}${[-6,20,46,72].map(v=>line([[-48,v],[48,v]],3,'#C9B8A4')).join('')}${TX(0,90,'MAY',26,'#8A5A4A',{ls:2})}</g>`;

// --- framed photo on the wall (generic family portrait silhouettes)
const frame_=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})">${RR(-80,-100,160,200,6,'#8E5A34',INK,10)}${RR(-62,-82,124,164,3,'#C9B79A',INK,5)}${ell(-26,-24,26,30,'#6E5A66','',0)}${ell(26,-18,24,28,'#7E6676','',0)}${path('M-58,80 Q-26,10 -2,80Z','#6E5A66','',0)}${path('M2,80 Q30,16 56,80Z','#7E6676','',0)}</g>`;

// --- switchboard with two switches and a glowing indicator
const board=(x,y,k=1,t=0)=>`<g transform="translate(${x},${y}) scale(${k})">${RR(-40,-58,80,116,6,'#E8DCC8',INK,7)}${[-16,16].map(q=>RR(q-11,-40,22,40,3,'#CFC2AC',INK,4)+R(q-7,-34,14,14,'#B8A88E')).join('')}${ell(0,36,7,7,'#E4572E',INK,3)}${ell(0,36,3,3,0.5+0.5*Math.sin(t*6)>0.5?'#FFD06A':'#8A3A1E')}</g>`;

// --- shelf with little bottles and a jar
const shelf=(x,y,w,k=1)=>{let o=`<g transform="translate(${x},${y}) scale(${k})">`+R(-w/2,0,w,14,'#7A4A30')+R(-w/2,14,w,8,'#5A3424');
 const items=[['#6FA596',34,54],['#D9774F',30,64],['#E9A83A',40,48],['#5F8FB0',28,60],['#B4353F',34,56]];let px=-w/2+40;
 items.forEach(([c,bw,bh])=>{o+=RR(px-bw/2,-bh,bw,bh,5,c,INK,5)+R(px-bw*.2,-bh-10,bw*.4,12,'#8A7A6E')+ell(px,-bh*.62,bw*.32,6,'#FFFFFF','',0,0,'opacity=".3"');px+=w/(items.length)-2});
 return o+`</g>`};

// --- wall peg with a hanging towel
const peg=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})">${line([[-20,0],[20,0]],8,'#5A4A44')}${[-14,14].map(q=>ell(q,4,5,5,'#8A7A6E',INK,3)).join('')}${path('M-26,6 Q-30,120 -14,150 Q0,120 14,150 Q30,120 26,6Z','#C98A5C',INK,7)}${[40,80,120].map(v=>line([[-24,v],[24,v-4]],3,'#A86A40','opacity=".6"')).join('')}</g>`;

// --- charpai (woven cot) seen from the side
const charpai=(x,y,k=1)=>{let o=`<g transform="translate(${x},${y}) scale(${k})">`;
 o+=[-150,150].map(q=>R(q-14,0,28,120,'#7A4A30')+R(q-20,114,40,20,'#5A3424')).join('');
 o+=RR(-168,-40,336,52,10,'#8A5A38',INK,10);
 for(let i=0;i<22;i++){const xx=-156+i*14.2;o+=line([[xx,-34],[xx,6]],4,'#C9A06E','opacity=".85"')}
 for(let j=0;j<4;j++){const yy=-30+j*12;o+=line([[-160,yy],[160,yy]],4,'#B88A56','opacity=".7"')}
 return o+path('M-150,-40 Q0,-70 150,-40 L150,-20 Q0,-46 -150,-20Z','#D9C3A2',INK,6)+`</g>`};  // a thin quilt bump

// --- wooden stool
const stool=(x,y,k=1)=>`<g transform="translate(${x},${y}) scale(${k})">${contact(0,2,90,16)}${RR(-80,-30,160,30,8,'#A86A40',INK,9)}${R(-80,-8,160,10,'#7A4A30')}${[-64,64].map(q=>line([[q,0],[q+ (q<0?-14:14),120]],20,INK)).join('')}${[-64,64].map(q=>line([[q,0],[q+(q<0?-14:14),120]],11,'#8A5A38')).join('')}${line([[-72,70],[72,70]],12,INK)}${line([[-72,70],[72,70]],6,'#8A5A38')}</g>`;

// --- fridge. broken 1 = a little steam and a floor puddle.
function fridge(x,y,k=1,t=0,o={}){const br=o.broken||0;let steam='';
 if(br){for(let i=0;i<4;i++){const ph=(t*.5+i*.27)%1,sx=-40+i*26,sy=-360-ph*90;steam+=path(`M${sx},${sy} q${14*Math.sin(t*3+i)},-30 0,-60`,'none','#CFE0F4',7,`opacity="${(0.4*(1-ph)).toFixed(2)}"`)}}
 return `<g transform="translate(${x},${y}) scale(${k})">${contact(0,6,150,20)}`
   +RR(-130,-460,260,460,14,'#E8E0D2',INK,12)
   +line([[-130,-150],[130,-150]],8,INK)
   +RR(-114,-444,228,280,8,'#F2ECE0','#CFC2AC',4)
   +RR(-114,-150,228,136,8,'#F2ECE0','#CFC2AC',4)
   +RR(96,-420,18,150,6,'#9A8A72',INK,5)+RR(96,-120,18,80,6,'#9A8A72',INK,5)
   +(br?steam+ell(0,14,150,20,'#9FB8E8','',0,0,'opacity=".4"')+[[-60,6],[40,10]].map(p=>ell(p[0],p[1],10,6,'#9FB8E8','',0)).join(''):'')
   +ell(-40,-360,40,10,'#E4572E','',0,0,'opacity=".3"')+`</g>`};

// --- hand props
const pechkas=(k=1,r=0)=>`<g transform="rotate(${r}) scale(${k})">${RR(-16,-70,32,70,10,'#E4572E',INK,7)}${[-40,-24].map(v=>line([[-16,v],[16,v]],3,'#B83A1E')).join('')}${line([[0,0],[0,86]],11,INK)}${line([[0,0],[0,86]],6,'#C9C2CC')}${path('M-7,86 L7,86 L3,100 L-3,100Z',INK,INK,2)}</g>`;
const torch=(k=1,r=0,on=1)=>`<g transform="rotate(${r}) scale(${k})">${on?path('M44,-16 L150,-64 L150,64 L44,16Z','#FFE9A6','',0,'opacity=".5"'):''}${RR(-70,-22,120,44,10,'#2F6F7A',INK,9)}${RR(44,-26,16,52,6,'#C9C2CC',INK,6)}${ell(52,0,10,20,on?'#FFF3CF':'#9AA0A6',INK,5)}${R(-40,-22,10,44,'#1F4A52')}</g>`;
const notes=(k=1,r=0)=>`<g transform="rotate(${r}) scale(${k})">${[-8,8].map((q,i)=>`<g transform="translate(${q},${i*4}) rotate(${q*.8})">${RR(-80,-40,160,80,6,'#B7D6C0',INK,6)}${ell(-44,0,20,26,'#8FB89A','#5A8A66',3)}${TX(44,14,'100',30,'#3A6A48',{ls:1})}${RR(-70,-30,140,60,3,'none','#6A9A76',2)}</g>`).join('')}</g>`;

// --- curtain (parda) for the "behind the curtain" POV
const parda=(x,y,w,h,t=0)=>{let o=`<g transform="translate(${x},${y})">`+R(x-20,-10,w+40,18,'#5A3A42');
 const folds=7,fw=w/folds;for(let i=0;i<folds;i++){const fx=i*fw,sw=6*Math.sin(t*1.5+i);o+=path(`M${fx+sw},8 Q${fx+fw*.5+sw},${h*.5} ${fx+sw*.6},${h} L${fx+fw+sw*.6},${h} Q${fx+fw*.5+sw},${h*.5} ${fx+fw+sw},8Z`,i%2?'#8A3A44':'#7A3440',INK,6)}
 return o+`</g>`};

// --- THE ROOM. a warm lamp-lit bedroom at night with one moonlit window. o.fridge shows the fridge; o.lamp moves the lamp glow.
function room(t,o={}){const id='rm';
 return LG('rw',[[0,'#7E5E58'],[.5,'#6A4E50'],[1,'#533E44']])+R(-400,-400,1900,1300,'url(#rw)')
   +R(-400,-400,1900,2320,'#FFD9A0','opacity=".07"')
   // wall texture: a wallpaper grid + a picture rail + a dado line (keeps edge density up everywhere)
   +[...Array(31)].map((_,i)=>line([[-360+i*62,-200],[-360+i*62,1250]],3,'#382A32','opacity=".58"')).join('')
   +[...Array(17)].map((_,i)=>line([[-400,-180+i*84],[1500,-180+i*84]],3,'#3C2E36','opacity=".46"')).join('')
   +[...Array(30)].map((_,i)=>ell(-380+i*64,150,8,8,'none','#5A4048',3,0,'opacity=".5"')).join('')  // picture-rail dots
   +line([[-400,190],[1500,190]],5,'#8A6862','opacity=".6"')
   +line([[-400,760],[1500,760]],6,'#9A7872','opacity=".75"')+line([[-400,772],[1500,772]],4,'#382A32','opacity=".7"')
   +[[160,120,260],[980,80,300],[520,60,180]].map(p=>path(`M${p[0]},${p[1]} l18,${p[2]*.4} l-12,${p[2]*.3} l16,${p[2]*.3}`,'none','#3A2C3A',5,'opacity=".55"')).join('')
   // a colourful framed poster (adds saturation) and a little corner plant
   +`<g transform="translate(1180,300)">${RR(-86,-110,172,220,8,'#2F6F7A',INK,10)}${RR(-70,-92,140,150,4,'#FFE0A0',INK,5)}${ell(0,-30,40,40,'#E4572E','',0)}${path('M-60,58 Q0,-10 60,58Z','#1F8E54','',0)}${RR(-70,66,140,30,3,'#B4353F',INK,4)}</g>`
   +tulsi(90,1230,.62)
   // mid wall band + skirting
   +R(-400,560,1900,30,'#8A6A66')+line([[-400,560],[1500,560]],6,INK,'opacity=".6"')
   +R(-400,1250,1900,200,'#3A2C34','opacity=".5"')+line([[-400,1250],[1500,1250]],5,'#2C2230')
   // back-wall window with moonlight (landmark)
   +khidki(300,360,1.0,{open:o.winopen||0})
   // mid-ground wall dressing (the detail the user asked for)
   +shelf(820,470,320,1.0)+calen(690,210,1.0)+clock(980,230,60,2,0)+frame_(540,300,.9)+board(150,620,1.0,t)+peg(1010,470,1.0)
   +(o.fridge?fridge(980,1180,1.0,t,{broken:o.fridge===2?1:0}):'')
   // warm floor + a colourful durrie in the foreground (saturation + edges across the lower frame)
   +tiles(1290,'#8A6A6A','#6E505A','#4E3848','#3A2838')
   +path('M220,1360 L860,1360 L1110,1640 L-30,1640Z','#7A2730',INK,7)
   +[...Array(6)].map((_,i)=>{const u=i/5.5,y=1378+i*42;return line([[lerp(220,-30,u),y],[lerp(860,1110,u),y]],9,['#E4572E','#F2B630','#2F8A78','#3FA0FF','#FFF1DC','#E4572E'][i],'opacity=".85"')}).join('')
   +path('M220,1360 L860,1360 L1110,1640 L-30,1640Z','none',INK,7)
   // hurricane lamp glow — the room is lit warm even at 2am
   +glow(id+'g',o.lamp?o.lamp[0]:540,o.lamp?o.lamp[1]:1120,660,'#FFC061',.58)}
