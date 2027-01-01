// Safe arm poses for this reel. Targets in D for a person facing RIGHT; each hand sits 0.4-0.66 D from its shoulder
// so elbows bend the natural way and no arm is clamped. Hand angle is left to the rig (follows the forearm) so wrists never look broken.
const PZ={
 down:{R:[.3,1.28],L:[-.3,1.28]},
 talk:{R:[.56,.92,'open'],L:[-.3,1.28]},
 explain:{R:[.56,.86,'open'],L:[-.56,.9,'open']},
 point:{R:[.74,.74,'point'],L:[-.3,1.28]},
 pointUp:{R:[.5,.36,'point'],L:[-.3,1.28]},
 pointDown:{R:[.62,1.12,'point'],L:[-.3,1.28]},
 scold:{R:[.62,.5,'point'],L:[-.28,1.14,'fist']},
 hip:{R:[.28,1.14,'fist'],L:[-.28,1.14,'fist']},
 shock:{R:[.56,.24,'open'],L:[-.56,.24,'open']},
 shrug:{R:[.6,.78,'open'],L:[-.6,.78,'open']},
 hold:{R:[.46,1.0,'fist'],L:[-.3,1.28]},
 holdUp:{R:[.52,.72,'fist'],L:[-.3,1.28]},
 holdHigh:{R:[.5,.44,'fist'],L:[-.3,1.28]},
 offer:{R:[.72,.88,'open'],L:[-.3,1.28]},
 give:{R:[.72,.82,'fist'],L:[-.3,1.28]},
 wave:{R:[.56,.3,'open'],L:[-.3,1.28]},
 fists:{R:[.4,1.02,'fist'],L:[-.4,1.02,'fist']},
 think:{R:[.42,.76,'relax'],L:[-.3,1.28]},
 reach:{R:[.56,.3,'open'],L:[-.56,.3,'open']}};
function PS(name,f=1,o={}){const a=PZ[name];if(!a)throw Error('no pose '+name);
 const q=(v,s,h)=>v?{to:[v[0]*s,v[1]],pose:v[2]||'relax',...(h?{hold:h}:{})}:undefined;
 return f>0?{R:q(a.R,1,o.hold),L:q(a.L,1,o.hold2)}:{R:q(a.L,-1,o.hold2),L:q(a.R,-1,o.hold)}}
// blend two poses over time (0..1) so gestures move instead of snapping
function PSB(n1,n2,k,f=1,o={}){const A=PS(n1,f,o),B=PS(n2,f,o),m=(a,b)=>!a?b:!b?a:{...(k<.5?a:b),to:[lerp(a.to[0],b.to[0],k),lerp(a.to[1],b.to[1],k)]};return {R:m(A.R,B.R),L:m(A.L,B.L)}}
