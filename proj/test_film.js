const CAPS=[[0,1,'D','Apni shaadi aao'],[1,2,'G','Card dikhao'],[2,3,'B','bolo bhai'],[3,4,'W','Ek ghanta late']];const T=x=>x;
const C=[DULHA,DULHA_N,GUARD,BUNTY,PAPA2,PHUPHA,DULHAN,SAAS,WT[0],WT[1],FAKE1,FAKE2];
const Q=(i,y,o={})=>t=>wrap(t,R(-400,-400,2000,2800,'#3A4468')+[0,1,2].map(k=>person(C[i],{id:'a'+k,D:330,x:200+k*340,y:640+0,yaw:[-1,0,1][k],ex:['stern','happy','shock'][k],...HANG,say:C[i].name},t)).join('')+[0,1].map(k=>person(C[i],{id:'b'+k,D:230,x:300+k*440,y:1400,yaw:[.4,-.4][k],ex:['greedy','sly'][k],R:am(.5,.8,'open',30),L:am(-.42,1.1)},t)).join(''),MOOD.gully);
C.forEach((c,i)=>add(i,i+1,Q(i)));
