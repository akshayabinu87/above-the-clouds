// Shared by the page and by the offline light baker: maths, shapes, people.
(function(G){
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S=(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]};
const M=(...m)=>m.reduce(mul),sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const pt=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],dir=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,reseed=s=>{seed=s};
// smooth curve through [t,v...] keys
function curve(keys){const n=keys.length;return t=>{if(t<=keys[0][0])return keys[0][1];if(t>=keys[n-1][0])return keys[n-1][1];let i=0;while(t>keys[i+1][0])i++;const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(n-1,i+2)],h=c[0]-b[0],u=(t-b[0])/h,m0=i?(c[1]-a[1])/(c[0]-a[0]):(c[1]-b[1])/h,m1=i<n-2?(d[1]-b[1])/(d[0]-b[0]):(c[1]-b[1])/h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[1]+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*c[1]+(u3-u2)*h*m1}}
/* ---- shapes: {p,n,ix} ---- */
const H=Math.PI/2;
function lathe(prof,seg=32){const p=[],n=[],ix=[];prof.forEach(([r,y],i)=>{const a=prof[Math.max(0,i-1)],b=prof[Math.min(prof.length-1,i+1)],nr=b[1]-a[1],ny=-(b[0]-a[0]),l=Math.hypot(nr,ny)||1;for(let s=0;s<=seg;s++){const t=s/seg*Math.PI*2,c=Math.cos(t),q=Math.sin(t);p.push(r*c,y,r*q);n.push(nr/l*c,ny/l,nr/l*q)}});for(let i=0;i<prof.length-1;i++)for(let s=0;s<seg;s++){const a=i*(seg+1)+s,b=a+seg+1;ix.push(a,b,a+1,a+1,b,b+1)}return{p,n,ix}}
const arcp=(r,cy,a0,a1,k=6)=>Array.from({length:k+1},(_,i)=>{const a=a0+(a1-a0)*i/k;return[r*Math.cos(a),cy+r*Math.sin(a)]});
const sphere=(a=14,b=22)=>lathe(arcp(1,0,-H,H,a),b),capsule=(r,l,r2=r,sg=14)=>lathe([...arcp(r2,-l,-H,0,5),...arcp(r,0,0,H,5)],sg);
const cyl=(r,h,r2=r,sg=32,b=.004)=>lathe([[0,0],[r-b,0],[r-b*.3,b*.3],[r,b],...Array.from({length:Math.max(1,Math.round(h/.35))},(_,i,A)=>{const k=(i+1)/Math.max(1,Math.round(h/.35));return[r+(r2-r)*k,b+(h-2*b)*k]}),[r2-b*.3,h-b*.3],[r2-b,h],[0,h]],sg);
// box with rounded edges, cut finely enough (step) to hold baked light
function box(w,h,d,r=.004,step=.5){const p=[],n=[],ix=[],hf=[w/2,h/2,d/2];r=Math.min(r,w/2,h/2,d/2);const ax1=hf.map(f=>{const k=Math.max(1,Math.round((2*f-2*r)/step)),a=[-f,-f+r*.4];for(let i=0;i<=k;i++)a.push(-f+r+(2*f-2*r)*i/k);a.push(f-r*.4,f);return a});
  for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3,U=ax1[u],V=ax1[v],b0=p.length/3;for(const y of V)for(const x of U){const q=[0,0,0];q[ax]=sg*hf[ax];q[u]=x;q[v]=y;const c=q.map((a,m)=>clamp(a,-hf[m]+r,hf[m]-r)),dn=r>0?norm(sub(q,c)):[0,1,2].map(m=>m===ax?sg:0);p.push(c[0]+dn[0]*r,c[1]+dn[1]*r,c[2]+dn[2]*r);n.push(...dn)}const L=U.length;for(let j=0;j<V.length-1;j++)for(let i=0;i<L-1;i++){const a=b0+j*L+i,b=a+L;sg>0?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}}return{p,n,ix}}
function plate(w,d,step){const p=[],n=[],ix=[],a=Math.max(1,Math.round(w/step)),b=Math.max(1,Math.round(d/step));for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){p.push(-w/2+w*i/a,0,-d/2+d*j/b);n.push(0,1,0)}for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i,l=k+a+1;ix.push(k,l,k+1,k+1,l,l+1)}return{p,n,ix}}
function tube(pts,r,seg=8,end=1){const p=[],n=[],ix=[];let last=null;const N=pts.length;pts.forEach((c,i)=>{const d=norm(sub(pts[Math.min(N-1,i+1)],pts[Math.max(0,i-1)])),a=last=last?norm(sub(last,d.map(v=>v*dot(last,d)))):norm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),b=cross(d,a),R=r*(1+(end-1)*i/(N-1));for(let s=0;s<=seg;s++){const t=s/seg*Math.PI*2,m=[0,1,2].map(k=>a[k]*Math.cos(t)+b[k]*Math.sin(t));p.push(c[0]+m[0]*R,c[1]+m[1]*R,c[2]+m[2]*R);n.push(...m)}});for(let i=0;i<N-1;i++)for(let s=0;s<seg;s++){const a=i*(seg+1)+s,b=a+seg+1;ix.push(a,a+1,b,a+1,b+1,b)}return{p,n,ix}}
const ringPts=(r,k=48,y=0)=>Array.from({length:k+1},(_,i)=>{const a=i/k*Math.PI*2;return[Math.cos(a)*r,y,Math.sin(a)*r]});
// grid surface from f(u,v)->[x,y,z], normals from neighbours
function surf(nu,nv,f,flip){const p=[],n=[],ix=[],P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const at=(i,j)=>P[clamp(j,0,nv)*(nu+1)+clamp(i,0,nu)];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...at(i,j));let q=cross(sub(at(i,j+1),at(i,j-1)),sub(at(i+1,j),at(i-1,j)));if(flip)q=q.map(v=>-v);n.push(...norm(q))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;flip?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}return{p,n,ix}}
/* ---- noise ---- */
const hs=(x,y,z=0)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967295};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10);return mix(mix(hs(i,j),hs(i+1,j),a),mix(hs(i,j+1),hs(i+1,j+1),a),b)};
/* ---- people: a smooth body field, meshed once, then posed by bones ---- */
const J=h=>{const k=h/1.7;return{pel:[0,.97*k,0],chest:[0,1.15*k,0],head:[0,1.475*k,-.012],
  shL:[-.158*k,1.395*k,-.012],elL:[-.222*k,1.125*k,-.03],wrL:[-.262*k,.885*k,.01],shR:[.158*k,1.395*k,-.012],elR:[.222*k,1.125*k,-.03],wrR:[.262*k,.885*k,.01],
  hiL:[-.085*k,.93*k,0],knL:[-.082*k,.515*k,.012],anL:[-.078*k,.1*k,-.018],hiR:[.085*k,.93*k,0],knR:[.082*k,.515*k,.012],anR:[.078*k,.1*k,-.018]}};
const BONE=["pel","chest","head","shL","elL","wrL","shR","elR","wrR","hiL","knL","anL","hiR","knR","anR"],PAR=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13];
/* A person, sculpted as a distance field: a real body first, then clothes that sit on it.
   Parts: 1 top, 2 bottom, 3 skin, 4 shoes, 5 shirt or trim, 6 scalp, 7 belt, 8 dress */
