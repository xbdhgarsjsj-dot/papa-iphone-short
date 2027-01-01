// Cast of "Chor Mechanic" v2. Same rig and ratios, new faces and clothes.
// Face map on the rig (f = facing): near eye (-.09f, 0), far eye (.245f, 0), mouth (.094f, .285), ear (-.465f, .07). All in D.
const NOSE=(D,f,c='#B9805E')=>path(pth(D,f,['M',[.135,.05],'Q',[.2,.135],[.125,.165]]),'none',c,D*.016);
const ELL=(D,f,cx,cy,rx,ry)=>{const x=cx*D*f,y=cy*D,a=rx*D,b=ry*D;return `M${(x-a).toFixed(1)},${y.toFixed(1)} a${a.toFixed(1)},${b.toFixed(1)} 0 1,0 ${(2*a).toFixed(1)},0 a${a.toFixed(1)},${b.toFixed(1)} 0 1,0 ${(-2*a).toFixed(1)},0Z`};

// DADI — silver hair under a cream pallu over the head, big round brown glasses on the eyes, nose stud, wrinkles, cream saree with a maroon border.
const DADI={name:'DA',skin:'#F1D6B6',skinShade:'#D29F77',rim:'#F2CF9C',brow:'#B9B0BC',chin:'#B88A6E',lid:'#E2B58C',sleeve:'#8E2A36',w:[.4,.32],
 hairBack:(D,f)=>path(pth(D,f,['M',[.55,.08],'C',[.64,-.36],[.36,-.66],[0,-.66],'C',[-.38,-.66],[-.64,-.36],[-.6,.05],'Q',[-.64,.3],[-.5,.46],'L',[-.36,.42],'Q',[-.46,.2],[-.44,.02],'Z']),'#F2E4C4',INK,D*.024)
   +path(pth(D,f,['M',[-.58,.12],'Q',[-.6,.32],[-.48,.44]]),'none','#8E2A36',D*.03),
 hairShadow:(D,f)=>path(pth(D,f,['M',[-.52,.0],'Q',[-.3,-.2],[0,-.3],'Q',[.32,-.2],[.52,.0],'L',[.5,-.5],[-.5,-.5],'Z']),'#CFA382','',0,'opacity=".45"'),
 hair:(D,f)=>path(pth(D,f,['M',[-.5,.06],'C',[-.56,-.3],[-.32,-.52],[0,-.52],'C',[.32,-.52],[.56,-.3],[.5,.06],'Q',[.44,-.14],[.24,-.25],'Q',[.1,-.31],[.06,-.24],'Q',[0,-.31],[-.18,-.26],'Q',[-.42,-.17],[-.5,.06],'Z']),'#DAD4DE',INK,D*.022)
   +[[-.36,-.2,-.18,-.42],[-.2,-.26,-.04,-.46],[.2,-.27,.08,-.47],[.36,-.2,.22,-.42]].map(p=>line([[p[0]*D*f,p[1]*D],[p[2]*D*f,p[3]*D]],D*.01,'#A8A0AE')).join('')
   +path(pth(D,f,['M',[-.58,.14],'C',[-.64,-.38],[-.34,-.66],[0,-.66],'C',[.34,-.66],[.62,-.38],[.56,.06],'L',[.49,.04],'C',[.53,-.3],[.29,-.56],[0,-.56],'C',[-.29,-.56],[-.53,-.3],[-.5,.12],'Z']),'#F6EAD0',INK,D*.022)
   +path(pth(D,f,['M',[-.51,.1],'C',[-.55,-.3],[-.3,-.575],[0,-.575],'C',[.3,-.575],[.545,-.3],[.505,.04]]),'none','#8E2A36',D*.022)
   +[-.36,-.18,0,.18,.36].map(q=>ell(q*D*f,-.62*D+q*q*.55*D,.012*D,.012*D,'#C9A24A')).join(''),
 over:(D,f)=>`<g>`
   +NOSE(D,f)
   +path(pth(D,f,['M',[-.13,-.31],'Q',[.06,-.35],[.26,-.31]]),'none','#C49072',D*.01)+path(pth(D,f,['M',[-.08,-.36],'Q',[.06,-.39],[.2,-.36]]),'none','#C49072',D*.009)
   +[[.37,-.04,.43,-.08],[.38,.02,.45,.02],[.37,.08,.43,.12]].map(p=>line([[p[0]*D*f,p[1]*D],[p[2]*D*f,p[3]*D]],D*.009,'#C49072')).join('')
   +path(pth(D,f,['M',[-.02,.19],'Q',[-.06,.25],[-.02,.31]]),'none','#C49072',D*.01)
   +path(ELL(D,f,-.09,-.005,.15,.16),'#FFFFFF',INK,D*.02,'fill-opacity=".1"')+path(ELL(D,f,.245,0,.125,.14),'#FFFFFF',INK,D*.018,'fill-opacity=".1"')
   +path(ELL(D,f,-.09,-.005,.15,.16),'none','#7A4A2E',D*.009)+path(ELL(D,f,.245,0,.125,.14),'none','#7A4A2E',D*.008)
   +line([[.06*D*f,-.03*D],[.12*D*f,-.03*D]],D*.014,INK)+line([[-.24*D*f,-.02*D],[-.44*D*f,.03*D]],D*.013,INK)
   +line([[-.15*D*f,-.08*D],[-.08*D*f,-.1*D]],D*.012,'#FFFFFF','opacity=".7"')
   +ell(.17*D*f,.15*D,.016*D,.016*D,'#F2C94C',INK,D*.005)+ell(.0,-.27*D,.018*D,.018*D,'#B4353F')+`</g>`,
 body:(D,x,y)=>shirt(D,x,y,['#F7ECD4','#F0DFBC','#D6BF96'],{a:.21,b:.21,x:(a,b,H)=>
     path(`M${-a},0 L${-.03*D},0 L${a*.55},${.52*H} L${lerp(a,b,.62)},${.68*H} Z`,'#EFDDB8',INK,D*.016)
   +line([[-.03*D,.01*D],[a*.55,.52*H]],D*.03,'#8E2A36')+line([[-a*.96,.02*D],[lerp(a,b,.6)*.98,.66*H]],D*.022,'#8E2A36','opacity=".9"')
   +line([[-b,.9*H],[b,.9*H]],D*.05,'#8E2A36')+line([[-b,.84*H],[b,.84*H]],D*.012,'#C9A24A')
   +[[-.1,.3],[.06,.62],[-.12,.7],[.1,.78],[-.02,.46]].map(p=>ell(p[0]*D,p[1]*H,.016*D,.022*D,'#C06A3A')).join('')
   +path(`M${-.08*D},0 Q0,${.08*D} ${.08*D},0`,'none','#8E2A36',D*.022)})};

