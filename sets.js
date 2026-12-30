// The places in the film. Used by the page to draw them and by the baker to light them.
(function(G){
const K=G.Kit,{T,S,RX,RY,RZ,M,H,box,plate,cyl,lathe,tube,surf,sphere,capsule,ringPts,rnd,reseed,mix,smooth,clamp,curve,norm,sub,add,cross,pt,dir}=K;
const hex=c=>typeof c==="string"?[1,3,5].map(i=>Math.pow(parseInt(c.slice(i,i+2),16)/255,2.2)):c;
// kinds of surface, drawn in detail by the shader
const KIND={plain:0,marble:1,wood:2,cloth:3,asphalt:4,plaster:5,water:6,city:7,car:8,velvet:9,screen:10,sign:11,land:12,tree:13,stone:14,glass:15,skin:16,leather:17};
function Builder(bodies){
  const s={p:[],n:[],c:[],m:[],g:[],f:[],ix:[]},glass={p:[],n:[],c:[],m:[],ix:[]},prox={p:[],n:[],c:[],m:[],g:[],f:[],ix:[]},people=[];
  function put(o,geo,mat,m,fl){const b=o.p.length/3,c=hex(mat.c),mx=Math.max(...c,1e-4),e=mat.e||0,em=e?1:0,det=m?m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]):1;let nmx=null;if(m){const A=[m[0],m[1],m[2]],C=[m[4],m[5],m[6]],D=[m[8],m[9],m[10]];nmx=[cross(C,D),cross(D,A),cross(A,C)]}
    for(let i=0;i<geo.p.length;i+=3){const P=[geo.p[i],geo.p[i+1],geo.p[i+2]],N=[geo.n[i],geo.n[i+1],geo.n[i+2]];o.p.push(...(m?pt(m,P):P));if(nmx){const q=norm([0,1,2].map(k=>nmx[0][k]*N[0]+nmx[1][k]*N[1]+nmx[2][k]*N[2]));o.n.push(...(det<0?q.map(v=>-v):q))}else o.n.push(...N);const cc=geo.c?[geo.c[i],geo.c[i+1],geo.c[i+2]]:c;o.c.push(cc[0],cc[1],cc[2],e);o.m.push(geo.k?geo.k[i/3]:mat.r??.6,mat.m||0,geo.kd?geo.kd[i/3]:mat.k||0,mat.s||0);if(o.g){o.g.push(mat.g||0);o.f.push(fl||0)}}
    for(const i of geo.ix)o.ix.push(b+i)}
  const B={s,glass,prox,people,mv:{},mover(n){const m={p:[],n:[],c:[],m:[],ix:[]};B.mv[n]={s:m};return(g,mat,x)=>put(m,g,mat,x)},add:(geo,mat,m,fl)=>put(s,geo,mat,m,fl||mat.f||0),pane:(geo,m,c="#ffffff",r=.02)=>put(glass,geo,{c,r,k:KIND.glass},m),proxy:(geo,mat,m)=>put(prox,geo,mat,m,0),
    // a posed person who does not walk: baked into the set. o:{who,root,pose,suit}
    person(o){const b=bodies[o.who],bones=K.pose(b.h,o.pose,o.root),q=K.skin(b,bones),n=b.mt.length;q.c=[];q.k=[];q.kd=[];for(let i=0;i<n;i++){const x=SUIT[o.who][b.mt[i]]||SUIT[o.who][1];q.c.push(...hex(x.c));q.k.push(x.r);q.kd.push(x.k||0)}if(B.cast)put(prox,q,{c:"#ffffff"},null,0);people.push({who:o.who,bones,at:K.pt(o.root,[0,1,0]),feet:["L","R"].map(s=>K.pt(bones[s==="L"?11:14],[K.J(b.h)["an"+s][0],0,.04]))});const k=b.h/1.7;if(B.cast)put(prox,sphere(8,12),{c:[.03,.012,.012]},M(bones[2],T(0,1.6*k,-.012),S(.1*k,.125*k,.115*k)),0);if(B.cast&&b.f)put(prox,sphere(6,10),{c:[.03,.012,.012]},M(bones[2],T(0,1.49*k,-.055),S(.1*k,.09*k,.05*k)),0)}};
  return B}
const HER={3:{c:"#b07c5b",r:.56,k:16},6:{c:"#120b0a",r:.7,k:16}},HIM={3:{c:"#a9744f",r:.5,k:16},6:{c:"#17100d",r:.8,k:16}},SUIT={
 gown:{...HER,8:{c:"#efe3d0",r:.34,k:21},1:{c:"#efe3d0",r:.34,k:21},4:{c:"#d9c3a0",r:.25,k:0}},
 suit:{...HER,1:{c:"#7b7774",r:.7,k:3},2:{c:"#76726f",r:.7,k:3},4:{c:"#1a1414",r:.14},5:{c:"#f2efe9",r:.6,k:22}},
 coat:{...HER,1:{c:"#8a6844",r:.85,k:3},7:{c:"#6f5233",r:.8,k:3},2:{c:"#15151a",r:.8,k:22},4:{c:"#14100f",r:.18}},
 knit:{...HER,1:{c:"#a8957e",r:.95,k:18},2:{c:"#6f655c",r:.95,k:22},4:{c:"#d9cdbb",r:.95,k:22}},
 alpine:{...HER,1:{c:"#d9d2c8",r:1,k:20},2:{c:"#4c6688",r:.9,k:19},4:{c:"#7a4a26",r:.55,k:17}},
 satin:{...HER,8:{c:"#5c0a19",r:.30,k:21},1:{c:"#5c0a19",r:.30,k:21},4:{c:"#1c0c0c",r:.14}},
 himknit:{...HIM,1:{c:"#5d6b62",r:.95,k:22},2:{c:"#8f8371",r:.9,k:22},4:{c:"#c9c2b6",r:.95,k:22}},
 himsuit:{...HIM,1:{c:"#26304a",r:.75,k:3},2:{c:"#222b42",r:.75,k:3},4:{c:"#1b120d",r:.2},5:{c:"#f4f2ee",r:.6,k:22}}};
/* ---- things ---- */
const PET=(()=>{ // one rose head, petals wrapped in a spiral
  const g={p:[],n:[],ix:[],c:[]};reseed(31);for(let i=0;i<26;i++){const t=i/25,a=i*2.399,R=.006+.036*Math.pow(t,.9),h=.052-.016*t*t,op=.1+1.05*Math.pow(t,1.7),w=1.25-.25*t,s=surf(7,6,(u,v)=>{const x=(u-.5)*2,ed=1-.28*Math.pow(Math.abs(x),3)*v,aa=a+x*w*(1-.12*v),rr=R*(.35+.65*Math.sqrt(v))+Math.pow(v,2.4)*op*.026-.005*(1-x*x)*v*t,y=h*v*ed+.004*Math.sin(x*4+i)*v-Math.pow(v,5)*.011*t;return[Math.cos(aa)*rr,y,Math.sin(aa)*rr]}),b=g.p.length/3;g.p.push(...s.p);g.n.push(...s.n);for(let k=0;k<s.p.length/3;k++){const d=.55+.45*t;g.c.push(.30*d,.006*d,.018*d)}s.ix.forEach(k=>g.ix.push(k+b))}return g})();
