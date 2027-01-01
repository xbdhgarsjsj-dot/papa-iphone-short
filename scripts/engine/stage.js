// stage.js: moods, drawing helpers, camera, captions, frame wrapper.
const MOOD={
 amber:{vig:'#241532',tint:'#FFE2B8',tintA:.10,v1:.36,v2:.76,top:.40,floor:.62,ray:'#FFE9B8',rayA:.10,gate:'warm'},
 home:{vig:'#241532',tint:'#FFE2B8',tintA:.10,v1:.44,v2:.86,top:.42,floor:.66,ray:'#FFE9B8',rayA:.10,gate:'warm'},
 gully:{vig:'#0C0F26',tint:'#C9CEDA',tintA:.16,v1:.34,v2:.76,top:.34,floor:.62,ray:'#FFDDA8',rayA:.09,gate:'dusk'},
 roof:{vig:'#1A1736',tint:'#E6D3DC',tintA:.14,v1:.32,v2:.74,top:.34,floor:.62,ray:'#FFD9B0',rayA:.09,gate:'dusk'},
 night:{vig:'#0F1028',tint:'#AEBBDD',tintA:.24,v1:.34,v2:.76,top:.32,floor:.64,ray:'#CFE0F4',rayA:.09,gate:'dusk'}};
const R=(x,y,w,h,f,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${x2}/>`;
const RR=(x,y,w,h,r,f,s,sw,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s||'none'}" stroke-width="${sw||0}" ${x2}/>`;
const TX=(x,y,s,fs,f,o='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${o.ff||'Anton'}" font-weight="${o.fw||400}" font-size="${fs}" fill="${f}" letter-spacing="${o.ls??2}" ${o.x||''}>${s}</text>`;
const LG=(id,a,x='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="${id}" ${x}>${a.map(([o,c,p])=>`<stop offset="${o}" stop-color="${c}" ${p!=null?`stop-opacity="${p}"`:''}/>`).join('')}</linearGradient>`;
const RG=(id,x,y,r,a)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${a.map(([o,c,p])=>`<stop offset="${o}" stop-color="${c}" ${p!=null?`stop-opacity="${p}"`:''}/>`).join('')}</radialGradient>`;
const glow=(id,x,y,r,c='#FFC061',a=.6)=>RG(id,x,y,r,[[0,c,a],[1,c,0]])+`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
const bg=(s,{k=1,x=540,y=900,dx=0,dy=0,b=0}={})=>`<g ${b?`filter="url(#bl${b})"`:''}><g transform="translate(${x+dx} ${y+dy}) scale(${k}) translate(${-x} ${-y})">${s}</g></g>`;
const bulbs=(t,y,sag,n=12,id='bb')=>line([...Array(25)].map((_,i)=>[i*48-40,y+sag*Math.sin(Math.PI*i/24)]),5,'#4A2A34')+[0,1].map(i=>`<radialGradient id="${id}${i}"><stop offset="0" stop-color="${['#FFC061','#F0785A'][i]}" stop-opacity=".55"/><stop offset="1" stop-color="${['#FFC061','#F0785A'][i]}" stop-opacity="0"/></radialGradient>`).join('')+[...Array(n)].map((_,i)=>{const x=i*(1130/n)+10,yy=y+sag*Math.sin(Math.PI*(x+40)/1152)+18,c=i%3==1?'#F0785A':'#FFE9B0',k=.75+.25*Math.sin(t*3+i*1.7);return `<circle cx="${x}" cy="${yy}" r="58" fill="url(#${id}${i%3==1?1:0})" opacity="${k.toFixed(2)}" style="mix-blend-mode:screen"/>${ell(x,yy,12,17,c)}`}).join('');
// --- goods
const tiles=(y,c1,c2,c3,ink='#4A1F3C')=>LG('fl_',[[0,c1],[.5,c2],[1,c3]])+R(-400,y,1900,1100,'url(#fl_)')+[62,162,310].map(d=>line([[-300,y+d],[1400,y+d]],5,ink)).join('')+[-120,110,340,570,800,1030].map(x=>line([[x,y],[540+(x-540)*1.75,y+870]],5,ink)).join('');
const bricks=(x0,y0,w,h,c,ln,n=1)=>{let o=R(x0,y0,w,h,c);const bh=58,bw=140;for(let r=0;r*bh<h;r++){o+=line([[x0,y0+r*bh],[x0+w,y0+r*bh]],3,ln,'opacity=".6"');for(let q=0;q*bw<w+bw;q++){const X=x0+q*bw+(r%2?bw/2:0);if(X<x0+w)o+=line([[X,y0+r*bh],[X,y0+Math.min(h,(r+1)*bh)]],3,ln,'opacity=".6"');if((r*7+q*5)%11===0&&X+bw<x0+w)o+=R(X+3,y0+r*bh+3,bw-6,bh-6,ln,'opacity=".28"')}}return o};
const city=(y,cols,lit='#FFD08A',seed=3)=>{const r=rnd(seed);let o='';cols.forEach((c,l)=>{let x=-150;while(x<1200){const w=90+r()*130,h=120+r()*220-l*40,yy=y-h+l*70;o+=R(x,yy,w+2,1200,c);for(let a=0;a<w-40;a+=44)for(let b=24;b<h-20;b+=56)if(r()>.5)o+=R(x+18+a,yy+b,20,28,r()>.35?lit:'#3A3560',`opacity="${(.4+r()*.5).toFixed(2)}"`);if(r()>.6)o+=R(x+w*.3,yy-34,w*.3,34,c);x+=w}});return o};
const lamp=(x,y,h,id)=>line([[x,y],[x,y-h]],20,INK)+line([[x,y],[x,y-h]],9,'#4C4560')+path(`M${x},${y-h} q0,-46 60,-46`,'none',INK,20)+path(`M${x},${y-h} q0,-46 60,-46`,'none','#4C4560',9)+path(`M${x+34},${y-h-52} h70 l22,40 h-114Z`,'#6A3634',INK,8)+ell(x+69,y-h-6,36,14,'#FFF3CF')+glow(id,x+69,y-h,430,'#FFC061',.55);
const defs=`<defs>${[3,5,7].map(b=>`<filter id="bl${b}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}<filter id="mb" x="-10%" y="-5%" width="120%" height="110%"><feGaussianBlur stdDeviation="9 0.4"/></filter></defs>`;
function wrap(t,world,m,cam={},over=''){const {z=1,cx=540,cy=700,dx=0,dy=0}=cam;return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" style="display:block;isolation:isolate">${defs}<g transform="translate(${cx+dx} ${cy+dy}) scale(${z}) translate(${-cx} ${-cy})">${world}</g>${rays(m.ray,m.rayA)}${dust(t)}${grade(m)}${over}</svg>`}
// CAPS = [[start,end,speaker,'text with *highlight* and | for a new line',style?]] is defined by the film. ENV = voice loudness per frame.
const cur=t=>CAPS.find(c=>t>=c[0]&&t<c[1]);
const talk=(s,t)=>{const c=cur(t);return c&&c[2]===s?ENV[Math.min(ENV.length-1,Math.floor(t*30+1))]:0};
const parse=s=>{let h=0;return s.split('|').map(l=>{const o=[];l.split(/(\*)/).forEach(q=>{if(q==='*')h=!h;else if(q.trim())o.push([q.trim(),h?1:0])});return o})};
function capt(t,m,pos='top',y){const c=cur(t);if(!c)return '';const L=parse(c[3]),st=c[4]||(m.gate==='warm'?'A':'B'),n=L.length,yy=y||(pos==='top'?(st==='P'?292:n>1?212:250):(st==='P'?1500:n>1?1446:1482));
 return (m.gate!=='warm'?scrim(pos==='top'?'top':'bot'):'')+caption(L,{style:st,y:yy,age:t-c[0],fs:st==='P'?(c[3].length>9?100:150):undefined})}
const punch=(t,t0,z,cx,cy)=>t<t0?{z:1,cx,cy}:{z,cx,cy};
const push=(t,t0,d,z,cx,cy)=>({z:camZ(t,t0,d,1,z),cx,cy});
const ring=(x,y,r,t,c='#FFE9B0')=>[-1,1].map(s=>[0,1].map(i=>path(`M${x+s*(r+i*26)},${y-22-i*10} q${s*18},${22+i*10} 0,${44+i*20}`,'none',INK,17)+path(`M${x+s*(r+i*26)},${y-22-i*10} q${s*18},${22+i*10} 0,${44+i*20}`,'none',c,8)).join('')).join('');
let SH=[];const add=(a,b,f)=>SH.push([a,b,f]);
const frame=t=>{const s=SH.find(q=>t>=q[0]&&t<q[1])||SH[SH.length-1];return s[2](t)};