// CHOR — a cartoon burglar who is really a mechanic: black rib beanie, domino mask, thin moustache, stubble, striped tee, red checked gamchha, tool belt.
const CHOR={name:'CH',skin:'#E0B892',skinShade:'#BE8962',rim:'#E8C08A',brow:'#151015',chin:'#8E6A54',lid:'#D6A27A',sleeve:'#2A2430',stripe:'#D9D3DC',hand:'#F2DCC0',w:[.42,.3],
 hairBack:(D,f)=>GB(D,f,'#1C1418'),
 hairShadow:(D,f)=>path(pth(D,f,['M',[-.52,-.02],'L',[.52,-.02],[.5,-.5],[-.5,-.5],'Z']),'#A8785A','',0,'opacity=".5"'),
 hair:(D,f)=>[[-.49,.02],[-.5,.1]].map(p=>path(pth(D,f,['M',[p[0],p[1]-.08],'Q',[p[0]-.06,p[1]],[p[0]+.02,p[1]+.06]]),'#1C1418',INK,D*.012)).join('')
   +path(pth(D,f,['M',[-.5,-.1],'C',[-.56,-.44],[-.3,-.68],[0,-.68],'C',[.3,-.68],[.56,-.44],[.5,-.1],'Z']),'#2A2430',INK,D*.024)
   +path(pth(D,f,['M',[-.53,-.2],'Q',[0,-.27],[.53,-.2],'L',[.53,-.05],'Q',[0,-.13],[-.53,-.05],'Z']),'#3B3446',INK,D*.02)
   +[...Array(11)].map((_,i)=>{const u=-.46+i*.092;return line([[u*D*f,(-.2+.03*Math.abs(u))*D],[u*D*f,(-.08+.03*Math.abs(u))*D]],D*.008,'#1A1520')}).join('')
   +path(pth(D,f,['M',[-.3,-.5],'Q',[0,-.62],[.3,-.5]]),'none','#4E4660',D*.014),
 over:(D,f)=>`<g>`
   +`<path d="M${(-.5*D*f).toFixed(1)},${(-.1*D).toFixed(1)} Q${(.08*D*f).toFixed(1)},${(-.17*D).toFixed(1)} ${(.45*D*f).toFixed(1)},${(-.11*D).toFixed(1)} Q${(.5*D*f).toFixed(1)},${(.02*D).toFixed(1)} ${(.43*D*f).toFixed(1)},${(.12*D).toFixed(1)} Q${(.08*D*f).toFixed(1)},${(.18*D).toFixed(1)} ${(-.48*D*f).toFixed(1)},${(.1*D).toFixed(1)} Z ${ELL(D,f,-.09,-.005,.142,.152)} ${ELL(D,f,.245,0,.118,.13)}" fill="#141018" fill-rule="evenodd" stroke="${INK}" stroke-width="${(D*.018).toFixed(1)}"/>`
   +path(pth(D,f,['M',[-.48,-.02],'l',[-.13,-.08],'l',[.02,.12],'Z']),'#141018',INK,D*.012)+path(pth(D,f,['M',[-.48,.04],'l',[-.12,.1],'l',[.08,.02],'Z']),'#141018',INK,D*.012)
   +line([[-.3*D*f,-.08*D],[-.2*D*f,-.11*D]],D*.012,'#5A5068')
   +NOSE(D,f,'#9A6A4A')
   +path(pth(D,f,['M',[-.04,.232],'Q',[.09,.19],[.24,.228],'Q',[.09,.214],[-.04,.232],'Z']),'#1C1418',INK,D*.01)
   +ell(.31*D*f,.2*D,.014*D,.014*D,'#5A3A2A')+`</g>`,
 body:(D,x,y)=>shirt(D,x,y,['#2C2634','#3A3344','#201B28'],{a:.21,b:.16,x:(a,b,H)=>
     [.2,.34,.48,.62,.76].map(q=>line([[-lerp(a,b,q)*.96,q*H],[lerp(a,b,q)*.96,q*H]],D*.042,'#D9D3DC')).join('')
   +path(`M${-b*1.04},${.86*H} h${2*b*1.04} v${.09*H} h${-2*b*1.04}Z`,'#6A3E24',INK,D*.014)+RR(.02*D,.82*H,.09*D,.13*H,.01*D,'#8A5430',INK,D*.012)
   +line([[.07*D,.8*H],[.1*D,.64*H]],D*.026,'#A9A3AE')+ell(.1*D,.62*H,.024*D,.018*D,'none','#A9A3AE',D*.014)
   +path(`M${-.16*D},${-.02*D} Q0,${.13*D} ${.16*D},${-.02*D} L${.13*D},${.07*D} Q0,${.2*D} ${-.13*D},${.07*D}Z`,'#C8323C',INK,D*.016)
   +[-.08,0,.08].map(q=>line([[q*D,.0],[q*D,.13*D]],D*.01,'#FFF1E6','opacity=".8"')).join('')+line([[-.13*D,.07*D],[.13*D,.07*D]],D*.01,'#FFF1E6','opacity=".8"')
   +path(`M${.06*D},${.1*D} l${.05*D},${.24*D} l${-.07*D},${.02*D}Z`,'#C8323C',INK,D*.014)})};