function roses(B,x,y,z,n,sc=1){reseed(n*7+3);B.add(lathe([[0,0],[.05,0],[.062,.01],[.058,.1],[.048,.2],[.052,.235],[.049,.235],[.044,.2],[.05,.02],[0,.02]],30),{c:"#0c0d10",r:.12},M(T(x,y,z),S(sc)));for(let i=0;i<n;i++){const a=i*2.4,r=.115*Math.sqrt((i+.4)/n),hy=.37-r*.75+rnd()*.03,tx=Math.cos(a)*r,tz=Math.sin(a)*r,m=M(T(x,y,z),S(sc));B.add(tube([[tx*.15,.18,tz*.15],[tx*.6,.28,tz*.6],[tx,hy,tz]],.0028,6),{c:"#2c4427",r:.6},m);B.add(PET,{c:"#8d1024",r:.62,k:9},M(m,T(tx,hy-.006,tz),RZ(-tx*3.4),RX(tz*3.4),RY(i),S(.92+rnd()*.25)));if(i%2)for(const q of[-1,1]){const lf=surf(5,6,(u,v)=>{const w=Math.sin(Math.PI*Math.pow(v,.8))*.017*(u-.5)*2;return[w,v*.055,Math.abs(w)*.5-v*v*.02]});B.add(lf,{c:"#27401f",r:.45},M(m,T(tx*.8,.27,tz*.8),RY(a+q),RX(1.0)))}}}
function skyline(B,o){reseed(o.seed);const C=["#20242e","#262a33","#1b2029","#2c2d33","#23262c"];for(let i=0;i<o.n;i++){const d=mix(o.near,o.far,Math.pow(rnd(),.75)),a=mix(o.a0,o.a1,rnd()),x=Math.sin(a)*d,z=-Math.cos(a)*d,w=mix(14,34,rnd()),dp=mix(14,34,rnd()),h=mix(o.lo,o.hi,Math.pow(rnd(),2.2))*(1-.25*(d-o.near)/(o.far-o.near)),ry=o.ry??(Math.floor(rnd()*3)*.35-.35),st=Math.floor(rnd()*4)/4+.05;if(o.skip&&o.skip(x,z))continue;const m=M(T(x,o.base,z),RY(ry)),mt={c:C[i%5],r:.25,k:KIND.city,s:st,f:1};B.add(box(w,h,dp,0,1e3),mt,M(m,T(0,h/2,0)));if(rnd()>.45){const k=.5+rnd()*.3,hh=h*(.12+rnd()*.16);B.add(box(w*k,hh,dp*k,0,1e3),mt,M(m,T(0,h+hh/2,0)))}if(rnd()>.82)B.add(cyl(.35,h*.16,.1,6,0),{c:"#15171c",f:1,k:0},M(m,T(0,h,0)))}
  B.add(plate(4000,4000,4000),{c:"#0c0e14",k:KIND.city,s:2,f:1},T(0,o.base,0))}