function meshBody(o){
  const f=o.f,j=J(1.7),K1=o.h/1.7,O=o.o,sm=(a,b,r)=>{const h=clamp(.5+.5*(b-a)/r);return b+(a-b)*h-r*h*(1-h)},G=(x,s)=>Math.exp(-x*x/(s*s));
  const W=curve(f?[[.80,.150],[.87,.172],[.93,.177],[1.0,.158],[1.08,.124],[1.13,.118],[1.2,.128],[1.28,.143],[1.35,.153],[1.40,.146],[1.432,.104],[1.46,.060],[1.5,.044]]:[[.8,.152],[.9,.160],[1,.154],[1.1,.150],[1.2,.164],[1.3,.184],[1.36,.190],[1.41,.168],[1.445,.112],[1.47,.075],[1.5,.058]]),
  D=curve(f?[[.80,.104],[.87,.118],[.93,.119],[1.0,.102],[1.08,.084],[1.13,.081],[1.2,.090],[1.28,.106],[1.35,.095],[1.40,.076],[1.432,.060],[1.46,.050],[1.5,.044]]:[[.8,.105],[.9,.112],[1,.102],[1.1,.098],[1.2,.106],[1.3,.114],[1.36,.106],[1.41,.086],[1.445,.072],[1.47,.063],[1.5,.058]]),
  Z=curve(f?[[.8,-.020],[.9,-.027],[1,-.015],[1.1,.002],[1.2,.002],[1.3,-.002],[1.4,-.020],[1.5,-.016]]:[[.8,-.010],[.9,-.016],[1.1,.002],[1.3,-.008],[1.4,-.022],[1.5,-.014]]);
  const rc=(p,a,b,r1,r2)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2],t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t)};
  const el=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],q=Math.hypot(x,y,z);return(q-1)*Math.min(...r)*(q<1?1:.9)};
  const rd=(a,b)=>1-Math.abs(2*vn(a+40,b+40)-1);                  // soft ridges, like a pinch of cloth
  const ring=(p,y,w,d,e)=>{const zc=Z(y),q=Math.pow(Math.pow(Math.abs(p[0])/w,e)+Math.pow(Math.abs(p[2]-zc)/d,e),1/e);return(q-1)*Math.min(w,d)*.95};
  const ar=f?[.044,.034,.022]:[.054,.042,.029],lg=f?[.083,.051,.031]:[.086,.056,.038];
  const T0=O.top,SK=O.skirt,PT=O.pants;
  function F(p){
    const x=p[0],y=p[1],z=p[2],R=x>=0,s=R?"R":"L",sx=R?1:-1,sj=j["sh"+s],sh=[sj[0]-sx*.006,sj[1]-(f?.026:.022),sj[2]],eb=j["el"+s],wr=j["wr"+s],hi=j["hi"+s],kn=j["kn"+s],an=j["an"+s],ax=Math.abs(x),back=z<Z(y);
    /* the body */
    let tor=ring(p,y,W(y),D(y),2.15);tor=Math.max(tor,.80-y,y-1.5);if(back)tor+=.0045*G(x,.012)*smooth(.98,1.06,y)*smooth(1.42,1.36,y)-.005*G(ax-.07,.032)*G(y-1.295,.055);
    const armU=rc(p,sh,eb,ar[0],ar[1]),armL=sm(rc(p,eb,wr,ar[1],ar[2]),rc(p,[eb[0]+sx*.004,eb[1]-.03,eb[2]],[eb[0]+sx*.012,eb[1]-.11,eb[2]+.012],ar[1]*.98,ar[1]*.78),.03),arm=sm(armU,armL,.02);tor=sm(tor,rc(p,[sx*.045,1.432-.012,-.02],[sx*(f?.140:.158),1.376,-.014],.026,.036),.035);
    const legU=rc(p,hi,kn,lg[0],lg[1]),legL=sm(rc(p,kn,[an[0],.075,an[2]],lg[1],lg[2]),rc(p,[kn[0],.42,-.020],[an[0],.26,-.026],f?.045:.052,f?.032:.038),.035);let leg=sm(legU,legL,.03);const hip=el(p,[0,.925,-.014],[f?.166:.158,.12,f?.112:.108]);
    let id=1,m=9,isArm=0,mo=9,SG=T0.slit||0;const take=(d,k,a=0)=>{if(!a&&k!==3)mo=Math.min(mo,d);if(d<m){m=d;id=k;isArm=a}};
    /* head, neck, hands */
    const nk=rc(p,[0,1.40,-.022],[0,1.535,-.006],f?.049:.060,f?.042:.056),hd=sm(el(p,[0,1.603,.014],[.072,.106,.088]),el(p,[0,1.625,-.018],[.0715,.082,.084]),.03),jaw=el(p,[0,1.55,.035],[.054,.062,.058]);let skin=sm(sm(hd,jaw,.04),nk,.03);
    for(const e of[-1,1]){const w=(x-e*(.073+.42*Math.max(0,.012-z)))*1;let ear=el([w,y-(1.592+.06*z),z-.002],[0,0,0],[.0065,.031,.0185]);ear=Math.max(ear,-el([w-e*.007,y-1.592,z-.006],[0,0,0],[.006,.018,.010]));skin=sm(skin,ear,.006)}
    if(!f)skin=sm(skin,rc(p,[0,1.455,-.03],[sx*.10,1.415,-.02],.040,.028),.04);if(T0.cut===undefined)skin=Math.max(skin,1.450-y,Math.hypot(x,z+.018)-(f?.062:.074)-4*Math.max(0,y-1.50));
    const hx=wr[0],hy=wr[1],hz=wr[2];let hand=el(p,[hx+sx*.003,hy-.048,hz+.012],[.0165,.050,.036]);for(let i=0;i<4;i++){const l=[.070,.082,.078,.060][i],z0=hz+.037-i*.0165,k1=[hx+sx*.004,hy-.086,z0],k2=[hx-sx*.002,hy-.086-l*.52,z0+.004-i*.001],k3=[hx-sx*.016,hy-.086-l,z0+.006-i*.002];hand=sm(hand,Math.min(rc(p,k1,k2,.0082,.0074),rc(p,k2,k3,.0074,.0058)),.006)}hand=sm(hand,rc(p,[hx-sx*.004,hy-.030,hz+.034],[hx-sx*.016,hy-.092,hz+.060],.0105,.0072),.014);hand=sm(hand,rc(p,[hx,hy+.03,hz],[hx,hy-.03,hz+.004],ar[2]+.001,ar[2]*.92),.02);
    take(skin,3);take(hand,3,1);
    const bare=T0.cut!==undefined;if(bare){take(sm(sm(tor,arm,.045),nk,.035),3,arm<tor)}
    if(!PT||SK)take(SK?Math.max(leg,y-SK.hem-.13):leg,3);
    /* trousers */
    if(PT){const e=PT.e,kk=PT.w;let a=rc(p,hi,kn,lg[0]+e,lg[1]+e+kk*.35),b=rc(p,kn,[an[0],.05,an[2]+kk*.25],lg[1]+e+kk*.35,lg[2]+e+kk);let d=sm(sm(a,b,.05),hip-e,.05);d=sm(d,rc(p,[kn[0],.43,-.020],[an[0],.26,-.022],.047+e,.035+e+kk*.6),.04);d=Math.max(d,PT.hem-y);
      const u=x*9+z*7,q=PT.fold;d+=q*(.0070*G(y-kn[1]+.01,.055)*(rd(u+y*5,y*30+z*16)-.55)*(z<.02?1:.6)+.0062*smooth(.34,.12,y)*(rd(u,y*26+x*20)-.55)+.0050*G(y-.84,.07)*(rd(x*22,y*24+ax*30)-.55)+.0028*(rd(u*.7,y*7)-.5));
      if(PT.crease)d-=.0030*G(x-kn[0],.0045);if(PT.seam)d-=.0016*G(Math.abs(z-Z(.9)*.4),.003)*(ax>.05?1:0);
      if(back)d+=.006*G(x,.006)*smooth(.80,.86,y)*smooth(1.02,.96,y);if(PT.pocket&&back){const bx2=Math.max(Math.abs(ax-.075)-.043,Math.abs(y-.905)-.05);d-=.0022*smooth(.002,-.002,bx2)}
      take(d,2)}
    /* tops */
    if(!bare){const e=T0.e,wy=T0.waist||0,yb=Math.max(y,.80);let ea=e+(T0.boxy||0)*smooth(1.38,1.1,y)-wy*G(y-1.12,.09),w=W(yb)+ea,d=D(yb)+ea*.95;if(y<.93){const q=(.93-y)*(T0.flare||.06);w=W(.93)+ea+q;d=D(.93)+ea*.95+q*.8}
      let t=ring(p,Math.max(y,.80),w,d,T0.ex||2.3);
      // shoulders: a tailored one is squared, a knitted one drops
      if(T0.pad)t=sm(t,rc(p,[sx*.05,1.420,-.02],[sx*(f?.146:.166),1.385,-.016],.030,.038+T0.se*.6),.03);
      if(!T0.pad)t=sm(t,rc(p,[sx*.045,1.424,-.02],[sx*(f?.142:.160),1.374,-.014],.028+T0.e*.6,.036+T0.e*.7),.04);const u=Math.atan2(x,z-Z(1.1)),fo=T0.fold;let fd=0;
      fd+=.0060*G(y-1.11,.075)*(rd(u*2.6+y*3,y*24+Math.sin(u*2)*2)-.55)+.0042*(back?1:.7)*smooth(1.12,1.24,y)*smooth(1.42,1.30,y)*(rd(ax*26-y*11,y*7+3)-.55)*smooth(.02,.10,ax)+.0032*(rd(u*2.2,y*8)-.5);
      if(T0.gather)fd+=.0090*G(y-T0.hem-.065,.05)*(rd(u*7,y*9)-.4);
      if(y<.98&&T0.drape)fd+=T0.drape*smooth(.98,.60,y)*(Math.sin(u*7+2.2*vn(u*1.3+9,y*2+5))*.5+.35*(rd(u*3,y*2)-.5));
      t+=fd*fo;if(back&&T0.seam){t+=.0022*G(x,.0030)+(T0.vent&&y<T0.vent?.020*G(x,.0055)*smooth(T0.vent,T0.vent-.05,y):0);t+=.0014*G(ax-(.070+.03*smooth(1.1,1.35,y)),.0028)*smooth(1.40,1.34,y)}
      if(T0.yoke&&back)t+=.0018*G(y-1.335,.003);
      t=Math.max(t,T0.hem-y,y-T0.neck-(back?0:-.03));if(T0.hollow)t=Math.max(t,-(t+.013)*(y<T0.hem+.2?1:0)-9*(y<T0.hem+.2?0:1));
      const se=T0.se,cy=T0.cuff||0,slU=rc(p,sh,eb,ar[0]+se+.002,ar[1]+se+(T0.puff||0)*.5),slL=rc(p,eb,[wr[0],wr[1]-.0,wr[2]],ar[1]+se+(T0.puff||0)*.5,ar[2]+se+(T0.puff||0));let sl=sm(slU,slL,.03);
      const v=(x-eb[0])*12+(z-eb[2])*14;let sf=.0072*G(y-eb[1],.055)*(rd(v+y*8,y*34+z*20)-.55)+.0040*G(y-1.27,.07)*(rd(v,y*18+x*20)-.55)+.0050*G(y-wr[1]-.06,.05)*(rd(v*.6,y*30)-.55)+.0022*(rd(v*.5,y*10)-.5);sl+=sf*(T0.sfold??fo);
      if(cy)sl=sm(sl,99,.001)+0,sl+=((T0.puff||0)+.004)*smooth(wr[1]+.062,wr[1]+.045,y);sl=Math.max(sl,wr[1]-.012-y);
      if(T0.capseam)sl+=.0020*G(Math.hypot(x-sh[0]+sx*.004,(z-sh[2])*.35)-.0-0,.004);
      let tt=sm(t,sl,.002+(T0.pad?.020:.043)*smooth(1.17,1.28,y));if(y<1.20)tt=Math.max(tt,(SG||.0075)*smooth(SG?1.235:1.20,SG?1.17:1.15,y)-Math.abs(t-sl));take(tt,1,sl<t?1:0);if(SG&&sl>=t)mo=Math.min(mo,tt);
      if(T0.belt){const b=ring(p,y,W(1.11)+e-wy+.007,D(1.11)+e-wy+.007,2.3);take(Math.max(b,Math.abs(y-1.105)-.021),7);if(back)take(el(p,[0,1.105,Z(1.1)-D(1.11)-e+wy-.010],[.030,.026,.008]),7)}
      // collars
      if(T0.collar){const h0=T0.collar==="big"?.050:.030,r0=(f?.054:.066)+(T0.collar==="big"?.014:.007),tl=back?.012:-.022,cy2=y-1.452-tl-h0*.25,rr=Math.hypot(x,(z+.018)*.95)-r0-Math.max(0,-cy2)*.55;take(Math.max(Math.abs(rr)-.0062,Math.abs(cy2)-h0*.62),1)}
      if(T0.shirt){const cy3=y-1.462-(back?.012:-.02),rr=Math.hypot(x,z+.018)-(f?.050:.0625);take(Math.max(Math.abs(rr)-.004,Math.abs(cy3)-.026),5);const w2=rc(p,[wr[0],wr[1]+.03,wr[2]],[wr[0],wr[1]-.018,wr[2]+.002],ar[2]+.005,ar[2]+.005);take(Math.max(w2,wr[1]-.024-y),5,1)}
      if(T0.crew){const cy4=y-1.452-(back?.010:-.030),rr=Math.hypot(x,(z+.018))-(f?.058:.068)-Math.max(0,-cy4)*.4;take(Math.max(Math.abs(rr)-.0068,Math.abs(cy4)-.012),1)}
      if(T0.hood){let h=el(p,[0,1.425,-.095],[.105,.060,.052]);h=sm(h,rc(p,[sx*.06,1.46,-.055],[sx*.055,1.445,.03],.024,.018),.04);h+=.004*(rd(x*20,y*22)-.5);take(h,1)}}
    /* dresses */
    if(SK){let ease=.0035,yy=Math.max(y,.80),w,d,zc=Z(yy),e=2.1;if(y>.92){w=W(y)+ease;d=D(y)+ease}else{const q=(.92-y)/(.92-SK.hem),fl=SK.flare*Math.pow(q,1.25);w=W(.92)+ease+fl-(SK.nip||0)*Math.sin(Math.PI*clamp(q));d=D(.92)+ease+fl*.85-(SK.nip||0)*.5*Math.sin(Math.PI*clamp(q));zc=Z(.92)-(SK.train||0)*q*q}
      const q2=Math.pow(Math.pow(ax/w,e)+Math.pow(Math.abs(z-zc)/d,e),1/e);let t=(q2-1)*Math.min(w,d)*.95;const u=Math.atan2(x,z-zc),dn=smooth(1.02,SK.hem,y);
      t+=SK.fold*dn*(Math.sin(u*SK.n+3.*vn(u*1.4+9,y*1.6+3))*.6+.5*(rd(u*2.4+4,y*1.4)-.5));t+=.0034*G(y-1.08,.08)*(rd(u*2+y*4,y*22)-.55)+.0030*G(y-.95,.06)*(rd(x*10+y*8,y*18+x*8)-.55);
      const bk=T0.cut+1.25*Math.max(0,ax-.025)+4*Math.max(0,ax-.1),top=back?Math.min(bk,1.335):1.345-.25*Math.max(0,.05-ax);let c=Math.max(t,y-top,SK.hem-y);if(y<SK.hem+.16)c=Math.max(c,-(t+.012));take(c,8);
      // cowl of soft folds where the back opens
      if(back&&T0.cowl){const yk=T0.cut+1.25*Math.max(0,ax-.025);let q=9;for(let i=0;i<2;i++)q=sm(q,Math.max(Math.hypot((y-yk+.010+i*.030)*.8,t-.002)-.0100+i*.002,ax-.125+i*.015),.006);take(sm(q,c,.006),8)}
      const a1=[sx*.078,1.335,Z(1.33)+D(1.33)*.86],a2=[sx*.088,1.425,-.012],a3=[sx*.080,1.32,Z(1.32)-D(1.32)*.88];take(Math.min(rc(p,a1,a2,.0048,.0048),rc(p,a2,a3,.0048,.0048)),8)}
    /* shoes */
    const S=O.shoe;let g;if(S==="heel"){g=rc(p,[an[0],.082,an[2]-.008],[an[0]+sx*.004,.022,an[2]+.13],.030,.023);g=sm(g,rc(p,[an[0]+sx*.004,.018,an[2]+.13],[an[0]+sx*.002,.012,an[2]+.205],.025,.008),.02);if(!O.boot)g=Math.max(g,(y-.092-(z-an[2])*-.10));g=sm(g,rc(p,[an[0],.07,an[2]-.03],[an[0],.004,an[2]-.040],.012,.0052),.010);if(O.boot)g=sm(g,rc(p,[an[0],.08,an[2]-.004],[an[0],.185,an[2]-.004],.036,.040),.02)}
    else if(S==="boot"){g=sm(rc(p,[an[0],.055,an[2]-.018],[an[0]+sx*.006,.040,an[2]+.145],.043,.037),rc(p,[an[0],.07,an[2]-.006],[an[0],.165,an[2]-.008],.045,.047),.03);g=Math.max(g,y-.178);g=Math.min(g,Math.max(rc(p,[an[0],.02,an[2]-.022],[an[0]+sx*.006,.02,an[2]+.15],.050,.045),y-.026))}
    else g=rc(p,[an[0],.055,an[2]-.02],[an[0]+sx*.008,.032,an[2]+.15],.043,.033);
    g=Math.max(g,-y);take(g,4);
    if(SG&&y<.97)m=Math.max(m,.013-Math.max(Math.abs(hand-mo),Math.abs(hand)-.02));
    return[m,id,isArm];
  }
  const c=o.cell,bb=o.bb||[.36,.20,.26],lo=[-bb[0],-.02,-bb[1]],nx=Math.ceil(2*bb[0]/c),ny=Math.ceil(1.76/c),nz=Math.ceil((bb[1]+bb[2])/c),g=new Float32Array((nx+1)*(ny+1)*(nz+1)),id=(x,y,z)=>(z*(ny+1)+y)*(nx+1)+x;
  for(let z=0;z<=nz;z++)for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++)g[id(x,y,z)]=F([lo[0]+x*c,lo[1]+y*c,lo[2]+z*c])[0];
  const at=q=>{const a=clamp((q[0]-lo[0])/c,0,nx-.001),b=clamp((q[1]-lo[1])/c,0,ny-.001),d=clamp((q[2]-lo[2])/c,0,nz-.001),i=a|0,k=b|0,l=d|0,u=a-i,v=b-k,w=d-l,A=(k2,l2)=>g[id(i,k2,l2)]*(1-u)+g[id(i+1,k2,l2)]*u;return(A(k,l)*(1-v)+A(k+1,l)*v)*(1-w)+(A(k,l+1)*(1-v)+A(k+1,l+1)*v)*w};
  const P=[],Nn=[],mt=[],ao=[],w0=[],ix=[],vm=new Int32Array(nx*ny*nz).fill(-1),vi=(x,y,z)=>(z*ny+y)*nx+x,B=n=>BONE.indexOf(n);
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){let a=[0,0,0],n=0,mask=0;const v=[];for(let i=0;i<8;i++){const q=g[id(x+(i&1),y+(i>>1&1),z+(i>>2))];v.push(q);if(q<0)mask|=1<<i}if(!mask||mask===255)continue;
    for(let i=0;i<8;i++)for(const b of[1,2,4])if(!(i&b)){const q=v[i],r=v[i|b];if(q<0!==r<0){const t=q/(q-r);a[0]+=(i&1)+(b===1?t:0);a[1]+=(i>>1&1)+(b===2?t:0);a[2]+=(i>>2)+(b===4?t:0);n++}}
    let p=[lo[0]+(x+a[0]/n)*c,lo[1]+(y+a[1]/n)*c,lo[2]+(z+a[2]/n)*c];const e=.0032,gr=q=>norm([F([q[0]+e,q[1],q[2]])[0]-F([q[0]-e,q[1],q[2]])[0],F([q[0],q[1]+e,q[2]])[0]-F([q[0],q[1]-e,q[2]])[0],F([q[0],q[1],q[2]+e])[0]-F([q[0],q[1],q[2]-e])[0]]);let nn=gr(p),r=F(p);p=add(p,nn,-clamp(r[0],-c*.6,c*.6));r=F(p);let m=r[1];const X=p[0],Y=p[1],Zz=p[2],L=X<0;if(m===3&&Y>1.55&&Zz<.045-(Y-1.6)*-.35)m=6;
    vm[vi(x,y,z)]=mt.length;P.push(...p);Nn.push(...nn);mt.push(m);
    // soft shadow the figure throws on itself
    let oc=0,ow=0;const t1=norm(cross(nn,Math.abs(nn[1])>.8?[1,0,0]:[0,1,0])),t2=cross(nn,t1);for(const[u,v2,q]of[[0,0,1],[.8,0,.7],[-.8,0,.7],[0,.8,.7],[0,-.8,.7]]){const d=norm([0,1,2].map(i=>nn[i]+t1[i]*u+t2[i]*v2));for(const h of[.012,.03,.06,.11]){oc+=q*clamp((h*.8-at(add(p,d,h)))/(h*.8));ow+=q}}ao.push(clamp(1-oc/ow*1.55));
    // which bones it follows
    const w=new Float32Array(15),put=(b,v)=>w[b]+=v,s=L?"L":"R",H=B("hi"+s),Kn=B("kn"+s),An=B("an"+s),Sh=B("sh"+s),El=B("el"+s),Wr=B("wr"+s),low=k=>{const a=smooth(1.0,k,Y),sd=smooth(-.10,.10,X),b=smooth(.60,.18,Y)*.62;put(0,1-a);for(const[S1,q]of[["L",1-sd],["R",sd]]){put(B("hi"+S1),a*q*(1-b));put(B("kn"+S1),a*q*b)}};
    if(m===4)put(An,1);
    else if(m===2||(m===3&&Y<.9&&!r[2])){if(Y>.63){const q=smooth(.84,1.02,Y),k2=Math.max(q,.5*smooth(.03,0,Math.abs(X))*smooth(.76,.86,Y));put(0,k2);put(H,1-k2)}else if(Y>.17){const q=smooth(.46,.57,Y);put(H,q);put(Kn,1-q)}else{const q=smooth(.07,.13,Y);put(Kn,q);put(An,1-q)}}
    else if((m===3||m===6||m===5)&&Y>1.44&&!r[2]){const q=smooth(1.44,1.54,Y);put(1,1-q);put(2,q)}
    else if(r[2]&&Y<1.30){const eb=j["el"+s][1],wy=j["wr"+s][1];if(Y>eb-.10){const q=smooth(eb-.04,eb+.04,Y);put(Sh,q);put(El,1-q)}else{const q=smooth(wy-.02,wy+.02,Y);put(El,q);put(Wr,1-q)}}
    else if(Y<.98){if(T0.stay)put(0,1);else low(m===8?.45:.55)}
    else{const ax=Math.abs(X),q=r[2]?smooth(.112,.176,ax):smooth(.120,.180,ax)*smooth(1.24,1.38,Y),t=smooth(1.0,1.2,Y);put(Sh,q);put(1,(1-q)*t);put(0,(1-q)*(1-t))}
    w0.push(w)}
  for(let z=1;z<nz;z++)for(let y=1;y<ny;y++)for(let x=1;x<nx;x++){const s=g[id(x,y,z)]<0;for(const[a,b,c2]of[[[1,0,0],[0,1,0],[0,0,1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]]]){const t=g[id(x+a[0],y+a[1],z+a[2])]<0;if(s===t)continue;const V=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>vm[vi(x-u*b[0]-v*c2[0],y-u*b[1]-v*c2[1],z-u*b[2]-v*c2[2])]);if(V.some(v=>v<0||v===undefined))continue;s?ix.push(V[0],V[1],V[2],V[0],V[2],V[3]):ix.push(V[0],V[2],V[1],V[0],V[3],V[2])}}
  const nv=mt.length;let w=new Float32Array(nv*15),A=new Float32Array(ao);w0.forEach((q,i)=>w.set(q,i*15));
  for(let it=0;it<14;it++){const a=new Float32Array(nv*15),d=new Float32Array(nv),ac=new Float32Array(nv);for(let i=0;i<ix.length;i+=3)for(let e=0;e<3;e++){const x=ix[i+e],y=ix[i+(e+1)%3];if((mt[x]===4)!==(mt[y]===4))continue;for(let b=0;b<15;b++){a[x*15+b]+=w[y*15+b];a[y*15+b]+=w[x*15+b]}ac[x]+=A[y];ac[y]+=A[x];d[x]++;d[y]++}for(let i=0;i<nv;i++)if(d[i]){for(let b=0;b<15;b++)w[i*15+b]=.35*w[i*15+b]+.65*a[i*15+b]/d[i];if(it<3)A[i]=.5*A[i]+.5*ac[i]/d[i]}}
  const bi=[],bw=[];for(let i=0;i<nv;i++){const q=[...w.subarray(i*15,i*15+15)].map((v,k)=>[v,k]).sort((a,b)=>b[0]-a[0]).slice(0,4),t=q.reduce((a,v)=>a+v[0],0)||1;bi.push(...q.map(v=>v[1]));bw.push(...q.map(v=>v[0]/t))}
  return{p:P.map(v=>v*K1),n:Nn,mt,ao:[...A],bi,bw,ix,h:o.h,f};
}
/* What each of them wears */
const FIT={
 gown:{h:1.66,f:1,cell:.0082,bb:[.37,.46,.26],o:{top:{cut:1.12,cowl:1},skirt:{hem:.035,flare:.145,train:.13,fold:.020,n:9},shoe:"heel"}},
 suit:{h:1.66,f:1,cell:.0068,o:{top:{e:.012,waist:.010,flare:.16,hem:.795,neck:1.462,pad:1,seam:1,vent:.90,collar:"lapel",shirt:1,se:.009,fold:.75,capseam:1,ex:2.25},pants:{e:.010,w:.020,hem:.045,fold:.75,crease:1},shoe:"heel"}},
 coat:{h:1.66,f:1,cell:.0082,bb:[.36,.26,.26],o:{top:{e:.022,waist:.012,flare:.17,hem:.40,neck:1.466,pad:1,seam:1,vent:.80,collar:"big",belt:1,se:.016,fold:1,drape:.016,hollow:1,ex:2.25},pants:{e:.004,w:.004,hem:.12,fold:.7},shoe:"heel",boot:1}},
 air:{h:1.66,f:1,cell:.0076,bb:[.36,.26,.26],o:{top:{slit:.019,e:.022,waist:.012,flare:.17,hem:.40,neck:1.466,pad:1,seam:1,vent:.80,collar:"big",belt:1,se:.016,fold:1,drape:.016,hollow:1,ex:2.25},pants:{e:.004,w:.004,hem:.12,fold:.7},shoe:"heel",boot:1}},
 fam:{h:1.66,f:1,cell:.0076,o:{top:{slit:.019,stay:1,e:.014,boxy:.006,hem:.925,neck:1.455,se:.012,puff:.009,cuff:1,gather:1,crew:1,fold:1.15,ex:2.2},pants:{e:.014,w:.022,hem:.06,fold:1},shoe:"sock"}},
 knit:{h:1.66,f:1,cell:.0076,o:{top:{slit:.019,stay:1,e:.014,boxy:.006,hem:.925,neck:1.455,se:.012,puff:.009,cuff:1,gather:1,crew:1,fold:1.15,ex:2.2},pants:{e:.014,w:.022,hem:.06,fold:1},shoe:"sock"}},
 alpine:{h:1.66,f:1,cell:.0070,o:{top:{e:.021,boxy:.012,hem:.885,neck:1.47,se:.015,puff:.009,cuff:1,gather:.8,collar:"big",yoke:1,fold:.9,ex:2.25},pants:{e:.005,w:.009,hem:.115,fold:1,seam:1,pocket:1},shoe:"boot"}},
 desk:{h:1.66,f:1,cell:.0068,o:{top:{slit:.019,stay:1,e:.009,waist:.006,hem:.93,neck:1.462,se:.010,puff:.010,cuff:1,gather:.5,collar:"lapel",yoke:1,fold:.42,ex:2.2},pants:{e:.010,w:.022,hem:.045,fold:.8,crease:1},shoe:"heel"}},
 active:{h:1.66,f:1,cell:.0068,o:{top:{slit:.019,e:.0045,waist:.002,flare:.002,hem:.90,neck:1.452,se:.004,fold:.35,sfold:.45,seam:1,ex:2.15},pants:{e:.0035,w:.002,hem:.10,fold:.35,seam:1},shoe:"sock"}},
 mom:{h:1.58,f:1,cell:.0076,bb:[.36,.24,.26],o:{top:{slit:.019,e:.017,waist:.002,flare:.10,hem:.46,neck:1.458,se:.012,fold:.8,drape:.010,hollow:1,crew:1,ex:2.25},pants:{e:.012,w:.016,hem:.05,fold:.8},shoe:"shoe"}},
 dad:{h:1.73,f:0,cell:.0076,o:{top:{slit:.019,e:.020,boxy:.010,hem:.83,neck:1.466,se:.015,puff:.004,cuff:1,collar:"lapel",yoke:1,fold:1,ex:2.35},pants:{e:.014,w:.018,hem:.045,fold:.9,crease:1},shoe:"shoe"}},
 satin:{h:1.66,f:1,cell:.0070,bb:[.36,.24,.26],o:{top:{cut:1.10,cowl:1},skirt:{hem:.36,flare:.040,nip:0,train:.015,fold:.0095,n:7},shoe:"heel"}},
 himknit:{h:1.8,f:0,cell:.0078,o:{top:{slit:.019,stay:1,e:.020,boxy:.012,hem:.88,neck:1.462,se:.015,puff:.008,cuff:1,gather:.8,crew:1,fold:1.15,ex:2.3},pants:{e:.012,w:.012,hem:.05,fold:1},shoe:"sock"}},
 himsuit:{h:1.8,f:0,cell:.0070,o:{top:{e:.014,waist:.004,flare:.08,hem:.80,neck:1.468,pad:1,seam:1,vent:.90,collar:"lapel",shirt:1,se:.010,fold:.8,capseam:1,ex:2.4},pants:{e:.012,w:.016,hem:.045,fold:.8,crease:1},shoe:"shoe"}}};
