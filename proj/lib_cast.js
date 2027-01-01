// Cast of the "Chor Mechanic" reel. New people, same rig and ratios. Built off the shared cast helpers.
// DADI — old grandmother, grey bun, spectacles, maroon saree with a grey pallu.
const DADI={...MUMMY,name:'DA',skin:'#EFD9BD',skinShade:'#D3A57E',rim:'#F0CFA0',brow:'#B6AEBA',
 hairBack:(D,f)=>path(pth(D,f,['M',[-.44,.06],'C',[-.62,.18],[-.64,.58],[-.42,.94],'Q',[-.33,1.06],[-.26,.9],'C',[-.4,.56],[-.34,.36],[-.22,.28],'Z']),'#8F8894',INK,D*.028)
   +ell(-.33*D*f,.98*D,.13*D,.11*D,'#837C8A',INK,D*.022)+GB(D,f,'#ACA4B0'),
 hairShadow:(D,f)=>path(pth(D,f,['M',[-.52,.02],'Q',[-.3,-.2],[0,-.34],'Q',[.32,-.2],[.52,0],'L',[.5,-.5],[-.5,-.5],'Z']),'#D6CDD6','',0,'opacity=".4"'),
 hair:(D,f)=>path(pth(D,f,['M',[0,-.4],'C',[-.2,-.32],[-.4,-.18],[-.45,.1],'Q',[-.56,.12],[-.56,-.08],'C',[-.6,-.42],[-.3,-.6],[0,-.59],'C',[.32,-.6],[.62,-.4],[.54,.06],'Q',[.5,.04],[.46,-.05],'C',[.4,-.2],[.2,-.32],[0,-.4],'Z']),'#C7C0CA',INK,D*.024)
   +line([[0,-.57*D],[0,-.4*D]],D*.018,'#9A93A0')
   +[[-.3,-.3],[.28,-.32]].map(p=>path(pth(D,f,['M',[p[0],p[1]],'Q',[p[0]*1.18,p[1]+.18],[p[0]*1.08,p[1]+.36]]),'none','#ABA3AF',D*.012)).join(''),
 over:(D,f)=>`<g>`+[-1,1].map(q=>ell((.015+q*.14)*D*f,-.005*D,.092*D,.078*D,'none',INK,D*.016)).join('')
   +line([[-.055*D*f,-.005*D],[.075*D*f,-.005*D]],D*.012,INK)
   +line([[.16*D*f,-.02*D],[.3*D*f,-.07*D]],D*.012,INK)
   +ell(0,-.29*D,.02*D,.02*D,'#B4353F')+`</g>`,
 body:(D,x,y)=>shirt(D,x,y,['#7A2732','#9A3541','#56202A'],{a:.2,b:.2,x:(a,b,H)=>
     path(`M${-a},0 L${-.02*D},0 L${a*.52},${.5*H} L${lerp(a,b,.62)},${.66*H} Z`,'#C7C0CA',INK,D*.016)
   +line([[-a*.9,.05*D],[b*.86,.62*H]],D*.02,'#B0A8B4','opacity=".7"')
   +[.72,.82,.92].map(q=>line([[-b,q*H],[b,q*H+.02*D]],D*.01,'#D6AEB6','opacity=".5"')).join('')
   +path(`M${-.08*D},0 Q0,${.09*D} ${.08*D},0`,'none','#D6AEB6',D*.02)})};

// CHOR — the night "thief" who is really a mechanic. Dark monkey cap, stubble, charcoal zip-up. Code CH.
const CHOR={...GUDDU_A,name:'CH',skin:'#EAD3B2',skinShade:'#CE9E74',rim:'#E7C38A',brow:'#241A24',freckles:0,sleeve:'#3A3340',over:undefined,
 hairBack:(D,f)=>path(pth(D,f,['M',[-.52,.12],'C',[-.66,-.34],[-.4,-.66],[0,-.66],'C',[.4,-.66],[.62,-.36],[.52,.1],'Z']),'#262030',INK,D*.03),
 hairShadow:(D,f)=>'',
 hair:(D,f)=>path(pth(D,f,['M',[-.5,-.02],'C',[-.58,-.34],[-.34,-.64],[0,-.64],'C',[.36,-.64],[.6,-.34],[.5,-.02],'Q',[.34,-.14],[0,-.16],'Q',[-.34,-.14],[-.5,-.02],'Z']),'#332C3A',INK,D*.026)
   +[-1,1].map(q=>path(pth(D,f,['M',[q*.5,-.04],'Q',[q*.57,.06],[q*.5,.17],'Q',[q*.4,.13],[q*.42,-.02],'Z']),'#2A2432',INK,D*.02)).join('')
   +path(pth(D,f,['M',[-.4,-.4],'Q',[0,-.58],[.38,-.42]]),'none','#4A4252',D*.014)
   +[[-.18,.12],[0,.14],[.18,.12]].map(p=>ell(p[0]*D*f,p[1]*D,.006*D,.006*D,'#9A8F78')).join(''),  // stubble dots
 body:(D,x,y)=>shirt(D,x,y,['#3A3340','#4A4252','#241F2A'],{a:.2,b:.15,x:(a,b,H)=>
     line([[0,.08*D],[0,H*.95]],D*.014,'#1E1826')
   +[.26,.44].map(q=>ell(.02*D,q*H,.014*D,.014*D,'#7A7284')).join('')
   +path(`M${-.14*D},${.3*H} h${.11*D} v${.13*D} h${-.11*D}Z`,'none','#1E1826',D*.011)
   +path(`M${.04*D},${.3*H} h${.11*D} v${.13*D} h${-.11*D}Z`,'none','#1E1826',D*.011)
   +[.56,.72,.86].map(q=>line([[-lerp(a,b,q)*.92,q*H],[lerp(a,b,q)*.92,q*H-.012*D]],D*.011,'#1C1624','opacity=".75"')).join('')
   +[-1,1].map(s=>line([[s*.06*D,.04*D],[s*.17*D,.2*H]],D*.01,'#1C1624','opacity=".6"')).join('')
   +collar(D,'#4A4252')})};

// BITTU — the little boy. Spiky dark hair, blue striped tee. Code BI.
const BITTU={...BETA,name:'BI',skin:'#F7E3C4',skinShade:'#E6B187',sleeve:'#3FA0FF',
 hair:(D,f)=>path(pth(D,f,['M',[-.42,.0],'Q',[-.5,-.12],[-.42,-.26],'L',[-.5,-.34],'L',[-.34,-.4],'L',[-.4,-.54],'L',[-.2,-.5],'L',[-.14,-.64],'L',[0,-.54],'L',[.14,-.66],'L',[.2,-.5],'L',[.38,-.56],'L',[.32,-.42],'L',[.5,-.34],'L',[.42,-.24],'Q',[.5,-.12],[.42,.0],'Q',[.2,-.16],[0,-.14],'Q',[-.2,-.16],[-.42,.0],'Z']),'#3A2A28',INK,D*.024)
   +path(pth(D,f,['M',[-.3,-.36],'Q',[0,-.5],[.3,-.38]]),'none','#6A4A40',D*.012),
 body:(D,x,y)=>shirt(D,x,y,['#3FA0FF','#5FB0FF','#1F6FD0'],{a:.2,b:.15,x:(a,b,H)=>
     [.18,.34,.5,.66].map(q=>line([[-lerp(a,b,q)*.95,q*H],[lerp(a,b,q)*.95,q*H]],D*.02,'#FFFFFF','opacity=".85"')).join('')
   +collar(D,'#5FB0FF')})};