/* ---- the car, front towards -z ---- */
const cr=(P,u)=>{const n=P.length-1,x=clamp(u)*n,i=Math.min(n-1,Math.floor(x)),t=x-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n,i+2)];return[0,1].map(k=>.5*((2*b[k])+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t))};
function car(B,col){
  const W=curve([[-2.33,.52],[-2.29,.70],[-2.2,.80],[-2.0,.86],[-1.6,.895],[-.9,.905],[.4,.900],[1.3,.900],[1.8,.876],[2.1,.80],[2.25,.70],[2.34,.48]]),TT=curve([[-2.33,.80],[-2.30,.90],[-2.24,.985],[-2.16,1.015],[-2.0,1.012],[-1.6,.99],[-1,.955],[0,.935],[.8,.945],[1.1,.925],[1.7,.83],[2.1,.72],[2.28,.62],[2.34,.52]]),BB=curve([[-2.33,.46],[-2.27,.33],[-2.1,.255],[-1.7,.215],[0,.18],[1.9,.19],[2.25,.24],[2.34,.36]]),SS=curve([[-2.33,.74],[-2.2,.85],[-1.7,.872],[-.6,.838],[.4,.805],[1.4,.765],[2.1,.66],[2.34,.46]]);
  const P={c:col,r:.055,k:8},zz=u=>{const a=2*u-1;return 2.335*Math.sin(a*Math.PI/2*.965)/Math.sin(Math.PI/2*.965)};
  B.add(surf(190,104,(u,v)=>{const z=zz(u),w=W(z),t=TT(z),b=BB(z),s=Math.min(SS(z),t-.045),sg=v<.5?-1:1,q=1-Math.abs(v-.5)*2,h=s-b,pt2=[[0,b],[.5*w,b],[.86*w,b+.01],[.965*w,b+.07],[.992*w,b+h*.34],[.985*w,b+h*.66],[.995*w,s-.03],[1.0*w,s],[.962*w,s+(t-s)*.55],[.80*w,t-.006],[.45*w,t+.008],[0,t+.016]],e=cr(pt2,1-q);return[sg*-1*e[0]*(v<.5?1:1),e[1],-z]}),{...P,s:0});
  const RF=curve([[-2.02, 1.0], [-1.7, 1.125], [-1.3, 1.272], [-0.9, 1.375], [-0.5, 1.412], [-0.1, 1.398], [0.25, 1.325], [0.6, 1.175], [0.92, 1.02], [1.14, 0.925]]),WB=curve([[-2.02, 0.58], [-1.4, 0.72], [-0.7, 0.785], [0.3, 0.775], [0.9, 0.7], [1.14, 0.6]]);
  B.add(surf(130,56,(u,v)=>{const z=mix(-2.02,1.14,u),t=RF(z),w=WB(z),b=.9,h=Math.max(.01,t-b),k=smooth(.05,.42,h),wt=w*mix(.93,.735,k),sg=v<.5?1:-1,q=Math.abs(v-.5)*2,e=cr([[0,t+.014*k],[wt*.55,t+.006*k],[wt*.88,t-.014*k],[wt,t-.05*k],[mix(wt,w,.5)+.010,b+h*.46],[w,b]],q);return[sg*e[0],e[1],-z]}),{...P,s:.5});
  const DK={c:"#08090a",r:.6},RIM={c:"#8d9097",r:.36,m:1},TY={c:"#0c0c0d",r:.78};for(const s of[-1,1])for(const z of[1.365,-1.365]){const m=M(T(s*.80,.33,-z),RZ(-s*H));B.add(lathe([[.24,-.10],[.305,-.105],[.325,-.085],[.330,-.03],[.330,.05],[.325,.085],[.300,.105],[.248,.100]],56),TY,m);B.add(lathe([[0,-.02],[.24,-.02],[.246,.092],[.238,.100],[.230,.09],[.226,.0]],56),RIM,m);B.add(cyl(.036,.03,.03,20),RIM,M(m,T(0,.045,0)));for(let i=0;i<10;i++)B.add(box(.205,.022,.024+.0*i,.006,.08),RIM,M(m,RY(i*Math.PI/5+(i%2?.12:-.12)),T(.132,.058,0),RZ(.10)));B.add(cyl(.16,.012,.16,36),{c:"#3a3b3e",r:.4,m:1},M(m,T(0,-.005,0)));B.add(lathe([[.10,-.24],[.385,-.24],[.385,.03]],36),DK,m)}
  for(const s of[-1,1]){B.add(sphere(12,18),{...P,s:.75},M(T(s*.965,1.0,-.70),S(.105,.068,.055)));B.add(box(.10,.02,.05,.008,.1),DK,T(s*.87,.965,-.72));for(const z of[.42,-.62])B.add(box(.018,.022,.19,.008,.1),{c:"#bfc3c8",r:.15,m:1},T(s*(.905-.006),.775,-z+.0))}
  B.add(box(1.5,.12,3.9,.02,.4),DK,T(0,.2,0));B.add(tube([[0,1.42,.62],[0,1.45,.70],[0,1.425,.80]],.018,8),{...P,s:.75});
  // seats and wheel, just visible through the glass
  for(const x of[-.36,.36]){B.add(box(.44,.62,.12,.05,.2),{c:"#b9a285",r:.6},M(T(x,.92,.28),RX(-.2)));B.add(box(.24,.16,.08,.03,.1),{c:"#b9a285",r:.6},T(x,1.2,.36))}
}
const slab=(B,w,h,d,mat,x,y,z,r=.006,st=.25)=>B.add(box(w,h,d,r,st),mat,T(x,y,z));
function armchair(B,x,z,a,mat){const m=M(T(x,0,z),RY(a));B.add(box(.78,.2,.76,.075,.12),mat,M(m,T(0,.36,.02)));B.add(surf(26,12,(u,v)=>{const t=(u-.5)*3.7,r=.43+.05*v,y=.27+v*(.52-.0*Math.cos(t))-.16*Math.pow(Math.abs(u-.5)*2,3)*v;return[Math.sin(t)*r*1.02,y,-Math.cos(t)*r*.98+.02]}),mat,m);B.add(surf(26,12,(u,v)=>{const t=(u-.5)*3.7,r=.36+.035*v,y=.27+v*.52-.16*Math.pow(Math.abs(u-.5)*2,3)*v;return[Math.sin(t)*r*1.02,y,-Math.cos(t)*r*.98+.02]},1),mat,m);const top=[];for(let i=0;i<=26;i++){const u=i/26,t=(u-.5)*3.7,r=.4375;top.push([Math.sin(t)*r*1.02,.79-.16*Math.pow(Math.abs(u-.5)*2,3),-Math.cos(t)*r*.98+.02])}B.add(tube(top,.0445,10),mat,m);B.add(cyl(.3,.03,.3,32),{c:"#b08d57",r:.25,m:1},M(m,T(0,.0,0)));B.add(cyl(.05,.25,.05,16),{c:"#b08d57",r:.25,m:1},M(m,T(0,.02,0)))}
const BR={c:"#b8905a",r:.24,m:1},BK={c:"#101114",r:.35},WAL={c:"#7a5136",r:.42,k:2,s:1},WARM=[1,.72,.43],LED=[1,.8,.56];
const {vn}=K;
const SETS={

/* ---------- her car ---------- */
road:{breeze:0.006,cast:["coat"],build(B){
  B.add(plate(30,34,.16),{c:"#1b1c1f",r:.3,k:4},T(0,0,-3));B.add(plate(80,80,2.2),{c:"#141518",r:.4,k:4},T(0,-.012,-4));
  car(B,"#0a5a41");
  // canopy with long, soft lights: what the paint reflects
  slab(B,11,.28,15,{c:"#24252a",r:.5},0,4.25,-1.5,.02,.3);for(const x of[-2.9,-.95,.95,2.9])slab(B,.11,.03,12.5,{c:[1,.90,.76],e:20},x,4.10,-1.5,0,.5);for(const x of[-5.2,5.2])for(const z of[4.6,-7.2])slab(B,.26,4.2,.26,{c:"#24252a",r:.4},x,2.1,z,.01,.3);
  // the house: warm glass front on the right
  slab(B,.2,4.3,15,{c:"#a07a55",r:.5,k:2,s:.5},9.4,2.15,-1.5,.01,.25);B.add(plate(4,15,.3),{c:"#cfc4b2",r:.5},T(7.4,.03,-1.5));slab(B,4.2,.05,15,{c:"#efe6d6",r:.9},7.4,4.08,-1.5,0,.4);for(let i=0;i<6;i++){slab(B,.07,4.1,.1,BK,5.4,2.05,5.8-i*2.9,.004,.4);if(i<5)B.pane(box(.012,4.1,2.8,0,9),T(5.4,2.05,4.35-i*2.9))}slab(B,3.6,.03,.05,{c:WARM,e:26},7.4,4.02,2.6,0,.4);slab(B,3.6,.03,.05,{c:WARM,e:26},7.4,4.02,-4.6,0,.4);slab(B,.03,.03,14,{c:WARM,e:16},9.25,3.98,-1.5,0,.4);
  armchair(B,7.6,-2.4,-1.2,{c:"#d7cbb8",r:.85,k:9});armchair(B,7.4,-.4,-1.9,{c:"#d7cbb8",r:.85,k:9});B.add(cyl(.3,.03),{c:"#e6e0d6",r:.2,k:14,s:1},T(7.1,.42,-1.4));B.add(cyl(.02,.42),BR,T(7.1,0,-1.4));roses(B,7.1,.45,-1.4,9,.9);
  // low planted wall at the edge, with a line of light
  slab(B,10.4,.55,.7,{c:"#3a3a3d",r:.55,k:5},0,.275,-9.4,.01,.15);slab(B,10.2,.02,.03,{c:WARM,e:18},0,.05,-9.03,0,.3);reseed(5);for(let i=0;i<70;i++){const x=-5+i*.145,h=.5+rnd()*.5;for(let j=0;j<5;j++)B.add(tube([[x,.55,-9.4+(rnd()-.5)*.4],[x+(rnd()-.5)*.1,.55+h*.6,-9.4+(rnd()-.5)*.4],[x+(rnd()-.5)*.35,.55+h,-9.4+(rnd()-.5)*.6]],.006,4,.2),{c:"#4c5a35",r:.7})}
  skyline(B,{seed:9,n:190,near:150,far:900,a0:-1.1,a1:1.1,base:-95,lo:60,hi:230});
  },sky:{zen:"#101c47",mid:"#3c4482",hor:"#d9846a",gnd:"#0d0e14",k:.62,sun:[-.3,.05,-1],sunc:[0,0,0],cir:.5},mirror:0,ripple:.25,box:[[-14,0,-14],[9.3,4.1,12]],eye0:[-1.9,1.1,.6],probes:[[-2.9,1.2,3.6],[-2.2,1.2,2],[-1.6,1.2,.6]],ex:1.5,bloom:.34,
  lights:[{p:[-1.0,4.0,3],c:[5,4.5,3.8]},{p:[-1.0,4.0,-3],c:[6,5.4,4.6]},{p:[6.8,2.6,0],c:[9,6.3,3.6]},{p:[-4.4,2.8,5.4],c:[3,3,3.4]}],
  walk:{who:"coat",path(p){const u=clamp(p*1.02);return{p:[mix(-3.05,-1.5,smooth(0,1.15,u)*1.02),0,mix(3.7,.75,u)],yaw:Math.PI-mix(.55,.15,smooth(.5,1,u)),dist:u*3.35}}},
  cam:p=>({e:[mix(-4.6,-3.25,p),mix(.80,1.45,smooth(0,1,p)),mix(7.0,3.75,smooth(0,1,p))],t:[mix(-.1,-.55,p),mix(1.0,1.08,p),mix(-1.2,-1.0,p)],f:.66,focus:mix(4.1,3.4,p),ap:.012}),camP:p=>({e:[mix(-3.3,-2.9,p),mix(.8,1.45,p),mix(8.4,7.2,p)],t:[mix(-.4,-.45,p),mix(1.0,1.0,p),0],f:.80,focus:mix(7.6,6.6,p),ap:.012})},
/* ---------- dinner and a film, the two of us ---------- */
home:{cast:["knit", "himknit"],two:1,build(B){
  const LIN={c:"#dccfbb",r:.92,k:9},OAK={c:"#8c6443",r:.4,k:2,s:.5};
  B.add(plate(5.8,7,.06),{c:"#8a6344",r:.38,k:2,s:.5},T(0,0,.4));B.add(plate(5.8,2.8,.07),{c:"#b8a690",r:.92,k:5},M(T(0,1.4,-3.1),RX(H)));B.add(plate(7,2.8,.08),{c:"#b8a690",r:.92,k:5},M(T(-2.9,1.4,.4),RY(H),RX(H)));B.add(plate(7,2.8,.12),{c:"#b8a690",r:.92,k:5},M(T(2.9,1.4,.4),RY(-H),RX(H)));B.add(plate(5.8,7,.12),{c:"#d9cfc0",r:.95,k:5},M(T(0,2.8,.4),RX(Math.PI)));B.add(plate(5.8,2.8,.2),{c:"#b8a690",r:.92},M(T(0,1.4,3.9),RX(-H)));
  // the film, thrown on the wall
  slab(B,2.98,1.42,.02,{c:"#0b0b0c",r:.6},0,1.62,-3.07,.004,.4);B.add(plate(2.9,1.34,.34),{c:[1,.60,.44],e:1.05,g:1,k:10},M(T(0,1.62,-3.055),RX(H)));
  slab(B,3.4,.34,.42,OAK,0,.36,-2.82,.012,.12);slab(B,3.2,.02,.02,{c:WARM,e:30},0,.17,-2.84,0,.3);
  // sofa, seen from behind
  slab(B,2.5,.30,1.0,LIN,0,.28,.98,.08,.09);slab(B,2.5,.46,.22,LIN,0,.47,1.42,.10,.08);for(const s of[-1,1])slab(B,.22,.44,1.02,LIN,s*1.26,.38,.98,.10,.09);for(const s of[-1,1]){slab(B,1.12,.18,.80,LIN,s*.575,.50,.86,.075,.07);B.add(box(1.08,.36,.18,.085,.08),LIN,M(T(s*.575,.66,1.24),RX(.14)))}for(const x of[-1.15,1.15])for(const z of[.6,1.36])B.add(cyl(.018,.14),BR,T(x,0,z));
  // burgundy throw over the back, cushions
  B.add(surf(26,40,(u,v)=>{const x=.66+u*.5,s=v*1.15,w=.008*Math.sin(u*17)+.012*Math.sin(u*7+v*3);let y,z;if(s<.42){z=1.545+w;y=.26+s}else if(s<.68){const a=(s-.42)/.26*Math.PI;z=1.42+.125*Math.cos(a)+w;y=.68+.035*Math.sin(a)}else{z=1.295-w;y=.68-(s-.68)*.2}return[x,y,z]},1),{c:"#5a1a26",r:.95,k:9});B.add(box(.46,.46,.15,.07,.07),{c:"#5a1a26",r:.9,k:9},M(T(-1.0,.80,1.02),RY(.4),RX(-.25)));
  {const a=M(T(-.25,.09,.90),RY(Math.PI+.02)),b=M(T(.25,.06,.92),RY(Math.PI-.03)),h=1.66,g=1.8;let p=K.POSE.sit({lean:.10,head:.24,turn:.05});p=K.reach(h,p,a,"L",[-.14,.62,.50]);p=K.reach(h,p,a,"R",[-.34,.62,.48]);let q=K.POSE.sit({lean:-.03,head:-.12,turn:-.05});q=K.reach(g,q,b,"R",[-.40,.90,1.27],-.10);q=K.reach(g,q,b,"L",[.36,.66,.46]);B.person({who:"knit",root:a,pose:p});B.person({who:"himknit",root:b,pose:q})}
  // the table, laid for two
  slab(B,1.5,.05,.78,OAK,0,.42,-.42,.02,.05);for(const x of[-.66,.66])for(const z of[-.72,-.12])B.add(cyl(.016,.40,.022,14),BK,T(x,0,z));
  const CH={c:"#ece6dc",r:.22},GLS={c:"#8c9296",r:.05};for(const s of[-1,1]){B.add(lathe([[0,.006],[.085,.006],[.128,.02],[.132,.024],[.128,.026],[.085,.012],[0,.012]],40),CH,T(s*.36,.445,-.26));reseed(3+s);for(let i=0;i<30;i++){const a=rnd()*6.3,r=.012+rnd()*.045,pts=[];for(let j=0;j<10;j++){const q=a+j*.55;pts.push([s*.36+Math.cos(q)*r*(1+.15*Math.sin(j)),.462+.035*(1-r/.06)*Math.sin(j*.35)+i*.0006,-.26+Math.sin(q)*r])}B.add(tube(pts,.0026,5),{c:"#e0b060",r:.35})}for(let i=0;i<5;i++)B.add(sphere(6,8),{c:i%2?"#9c1f16":"#2f5a24",r:.3},M(T(s*.36+Math.cos(i*1.3)*.035,.49,-.26+Math.sin(i*1.3)*.03),S(.012,.009,.012)));
    B.add(lathe([[0,0],[.034,0],[.006,.006],[.0045,.09],[.03,.115],[.041,.15],[.036,.205],[.0345,.205],[.039,.15],[.028,.118],[0,.105]],28),GLS,T(s*.36+.2,.445,-.46));B.add(lathe([[0,.108],[.027,.118],[.0375,.148],[.0375,.15],[0,.15]],24),{c:"#3a0610",r:.06},T(s*.36+.2,.445,-.46));B.add(box(.012,.004,.19,.002,.1),{c:"#c9ccd2",r:.2,m:1},T(s*.36-.16,.447,-.26));B.add(box(.012,.004,.19,.002,.1),{c:"#c9ccd2",r:.2,m:1},T(s*.36+.155,.447,-.24))}
  for(const[x,z,h]of[[-.05,-.52,.17],[.06,-.42,.12],[.0,-.62,.22]]){B.add(cyl(.034,.012),BR,T(x,.445,z));B.add(cyl(.012,h,.011,18),{c:"#efe6d6",r:.5},T(x,.457,z));B.add(lathe([[0,0],[.0055,.007],[.0062,.014],[.004,.026],[0,.038]],12),{c:[1,.62,.25],e:40},T(x,.46+h,z))}roses(B,-.58,.445,-.55,7,.62);B.add(lathe([[0,0],[.07,0],[.12,.05],[.115,.052],[.066,.008],[0,.008]],30),{c:"#2b2d33",r:.3},T(.58,.445,-.56));for(let i=0;i<9;i++)B.add(sphere(7,9),{c:["#3e6a2a","#7a9c3a","#a32a1c"][i%3],r:.4},M(T(.58+Math.cos(i*2.4)*.05,.49,-.56+Math.sin(i*2.4)*.05),RY(i),S(.03,.016,.022)));
  // rug, lamp, shelves, plant, window
  B.add(box(3.3,.016,2.5,.006,.07),{c:"#a89a86",r:.98,k:9},T(0,.008,-.3));B.add(cyl(.15,.018),BR,T(-2.2,0,-.9));B.add(cyl(.011,1.5,.011,12),BR,T(-2.2,.01,-.9));B.add(lathe([[.13,.30],[.21,0],[.206,0],[.127,.30]],40),{c:[1,.62,.32],e:4.2},T(-2.2,1.42,-.9));B.add(sphere(8,10),{c:[1,.7,.4],e:40},M(T(-2.2,1.55,-.9),S(.035)));
  for(const y of[.62,1.02,1.42,1.82,2.22])slab(B,.3,.03,2.2,OAK,-2.74,y,1.1,.004,.12);for(const z of[0,2.2])slab(B,.3,2.24,.03,OAK,-2.74,1.12,z,.004,.15);reseed(14);for(let sh=0;sh<4;sh++){let z=.05;while(z<2.1){if(rnd()<.14){z+=.16+rnd()*.12;continue}const w=.018+rnd()*.03,h=.2+rnd()*.12;B.add(box(.19,h,w,.002,.2),{c:["#6d2230","#24344f","#d8c8a8","#3c4a38","#9a6a3a","#1b1c20","#b8a58a"][Math.floor(rnd()*7)],r:.7},T(-2.72,.635+sh*.4+h/2,z+w/2));z+=w+.002}}slab(B,.02,.02,2.1,{c:WARM,e:26},-2.62,2.19,1.1,0,.3);
  B.add(cyl(.15,.3,.19,30),{c:"#cbbfae",r:.7,k:5},T(-2.42,0,-2.62));reseed(4);for(let i=0;i<13;i++){const a=i*2.4,m=M(T(-2.42,.28,-2.62),RY(a),RZ(-.12-.055*i)),L=1.15-.035*i;B.add(tube([[0,0,0],[.02,L*.55,0],[.06,L*.8,0]],.007,5,.6),{c:"#41582f",r:.5},m);B.add(surf(6,11,(u,v)=>{const w=Math.sin(Math.PI*Math.pow(v,.75))*.095*(u-.5)*2;return[.06+v*v*.14+Math.abs(w)*.3,L*.78+v*.4-v*v*.09,w]}),{c:"#2c4d2c",r:.4},m)}
  slab(B,.05,1.9,1.9,BK,2.87,1.45,.4,.004,.4);B.add(plate(1.8,1.8,.3),{c:[.07,.10,.24],e:.12},M(T(2.84,1.45,.4),RY(-H),RX(H)));for(const s of[-1,1])B.add(surf(60,18,(u,v)=>[2.74+.035*Math.sin(u*44),2.72-v*2.7,.4+s*(1.0+u*.55)],s>0?0:1),{c:"#cdbfaa",r:.95,k:3});B.add(tube([[2.74,2.72,-1.3],[2.74,2.72,2.1]],.012,8),BR);
  for(const[z,w,h]of[[-1.9,.5,.7],[-1.25,.4,.5]]){}
  },sky:{zen:"#0a0f24",mid:"#10162c",hor:"#1a1c30",gnd:"#000000",k:.05,sun:[0,1,0],sunc:[0,0,0]},scr:[0,1.62,1.45,.67],flick:t=>1.15+.10*Math.sin(t*1.3)+.06*Math.sin(t*3.1+1)+.04*Math.sin(t*7.3),box:[[-2.9,0,-3.1],[2.9,2.8,3.9]],eye0:[0,1.3,0],probes:[[-.27,1.1,.9],[.3,1.15,.9]],lights:[{p:[0,1.5,-2.6],c:[2.2,1.35,1.1],f:1},{p:[-2.1,1.6,-.8],c:[1.7,1.08,.56]},{p:[0,.9,-.4],c:[.7,.42,.18]},{p:[-2.4,2.1,1.6],c:[.7,.45,.22]}],ex:2.1,bloom:.42,
  cam:p=>({e:[mix(-1.65,-.72,smooth(0,1,p)),mix(1.90,1.60,p),mix(3.2,2.22,smooth(0,1,p))],t:[mix(.32,.10,p),mix(.98,.90,p),-1.0],f:mix(.82,.80,p),focus:mix(2.9,1.6,p),ap:.010}),camP:p=>({e:[mix(-.9,-.35,p),mix(1.85,1.68,p),mix(3.8,3.5,p)],t:[.05,mix(1.12,1.18,p),-1.0],f:.72,focus:mix(3.0,2.6,p),ap:.010})},
/* ---------- mountains and a blue lake ---------- */
travel:{breeze:0.01,cast:["alpine"],build(B){
  const hh=(x,z)=>{const e=Math.hypot(x/(150+18*Math.sin(z*.021)),(z+225)/235)-1;if(e<-.03)return-6;const R=(a,b)=>{const q=1-Math.abs(2*vn(a,b)-1);return q*q};let f=0,am=1,s=1/980,o=0,w=1;for(let i=0;i<7;i++){const q=R(x*s+13.7+i*5.1,z*s+4.2+i*3.3)*w;f+=q*am;o+=am;w=clamp(q*1.9);am*=.47;s*=2.07}f/=o;const rise=.10*smooth(0,1.2,e)+.90*smooth(.4,6.2,e),amp=640*rise*(.50+.62*smooth(-500,-1900,z))*(1-.42*Math.exp(-Math.pow((x+90)/(260),2)*1.0)*smooth(-1500,-500,z)),beach=Math.max(0,e)*26;return beach+amp*Math.pow(f,1.05)*1.15+3*vn(x*.05,z*.05)*smooth(0,.2,e)-.6};
  const NA=360,NR=330;B.add(surf(NA,NR,(u,v)=>{const a=(u-.5)*2.35,r=26*Math.pow(4600/26,v),x=Math.sin(a)*r,z=-Math.cos(a)*r+18;return[x,hh(x,z),z]},1),{c:"#6b6761",r:.9,k:12});
  B.add(plate(900,900,900),{c:"#0a4a55",r:.04,k:6},T(0,0,-380));
  reseed(77);const cone=lathe([[.0,.16],[.21,.17],[.10,.44],[.17,.43],[.07,.70],[.115,.69],[0,1]],6);let n=0;while(n<4600){const a=(rnd()-.5)*2.2,r=60+Math.pow(rnd(),1.3)*1150,x=Math.sin(a)*r,z=-Math.cos(a)*r+18,e=Math.hypot(x/(150+18*Math.sin(z*.021)),(z+225)/235)-1;if(e<.012||e>3.2)continue;const y=hh(x,z);if(y>230||Math.abs(hh(x+4,z)-y)>4.6)continue;if(rnd()<e*.24)continue;const s=9+rnd()*13;n++;B.add(cone,{c:rnd()<.5?"#1c3a26":"#26472c",r:.95,k:13},M(T(x,y-1.5,z),RY(rnd()*6),S(s*1.02,s,s*1.02)))}
  // a cedar dock
  for(let i=0;i<46;i++)B.add(box(2.0,.045,.155,.006,.1),{c:["#8d735a","#7f6650","#997e63"][i%3],r:.7,k:2,s:0},T(0,.42,6.6-i*.163));for(const x of[-.86,.86]){slab(B,.12,.14,7.6,{c:"#6d5743",r:.8,k:2,s:.5},x,.32,2.9,.01,.3);for(const z of[-.75,2.2,5.2])B.add(cyl(.075,1.5,.075,18),{c:"#6d5743",r:.8,k:2,s:1},T(x+Math.sign(x)*.12,-.6,z))}
  B.person({who:"alpine",root:M(T(-.12,.4425,-.25),RY(Math.PI+.06)),pose:K.POSE.stand(0)});
  slab(B,.46,.32,.17,{c:"#5a3a24",r:.5,k:17},.52,.62,.25,.04,.05);B.add(tube(Array.from({length:13},(_,i)=>{const a=Math.PI*i/12;return[.52+Math.cos(a)*.1,.77+Math.sin(a)*.11,.25]}),.011,8),{c:"#3a2517",r:.5});
  },sky:{zen:"#2a63c4",mid:"#7fa9e4",hor:"#f3cfae",gnd:"#5b6f78",gv:"#9fb0b8",k:.95,sun:[-.86,.40,.30],sunc:[3.3,2.55,1.85],sunv:[1.9,1.4,1.0],cir:.7},mirror:0,ripple:.55,eye0:[0,2,-1],probes:[[0,1.6,-.25]],far:7000,near:.15,ex:1.0,bloom:.28,fogd:1,haze:"#a9bfe0",lights:[{p:[-170,80,60],c:[66000,50000,35000]}],
  cam:p=>({e:[mix(.44,.30,p),mix(1.98,2.06,p),mix(1.45,4.5,smooth(.04,1,p))],t:[mix(-.35,-.1,p),mix(2.72,2.72,p),-8],f:mix(.62,.76,p),focus:mix(1.8,4.9,smooth(.04,1,p)),ap:.004}),camP:p=>({e:[mix(.7,.25,p),mix(1.3,1.9,p),mix(4.2,5.2,p)],t:[-.1,mix(2.4,2.6,p),-8],f:.80,focus:mix(4.6,5.6,p),ap:.004})},
/* ---------- the evening, high above everything ---------- */
night:{breeze:0.008,cast:["satin", "himsuit"],build(B){
  const ST={c:"#8f8a83",r:.5,k:14,s:.4};B.add(plate(16,8,.12),ST,T(0,.07,3.0));B.add(plate(3.8,7.2,.12),ST,T(-6.1,.07,-4.5));slab(B,.35,.12,7.2,ST,-4.05,.01,-4.5,.01,.12);slab(B,16,.12,.35,ST,0,.01,-.9,.01,.12);
  B.add(plate(12.2,7.4,.3),{c:"#06323c",r:.03,k:6},T(2.05,.0,-4.55));B.add(box(12.2,.02,.03,0,.3),{c:[.45,.85,1],e:7},T(2.05,-.03,-1.08));
  slab(B,.18,.10,7.4,{c:"#26272b",r:.4},8.1,0,-4.5,.01,.3);slab(B,12.2,.10,.14,{c:"#26272b",r:.35},2.05,-.045,-8.2,.01,.3);
  for(let i=0;i<3;i++)B.pane(box(1.2,1.08,.014,.003,9),T(-7.35+i*1.25,.62,-8.0));slab(B,3.9,.03,.05,BR,-6.1,1.17,-8.0,.006,.2);for(let i=0;i<7;i++)B.pane(box(.014,1.08,1.1,.003,9),T(-7.95,.62,-7.4+i*1.15));slab(B,.05,.03,8,BR,-7.95,1.17,-4,.006,.3);
  {const a=M(T(-5.50,.075,-7.56),RY(Math.PI-.04)),b=M(T(-5.03,.075,-7.58),RY(Math.PI+.10)),h=1.66,g=1.8;let p={...K.POSE.rail(0),pel:[.03,0,.05],chest:[.05,-.04,.03],head:[-.05,-.12,.20]};p=K.reach(h,p,a,"L",[-5.33,1.215,-7.97]);p=K.reach(h,p,a,"R",[-5.74,1.215,-7.97]);let q={...K.POSE.rail(1),pel:[.03,0,-.02],chest:[.05,0,0],head:[-.03,.16,-.08]};q=K.reach(g,q,b,"R",[-5.60,1.10,-7.43]);q=K.reach(g,q,b,"L",[-4.74,1.215,-7.97]);B.person({who:"satin",root:a,pose:p});B.person({who:"himsuit",root:b,pose:q})}
  for(const[x,z,k]of[[-6.75,-7.3,1],[-4.12,-7.35,.8],[-7.5,-3.2,1]]){const q=.17*k;for(const a of[-q,q])for(const b of[-q,q])slab(B,.018,.5*k,.018,BR,x+a,.07+.25*k,z+b,.002,.2);for(const y of[.075,.07+.5*k])slab(B,q*2+.03,.018,q*2+.03,BR,x,y,z+0,.003,.1);B.add(cyl(.05,.2*k,.05,20),{c:"#efe2cf",r:.5},T(x,.09,z));B.add(lathe([[0,0],[.014,.012],[.016,.03],[.008,.06],[0,.08]],12),{c:[1,.6,.25],e:40},T(x,.30*k,z));B.proxy(sphere(8,10),{c:[1,.62,.3],e:30},M(T(x,.33*k,z),S(.07)))}
  // two loungers, a low fire, olive trees in tall planters
  const CU={c:"#d5cab8",r:.92,k:9};for(const x of[1.2,2.7]){const m=M(T(x,.07,1.1),RY(.0));B.add(box(.72,.10,1.35,.045,.09),CU,M(m,T(0,.34,-.05)));B.add(box(.72,.10,.8,.045,.09),CU,M(m,T(0,.56,.88),RX(-.62)));B.add(box(.76,.05,2.0,.01,.2),{c:"#6a4a33",r:.5,k:2,s:.5},M(m,T(0,.26,.2)));for(const a of[-.33,.33])for(const b of[-.7,1.0])B.add(cyl(.015,.25),BR,M(m,T(a,0,b)))}
  slab(B,1.5,.36,.6,{c:"#2a2b2f",r:.5,k:5},-1.7,.25,1.0,.01,.08);reseed(6);for(let i=0;i<26;i++){const x=-2.2+rnd()*1.0,z=.88+rnd()*.24,h=.12+rnd()*.22;B.add(lathe([[0,0],[.02,.02],[.024,h*.3],[.012,h*.7],[0,h]],8),{c:[1,.42,.11],e:15},M(T(x,.43,z),RZ((rnd()-.5)*.3)))}
  for(const[x,z]of[[-7.2,.6],[5.6,2.2],[-3.4,3.6]]){slab(B,.62,.62,.62,{c:"#d3cbbf",r:.7,k:5},x,.38,z,.02,.1);reseed(Math.round(x*9+90));B.add(tube([[x,.6,z],[x+.05,1.1,z],[x-.03,1.65,z+.04]],.035,8,.6),{c:"#6d5b48",r:.9});for(let i=0;i<340;i++){const a=rnd()*6.28,b=Math.acos(rnd()*1.7-.8),r=.62*Math.pow(rnd(),.35),c=[x+Math.sin(b)*Math.cos(a)*r,2.05+Math.cos(b)*r*.85,z+Math.sin(b)*Math.sin(a)*r];B.add({p:[-.012,0,0,.012,0,0,0,.085,.01,0,-.02,0],n:[0,0,1,0,0,1,0,0,1,0,0,1],ix:[0,1,2,0,3,1]},{c:rnd()<.5?"#5d6f4b":"#7b8b66",r:.6},M(T(...c),RY(rnd()*6),RX(rnd()*3)))}slab(B,.5,.015,.015,{c:WARM,e:16},x,.09,z-.33,0,.2)}
  slab(B,16,.3,.4,{c:"#26272b",r:.4},0,3.5,6.6,.01,.3);slab(B,15,.03,.05,{c:WARM,e:36},0,3.32,6.5,0,.4);B.add(plate(16,3.5,.3),{c:"#a8886a",r:.7,k:2,s:1},M(T(0,1.8,7),RX(-H)));slab(B,.03,.02,7,{c:WARM,e:10},-7.86,.10,-4.4,0,.3);
  skyline(B,{seed:33,n:260,near:230,far:1300,a0:-1.35,a1:1.35,base:-150,lo:70,hi:238});
  },sky:{zen:"#070d26",mid:"#1c2350",hor:"#9a6262",gnd:"#241c2a",k:.55,sun:[.4,.05,-1],sunc:[0,0,0],stars:.8,cir:.35},mirror:0,ripple:.35,eye0:[-3,1.5,-3],probes:[[-5.5,1.2,-7.3],[-4.9,1.2,-7.3]],ex:1.5,bloom:.55,lights:[{p:[-3.0,2.5,-4.6],c:[8.5,6.2,4.2]},{p:[-6.75,.5,-7.0],c:[.9,.5,.22]},{p:[-7.4,2.2,-5.2],c:[3,3.4,5]},{p:[-6,8,-60],c:[900,560,520]}],
  cam:p=>({e:[mix(-3.0,-4.75,smooth(0,1,p)),mix(1.25,1.70,p),mix(-2.0,-5.0,smooth(0,1,p))],t:[mix(-4.2,-5.0,p),mix(1.6,1.62,p),-10],f:mix(.80,.68,p),focus:mix(5.9,2.6,smooth(0,1,p)),ap:.010}),camP:p=>({e:[mix(-3.9,-4.7,p),mix(1.3,1.7,p),mix(-2.2,-3.6,p)],t:[mix(-5.0,-5.2,p),mix(1.7,1.8,p),-10],f:.86,focus:mix(5.4,4.0,p),ap:.010})},
/* ---------- the door in the clouds ---------- */
door:{breeze:0.011,cast:["gown"],build(B){
  const MB={c:"#e8dfd4",r:.16,k:14,s:1};for(let i=0;i<13;i++)slab(B,4.2+i*.36,.17,.62,MB,0,-.085-i*.17,1.35+i*.46,.012,.11);slab(B,4.2,.17,3.2,MB,0,-.085,-.2,.012,.11);
  const w=1.28,h=4.35,FR={c:"#c9a266",r:.2,m:1},arch=[];for(const s of[-1,1])arch.push(s);const pts=[[-w,0,0],[-w,1,0],[-w,2,0],...Array.from({length:29},(_,i)=>{const a=Math.PI*(1-i/28);return[Math.cos(a)*w,h-w+Math.sin(a)*w,0]}),[w,2,0],[w,1,0],[w,0,0]];for(const z of[-.10,.10])B.add(tube(pts,.055,12),FR,T(0,0,z));B.add(tube(pts.map(([x,y,z])=>[x*1.075,y>h-w?h-w+(y-h+w)*1.075:y,z]),.095,16),MB);
  for(const s of[-1,1])slab(B,.34,.12,.5,MB,s*1.36,.06,0,.012,.08);
  const D={0:[[0,0],[1,0],[1,2],[0,2],[0,0]],2:[[0,2],[1,2],[1,1],[0,1],[0,0],[1,0]],7:[[0,2],[1,2],[.4,0]]};"2027".split("").forEach((c,i)=>B.add(tube(D[c].flatMap(([x,y],k,a)=>k?[[a[k-1][0]*.02+x*.98,a[k-1][1]*.02+y*.98],[x,y]]:[[x,y]]).map(([x,y])=>[(i-1.72)*.34+x*.2,4.72+y*.155,.02]),.017,8),{c:[1,.86,.64],e:9}));
  {const a={p:[0,2,0],n:[0,0,1],ix:[]},q=[[-w+.05,0],[w-.05,0],...Array.from({length:21},(_,i)=>{const t=Math.PI*i/20;return[Math.cos(t)*(w-.05),h-w+Math.sin(t)*(w-.05)]})];q.forEach(([x,y])=>{a.p.push(x,y,0);a.n.push(0,0,1)});for(let i=1;i<=q.length;i++)a.ix.push(0,i,i%q.length+1);B.add(a,{c:[1,.88,.72],e:1.5,g:1,f:1},T(0,0,-.13))}
  for(const s of[-1,1]){const A=B.mover(s<0?"l":"r"),LK={c:"#0d2a8c",r:.09},N=16,W2=w-.055,top=h-w,poly=[[0,0],[W2,0],...Array.from({length:N+1},(_,i)=>{const a=H*i/N;return[Math.cos(a)*W2,top+Math.sin(a)*W2]})].map(([x,y])=>[-s*(x-W2)*-1*1,y]);
    // leaf hinged at its outer edge: x runs from the hinge (0) to the middle
    const P2=[[0,0],[W2,0],[W2,top+W2]];for(let i=N;i>=0;i--){const a=H*i/N;P2.push([W2-Math.cos(a)*W2*1,top+Math.sin(a)*W2])}const ex={p:[],n:[],ix:[]};for(const z of[-.035,.035]){const b=ex.p.length/3;P2.forEach(([x,y])=>{ex.p.push(-s*x,y,z);ex.n.push(0,0,Math.sign(z))});for(let i=1;i<P2.length-1;i++)ex.ix.push(b,b+i,b+i+1)}A(ex,LK);
    const fr=(x0,y0,x1,y1)=>{for(const z of[-.04,.04])A(tube([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]].map(([x,y])=>[-s*x,y,z]),.009,6),FR)};fr(.18,.22,W2-.16,1.25);fr(.18,1.42,W2-.16,2.95);A(capsule(.017,1.25),FR,T(-s*(W2-.075),2.15,.085));for(const y of[.95,2.1])A(cyl(.01,.05),FR,M(T(-s*(W2-.075),y,.03),RX(H)))}
  B.proxy(plate(2.2,3.6,.4),{c:[1,.88,.7],e:2.2},M(T(0,2,-.25),RX(H)));
  },moves:(p,t)=>{const k=smooth(.50,.86,p);return[["l",M(T(-1.225,0,0),RY(1.62*k))],["r",M(T(1.225,0,0),RY(-1.62*k))]]},
  sky:{zen:"#2446b4",mid:"#7f78d8",hor:"#ff9a78",gnd:"#a07a9a",sun:[-.46,.17,-1],sunc:[2.1,1.0,.52],k:1,cir:.6},cl:{b0:-7.4,b1:-.75,cov:.43,fr:.046,rise:15,a:3.4,b:20,far:150,lit:[2.15,1.12,.8],shd:[.36,.25,.62],fog:.0042},mirror:null,eye0:[0,2.2,3],probes:[[0,1,5],[0,1.2,1.4]],ex:1.05,bloom:.5,near:.1,shade:1.1,
  lights:[{p:[-46,17,-100],c:[15000,7200,3700]},{p:[0,2.4,-1.6],c:[4,3.2,2.2]},{p:[4,5,9],c:[9,8,13]}],
  walk:{who:"gown",path(p,t){// climbs to the landing, waits before the door, then goes through
    const z=p<.6?mix(7.4,1.1,smooth(-.12,.47,p)):mix(1.1,.12,smooth(.66,1.08,p)),i=clamp((z-1.04)/.46,0,12.2),y=z>1.04?-(Math.floor(i)+smooth(.35,.95,i%1))*.17:0,d=7.4-z,go=p<.6?1-smooth(.36,.47,p):smooth(.66,.76,p),A=K.POSE.stand(t),W=K.POSE.walk(d*Math.PI*2/1.32),pose={};for(const k of new Set([...Object.keys(A),...Object.keys(W)]))pose[k]=[0,1,2].map(n=>mix(A[k]?.[n]||0,W[k]?.[n]||0,go));return{p:[0,y,z],yaw:Math.PI,pose}}},
  cam(p,t){const a=smooth(0,.5,p),b=smooth(.55,1,p);return{e:[mix(3.4,0,a)+Math.sin(t*.25)*.10*(1-b),mix(mix(4.6,1.9,a),1.75,b)+Math.sin(t*.4)*.04*(1-b),mix(mix(26,11.4,a),1.2,b*b)],t:[0,mix(mix(1.6,1.75,a),2.0,b),mix(-2,-6,b)],f:mix(.62,.76,b)}},
  white:p=>Math.pow(clamp((p-.80)/.19),1.6)*1.05},