// poses: joint angles -> one matrix per bone (moves rest-pose points into place)
function pose(h,q,root=I()){const j=J(h),W=[];BONE.forEach((b,i)=>{const a=q[b]||[0,0,0],loc=i?sub(j[b],j[BONE[PAR[i]]]):add(j.pel,[0,q.y||0,0]),R=M(T(...loc),RY(a[1]||0),RX(a[0]||0),RZ(a[2]||0));W.push(i?mul(W[PAR[i]],R):mul(root,R))});return BONE.map((b,i)=>mul(W[i],T(...j[b].map(v=>-v))))}
const POSE={
 sit:(o={})=>({y:-.5,pel:[-.2,0,o.lean||0],chest:[.02,o.turn||0,(o.lean||0)*.7],head:[.06,(o.turn||0)*.4,o.head||0],hiL:[-1.36,.06,-.06],knL:[1.45,0,0],hiR:[-1.36,-.06,.06],knR:[1.45,0,0],shL:[-.35,0,.04],elL:[-1.25,.5,0],shR:[-.35,0,-.04],elR:[-1.25,-.5,0],...(o.x||{})}),
 stand:(t=0)=>({pel:[0,.05,-.035],chest:[-.03,-.06,.05],head:[-.04+Math.sin(t*.5)*.01,Math.sin(t*.23)*.12,-.02],shL:[.03,0,.06],elL:[-.18,0,0],shR:[.02,0,-.05],elR:[-.2,0,0],hiL:[-.03,0,.035],hiR:[-.12,0,.05],knR:[.24,0,0],anR:[-.12,0,0]}),
 rail:(t=0)=>({pel:[.05,0,.03],chest:[.1,.05,-.04],head:[-.1,.1+Math.sin(t*.2)*.1,.02],shL:[-.72,0,-.1],elL:[-.62,.25,0],shR:[-.62,0,.12],elR:[-.72,-.3,0],hiL:[-.06,0,0],hiR:[.0,0,-.03],knL:[.08,0,0]}),
 walk:p=>{const s=Math.sin(p),c=Math.cos(p),leg=q=>{const a=Math.sin(q);const sw=Math.max(0,Math.cos(q));return{h:-.40*a-.03,k:.10+.78*Math.pow(Math.max(0,Math.sin(q-1.05+Math.PI*1.0+ -1.0)),1.6)*1+.05*sw,a}};const L=leg(p),R=leg(p+Math.PI);return{pel:[.02,.13*s,.055*c],chest:[.0,-.2*s,-.05*c],head:[-.03,.07*s,0],shL:[.34*s+.05,0,.05],elL:[-.26-.2*Math.max(0,-s),0,0],shR:[-.34*s+.05,0,-.05],elR:[-.26-.2*Math.max(0,s),0,0],hiL:[L.h,0,-.055*c+.03],knL:[L.k,0,0],anL:[-L.h*.25-L.k*.3+.05,0,0],hiR:[R.h,0,-.055*c-.03],knR:[R.k,0,0],anR:[-R.h*.25-R.k*.3+.05,0,0]}}
};
function skin(b,B){const n=b.p.length/3,P=new Array(n*3),N=new Array(n*3);for(let i=0;i<n;i++){const p=[b.p[i*3],b.p[i*3+1],b.p[i*3+2]],q=[b.n[i*3],b.n[i*3+1],b.n[i*3+2]];let a=[0,0,0],c=[0,0,0];for(let k=0;k<4;k++){const w=b.bw[i*4+k];if(w<.004)continue;const m=B[b.bi[i*4+k]];a=add(a,pt(m,p),w);c=add(c,dir(m,q),w)}c=norm(c);for(let k=0;k<3;k++){P[i*3+k]=a[k];N[i*3+k]=c[k]}}return{p:P,n:N,ix:b.ix}}
// bend one arm until the hand arrives where it is wanted
function reach(h,ps,root,s,to,lean=0){const q={...ps,["sh"+s]:[...(ps["sh"+s]||[0,0,0])],["el"+s]:[...(ps["el"+s]||[0,0,0])]},j=J(h),i=BONE.indexOf("wr"+s),e=BONE.indexOf("el"+s),hp=add(j["wr"+s],[0,-.07,.01]),a0=q["sh"+s].concat(q["el"+s]),cost=()=>{const B=pose(h,q,root),d=sub(pt(B[i],hp),to),el=pt(B[e],j["el"+s]),v=q["sh"+s].concat(q["el"+s]);return dot(d,d)*60+Math.max(0,q["el"+s][0])*3+Math.max(0,-q["el"+s][0]-2.2)*3+lean*el[1]+v.reduce((c,x,k)=>c+(x-a0[k])**2*.004,0)};const set=v=>{q["sh"+s]=v.slice(0,3);q["el"+s]=v.slice(3)};let bv=null,bc=1e9;for(const g0 of[a0,[.2,0,1.1,-.9,0,0],[.2,0,-1.1,-.9,0,0],[-.9,.4,0,-1.2,0,0],[-.9,-.4,0,-1.2,0,0]]){set([...g0]);let best=cost();for(let st=.5;st>.004;st*=.75)for(let r=0;r<3;r++)for(const[b,k]of[["sh",0],["sh",2],["el",0],["sh",1],["el",1]])for(const g of[-1,1]){const v=q[b+s][k];q[b+s][k]=v+g*st;const c=cost();if(c<best)best=c;else q[b+s][k]=v}if(best<bc){bc=best;bv=q["sh"+s].concat(q["el"+s])}}set(bv);return q}
/* ---- hair: locks that follow the skull and fall; each lock is a ribbon the renderer splits into fine strands ---- */
// returns {p:[points], c0,c1: root and tip colour, w: half width, n: strands across, ao:[root,tip], s: seed}
function hair(style,h){
  const mum=style==="mum",dad=style==="dad";reseed(style==="wolf"?4242:mum?818:99);const k=h/1.7,out=[],wolf=style==="wolf"||mum;
  const C=wolf?[0,1.614*k,-.002*k]:[0,1.6125*k,-.0035*k],R=wolf?[.0755*k,.1065*k,.1005*k]:[.0745*k,.0975*k,.0990*k],inside=(p,g)=>{const q=[(p[0]-C[0])/(R[0]+g),(p[1]-C[1])/(R[1]+g),(p[2]-C[2])/(R[2]+g)];return[len(q),q]},on=(p,g)=>{const[l,q]=inside(p,g);return[0,1,2].map(i=>C[i]+q[i]/l*(R[i]+g))};
  if(!wolf){ // short, textured on top, tapering down to the neck
    const N=5200;for(let i=0;i<N;i++){const u=(i+.5)/N,ph=i*2.39996,yy=1-u*1.62,rr=Math.sqrt(Math.max(0,1-yy*yy)),n=[Math.cos(ph)*rr,yy,Math.sin(ph)*rr];
      const front=.40+.25*rnd()*.2,low=n[2]<-.2?-.52:-.05+(-n[2])*1.2;if(n[2]>.62&&yy<front)continue;if(n[2]>.25&&yy<.18)continue;if(yy<low+.05*rnd())continue;if(Math.abs(n[0])>.80&&n[2]>-.42&&n[2]<.35&&yy<.02)continue;
      const top=smooth(.36,.62,yy+.05*(vn(n[0]*4+9,n[2]*4+9)-.5)),fade=smooth(low,low+.62,yy);if(top>.5&&i%5>3)continue;
      const base=on([C[0]+n[0]*R[0],C[1]+yy*R[1],C[2]+n[2]*R[2]],0),nn=norm([n[0]/R[0],n[1]/R[1],n[2]/R[2]]),wv=vn(n[0]*5+20,n[2]*5+20)*6.28,L=k*(top>.5?mix(.030,.052,rnd())*(.75+.35*smooth(-.6,.5,n[2])):mix(.0035,.026,Math.pow(fade,1.3))*(.8+.4*rnd()));
      // on top it is pushed forward and to one side; below it lies down and back
      const sw=top>.5?norm([.55+.35*Math.sin(wv),-.1,.62+.4*Math.cos(wv*.7)]):norm([n[0]*.1,-1,-.42*Math.sign(n[2]+.4)*(1-Math.abs(n[0])*.2)]);let d=norm(add(sw,nn,-dot(sw,nn))),p=base;const pts=[p],M2=top>.5?7:3,lift=k*(top>.5?mix(.006,.017,rnd())*(1-.5*smooth(.3,-.8,n[2])):mix(.0012,.0070,fade));
      for(let m=1;m<=M2;m++){const t=m/M2;let q=add(p,d,L/M2);const g=lift*Math.sin(Math.min(1,t*1.25)*1.75)+(top>.5?.002*k*Math.sin(t*5+wv):0);q=on(q,g);if(top>.5)q=add(q,[Math.cos(wv),.2,Math.sin(wv)],.0035*k*t*t);const o=norm([(q[0]-C[0])/R[0]**2,(q[1]-C[1])/R[1]**2,(q[2]-C[2])/R[2]**2]);d=norm(sub(q,p));d=norm(add(d,o,-dot(d,o)*.8));pts.push(q);p=q}
      const v=.75+rnd()*.5,gr=dad?.050+.030*rnd():0,c=dad?[gr*v,gr*.96*v,gr*.93*v]:[.0125*v,.0082*v,.0062*v];out.push({p:pts,c0:c,c1:c.map(x=>x*(top>.5?1.9:1.25)),w:k*(top>.5?mix(.0032,.0055,rnd()):mix(.0012,.0024,fade)),n:top>.5?7:4,ao:top>.5?[.45,1]:[.8,.95],s:rnd(),o:rnd()})}
    return out}
  /* the wolf cut: full, broken layers at the crown, then long thin ends at the nape */
  const N=2300,PN=15;
  for(let i=0;i<N;i++){
    const u=(i+.5)/N,ph=i*2.39996,yy=1-u*1.40,rr=Math.sqrt(Math.max(0,1-yy*yy)),n=[Math.cos(ph)*rr,yy,Math.sin(ph)*rr];if(n[2]>.46&&yy<.50)continue;if(n[2]>.22&&yy<.02)continue;
    const crown=smooth(.05,.85,yy),low=smooth(.25,-.30,yy),side=n[0]>=-.12?1:-1,lay=rnd();
    let L=lay<.24?mix(.165,.215,rnd()):lay<.58?mix(.225,.280,rnd()):mix(.285,.350,rnd());L-=low*.085+(1-crown)*.02;const mid=n[2]<0?smooth(.55,.05,Math.abs(n[0])):0;L+=(lay>.68?.055:.015)*mid*rnd()-(1-mid)*.034*(lay>.24?1:.3);if(mum)L=L*.72+.20;L*=1+.10*(vn(n[0]*4+31,n[2]*4+7)-.5);
    const fly=i%9===0,thin=lay>.72,phz=vn(n[0]*3.2+11,n[2]*3.2+yy*2+17)*7+rnd()*.35,amp=mix(.009,.0145,rnd())*(fly?1.5:1),wl=mix(.105,.135,vn(n[0]*2+3,n[2]*2+5)),turn=vn(n[0]*3+51,yy*3+n[2]*2+61)-.5;
    const nn=norm([n[0]/R[0],n[1]/R[1],n[2]/R[2]]);let vol=k*(lay<.24?mix(.015,.022,rnd()):lay<.58?mix(.010,.017,rnd()):mix(.004,.011,rnd()))*(.45+.55*smooth(-.4,.6,yy));if(fly)vol+=.006*k;
    let p=[C[0]+n[0]*R[0],C[1]+n[1]*R[1],C[2]+n[2]*R[2]],d=norm([nn[0]*.55+side*.50*crown,nn[1]*.55+.12*crown,nn[2]*.55-.42*crown]);const cen=[p],st=L*k/(PN-1);
    for(let m=1;m<PN;m++){const t=m/(PN-1),r0=norm([p[0]-C[0],0,p[2]-C[2]+.010]),tn=[-r0[2],0,r0[0]];let tg=[r0[0]*.06,-1,r0[2]*.06-.04];
      const s0=t*L/wl*6.283+phz,a=(mum?.35:1)*amp*6.283/wl*smooth(.12,.5,t);tg=add(add(tg,tn,Math.cos(s0)*a*.62+turn*.20),r0,Math.sin(s0+.8)*a*.42);
      const fl=smooth(.62,1,t);tg=add(tg,r0,fl*(lay<.58?.80:.34)*(.45+.9*vn(n[0]*5+71,yy*5+n[2]*4+13)));tg[1]+=fl*(lay<.58?.36:.08);
      if(p[1]<1.548*k)tg=add(tg,r0,-.30*(1-fl)); // it tucks in behind the neck
      d=norm(add(d.map(v=>v*.60),norm(tg),.52));let q=add(p,d,st);const[l,qv]=inside(q,vol);if(l<1){q=[0,1,2].map(e=>C[e]+qv[e]/l*(R[e]+vol));d=norm(sub(q,p))}
      const nx=q[0]/(.062*k),nz=(q[2]+.016*k)/(.066*k),nl=Math.hypot(nx,nz);if(q[1]<1.53*k&&nl<1){q[0]/=nl;q[2]=(q[2]+.016*k)/nl-.016*k}
      const ax=Math.min(1.2,Math.abs(q[0])/(.17*k)),sy=(1.452-.13*ax*ax)*k;if(q[1]<sy+.014*k&&q[2]>-.095*k){const bz=(-.078-.022*(1-ax*.6)-.012*lay)*k;if(ax<.78)q[2]=Math.min(q[2],bz);else q[1]=Math.max(q[1],sy+.008*k)}
      cen.push(q);p=q}
    // burgundy painted through the lengths, deeper at the root
    let hf=vn(n[0]*3.1+3,n[2]*3.1+yy*2.3+20),hl=hf*.55+rnd()*.45>.53,v=.7+rnd()*.6,br=mix([.017,.0092,.0066],[.034,.0175,.0118],rnd()),bu=mix([.105,.0075,.020],[.225,.017,.043],rnd()),bo=mix([.060,.0066,.0150],[.118,.0118,.028],rnd()),wd=fly?.0011:thin?mix(.0045,.0075,rnd()):mix(.0055,.0090,rnd());
    if(mum){const g=rnd()<.10?.03:.0;br[0]=.011+g;br[1]=.0085+g*.96;br[2]=.0078+g*.93}out.push({hf:mum?0:hf,br:br.map(x=>x*v),bu:mum?br:bo,fly,p:cen,c0:mix(br,hl?bu:br,.30).map(x=>x*v),hl:hl?1:0,c1:(hl?bu:mix(br,[.034,.0125,.0105],.5)).map(x=>x*v),w:wd*k,n:fly?2:thin?8:10,ao:[.30+.35*crown,.62+.38*Math.max(1-low,lay<.4?1:.35)],s:rnd(),o:rnd()})}
  return out;
}
// stored as small differences, column by column, so that it squeezes well
// every lock becomes many single hairs that start apart on the scalp and gather towards the tip
function strands(locks,per){reseed(777);const out=[];for(const l0 of locks){const Q=l0.p.length>10?11:l0.p.length,l={...l0,p:Array.from({length:Q},(_,i)=>{const x=i/(Q-1)*(l0.p.length-1),j=Math.min(l0.p.length-2,x|0);return mix(l0.p[j],l0.p[j+1],x-j)})},N=Q,big=l.n>=7,S=l.fly?2:Math.max(2,Math.round(per*(big?1:.35))),fr=l.p.map((p,i)=>{const t=norm(sub(l.p[Math.min(N-1,i+1)],l.p[Math.max(0,i-1)])),o=norm([p[0],(p[1]-1.60)*.6,p[2]+1e-4]),a=norm(cross(t,o));return[a,cross(a,t)]});
  for(let s=0;s<S;s++){const an=rnd()*6.283,rad=Math.sqrt(rnd())*l.w*1.35,loose=rnd()<.03?2.3:1,cut=mix(.80,1,Math.pow(rnd(),.6)),ph=rnd()*6.283,fz=(l.br?.0007:.0004)*loose*(.4+rnd()),p=[];let hl=0,c0=l.c0,c1=l.c1;
    if(l.br){hl=rnd()<.04+.46*smooth(.52,.74,l.hf)?1:0;const v=mix(.72,1.3,rnd());c0=mix(l.br,l.bu,hl*.10).map(x=>x*v);c1=(hl?l.bu:mix(l.br,[.040,.0165,.0125],.55)).map(x=>x*v)}
    for(let i=0;i<N;i++){const t=i/(N-1)*cut,x=t*(N-1),j=Math.min(N-2,x|0),f=x-j,q=mix(l.p[j],l.p[j+1],f),g=(1-.60*Math.pow(t,1.5))*rad*(loose>1?1+t*.8:1),[a,b]=fr[j],w=Math.sin(t*9+ph)*fz*smooth(0,.3,t)*N*.12;p.push([0,1,2].map(k=>q[k]+a[k]*(Math.cos(an)*g+w)+b[k]*(Math.sin(an)*g*.62+w*.5)))}
    out.push({p,c0,c1,hl:0,w:0,n:1,ao:l.ao,s:rnd(),o:rnd()})}}return out}