// BITTU — little boy in a yellow star night-suit, cowlick, freckles, a plaster on his cheek.
const BITTU={name:'BI',skin:'#F8E2C2',skinShade:'#E6B288',rim:'#F5CA82',brow:'#5A3A26',freckles:1,sleeve:'#FFE49A',w:[.38,.28],
 hairBack:(D,f)=>GB(D,f,'#6A4230'),hairShadow:GSH,
 hair:(D,f)=>path(pth(D,f,['M',[-.47,.04],'Q',[-.56,-.14],[-.48,-.3],'C',[-.4,-.52],[-.14,-.62],[.08,-.6],'C',[.34,-.58],[.54,-.42],[.5,-.1],'Q',[.46,-.2],[.34,-.24],'Q',[.2,-.2],[.12,-.28],'Q',[-.06,-.18],[-.26,-.22],'Q',[-.4,-.14],[-.47,.04],'Z']),'#7A4A34',INK,D*.024)
   +path(pth(D,f,['M',[.02,-.58],'Q',[.0,-.8],[.16,-.84],'Q',[.08,-.72],[.14,-.6],'Z']),'#7A4A34',INK,D*.018)
   +path(pth(D,f,['M',[-.26,-.46],'Q',[0,-.56],[.24,-.5]]),'none','#B07A56',D*.016),
 over:(D,f)=>NOSE(D,f,'#C8906A')
   +`<g transform="translate(${(.33*D*f).toFixed(1)},${(.13*D).toFixed(1)}) rotate(${-20*f})">${RR(-.055*D,-.02*D,.11*D,.04*D,.01*D,'#F2C49A',INK,D*.008)}${RR(-.02*D,-.055*D,.04*D,.11*D,.01*D,'#F2C49A',INK,D*.008)}</g>`,
 body:(D,x,y)=>shirt(D,x,y,['#FFE9A6','#FFDF84','#E8B85A'],{a:.2,b:.16,x:(a,b,H)=>
     [[-.1,.2],[.08,.32],[-.06,.5],[.11,.62],[-.11,.76],[.04,.84]].map(p=>{const cx=p[0]*D,cy=p[1]*H,r=.03*D;return path(`M${cx},${cy-r} L${cx+r*.3},${cy-r*.3} L${cx+r},${cy} L${cx+r*.3},${cy+r*.3} L${cx},${cy+r} L${cx-r*.3},${cy+r*.3} L${cx-r},${cy} L${cx-r*.3},${cy-r*.3}Z`,'#3A5FB0','',0)}).join('')
   +line([[0,.1*D],[0,H*.95]],D*.01,'#C8943E')+[.24,.44,.64].map(q=>ell(.025*D,q*H,.016*D,.016*D,'#FFFFFF',INK,D*.006)).join('')
   +collar(D,'#FFE9A6')})};