/* ---------- her business ---------- */
work:{cast:["suit"],build(B){
  B.add(plate(10,17,.085),{c:"#1a1b1f",r:.09,k:1},T(0,0,-1));
  // fluted walnut wall
  B.add(surf(17*7*7,26,(u,v)=>{const z=7.5-17*u,ph=(u*17*7)%1,b=Math.pow(Math.sin(Math.PI*ph),.55)*.055;return[-5+b,v*4.6,z]},1),{...WAL,s:1});
  // glass wall, city beyond
  for(let i=0;i<=8;i++)slab(B,.07,4.6,.12,BK,5,2.3,7.5-i*2.05,.004,.3);slab(B,.09,.07,17,BK,5,.035,-1);slab(B,.09,.06,17,BK,5,3.55,-1);for(let i=0;i<8;i++)B.pane(box(.012,4.6,2,0,9),T(5,2.3,6.47-i*2.05));
  // ceiling: deep plaster, long recessed lights
  B.add(plate(10,17,.16),{c:"#b9b2a8",r:.9,k:5},M(T(0,4.6,-1),RX(Math.PI)));for(const x of[-3.1,0,3.1]){slab(B,.035,.03,14.5,{c:LED,e:26},x,4.592,-1.2,0,.5);for(const s of[-1,1])slab(B,.03,.05,14.6,BK,x+s*.042,4.585,-1.2,.002,.5)}
  slab(B,.02,.03,16.4,{c:WARM,e:34},-4.84,4.55,-1,0,.4);slab(B,.02,.025,16.4,{c:WARM,e:9},-4.9,.03,-1,0,.4);
  // end wall of dark stone with a floating, halo-lit panel for the name
  B.add(plate(10,4.6,.08),{c:"#5d5852",r:.35,k:14},M(T(0,2.3,-9.3),RX(H)));slab(B,4.3,1.75,.06,{c:"#0d0e10",r:.28},0,2.62,-9.1,.01,.12);for(const[w,h,x,y]of[[4.0,.02,0,3.36],[4.0,.02,0,1.88],[.02,1.46,-2.0,2.62],[.02,1.46,2.0,2.62]])slab(B,w,h,.02,{c:WARM,e:30},x,y,-9.17,0,.3);
  B.add(plate(3.7,1.1,.4),{c:"#fff0d8",k:11,e:5.5,f:1},M(T(0,2.62,-9.062),RX(H)));B.proxy(plate(1.9,.24,.4),{c:WARM,e:3.2},M(T(0,2.62,-9.05),RX(H)));
  // reception desk
  slab(B,3.5,.98,.62,{c:"#e6e0d6",r:.22,k:14,s:1},.25,.6,-6.7,.02,.09);slab(B,3.62,.045,.78,BR,.25,1.11,-6.7,.008,.12);slab(B,3.3,.02,.02,{c:WARM,e:16},.25,.07,-6.36,0,.3);slab(B,3.36,.1,.5,BK,.25,.05,-6.72,.004,.3);roses(B,1.45,1.132,-6.66,17,1.25);
  B.add(cyl(.09,.014),BR,T(-.95,1.132,-6.7));B.add(cyl(.007,.4,.007,10,0),BR,T(-.95,1.14,-6.7));B.add(lathe([[.05,.16],[.1,.0],[.098,0],[.048,.16]],28),{c:"#f3e6cf",e:3.4},T(-.95,1.45,-6.7));
  // ring lights
  for(const[x,y,z,r]of[[0,3.55,-3.3,.85],[.42,3.12,-3.75,.55],[-.45,2.95,-2.85,.42]]){B.add(tube(ringPts(r,72),.014,8),{c:LED,e:15},T(x,y,z));B.add(tube(ringPts(r,72,.022),.018,8),BR,T(x,y,z));for(let i=0;i<3;i++){const a=i*2.094;B.add(tube([[x+Math.cos(a)*r,y+.03,z+Math.sin(a)*r],[x,4.58,z]],.002,5),BR)}}
  // lounge by the glass
  B.add(box(2.9,.018,3.4,.006,.1),{c:"#8d8475",r:.95,k:9},T(3.3,.01,-2.2));const EM={c:"#0e3b2c",r:.75,k:9};armchair(B,3.05,-3.25,.35,EM);armchair(B,3.15,-1.15,2.75,EM);B.add(cyl(.36,.03,.36,48),{c:"#e6e0d6",r:.15,k:14,s:1},T(3.6,.39,-2.2));B.add(cyl(.02,.39,.02,12),BR,T(3.6,0,-2.2));B.add(cyl(.17,.012,.17),BR,T(3.6,.018,-2.2));B.add(lathe([[0,0],[.05,.0],[.1,.045],[.104,.045],[.054,-.004]],28),BK,T(3.6,.425,-2.2));
  // tall plant against the wood
  B.add(cyl(.24,.52,.29,36),{c:"#141518",r:.5},T(-4.15,0,-4.6));B.add(cyl(.27,.01,.27),{c:"#20160f",r:1},T(-4.15,.49,-4.6));reseed(8);for(let i=0;i<15;i++){const a=i*2.4,tl=.18+.045*i,L=1.75-.055*i+rnd()*.15,m=M(T(-4.15,.48,-4.6),RY(a),RZ(-tl*.55));B.add(tube([[0,0,0],[.01,L*.5,0],[.05,L*.72,0]],.011,6,.6),{c:"#3d5a30",r:.5},m);B.add(surf(8,14,(u,v)=>{const w=Math.sin(Math.PI*Math.pow(v,.72))*.145*(u-.5)*2;return[.05+v*v*.2+Math.abs(w)*.35,L*.7+v*.62-v*v*.12,w]}),{c:"#23482c",r:.36},m)}
  skyline(B,{seed:21,n:150,near:60,far:620,a0:.3,a1:2.9,base:-75,lo:35,hi:210,skip:(x)=>x<30});
  },sky:{zen:"#0c1533",mid:"#28345f",hor:"#a8705c",gnd:"#0b0c12",k:.5,sun:[.9,.12,-.4],sunc:[0,0,0]},mirror:0,box:[[-5,0,-9.3],[5,4.6,7.5]],eye0:[0,1.5,-2],probes:[[0,1.2,5],[0,1.2,2.5],[0,1.2,0],[0,1.2,-2.5]],ex:1.5,lights:[{p:[-.4,4.2,4.4],c:[19,15.2,11]},{p:[0,3.4,-3.4],c:[9,6.6,4.2]},{p:[-4.4,2.6,1],c:[3.4,2.2,1.2]},{p:[4.6,2.6,0],c:[1.1,1.3,2.0]}],night:1,sign:{o:[-1.85,3.17,-9.06],w:3.7,h:1.1},
  walk:{who:"suit",z:[4.4,-1.6],x:-.88},cam:(p)=>({e:[mix(.6,-.62,p),mix(1.05,1.50,p),mix(7.6,1.15,p)],t:[mix(-.15,0,p),mix(1.35,1.6,p),-6],f:.66,focus:mix(3.4,2.8,p),ap:.011}),camP:p=>({e:[mix(.1,-.6,p),mix(1.0,1.4,p),mix(8.8,3.9,p)],t:[-.3,mix(1.6,1.75,p),-6],f:.86,focus:mix(4.2,4.6,p),ap:.016})}
};
const MORE=`
  else if(k==4.){float w=fb(P*vec3(.21,1.,.21)+.2);float pud=smoothstep(.46,.60,w);float g=texture(nz,P*3.7).b;a*=mix(.6+g*.8,.35,pud);r=mix(.34,.045,pud);spec=mix(.03,.04,pud);n=normalize(n+vec3(texture(nz,P*2.7).b-.5,0.,texture(nz,P*2.7+.5).b-.5)*mix(.10,.012,pud)*near);}
  else if(k==6.){float t=opt.x;vec2 q=P.xz;float f=1./(1.+D*.03);vec2 e=(vec2(texture(nz,vec3(q*.05,t*.012)).a,texture(nz,vec3(q.yx*.05,t*.012+.4)).a)-.5)*.10*f+(vec2(texture(nz,vec3(q*.33+t*.004,t*.03)).a,texture(nz,vec3(q.yx*.31,t*.03+.3)).a)-.5)*.055*f;n=normalize(vec3(e.x,1.,e.y));r=.035+min(D*.0006,.12);spec=.022;}
  else if(k==12.){float h=P.y,sl=n.y;vec3 q=P*.0021;float nn=fb(P*.006),n2=fb(P*.031),n3=fb(P*.13);n=normalize(n+(vec3(texture(nz,P*.017).a,texture(nz,P*.017+.3).a,texture(nz,P*.017+.6).a)-.5)*.9+(vec3(texture(nz,P*.09).a,texture(nz,P*.09+.3).a,texture(nz,P*.09+.6).a)-.5)*.6);float st=sin((h+nn*70.)*.10)*.5+.5;vec3 rock=mix(vec3(.17,.155,.15),vec3(.33,.30,.28),n2)*(.75+.35*st);float tree=smoothstep(250.,120.,h+nn*150.)*smoothstep(.50,.68,sl);vec3 fo=mix(vec3(.012,.032,.018),vec3(.035,.062,.028),n3);a=mix(rock,fo,tree);float sn=smoothstep(230.,360.,h+(nn-.5)*260.)*smoothstep(.46,.64,sl+(n2-.5)*.32);a=mix(a,vec3(.86,.89,.95),sn);if(h<7.)a=mix(vec3(.30,.27,.23)*(.6+n3*.8),a,smoothstep(1.5,7.,h));r=.9;spec=.015;}
  else if(k==13.){a*=.55+.9*fb(P*.7);r=.95;spec=.01;}`;