const packBody=b=>{const n=b.mt.length,t=b.ix.length,sz=16+n*18+t*3,buf=new ArrayBuffer(sz),dv=new DataView(buf),U=new Uint8Array(buf);dv.setUint32(0,n,true);dv.setUint32(4,t,true);dv.setFloat32(8,b.h,true);dv.setUint32(12,b.f?1:0,true);let o=16;const col=(m,f,by)=>{let l=0;for(let i=0;i<m;i++){const v=f(i),d=v-l;l=v;for(let k=0;k<by;k++)U[o+k*m+i]=d>>(8*k)&255}o+=m*by};for(let k=0;k<3;k++)col(n,i=>Math.round(b.p[i*3+k]*16000),2);for(let k=0;k<3;k++)col(n,i=>Math.round(b.n[i*3+k]*127),1);col(n,i=>b.mt[i],1);col(n,i=>Math.round(b.ao[i]*255),1);for(let k=0;k<4;k++)col(n,i=>b.bw[i*4+k]<.01?0:b.bi[i*4+k],1);for(let k=1;k<4;k++)col(n,i=>Math.round(b.bw[i*4+k]*255),1);for(let k=0;k<3;k++)col(t/3,i=>b.ix[i*3+k],3);return U};
const openBody=ab=>{const dv=new DataView(ab),U=new Uint8Array(ab),n=dv.getUint32(0,true),t=dv.getUint32(4,true),b={p:new Float32Array(n*3),n:new Float32Array(n*3),mt:new Uint8Array(n),ao:new Float32Array(n),bi:new Uint8Array(n*4),bw:new Float32Array(n*4),ix:new Uint32Array(t),h:dv.getFloat32(8,true),f:!!dv.getUint32(12,true)};let o=16;const col=(m,g,by,sg)=>{const M1=2**(8*by),H1=M1/2;let l=0;for(let i=0;i<m;i++){let d=0;for(let k=0;k<by;k++)d+=U[o+k*m+i]*2**(8*k);l=(l+d)%M1;g(i,sg&&l>=H1?l-M1:l)}o+=m*by};for(let k=0;k<3;k++)col(n,(i,v)=>b.p[i*3+k]=v/16000,2,1);for(let k=0;k<3;k++)col(n,(i,v)=>b.n[i*3+k]=v/127,1,1);col(n,(i,v)=>b.mt[i]=v,1);col(n,(i,v)=>b.ao[i]=v/255,1);for(let k=0;k<4;k++)col(n,(i,v)=>b.bi[i*4+k]=v,1);for(let k=1;k<4;k++)col(n,(i,v)=>b.bw[i*4+k]=v/255,1);for(let i=0;i<n;i++)b.bw[i*4]=1-b.bw[i*4+1]-b.bw[i*4+2]-b.bw[i*4+3];for(let k=0;k<3;k++)col(t/3,(i,v)=>b.ix[i*3+k]=v,3);return b};
G.Kit={I,mul,T,S,RX,RY,RZ,M,sub,add,dot,cross,len,norm,pt,dir,clamp,mix,smooth,rnd,reseed,curve,H,lathe,arcp,sphere,capsule,cyl,box,plate,tube,ringPts,surf,hs,vn,J,BONE,FIT,reach,meshBody,pose,POSE,skin,hair,strands,packBody,openBody};
})(typeof window==="undefined"?globalThis:window);