// the car is painted by position: glass, trim, seams and lamps stay sharp at any distance
const EXTRA=`
#define EXTRA
void extra(inout vec3 a,inout vec3 n,inout float r,inout float m,inout float sp,inout vec3 E,float k,float D,vec3 v){if(k!=8.)return;vec3 q=vec3(W.x,W.y,-W.z);float x=abs(q.x),s=Kd.y,px=D*.0012;r=.055;sp=.055;
if(s<.25){vec2 f=vec2(q.z-1.365,q.y-.33),b=vec2(q.z+1.365,q.y-.33);float d=min(length(f),length(b));if(x>.5&&d<.372)discard;if(x>.6&&d<.386){a=vec3(.008);r=.5;return;}
 float lo=.262+.03*smoothstep(1.7,2.2,abs(q.z));if(q.y<lo||(q.z<-2.02&&q.y<.47&&x<.62)){a=vec3(.01);r=.42;return;}
 float g=1e3;if(x>.55){g=min(g,abs(q.z-.84+.10*smoothstep(.5,.9,q.y)));g=min(g,abs(q.z+.20));g=min(g,q.y>.62?abs(q.z+1.02+(q.y-.62)*.35):1e3);if(q.z<.84&&q.z>-1.05)g=min(g,abs(q.y-.335));}if(q.y>.90&&q.z<-1.7&&x<.70)g=min(g,abs(q.z+1.98));if(q.z<-1.98&&x<.70)g=min(g,abs(x-.70));
 float c=smoothstep(.0035+px,.0015,g);a=mix(a,vec3(.002),c);r=mix(r,.6,c);
 if(q.z<-1.9){float y=q.y-.835,w=smoothstep(.80,.79,x);float bar=smoothstep(.017+px,.013,abs(y))*w;float hs=smoothstep(.055,.05,abs(y+.012))*smoothstep(.40,.42,x);if(hs>.5){a=vec3(.05,.002,.003);r=.08;}float cl=max(bar,smoothstep(.012+px,.009,abs(abs(y+.012)-.043))*smoothstep(.50,.52,x)*w);E+=vec3(34.,.8,.6)*cl*.12;a=mix(a,vec3(1.),cl);if(cl>.4)r=.9;if(q.z<-2.18&&x<.262&&abs(q.y-.60)<.062){a=vec3(.6,.62,.66)*(.9);r=.4;if(abs(q.y-.60)<.03&&fract(q.x*11.+.3)>.34&&x<.2)a=vec3(.02,.03,.09);}}}
else if(s<.75){float side=step(.42,abs(n.x));bool ws=q.z>.36&&n.y>.0&&n.z<-.12,rw=q.z<-.92&&n.z>.12;float rail=smoothstep(.0,.01,0.);
 float zt=q.z+(q.y-.93)*1.02;bool sd=abs(n.x)>.45;bool gl=false;
 if(sd){gl=q.y>.955&&q.y<1.40-pow(abs(q.z+.38),2.4)*.115-.055&&q.z<.86-(q.y-.95)*1.62&&q.z>-1.52+(q.y-.95)*1.15;float p1=abs(q.z+.24);if(gl&&p1<.035)gl=true;if(p1<.030&&q.y>.955){a=vec3(.006);r=.12;return;}if(q.y<=.955){a=vec3(.012);r=.18;return;}}
 else gl=(q.z>.30||q.z<-.98)&&x<.66;
 if(gl){a=vec3(.006,.008,.009);r=.02;sp=.05;m=0.;}else{}}
}`;
G.Sets={MORE,EXTRA,KIND,Builder,SUIT,SETS,hex,skyline,roses,slab,armchair,mats:{BR,BK,WAL,WARM,LED}};
})(typeof window==="undefined"?globalThis:window);
