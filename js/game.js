// 공룡체스 (Dino Chess) — 오토배틀러 프로토타입
{
// 구형 사파리(iOS 15 이하) 호환: 캔버스 roundRect 대체
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect){CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(typeof r==='number'?r:(r&&r[0])||0,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()}}
window.SC_VER='1.3';
const $=s=>document.querySelector(s);
const rnd=Math.random, ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)), pick=a=>a[Math.floor(rnd()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ================= 도형 정의 ================= */
const f3=n=>+n.toFixed(3), rad=d=>d*Math.PI/180;
const P=pts=>'M'+pts.map(p=>f3(p[0])+' '+f3(p[1])).join('L')+'Z';
const poly=(n,rot=-90,r=1,cy=0)=>P([...Array(n)].map((_,i)=>{const a=rad(rot+360*i/n);return[r*Math.cos(a),cy+r*Math.sin(a)]}));
const star=(n,inr,r=1)=>P([...Array(2*n)].map((_,i)=>{const a=rad(-90+180*i/n),q=i%2?inr*r:r;return[q*Math.cos(a),q*Math.sin(a)]}));
const C=(x,y,r)=>`M${f3(x+r)} ${f3(y)}A${r} ${r} 0 1 0 ${f3(x-r)} ${f3(y)}A${r} ${r} 0 1 0 ${f3(x+r)} ${f3(y)}Z`;
const gearP=P([...Array(32)].map((_,i)=>{const a=rad(i*11.25-90+5.6),q=Math.floor(i/2)%2?.74:1;return[q*Math.cos(a),q*Math.sin(a)]}));
const SH={
 circle:[C(0,0,.95)], triangle:[poly(3,-90,1.12,.22)], square:[poly(4,45,1.12)], diamond:[P([[0,-1.05],[.72,0],[0,1.05],[-.72,0]])],
 pentagon:[poly(5,-90,1,.06)], hexagon:[poly(6,0)],
 cross:[P([[-.33,-1],[.33,-1],[.33,-.33],[1,-.33],[1,.33],[.33,.33],[.33,1],[-.33,1],[-.33,.33],[-1,.33],[-1,-.33],[-.33,-.33]])],
 semi:['M-1 .38A1 1 0 0 1 1 .38Z'],
 pill:['M-.42 -.55L.42 -.55A.55 .55 0 0 1 .42 .55L-.42 .55A.55 .55 0 0 1 -.42 -.55Z'],
 invtri:[poly(3,90,1.12,-.22)], trap:[P([[-.55,-.7],[.55,-.7],[1,.7],[-1,.7]])], para:[P([[-.45,-.7],[1,-.7],[.45,.7],[-1,.7]])],
 hepta:[poly(7,-90,1,.04)], octa:[poly(8,22.5)], kite:[P([[0,-1.05],[.72,-.25],[0,1.05],[-.72,-.25]])],
 drop:['M0 -1.05C.5 -.45 .82 -.05 .82 .28A.82 .82 0 0 1 -.82 .28C-.82 -.05 -.5 -.45 0 -1.05Z'],
 star4:[star(4,.42)], star5:[star(5,.45)], star6:[star(6,.55)],
 crescent:['M.3 -.95A1 1 0 1 0 .3 .95A1.2 1.2 0 0 1 .3 -.95Z'],
 heart:['M0 .92C-1.35 0 -.95 -1.05 0 -.42C.95 -1.05 1.35 0 0 .92Z'],
 ring:[C(0,0,1)+C(0,0,.5),1],
 arrow:[P([[0,-1.05],[.8,-.1],[.3,-.1],[.3,1],[-.3,1],[-.3,-.1],[-.8,-.1]])],
 shield:['M0 -1L.85 -.68L.85 0C.85 .55 .42 .85 0 1.02C-.42 .85 -.85 .55 -.85 0L-.85 -.68Z'],
 star7:[star(7,.5)], star8:[star(8,.5)], hexa:[star(6,.577)+poly(6,0,.36),1],
 hour:[P([[-.8,-1],[.8,-1],[.12,0],[.8,1],[-.8,1],[-.12,0]])], bowtie:[P([[-1,-.8],[0,-.12],[1,-.8],[1,.8],[0,.12],[-1,.8]])],
 bolt:[P([[.25,-1.05],[-.7,.15],[-.08,.15],[-.3,1.05],[.7,-.2],[.08,-.2]])],
 chev:[P([[-1,-.75],[0,.05],[1,-.75],[1,-.05],[0,.8],[-1,-.05]])],
 gear:[gearP+C(0,0,.32),1],
 flower:[[0,1,2,3,4].map(i=>{const a=rad(-90+72*i);return C(.5*Math.cos(a),.5*Math.sin(a),.46)}).join('')+C(0,0,.45)],
 clover:[[0,1,2,3].map(i=>{const a=rad(-45+90*i);return C(.44*Math.cos(a),.44*Math.sin(a),.44)}).join('')],
 spade:['M0 -1.05C.5 -.55 1 -.25 .82 .28C.62 .7 .22 .55 .1 .38L.35 1.02L-.35 1.02L-.1 .38C-.22 .55 -.62 .7 -.82 .28C-1 -.25 -.5 -.55 0 -1.05Z'],
 crown:[P([[-1,.72],[-1,-.62],[-.5,-.05],[0,-.95],[.5,-.05],[1,-.62],[1,.72]])],
 octagram:[star(8,.76)+C(0,0,.3),1], sun:[star(12,.66)],
 eye:['M-1.05 0Q0 -1.05 1.05 0Q0 1.05 -1.05 0Z'+C(0,0,.3),1],
 inf:[C(-.5,0,.5)+C(.5,0,.5)+C(-.5,0,.2)+C(.5,0,.2),1],
 creep:[star(9,.72)]
};
const PATHS={}; for(const k in SH)PATHS[k]=new Path2D(SH[k][0]);
/* ================= 공룡 40종 (종마다 다른 실루엣 · 음영 · 무늬) ================= */
const ell=(cx,cy,rx,ry,rot=0,n=30)=>{const c=Math.cos(rad(rot)),s=Math.sin(rad(rot));return P([...Array(n)].map((_,i)=>{const a=i/n*Math.PI*2,x=Math.cos(a)*rx,y=Math.sin(a)*ry;return[cx+x*c-y*s,cy+x*s+y*c]}))};
function spl(pts,seg=5){if(pts.length<3)return pts.slice();const o=[];for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
 for(let t=0;t<seg;t++){const s=t/seg,s2=s*s,s3=s2*s,f=k=>.5*(2*p1[k]+(-p0[k]+p2[k])*s+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*s2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*s3);o.push([f(0),f(1)])}}o.push(pts[pts.length-1]);return o}
function tube(pts,ws){const sp=spl(pts),n=sp.length,L=[],R=[];
 const W=i=>{const f=i/(n-1)*(ws.length-1),k=Math.min(ws.length-2,Math.floor(f)),u=f-k;return ws[k]*(1-u)+ws[k+1]*u};
 const nrm=i=>{const a=sp[Math.max(0,i-1)],b=sp[Math.min(n-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l,dx/l,dy/l]};
 for(let i=0;i<n;i++){const[nx,ny]=nrm(i),w=W(i);L.push([sp[i][0]+nx*w,sp[i][1]+ny*w]);R.push([sp[i][0]-nx*w,sp[i][1]-ny*w])}
 const cap=(i,dir)=>{const[nx,ny,tx,ty]=nrm(i),w=W(i),c=sp[i],o=[];if(w<.025)return o;for(const a of [60,30,0,-30,-60]){const ca=Math.cos(rad(a)),sa=Math.sin(rad(a));o.push([c[0]+dir*tx*w*ca+dir*nx*w*sa,c[1]+dir*ty*w*ca+dir*ny*w*sa])}return o};
 return P([...L,...cap(n-1,1),...R.reverse(),...cap(0,-1)]);}
const spike=(x,y,w,h,ang=-90)=>{const a=rad(ang),b=rad(ang+90);return P([[x+Math.cos(b)*w/2,y+Math.sin(b)*w/2],[x+Math.cos(a)*h,y+Math.sin(a)*h],[x-Math.cos(b)*w/2,y-Math.sin(b)*w/2]])};
const fan=(a,b,n,len,ang)=>{const pts=[a,b];for(let i=0;i<=n;i++){const t=1-i/n,x=b[0]+(a[0]-b[0])*(1-t),y=b[1]+(a[1]-b[1])*(1-t),aa=rad(ang),l=len*(.7+.3*Math.sin(t*Math.PI));pts.push([x+Math.cos(aa)*l,y+Math.sin(aa)*l]);if(i<n){const t2=1-(i+.5)/n;pts.push([b[0]+(a[0]-b[0])*(1-t2)+Math.cos(aa)*l*.6,b[1]+(a[1]-b[1])*(1-t2)+Math.sin(aa)*l*.6])}}return P(pts)};
const line=pts=>'M'+pts.map(p=>f3(p[0])+' '+f3(p[1])).join('L');
const smooth=pts=>P(spl(pts));
/* 두 발 공룡: 수각류·랩터·조각류·프시타코 */
function BI(o){
 o=Object.assign({bx:-.04,by:-.08,brx:.36,bry:.24,tilt:-8,hx:.62,hy:-.5,hr:.16,snout:.2,head:'pred',neckW:.12,tailY:0,tailW:.19,leg:1,arm:1,armW:1,fx:[]},o);
 const parts=[],det=[],A=(d,f,pz)=>parts.push({d,f,pz,clip:f==='belly'?parts.length-1:-1}),D=(d,t)=>det.push({d,t});
 const{bx,by,brx,bry,hx,hy,hr}=o,hip=[bx-.06,by+.06],has=k=>o.fx.includes(k);
 const leg=(dx,dy,f)=>{const h=[hip[0]+dx,hip[1]+dy],L=o.leg;A(ell(h[0]+.03,h[1]+.12*L,.12*L+.03,.2*L,14),f,f==='base');A(tube([[h[0]+.06,h[1]+.24*L],[h[0]+.12,h[1]+.5*L+.05],[h[0]+.04,.83]],[.07*L+.01,.05*L+.01,.04]),f);A(tube([[h[0]-.02,.865],[h[0]+.2,.875]],[.048,.03]),f);
  D(spike(h[0]+.21,.875,.04,has('sickle')?.05:.06,8),'claw');if(has('sickle'))D(spike(h[0]+.04,.83,.05,.13,-60),'claw')};
 const arm=(dx,dy,f)=>{const s=[bx+brx*.55+dx,by+bry*.3+dy],a=o.arm,w=o.armW;A(tube([s,[s[0]+.07*a,s[1]+.13*a],[s[0]+.16*a,s[1]+.12*a]],[.045*w,.032*w,.022*w]),f);D(spike(s[0]+.17*a,s[1]+.12*a,.03,.05,40),f==='far'?'dark':'ivory');
  if(has('feath')||has('wings4')||has('arch'))A(fan([s[0]-.02,s[1]+.02],[s[0]+.16*a,s[1]+.12*a],has('arch')?6:4,(has('wings4')||has('arch')?.34:.18)*a,115),f==='far'?'far':'accent');
  if(has('thumb'))D(spike(s[0]+.15*a,s[1]+.1*a,.04,.09,-70),'ivory')};
 leg(-.12,-.03,'far');arm(-.05,-.03,'far');
 if(has('wings4'))A(fan([hip[0]-.08,hip[1]+.18],[hip[0]+.08,hip[1]+.52],4,.22,170),'far');
 const ty=o.tailY;A(tube([[bx-brx*.7,by-.02],[bx-brx-.2,by+ty*.3],[bx-brx-.5,by+ty*.65],[-1.1,by+ty]],[o.tailW,o.tailW*.68,o.tailW*.36,.014]),'base',1);
 if(has('feath')||has('wings4')||has('arch'))A(fan([-.62,by+ty*.7],[-1.1,by+ty],has('arch')?7:5,has('arch')?.16:.1,has('wings4')||has('arch')?65:75),'accent');
 if(has('quills'))for(let i=0;i<6;i++)D(spike(-.55-i*.08,by+ty*.5-.06+i*.005,.02,.12-i*.008,-100),'line');
 if(has('sail'))A(smooth([[bx-brx*.95,by-bry*.4],[bx-brx*.6,-.78],[bx-brx*.1,-.98],[bx+brx*.4,-.84],[bx+brx*.8,by-bry*.55],[bx,by-bry*.3]]),'accent');
 const bodyIdx=parts.length;A(ell(bx,by,brx,bry,o.tilt),'base',1);A(ell(bx+.06,by+bry*.62,brx*.8,bry*.5,o.tilt),'belly');
 A(tube([[bx+brx*.5,by-bry*.35],[(bx+brx*.5+hx)/2+.03,(by-bry*.35+hy)/2],[hx-hr*.4,hy+hr*.2]],[o.neckW+.035,o.neckW,o.neckW*.82]),'base',1);
 if(has('dilo')){for(const k of [0,1])A(tube([[hx-hr*.5-k*.05,hy-hr*.6],[hx-k*.05,hy-hr*1.6],[hx+o.snout*.55-k*.05,hy-hr*.55]],[.015,.05,.012]),k?'far':'accent')}
 if(has('tube'))A(tube([[hx-hr*.1,hy-hr*.45],[hx-hr*1.4,hy-hr*1.25],[hx-hr*2.9,hy-hr*1.55]],[hr*.3,hr*.27,hr*.22]),'accent');
 if(has('featCrest'))for(let i=0;i<3;i++)A(spike(hx-hr*.5-i*.04,hy-hr*.55,.04,.12-i*.02,-130),'accent');
 const hd=o.head;
 A(ell(hx,hy,hr,hr*.8,0),'base',1);
 if(hd==='pred'){const gp=o.gape==null?hr*.55:o.gape;
  A(P([[hx-hr*.3,hy+hr*.28],[hx+o.snout*.98,hy+hr*.25],[hx+o.snout*.86,hy+hr*.55+gp],[hx-hr*.3,hy+hr*.62]]),'mouth');
  A(tube([[hx-hr*.4,hy+hr*.55],[hx+o.snout*.88,hy+hr*.5+gp]],[hr*.3,hr*.15]),'base');
  A(tube([[hx,hy-hr*.05],[hx+o.snout,hy+hr*.12]],[hr*.6,hr*.34]),'base');
  for(let i=1;i<=5;i++){const t=i/6;D(spike(hx-hr*.2+(o.snout*.95+hr*.2)*t,hy+hr*.36,.032,.05,90),'ivory');if(gp>.02&&i<5)D(spike(hx-hr*.2+(o.snout*.85+hr*.2)*t,hy+hr*.45+gp*t,.028,.04,-90),'ivory')}
  D(ell(hx+o.snout*.9,hy-hr*.02,.02,.012),'dark');D(line([[hx-hr*.35,hy-hr*.42],[hx+hr*.45,hy-hr*.5]]),'line')}
 if(hd==='beak'||hd==='dome'){A(tube([[hx,hy],[hx+o.snout,hy+hr*.35]],[hr*.6,hr*.3]),'base');D(P([[hx+o.snout*.6,hy+hr*.2],[hx+o.snout+hr*.25,hy+hr*.45],[hx+o.snout*.6,hy+hr*.62]]),'darkfill');D(line([[hx-hr*.2,hy+hr*.45],[hx+o.snout*.7,hy+hr*.45]]),'line')}
 if(hd==='duck'){A(tube([[hx,hy+hr*.05],[hx+o.snout,hy+hr*.45]],[hr*.55,hr*.42]),'base');A(ell(hx+o.snout+hr*.08,hy+hr*.5,hr*.42,hr*.22,20),'accent');D(line([[hx-hr*.2,hy+hr*.5],[hx+o.snout,hy+hr*.62]]),'line')}
 if(hd==='dome'){A(ell(hx-hr*.1,hy-hr*.55,hr*(o.domeR||.85),hr*(o.domeR||.85)*.72),'base',1);if(has('knobs'))for(let i=0;i<5;i++){const a=rad(150+i*30);D(ell(hx-hr*.1+Math.cos(a)*hr*.95,hy-hr*.5+Math.sin(a)*hr*.72,.028,.028),'ivory')}}
 if(has('brow'))A(spike(hx+hr*.05,hy-hr*.62,.07,.09,-100),'accent');
 if(has('cheek'))D(spike(hx-hr*.2,hy+hr*.5,.05,.09,150),'ivory');
 leg(0,0,'base');arm(0,0,'base');
 if(has('wings4'))A(fan([hip[0]-.02,hip[1]+.2],[hip[0]+.14,hip[1]+.54],4,.24,170),'accent');
 if(has('sail'))for(let i=0;i<5;i++){const x=bx-brx*.7+i*brx*.32;D(line([[x,by-bry*.6],[x+.02,-.78-Math.sin((i+1)/6*Math.PI)*.15]]),'line')}
 return{parts,det,eye:[hx+hr*.18,hy-hr*.22,hr*.2],pat:o.pat,bodyIdx,anc:{body:[bx,by,brx,bry,o.tilt],back:[bx+brx*.05,by-bry*.92],neck:[bx+brx*.62,by-bry*.55],chest:[bx+brx*.85,by+bry*.15],head:[hx,hy,hr],hand:[bx+brx*.55+.16*o.arm,by+bry*.3+.12*o.arm],biped:true}}}
/* 네 발 공룡: 용각류·각룡류·검룡류·곡룡류 */
function QU(o){
 o=Object.assign({bx:-.04,by:.02,brx:.42,bry:.27,tilt:0,fx_:.26,hx_:-.24,legW:.09,hindW:.11,frontTop:0,neck:[[.3,-.05],[.5,-.1],[.62,-.08]],neckW:[.15,.12,.1],head:{x:.72,y:-.06,r:.12,t:'sauro',rot:0},tail:[[-.4,-.02],[-.7,.02],[-1.1,.08]],tailW:[.16,.08,.015],fx:[]},o);
 const parts=[],det=[],A=(d,f,pz)=>parts.push({d,f,pz,clip:f==='belly'?parts.length-1:-1}),D=(d,t)=>det.push({d,t});const{bx,by,brx,bry}=o,has=k=>o.fx.includes(k),H=o.head;
 const hind=(dx,f)=>{const x=o.hx_+dx,w=o.hindW;A(ell(x+.02,by+.12,w*1.55,.21,8),f,f==='base');A(tube([[x+.02,by+.2],[x+.04,.55],[x+.01,.84]],[w*1.15,w*.95,w*.85]),f);A(ell(x+.04,.875,w*1.05,.045),f);for(const k of [-1,0,1])D(spike(x+.04+k*w*.6+w*.6,.89,.03,.04,0),'claw')};
 const front=(dx,f)=>{const x=o.fx_+dx,w=o.legW;A(tube([[x,by+.06+o.frontTop],[x+.02,.52],[x+.01,.84]],[w*1.2,w*.95,w*.85]),f,f==='base');A(ell(x+.03,.875,w*1.05,.045),f);for(const k of [-1,0,1])D(spike(x+.03+k*w*.6+w*.6,.89,.03,.04,0),'claw')};
 hind(-.1,'far');if(!has('biped'))front(-.1,'far');
 A(tube(o.tail,o.tailW),'base',1);
 if(has('club'))A(ell(o.tail[o.tail.length-1][0]-.02,o.tail[o.tail.length-1][1],o.clubR||.12,(o.clubR||.12)*.75),'accent');
 if(has('thag')){const t=o.tail[o.tail.length-1];for(let i=0;i<(o.thag||2);i++){A(spike(t[0]+.14+i*.09,t[1]-.02,.04,.2,-125),'ivory');A(spike(t[0]+.14+i*.09,t[1]+.02,.04,.17,-150),'ivory')}}
 if(o.plates){o.plates.forEach(([x,y,h,w,ang])=>A(o.plateType==='spike'?spike(x,y,w||.07,h,ang||-90):smooth([[x-(w||.12)/2,y+.05],[x-(w||.12)*.45,y-h*.55],[x,y-h],[x+(w||.12)*.45,y-h*.55],[x+(w||.12)/2,y+.05]]),'accent'))}
 const bodyIdx=parts.length;A(ell(bx,by,brx,bry,o.tilt),'base',1);A(ell(bx+.05,by+bry*.65,brx*.85,bry*.5,o.tilt),'belly');
 if(o.neck.length)A(tube(o.neck,o.neckW),'base',1);
 if(o.frill){const{cx,cy,R,a0,a1,sp}=o.frill,pts=[];const n=sp?14:10;for(let i=0;i<=n;i++){const a=rad(a0+(a1-a0)*i/n),r=sp&&i%2?R+sp:R;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}pts.push([cx+.04,cy+.06]);A(sp?P(pts):smooth(pts),'accent');
  for(let i=1;i<n;i+=2){const a=rad(a0+(a1-a0)*i/n);D(ell(cx+Math.cos(a)*R*.8,cy+Math.sin(a)*R*.8,.022,.022),'ivory')}}
 const{x,y,r}=H;
 if(H.t==='sauro'){A(ell(x,y,r*1.15,r*.72,H.rot||0),'base',1);A(ell(x+r*.9,y+r*.18,r*.62,r*.45,H.rot||0),'base');D(line([[x+r*.1,y+r*.38],[x+r*1.3,y+r*.3]]),'line');D(ell(x+r*1.25,y-r*.05,.014,.01),'dark')}
 if(H.t==='cera'){A(ell(x,y,r,r*.85,-10),'base',1);A(P([[x+r*.55,y-r*.35],[x+r*1.55,y+r*.3],[x+r*1.25,y+r*.55],[x+r*.75,y+r*.8]]),'base');D(P([[x+r*1.2,y+r*.12],[x+r*1.6,y+r*.32],[x+r*1.28,y+r*.58]]),'darkfill');D(line([[x+r*.1,y+r*.55],[x+r*1.1,y+r*.5]]),'line')}
 if(H.t==='stego'){A(ell(x,y,r*1.2,r*.68,18),'base',1);A(ell(x+r*.85,y+r*.3,r*.55,r*.35,25),'base');D(line([[x,y+r*.35],[x+r*1.2,y+r*.48]]),'line')}
 if(H.t==='ankylo'){A(ell(x,y,r*1.15,r*.8,8),'base',1);A(ell(x+r*.85,y+r*.25,r*.55,r*.45),'base');D(line([[x,y+r*.45],[x+r*1.25,y+r*.42]]),'line');D(spike(x-r*.8,y-r*.45,.06,.1,-150),'ivory');D(spike(x-r*.7,y+r*.45,.06,.09,150),'ivory')}
 (o.horns||[]).forEach(([hx,hy,w,h,ang])=>A(spike(hx,hy,w,h,ang),'ivory'));
 if(o.armor)o.armor.forEach(([ax,ay,ar])=>D(ell(ax,ay,ar,ar*.75),'ivory'));
 if(o.sideSpikes)o.sideSpikes.forEach(([sx,sy,h,ang])=>A(spike(sx,sy,.07,h,ang),'ivory'));
 hind(0,'base');if(!has('biped'))front(0,'base');else A(tube([[o.fx_,by+.05],[o.fx_+.1,by+.2],[o.fx_+.16,by+.22]],[.045,.032,.024]),'base');
 return{parts,det,eye:[x+r*.15,y-r*.18,r*.22],pat:o.pat,bodyIdx,anc:{body:[bx,by,brx,bry,o.tilt],back:[bx-brx*.05,by-bry*.95],neck:o.neck.length?o.neck[0]:[x-r*.7,y+r*.2],chest:[bx+brx*.85,by+bry*.1],head:[x,y,r],hand:has('biped')?[o.fx_+.16,by+.22]:[o.fx_+.01,.66],biped:has('biped'),legW:o.legW}}}
/* 익룡 */
function PT(o){
 o=Object.assign({beak:.28,hr:.08,neck:[[.12,-.05],[.3,-.18],[.42,-.24]],crest:null,tail:false,wingUp:1,big:1},o);
 const parts=[],det=[],A=(d,f,pz)=>parts.push({d,f,pz,clip:f==='belly'?parts.length-1:-1}),D=(d,t)=>det.push({d,t});const s=o.big;
 A(smooth([[.06,.0],[-.05,-.3*s],[-.35*s,-.42*s],[-.95*s,-.22*s],[-.55*s,-.08],[-.25,.08]]),'far');
 A(tube([[-.05,.15],[-.12,.4],[-.05,.48]],[.035,.025,.02]),'far');
 if(o.tail){A(tube([[-.18,.0],[-.5,.06],[-.9,.1]],[.04,.02,.01]),'base');A(P([[-.88,.1],[-.98,.0],[-1.08,.1],[-.98,.2]]),'accent')}
 const wu=o.wingUp,LE=[[.1,-.06],[.02,-.42*s*wu],[-.32*s,-.62*s*wu],[-1.0*s,-.5*s*wu]];
 A(smooth([...LE,[-.62*s,-.3*s*wu],[-.34,-.14],[-.2,.04]]),'mem');
 D(line(spl(LE,4)),'line');
 for(const k of [.3,.55,.8])D(line([[LE[3][0]*k+.02,(-.55*s*wu)*Math.sin(k*2.2)-.05],[-.2-k*.3,-.05-k*.15]]),'thin');
 const bodyIdx=parts.length;A(ell(0,0,.22,.11,-8),'base',1);A(ell(.02,.05,.15,.05,-8),'belly');
 A(tube(o.neck,[.07,.055,.05]),'base',1);
 const n=o.neck[o.neck.length-1],hx=n[0]+o.hr*.5,hy=n[1],hr=o.hr;
 if(o.crest)A(P(o.crest.map(([dx,dy])=>[hx+dx,hy+dy])),'accent');
 A(ell(hx,hy,hr*1.1,hr*.8),'base',1);
 A(P([[hx+hr*.6,hy-hr*.45],[hx+hr+o.beak,hy+hr*.15],[hx+hr*.5,hy+hr*.6]]),'base');
 D(line([[hx+hr*.3,hy+hr*.15],[hx+hr+o.beak*.95,hy+hr*.13]]),'line');
 if(o.teeth)for(let i=1;i<=3;i++)D(spike(hx+hr*.5+o.beak*i/4.5,hy+hr*.17,.025,.035,90),'ivory');
 A(tube([[.1,.08],[.2,.18],[.26,.16]],[.03,.02,.015]),'base');
 return{parts,det,eye:[hx+hr*.1,hy-hr*.2,hr*.3],pat:o.pat,bodyIdx,anc:{body:[0,0,.22,.11,-8],back:[-.02,-.1],neck:o.neck[1],chest:[.16,.03],head:[hx,hy,hr],hand:[.04,-.38],biped:false,legW:.05}}}
const SPECIES={
 /* 수각류 */
 T1:BI({hr:.11,snout:.15,hx:.66,hy:-.62,brx:.3,bry:.17,tailW:.13,neckW:.07,leg:.95,arm:.9,pat:'stripe'}),
 T2:BI({hr:.13,snout:.18,hx:.64,hy:-.58,brx:.33,bry:.2,tailW:.16,neckW:.09,fx:['dilo'],pat:'spot'}),
 T3:BI({hr:.17,snout:.2,brx:.36,bry:.24,fx:['brow'],pat:'stripe'}),
 T4:BI({hr:.13,snout:.34,hx:.58,hy:-.48,brx:.38,bry:.22,tailW:.18,fx:['sail'],pat:'band',arm:1.15,armW:1.2}),
 T5:BI({hr:.23,snout:.22,hx:.58,hy:-.48,brx:.4,bry:.27,tailW:.22,neckW:.15,arm:.55,pat:'stripe'}),
 /* 용각류 */
 S1:QU({fx:['biped'],tilt:-18,brx:.36,bry:.24,by:-.05,hx_:-.2,hindW:.1,fx_:.24,neck:[[.26,-.18],[.45,-.42],[.58,-.52]],neckW:[.13,.09,.07],head:{x:.66,y:-.55,r:.09,t:'sauro'},tail:[[-.35,-.0],[-.7,.0],[-1.08,.1]],tailW:[.15,.08,.012],pat:'spot'}),
 S2:QU({brx:.4,bry:.24,neck:[[.32,-.08],[.6,-.24],[.88,-.32],[1.0,-.3]],neckW:[.14,.08,.06,.055],head:{x:1.04,y:-.31,r:.08,t:'sauro',rot:5},tail:[[-.38,-.02],[-.7,.02],[-.95,.1],[-1.16,.12]],tailW:[.15,.08,.03,.008],legW:.075,hindW:.09,pat:'band'}),
 S3:QU({brx:.43,bry:.29,neck:[[.32,-.1],[.55,-.38],[.74,-.55],[.86,-.56]],neckW:[.19,.14,.11,.09],head:{x:.92,y:-.56,r:.1,t:'sauro',rot:10},tail:[[-.4,-.02],[-.75,.06],[-1.12,.12]],tailW:[.17,.08,.012],legW:.1,hindW:.12,pat:'spot'}),
 S4:QU({tilt:-12,by:-.02,brx:.4,bry:.27,fx_:.24,frontTop:-.06,neck:[[.3,-.2],[.42,-.55],[.48,-.86],[.56,-.98]],neckW:[.15,.11,.08,.07],head:{x:.64,y:-1.0,r:.1,t:'sauro',rot:15},tail:[[-.36,.04],[-.68,.1],[-1.0,.16]],tailW:[.14,.07,.012],legW:.1,hindW:.11,pat:'stripe'}),
 S5:QU({brx:.5,bry:.33,by:0,neck:[[.38,-.12],[.62,-.42],[.82,-.6],[.98,-.62]],neckW:[.2,.15,.11,.09],head:{x:1.04,y:-.62,r:.11,t:'sauro',rot:10},tail:[[-.46,0],[-.82,.06],[-1.14,.12]],tailW:[.2,.1,.015],legW:.12,hindW:.14,fx_:.3,hx_:-.28,pat:'band'}),
 /* 각룡류 */
 C1:BI({head:'beak',hr:.14,snout:.1,hx:.58,hy:-.45,brx:.34,bry:.22,tailW:.15,arm:.9,fx:['quills','cheek'],pat:'spot'}),
 C2:QU({brx:.36,bry:.24,by:.06,neck:[],head:{x:.5,y:-.04,r:.16,t:'cera'},frill:{cx:.42,cy:-.1,R:.24,a0:190,a1:300},tail:[[-.32,.04],[-.62,.08],[-.95,.14]],tailW:[.13,.07,.012],legW:.08,hindW:.1,pat:'band'}),
 C3:QU({brx:.4,bry:.26,neck:[],head:{x:.54,y:-.04,r:.17,t:'cera'},frill:{cx:.44,cy:-.12,R:.24,a0:185,a1:300,sp:.2},horns:[[.72,-.12,.07,.26,-60]],tail:[[-.35,.0],[-.68,.06],[-1.0,.12]],tailW:[.15,.07,.012],pat:'stripe'}),
 C4:QU({brx:.42,bry:.27,neck:[],head:{x:.56,y:-.02,r:.17,t:'cera'},frill:{cx:.4,cy:-.18,R:.42,a0:195,a1:290},horns:[[.56,-.15,.06,.22,-50],[.76,-.04,.05,.1,-60]],tail:[[-.38,.02],[-.7,.06],[-1.02,.12]],tailW:[.16,.08,.012],pat:'spot'}),
 C5:QU({brx:.46,bry:.3,neck:[],head:{x:.6,y:-.02,r:.19,t:'cera'},frill:{cx:.48,cy:-.12,R:.3,a0:190,a1:295},horns:[[.6,-.16,.07,.38,-28],[.53,-.13,.06,.3,-38],[.82,-.02,.05,.12,-60]],tail:[[-.42,.02],[-.75,.06],[-1.08,.12]],tailW:[.17,.08,.012],legW:.11,hindW:.13,pat:'band'}),
 /* 검룡류 */
 St1:QU({brx:.36,bry:.22,by:.08,tilt:-6,neck:[[.28,.06],[.45,.1],[.58,.14]],neckW:[.1,.07,.06],head:{x:.64,y:.14,r:.09,t:'stego'},tail:[[-.32,.02],[-.6,-.02],[-.88,.0]],tailW:[.12,.06,.02],fx:['thag'],thag:2,plateType:'spike',plates:[[-.3,-.08,.13],[-.12,-.12,.14],[.06,-.11,.12],[.2,-.06,.1]],pat:'stripe'}),
 St2:QU({brx:.38,bry:.24,by:.06,tilt:-8,neck:[[.3,.04],[.48,.1],[.6,.14]],neckW:[.1,.07,.06],head:{x:.66,y:.14,r:.09,t:'stego'},tail:[[-.34,0],[-.62,-.04],[-.9,-.02]],tailW:[.13,.06,.02],fx:['thag'],thag:3,plateType:'spike',plates:[[-.42,-.04,.22,.07,-120],[-.26,-.12,.24,.07,-110],[-.08,-.16,.16],[.1,-.14,.13],[.24,-.08,.1]],sideSpikes:[[-.28,.12,.2,-160]],pat:'spot'}),
 St3:QU({brx:.36,bry:.24,by:.06,tilt:-6,neck:[[.28,-.05],[.5,-.28],[.68,-.45],[.78,-.47]],neckW:[.11,.08,.07,.06],head:{x:.84,y:-.46,r:.09,t:'stego',rot:0},tail:[[-.32,0],[-.6,-.03],[-.88,0]],tailW:[.12,.06,.02],fx:['thag'],thag:2,plates:[[-.3,-.12,.16,.1],[-.12,-.16,.18,.1],[.08,-.14,.14,.09],[.3,-.12,.1,.08],[.45,-.26,.1,.07],[.6,-.4,.08,.06]],pat:'band'}),
 St4:QU({brx:.42,bry:.27,by:.04,tilt:-8,neck:[[.32,.04],[.52,.1],[.66,.14]],neckW:[.12,.08,.07],head:{x:.72,y:.15,r:.1,t:'stego'},tail:[[-.38,-.02],[-.68,-.04],[-.98,-.02]],tailW:[.14,.07,.02],fx:['thag'],thag:3,plateType:'spike',plates:[[-.36,-.14,.2,.08],[-.18,-.2,.22,.08],[0,-.21,.2,.08],[.18,-.17,.16,.07],[.32,-.08,.12,.06]],pat:'stripe'}),
 St5:QU({brx:.44,bry:.29,by:.04,tilt:-10,neck:[[.34,.05],[.54,.12],[.68,.16]],neckW:[.12,.08,.07],head:{x:.74,y:.17,r:.1,t:'stego'},tail:[[-.4,-.04],[-.72,-.06],[-1.02,-.04]],tailW:[.15,.07,.02],fx:['thag'],thag:2,plates:[[-.36,-.16,.22,.17],[-.16,-.24,.3,.2],[.06,-.24,.28,.19],[.26,-.16,.2,.15],[.42,-.04,.13,.1]],pat:'spot'}),
 /* 곡룡류 */
 A1:QU({brx:.36,bry:.2,by:.12,neck:[[.3,.08],[.46,.1]],neckW:[.11,.09],head:{x:.54,y:.08,r:.11,t:'ankylo'},tail:[[-.34,.1],[-.6,.12],[-.86,.14]],tailW:[.11,.06,.025],legW:.07,hindW:.08,armor:[[-.2,-.04,.03],[-.05,-.07,.03],[.1,-.05,.03],[.22,0,.025],[-.12,.06,.025],[.04,.04,.025]],pat:'spot'}),
 A2:QU({brx:.42,bry:.22,by:.12,neck:[[.34,.08],[.52,.1]],neckW:[.12,.1],head:{x:.6,y:.08,r:.12,t:'ankylo'},tail:[[-.4,.1],[-.7,.12],[-1.0,.14]],tailW:[.13,.07,.02],sideSpikes:[[-.3,.02,.2,-130],[-.1,-.06,.24,-110],[.12,-.06,.22,-80],[.3,.0,.18,-60],[-.5,.1,.16,-150],[-.7,.12,.12,-150]],pat:'band'}),
 A3:QU({brx:.44,bry:.24,by:.1,neck:[[.36,.06],[.54,.08]],neckW:[.13,.11],head:{x:.62,y:.06,r:.12,t:'ankylo'},tail:[[-.42,.08],[-.74,.12],[-1.06,.16]],tailW:[.14,.07,.015],sideSpikes:[[.3,-.04,.22,-60],[.2,-.1,.18,-80]],armor:[[-.3,-.04,.035],[-.15,-.1,.035],[0,-.12,.035],[.15,-.1,.035],[-.22,.06,.03],[-.06,.02,.03],[.1,.02,.03]],pat:'stripe'}),
 A4:QU({brx:.45,bry:.25,by:.1,neck:[[.38,.06],[.56,.08]],neckW:[.13,.11],head:{x:.64,y:.06,r:.13,t:'ankylo'},tail:[[-.44,.08],[-.76,.1],[-1.0,.12]],tailW:[.13,.06,.04],fx:['club'],clubR:.11,armor:[[-.32,-.04,.04],[-.16,-.12,.04],[0,-.14,.04],[.16,-.12,.04],[.3,-.04,.035],[-.24,.06,.035],[-.08,.02,.035],[.08,.02,.035]],pat:'band'}),
 A5:QU({brx:.5,bry:.27,by:.1,neck:[[.42,.06],[.6,.08]],neckW:[.14,.12],head:{x:.7,y:.06,r:.14,t:'ankylo'},tail:[[-.48,.08],[-.8,.1],[-1.02,.12]],tailW:[.14,.06,.045],fx:['club'],clubR:.15,sideSpikes:[[-.4,.12,.12,-160],[.36,.12,.1,-20]],armor:[[-.36,-.06,.045],[-.18,-.15,.045],[0,-.17,.045],[.18,-.15,.045],[.34,-.06,.04],[-.27,.06,.04],[-.09,.02,.04],[.09,.02,.04],[.25,.06,.035]],pat:'stripe'}),
 /* 랩터 */
 R1:BI({hr:.1,snout:.12,hx:.58,hy:-.52,brx:.24,bry:.14,tailW:.07,neckW:.06,arm:1.35,armW:.8,gape:.0,fx:['arch','featCrest'],pat:null}),
 R2:BI({hr:.1,snout:.12,hx:.6,hy:-.5,brx:.26,bry:.14,tailW:.1,neckW:.06,arm:1.2,armW:.8,gape:.02,fx:['wings4','featCrest'],pat:null}),
 R3:BI({hr:.12,snout:.18,hx:.62,hy:-.48,brx:.3,bry:.17,tailW:.12,neckW:.07,tailY:-.12,arm:1.25,fx:['feath','sickle','featCrest'],pat:'stripe'}),
 R4:BI({hr:.14,snout:.18,hx:.62,hy:-.5,brx:.33,bry:.2,tailW:.14,neckW:.08,tailY:-.1,arm:1.3,armW:1.1,fx:['feath','sickle'],pat:'band'}),
 R5:BI({hr:.16,snout:.2,hx:.6,hy:-.5,brx:.37,bry:.23,tailW:.17,neckW:.1,tailY:-.06,arm:1.35,armW:1.2,fx:['feath','sickle','featCrest'],pat:'stripe'}),
 /* 익룡 */
 P1:PT({beak:.16,hr:.07,tail:true,teeth:true,big:.85,pat:'spot'}),
 P2:PT({beak:.14,hr:.11,tail:true,teeth:true,big:.9,pat:'band'}),
 P3:PT({beak:.24,hr:.07,crest:[[-.04,-.05],[-.06,-.16],[.06,-.06]],pat:'stripe'}),
 P4:PT({beak:.36,hr:.08,crest:[[-.04,-.04],[-.38,-.2],[-.02,.03]],big:1.05,pat:null}),
 P5:PT({beak:.44,hr:.09,neck:[[.12,-.05],[.3,-.25],[.45,-.42],[.52,-.46]],crest:[[-.02,-.05],[-.12,-.22],[.08,-.06]],big:1.15,wingUp:.9,pat:'band'}),
 /* 조각류·후두류 */
 D1:BI({head:'beak',hr:.1,snout:.1,hx:.62,hy:-.5,brx:.28,bry:.17,tailW:.12,neckW:.07,arm:.9,pat:'stripe'}),
 D2:BI({head:'beak',hr:.15,snout:.2,hx:.6,hy:-.42,brx:.42,bry:.28,tailW:.2,neckW:.13,arm:1.3,armW:1.4,tilt:-2,fx:['thumb'],pat:'band'}),
 D3:BI({head:'duck',hr:.14,snout:.14,hx:.6,hy:-.46,brx:.38,bry:.25,tailW:.17,neckW:.11,arm:1.1,fx:['tube'],pat:'stripe'}),
 D4:BI({head:'dome',domeR:1.05,hr:.14,snout:.08,hx:.6,hy:-.42,brx:.36,bry:.24,tailW:.16,neckW:.1,arm:.85,fx:['knobs'],pat:'spot'}),
 D5:BI({head:'duck',hr:.16,snout:.22,hx:.6,hy:-.44,brx:.44,bry:.3,tailW:.21,neckW:.13,arm:1.15,armW:1.25,tilt:-2,pat:'band'})
};
/* 무늬(줄·점·띠)와 Path2D 미리 만들기 */
function patPath(kind,seed){if(!kind)return null;let d='';
 if(kind==='stripe')for(let i=0;i<15;i++){const x=-1.15+i*.155;d+=P([[x,-1.15],[x+.07,-1.15],[x+.08,-.02],[x+.05,.08]])}
 if(kind==='band')for(let i=0;i<10;i++){const x=-1.1+i*.235;d+=smooth([[x,-1.15],[x+.1,-.6],[x+.05,-.1],[x+.08,.12],[x,-.1],[x-.03,-.6],[x-.04,-1.15]])}
 if(kind==='spot'){let r=seed;const R=()=>(r=(r*9301+49297)%233280)/233280;for(let i=0;i<40;i++)d+=ell(-1.1+R()*2.2,-1.05+R()*1.15,.022+R()*.035,.018+R()*.026,R()*180,10)}
 return d}
const DINO={};let sd=7;
for(const k in SPECIES){const s=SPECIES[k];s.parts.forEach(p=>p.p=new Path2D(p.d));s.det.forEach(p=>p.p=new Path2D(p.d));s.patD=patPath(s.pat,sd+=13);s.patP=s.patD?new Path2D(s.patD):null;DINO[k]=s}
/* 종별 색: [몸, 등(진한색), 배, 포인트(돛·골판·볏·날개)] — 레퍼런스처럼 자연스러운 색 */
const PAL={T1:['#c9a46a','#8a6a3c','#f3e4c1','#c0504d'],T2:['#7fb35a','#46702f','#e4ecb6','#e8b13a'],T3:['#aba591','#6b6654','#ebe3cc','#d0604a'],T4:['#e8893a','#a5541c','#f9dcab','#38b4a4'],T5:['#a97d58','#654430','#ecd6b8','#c0504d'],
 S1:['#c9a24c','#876829','#f2e2b2','#a35d2a'],S2:['#8fbf5a','#577f32','#e3efbb','#d8b040'],S3:['#a2c46c','#5c8638','#eaf2cb','#7f9e45'],S4:['#7ea96b','#4b7542','#dbeabb','#3f6a38'],S5:['#b6a68c','#756552','#eadfcd','#8a6e52'],
 C1:['#d9a45a','#966630','#f6e3be','#8a4a2a'],C2:['#c9b17b','#857046','#f0e6c6','#c86a4a'],C3:['#b96b3b','#74401f','#efcba2','#e8b040'],C4:['#8c7caa','#584876','#e0d6ec','#e86a7a'],C5:['#ea8b3a','#ab581c','#f9dbb0','#f2b54c'],
 St1:['#a9a15b','#6b6732','#e4e0b2','#c86040'],St2:['#c99b51','#876127','#f2deb2','#f2e6c6'],St3:['#7ba18b','#476b58','#dbeade','#e8a040'],St4:['#9b8b6b','#62573e','#e5dac2','#c85a3a'],St5:['#f0b24b','#b4752a','#fbe4aa','#c8402c'],
 A1:['#a99b7b','#6b5f48','#e3dac6','#e8dcc0'],A2:['#e8b84b','#a5782a','#f8e3aa','#fff0d0'],A3:['#7b8b6b','#48583e','#d8deca','#e4dcc0'],A4:['#8b7b69','#574a3c','#dfd4c6','#efe2c8'],A5:['#5ea9a9','#376e6e','#e9e1c9','#f2e8c8'],
 R1:['#3d7090','#22445a','#dccca2','#2b5c80'],R2:['#33405a','#1a2030','#6b7a92','#4a74b8'],R3:['#ba8b5b','#6b4828','#eedabb','#8a5a3a'],R4:['#7b8bc9','#485896','#dbdff2','#5a6ab8'],R5:['#a9594b','#682f27','#eecabb','#d8a060'],
 P1:['#4ab8c8','#287886','#dbf1f1','#2b8b99'],P2:['#c9a141','#87681f','#f2e2b2','#a87a30'],P3:['#da8a3b','#97581f','#f6d8aa','#c87a3a'],P4:['#e96b3b','#a5401d','#f9d2b2','#d8602e'],P5:['#8b5ba9','#583877','#e2d2ec','#a07ac0'],
 D1:['#3aa1a9','#226e77','#d9f1e9','#f2d24a'],D2:['#7b7bc9','#484896','#dedef5','#a8a8e8'],D3:['#f0a941','#b46e28','#fbe1b2','#d85a3a'],D4:['#f2b94b','#bd7828','#fbe9ba','#e07a2a'],D5:['#8ba96b','#577840','#e2edca','#c8b050']};
const ACC=['#d0604f','#8f9aa8','#e0a23c','#ff7a59','#ff8fc8','#ff6a3d'];
const BELLY=['#ffd9cf','#dde2e8','#c9efd2','#c9dcff','#e6d3ff','#ffefb8'];
const LAYC={far:(c,p)=>p?p[1]:shadeC(COST_C[c]),dark:(c,p)=>p?p[1]:shadeC(COST_C[c]),belly:(c,p)=>p?p[2]:hexA(BELLY[c],.6),accent:(c,p)=>p?p[3]:ACC[c],ivory:()=>'#f6ead0',mem:(c,p)=>hexA(p?p[3]:ACC[c],.9),darkfill:()=>'#3a2a2a',mouth:()=>'#8e2632',claw:()=>'#2d2320'};
for(const k in DINO)DINO[k].pal=PAL[k];
const COST_C=['#d05a4b','#a3abb6','#40c463','#3d8bfd','#b366f5','#f5b82e'];
const COST_L=['#ff9d8a','#eef1f5','#a6f3bb','#b1d1ff','#e6c8ff','#fff0b8'];
const STARC=['#c98d58','#e3e9f0','#ffd54a'];
$('#gdefs').innerHTML=COST_C.map((c,i)=>`<linearGradient id="gc${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${COST_L[i]}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')+COST_C.map((c,i)=>`<linearGradient id="gv${i}" gradientUnits="userSpaceOnUse" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="${COST_L[i]}"/><stop offset=".42" stop-color="${c}"/><stop offset="1" stop-color="${shadeC(c)}"/></linearGradient>`).join('');
let SVGID=0;
const svg=(sh,cost,size,flip)=>{const D=DINO[sh];
 if(!D)return `<svg viewBox="-1.3 -1.3 2.6 2.6" width="${size}" height="${size}" aria-hidden="true"><path d="${SH[sh][0]}" fill="url(#gc${cost})" fill-rule="${SH[sh][1]?'evenodd':'nonzero'}" stroke="rgba(10,6,20,.6)" stroke-width=".07"/></svg>`;
 const pal=D.pal,ol=shadeC(pal[1]),id='dn'+(SVGID++),[ex,ey,er]=D.eye;let defs=`<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="-1" x2="0" y2="1"><stop offset="0" stop-color="${pal[1]}"/><stop offset=".36" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[0]}"/></linearGradient>`,out='',fill='';
 D.parts.forEach((q,i)=>{if(q.clip<0)out+=`<path d="${q.d}" fill="none" stroke="${ol}" stroke-width=".05" stroke-linejoin="round"/>`;
  if(q.clip>=0)defs+=`<clipPath id="${id}b${i}"><path d="${D.parts[q.clip].d}"/></clipPath>`;
  fill+=`<path d="${q.d}" fill="${q.f==='base'?`url(#${id}g)`:LAYC[q.f](cost,pal)}"${q.clip>=0?` clip-path="url(#${id}b${i})"`:''}/>`;
  if(q.pz&&D.patD){defs+=`<clipPath id="${id}c${i}"><path d="${q.d}"/></clipPath>`;fill+=`<path d="${D.patD}" fill="${hexA(pal[1],.55)}" clip-path="url(#${id}c${i})"/>`}});
 const det=D.det.map(q=>q.t==='line'?`<path d="${q.d}" fill="none" stroke="${ol}" stroke-opacity=".85" stroke-width=".028" stroke-linecap="round"/>`:q.t==='thin'?`<path d="${q.d}" fill="none" stroke="${ol}" stroke-opacity=".4" stroke-width=".02"/>`:`<path d="${q.d}" fill="${LAYC[q.t]?LAYC[q.t](cost,pal):'#3a2a2a'}"${q.t==='ivory'?` stroke="${ol}" stroke-opacity=".6" stroke-width=".015"`:''}/>`).join('');
 const eye=`<circle cx="${ex}" cy="${ey}" r="${er}" fill="#fff8e6" stroke="${ol}" stroke-width=".02"/><circle cx="${ex+er*.12}" cy="${ey}" r="${er*.72}" fill="#d99a24"/><ellipse cx="${ex+er*.15}" cy="${ey}" rx="${er*.2}" ry="${er*.6}" fill="#1a1020"/><circle cx="${ex-er*.2}" cy="${ey-er*.35}" r="${er*.22}" fill="#fff"/>`;
 return `<svg viewBox="-1.2 -1.2 2.4 2.4" width="${size}" height="${size}" aria-hidden="true"><defs>${defs}</defs><g${flip?' transform="scale(-1 1)"':''}>${out}${fill}${det}${eye}</g></svg>`};

/* ================= 특성 · 유닛 ================= */
const ORG={earth:'대지',fire:'불꽃',shadow:'그림자',light:'빛',ice:'얼음',volt:'번개'};
const CLS={guard:'수호자',war:'전사',snip:'저격수',assa:'암살자',heal:'치유사',mage:'마법사'};
const TR={
 earth:{n:'대지',bp:[2,4,6],v:[200,450,800],d:v=>`대지 유닛 최대 체력 +${v}`},
 fire:{n:'불꽃',bp:[2,4,6],v:[15,35,60],d:v=>`불꽃 유닛 공격력 +${v}%, 주문력 +${v}`},
 shadow:{n:'그림자',bp:[2,4,6],v:[20,35,55],d:v=>`그림자 유닛 치명타 확률 +${v}%`},
 light:{n:'빛',bp:[2,4,6],v:[4,8,14],d:v=>`3초마다 아군 전체가 최대 체력의 ${v}% 회복`},
 ice:{n:'얼음',bp:[2,4,6],v:[10,20,35],d:v=>`적 전체 공격 속도 -${v}%`},
 volt:{n:'번개',bp:[2,4,6],v:[20,40,70],d:v=>`번개 유닛 공격 속도 +${v}%`},
 guard:{n:'수호자',bp:[2,4,6],v:[150,320,600],d:v=>`전투 시작 시 아군 전체 보호막 ${v}`},
 war:{n:'전사',bp:[2,4,6],v:[25,55,100],d:v=>`전사 방어력·마법 저항 +${v}`},
 snip:{n:'저격수',bp:[2,4,6],v:[15,35,60],d:v=>`저격수가 주는 피해 +${v}%`},
 assa:{n:'암살자',bp:[2,4],v:[30,70],d:v=>`암살자 치명타 피해 +${v}% (암살자는 항상 적 후방으로 도약)`},
 heal:{n:'치유사',bp:[2,4],v:[15,35],d:v=>`아군 전체 시작 마나 +${v}`},
 mage:{n:'마법사',bp:[2,4,6],v:[25,55,100],d:v=>`마법사 주문력 +${v}`}
};
const RAW=[
['코엘로피시스','T1',1,'fire','war','strike','물어뜯기'],['플라테오사우루스','S1',1,'light','heal','heal','풀잎 치유'],['프시타코사우루스','C1',1,'earth','guard','shield','부리 방패'],['후아양고사우루스','St1',1,'ice','guard','shield','서리 골판'],
['민미','A1',1,'earth','war','stun','꼬리 툭'],['시조새','R1',1,'light','assa','backstab','첫 날갯짓'],['람포린쿠스','P1',1,'volt','snip','strike','번개 다이브'],['힙실로포돈','D1',1,'ice','mage','bolt','박치기 파동'],
['딜로포사우루스','T2',2,'volt','war','nova','전기 볏'],['디플로도쿠스','S2',2,'earth','heal','heal','긴 목 축복'],['프로토케라톱스','C2',2,'fire','guard','shield','불꽃 프릴'],['켄트로사우루스','St2',2,'shadow','guard','stun','가시 반격'],
['아칸토폴리스','A2',2,'ice','war','drain','얼음 갑옷'],['미크로랍토르','R2',2,'shadow','assa','backstab','그림자 활강'],['디모르포돈','P2',2,'fire','snip','volley','불씨 투척'],['이구아노돈','D2',2,'light','mage','nova','자장가'],
['알로사우루스','T3',3,'shadow','war','strike','사냥꾼의 일격'],['아파토사우루스','S3',3,'ice','heal','heal','시원한 물줄기'],['스티라코사우루스','C3',3,'volt','guard','stun','전기 뿔'],['미라가이아','St3',3,'earth','guard','shield','긴 목 방벽'],
['노도사우루스','A3',3,'fire','war','nova','용암 굴리기'],['벨로키랍토르','R3',3,'volt','assa','backstab','번개 발톱'],['프테로닥틸루스','P3',3,'light','snip','volley','빛의 깃털'],['파라사우롤로푸스','D3',3,'shadow','mage','bolt','공명 나팔'],
['스피노사우루스','T4',4,'ice','war','drain','물보라 턱'],['브라키오사우루스','S4',4,'light','heal','heal','하늘의 숨결'],['펜타케라톱스','C4',4,'shadow','guard','shield','그림자 프릴'],['다센트루루스','St4',4,'fire','guard','stun','불꽃 골판'],
['에우오플로케팔루스','A4',4,'volt','war','strike','천둥 곤봉'],['데이노니쿠스','R4',4,'earth','assa','backstab','대지 도약'],['프테라노돈','P4',4,'ice','snip','strike','빙결 급강하'],['파키케팔로사우루스','D4',4,'fire','mage','meteor','운석 박치기'],
['티라노사우루스','T5',5,'fire','war','nova','왕의 포효'],['아르젠티노사우루스','S5',5,'earth','heal','heal','대지의 거인'],['트리케라톱스','C5',5,'light','guard','shield','세 뿔 방벽'],['스테고사우루스','St5',5,'volt','guard','stun','전격 골판'],
['안킬로사우루스','A5',5,'shadow','war','drain','그림자 곤봉'],['유타랍토르','R5',5,'ice','assa','backstab','빙하 습격'],['케찰코아틀루스','P5',5,'volt','snip','volley','폭풍 날개'],['샨퉁고사우루스','D5',5,'shadow','mage','meteor','대지 울림']];
const U=RAW.map(([n,sh,cost,org,cls,sk,skn],i)=>({i,n,sh,cost,org,cls,sk,skn}));
const CT={
 guard:{hp:1.3,ad:.85,as:.6,ar:45,mr:40,rng:1,mana:[20,90]},
 war:{hp:1.15,ad:1,as:.7,ar:35,mr:30,rng:1,mana:[0,70]},
 snip:{hp:.75,ad:1.05,as:.75,ar:15,mr:15,rng:4,mana:[0,70]},
 assa:{hp:.85,ad:1.1,as:.8,ar:20,mr:20,rng:1,mana:[0,60]},
 heal:{hp:.8,ad:.7,as:.65,ar:20,mr:25,rng:3,mana:[20,80]},
 mage:{hp:.75,ad:.75,as:.65,ar:15,mr:20,rng:3,mana:[20,70]}
};
const COSTHP=[0,560,640,780,920,1080], COSTAD=[0,48,55,64,76,90], SKB=[0,180,240,310,400,520];
const SKD={shield:'자신에게 큰 보호막, 주변 아군에게 작은 보호막',strike:'대상에게 강력한 일격(물리)',backstab:'체력이 가장 낮은 적 뒤로 순간이동해 일격',
 heal:'체력 비율이 가장 낮은 아군 2명 회복',stun:'대상에게 마법 피해 + 1.5초 기절',bolt:'가장 먼 적에게 강한 마법 화살',
 volley:'가까운 적 3명에게 동시 사격',nova:'주변의 모든 적에게 마법 피해',meteor:'대상 주변 범위에 마법 피해',drain:'대상에게 마법 피해를 주고 그만큼 회복'};
const ODDS={1:[100,0,0,0,0],2:[100,0,0,0,0],3:[75,25,0,0,0],4:[55,30,15,0,0],5:[45,33,20,2,0],6:[30,40,25,5,0],7:[19,30,40,10,1],8:[18,25,32,22,3],9:[10,20,25,35,10]};
const XPNEED={1:2,2:2,3:6,4:10,5:20,6:36,7:48,8:72};
const POOL=[0,22,20,17,10,9], STG_DMG=[0,0,2,5,8,10,12,17,20];

/* ================= 아이템 ================= */
const COMP=[
 {k:'sword',n:'대검',g:'검',c:'#e5534b',s:{ad:12},d:'공격력 +12'},
 {k:'bow',n:'곡궁',g:'활',c:'#e3b341',s:{as:.12},d:'공격 속도 +12%'},
 {k:'chain',n:'사슬 갑옷',g:'갑',c:'#9aa4ae',s:{ar:20},d:'방어력 +20'},
 {k:'cloak',n:'망토',g:'망',c:'#7b8cff',s:{mr:20},d:'마법 저항 +20'},
 {k:'rod',n:'지팡이',g:'봉',c:'#4aa8ff',s:{ap:12},d:'주문력 +12'},
 {k:'tear',n:'눈물',g:'물',c:'#5fd4e0',s:{mana:15},d:'시작 마나 +15'},
 {k:'belt',n:'허리띠',g:'띠',c:'#4cc26a',s:{hp:150},d:'체력 +150'},
 {k:'glove',n:'장갑',g:'장',c:'#f08a3c',s:{crit:.15},d:'치명타 확률 +15%'}];
const CIDX={}; COMP.forEach((c,i)=>CIDX[c.k]=i);
const ikey=(a,b)=>CIDX[a]<=CIDX[b]?a+'+'+b:b+'+'+a;
const IT={}; COMP.forEach(c=>IT[c.k]={k:c.k,n:c.n,g:c.g,c1:c.c,c2:c.c,s:c.s,d:c.d,comp:true});
const CRAW=[
 ['sword','sword','거인의 대검',{ad:25},null,'추가 공격력 +25'],['sword','bow','질풍검',{},'stackAS','공격할 때마다 공격 속도 +5% (중첩)'],
 ['sword','chain','부활의 검',{},'revive','처음 쓰러질 때 체력 40%로 부활'],['sword','cloak','흡혈검',{},'lifesteal','준 피해의 25% 회복'],
 ['sword','rod','마검',{ad:15,ap:15},null,'공격력·주문력 +15 추가'],['sword','tear','영혼의 칼',{},'manaOnHit','기본 공격 시 마나 +5 추가'],
 ['sword','belt','광전사 도끼',{},'berserk','체력 50% 이하일 때 주는 피해 +35%'],['sword','glove','처형자의 칼',{critDmg:.4},null,'치명타 피해 +40%'],
 ['bow','bow','쾌속궁',{as:.35},null,'공격 속도 +35% 추가'],['bow','chain','서리 발톱',{},'chill','공격한 대상 공격 속도 -25% (2초)'],
 ['bow','cloak','바람 망토',{dodge:.25},null,'기본 공격 25% 회피'],['bow','rod','연사봉',{},'stackAP','공격할 때마다 주문력 +4 (중첩)'],
 ['bow','tear','전격 충전기',{},'chain','3번째 공격마다 적 3명에게 마법 피해 70'],['bow','belt','화염 활',{},'burn','공격 시 3초간 초당 30 화상 피해'],
 ['bow','glove','연타 장갑',{},'double','25% 확률로 한 번 더 공격'],['chain','chain','철벽 갑옷',{ar:60},null,'방어력 +60 추가'],
 ['chain','cloak','균형의 방패',{},'startShield','전투 시작 시 보호막 350'],['chain','rod','수호 목걸이',{},'teamShield','전투 시작 시 주변 아군 보호막 250'],
 ['chain','tear','기사의 서약',{},'manaOnHurt','공격받을 때 마나 +4 추가'],['chain','belt','가시 갑옷',{},'thorns','근접 공격한 적에게 마법 피해 45 반사'],
 ['chain','glove','강철 건틀릿',{hp:200},null,'체력 +200 추가'],['cloak','cloak','마력 장벽',{mr:60},null,'마법 저항 +60 추가'],
 ['cloak','rod','저주 구슬',{},'shred','공격 시 대상 마법 저항 -10 (최대 -50)'],['cloak','tear','정화의 성배',{},'teamMana','3초마다 주변 아군 마나 +10'],
 ['cloak','belt','용의 비늘',{hp:300},null,'체력 +300 추가'],['cloak','glove','처단의 망토',{},'execute','체력 12% 이하의 적을 즉시 처치'],
 ['rod','rod','대마법사 모자',{ap:45},null,'주문력 +45 추가'],['rod','tear','마나 원천',{},'manaRefund','스킬 사용 후 마나 25로 시작'],
 ['rod','belt','정령의 구슬',{},'regen','매초 최대 체력 2% 회복'],['rod','glove','보석 건틀릿',{critDmg:.2},'spellcrit','스킬도 치명타 가능, 치명타 피해 +20%'],
 ['tear','tear','여신의 눈물',{},'manaReduce','최대 마나 -20%'],['tear','belt','생명의 서',{},'healOnCast','스킬 사용 시 최대 체력 15% 회복'],
 ['tear','glove','정의의 손',{ad:10,ap:10},'justice','공격력·주문력 +10, 준 피해의 12% 회복'],['belt','belt','거인의 심장',{hp:600},null,'체력 +600 추가'],
 ['belt','glove','덩치 장갑',{hp:150,crit:.1},null,'체력 +150, 치명타 +10% 추가'],['glove','glove','날카로운 장갑',{crit:.4},null,'치명타 확률 +40% 추가']];
CRAW.forEach(([a,b,n,x,fx,d])=>{const s={};[IT[a].s,IT[b].s,x].forEach(o=>{for(const k in o)s[k]=(s[k]||0)+o[k]});const k=ikey(a,b);IT[k]={k,n,g:n[0],c1:IT[ikey(a,a)]?COMP[CIDX[a]].c:'',c2:COMP[CIDX[b]].c,s,fx,d,comp:false,a,b};IT[k].c1=COMP[CIDX[CIDX[a]<=CIDX[b]?a:b]].c;IT[k].c2=COMP[CIDX[CIDX[a]<=CIDX[b]?b:a]].c});
const FULLS=Object.values(IT).filter(i=>!i.comp);
const SN={ad:'공격력',as:'공격 속도',ar:'방어력',mr:'마법 저항',ap:'주문력',mana:'시작 마나',hp:'체력',crit:'치명타',critDmg:'치명타 피해',dodge:'회피'};
const fmtS=s=>Object.entries(s).map(([k,v])=>`${SN[k]} +${['as','crit','critDmg','dodge'].includes(k)?Math.round(v*100)+'%':v}`).join(', ');
const itTip=k=>{const it=IT[k];return it.comp?`${it.n}\n${it.d}`:`${it.n}  (${IT[it.a].n} + ${IT[it.b].n})\n${it.d}\n${fmtS(it.s)}`};
const itHTML=(k,i,cls='')=>{const it=IT[k];return `<div class="it ${it.comp?'':'full'} ${cls}" style="--a:${it.c1};--b:${it.c2}" data-tip="${itTip(k)}" ${i!=null?`data-item="${i}"`:''}>${itemIcon(k)}</div>`};
const randComp=()=>pick(COMP).k, randFull=()=>pick(FULLS).k;
/* 아이템 아이콘 (재료 8종) */
const IICON={
 sword:[P([[0,-1.05],[.15,-.82],[.15,.32],[-.15,.32],[-.15,-.82]])+P([[-.52,.32],[.52,.32],[.52,.5],[-.52,.5]])+P([[-.1,.5],[.1,.5],[.1,.84],[-.1,.84]])+C(0,.93,.14)],
 bow:['M-.38 -.98Q1 0 -.38 .98L-.26 .8Q.66 0 -.26 -.8Z'+P([[-.4,-.92],[-.33,-.92],[-.33,.92],[-.4,.92]])+P([[-.72,-.05],[.5,-.05],[.5,.05],[-.72,.05]])+P([[.48,-.17],[.82,0],[.48,.17]])],
 chain:['M-.55 -.86L-.2 -.86Q0 -.58 .2 -.86L.55 -.86L.88 -.48L.66 -.24L.62 .88L-.62 .88L-.66 -.24L-.88 -.48Z'],
 cloak:['M-.32 -.9L.32 -.9L.5 -.58Q.92 .4 .78 .92Q.4 .72 0 .92Q-.4 .72 -.78 .92Q-.92 .4 -.5 -.58Z'+C(0,-.6,.14)],
 rod:[P([[-.08,-.32],[.08,-.32],[.08,1],[-.08,1]])+C(0,-.64,.33)+P([[-.3,-.36],[.3,-.36],[.22,-.22],[-.22,-.22]])],
 tear:[SH.drop[0]],
 belt:[P([[-1,-.2],[-.4,-.2],[-.4,.2],[-1,.2]])+P([[.4,-.2],[1,-.2],[1,.2],[.4,.2]])+P([[-.4,-.46],[.4,-.46],[.4,.46],[-.4,.46]])+P([[-.22,-.28],[.22,-.28],[.22,.28],[-.22,.28]])+P([[-.05,-.28],[.05,-.28],[.05,.12],[-.05,.12]]),1],
 glove:['M-.56 1L-.6 -.08L-.84 -.42L-.66 -.56L-.38 -.2L-.42 -.86L-.21 -.9L-.13 -.28L-.09 -1L.12 -1L.12 -.28L.22 -.9L.43 -.86L.38 -.2L.47 -.64L.66 -.56L.6 .1L.56 1Z']
};
const IIPATH={};for(const k in IICON)IIPATH[k]=new Path2D(IICON[k][0]);
const ipath=(k,stroke=.12)=>`<path d="${IICON[k][0]}" fill="#fff" fill-rule="${IICON[k][1]?'evenodd':'nonzero'}" stroke="#25301d" stroke-width="${stroke}" stroke-linejoin="round"/>`;
function itemIcon(k){const it=IT[k];
 if(it.comp)return `<svg viewBox="-1.25 -1.25 2.5 2.5" class="ii" aria-hidden="true">${ipath(k)}</svg>`;
 const a=CIDX[it.a]<=CIDX[it.b]?it.a:it.b,b=a===it.a?it.b:it.a;
 return `<svg viewBox="-1.25 -1.25 2.5 2.5" class="ii" aria-hidden="true"><g transform="translate(-.18 -.18) scale(.86)">${ipath(a,.14)}</g><circle cx=".66" cy=".66" r=".52" fill="${COMP[CIDX[b]].c}" stroke="#25301d" stroke-width=".11"/><g transform="translate(.66 .66) scale(.36)">${ipath(b,.3)}</g></svg>`}

/* ================= 증강 ================= */
const AUGS=[
 {k:'gold',n:'황금 주머니',d:'즉시 12골드 획득',now:()=>{G.gold+=12}},
 {k:'comps',n:'재료 꾸러미',d:'무작위 아이템 재료 2개',now:()=>{giveItem(randComp());giveItem(randComp())}},
 {k:'full',n:'완성품 상자',d:'무작위 완성 아이템 1개',now:()=>{giveItem(randFull())}},
 {k:'xp',n:'벼락치기',d:'즉시 경험치 +10',now:()=>addXp(10)},
 {k:'hp',n:'강철 피부',d:'아군 전체 최대 체력 +150'},
 {k:'as',n:'광폭화',d:'아군 전체 공격 속도 +15%'},
 {k:'ap',n:'주문 강화',d:'아군 전체 주문력 +20'},
 {k:'int',n:'이자 왕',d:'이자 상한 5 → 8골드'},
 {k:'roll',n:'무료 새로고침',d:'매 라운드 무료 새로고침 1회'},
 {k:'heart',n:'두근두근',d:'플레이어 체력 +20',now:()=>{me().hp+=20}}];

/* ================= 상태 ================= */
let G, uid=1;
const AVS=[['T5',5],['C3',3],['S4',4],['R2',2],['P3',3],['St1',1],['A4',4],['D3',3],['T2',2],['C5',5]];
let PROF={nick:'',av:'T5',best:0,games:0};
try{const p=JSON.parse(localStorage.getItem('shapechess.profile')||'null');if(p&&typeof p==='object')PROF=Object.assign(PROF,p);if(!AVS.some(a=>a[0]===PROF.av))PROF.av='T5'}catch(e){}
function saveProf(){try{localStorage.setItem('shapechess.profile',JSON.stringify(PROF))}catch(e){}}
const NAMES=['쥬라기왕','화석탐험가','공룡박사','랩터헌터','화산소년','고사리숲','알깨기','발자국','백악기','호박화석'];
const me=()=>G.players[0];
function newGame(){
 G={stage:1,round:1,phase:'plan',timer:30,planTime:30,gold:0,lv:1,xp:0,board:{},bench:Array(9).fill(null),items:[],shop:[],lock:false,
  pool:U.map(d=>POOL[d.cost]),ws:0,ls:0,aug:[],emb:{},freeRoll:0,speed:G?G.speed:1,opp:null,lastOpp:null,fighters:null,proj:[],fx:[],floats:[],loot:[],parts:[],timers:[],hitstop:0,shake:0,ct:0,resT:0,sel:null,over:false,
  players:[{name:PROF.nick||'나',hp:100,me:true,alive:true,av:PROF.av,avc:AVS.find(a=>a[0]===PROF.av)[1]}].concat(shuffle(NAMES.slice()).slice(0,7).map((n,i)=>({name:n,av:['S1','R3','A2','P4','D1','St3','C2'][i],avc:[1,3,2,4,1,3,2][i],hp:100,alive:true,lv:1,bonus:rnd()<.5?1:0,focus:shuffle(Object.keys(TR)).slice(0,2)})))};
 closeModal();UIS.gold=null;UIS.lv=null;UIS.hp=null;UIS.tiers={};UIS.php={};UIS.items=0;$('#players').innerHTML=''; startPlan();
}
const rtype=(s=G.stage,r=G.round)=>s===1?(r===1?'carousel':'creep'):r===3?'carousel':r===7?'creep':'pvp';
const rmax=s=>s===1?4:7;
const aliveAIs=()=>G.players.filter(p=>!p.me&&p.alive);

/* ================= 보드 좌표 ================= */
const cv=$('#cv'), ctx=cv.getContext('2d');
const W=480, CW=62, CH=54, ROWS=8, OX=(W-CW*7.5)/2, OY=18, BY=OY+ROWS*CH+14, BS=51, BX=(W-BS*9)/2, H=BY+BS+5;
let dpr=1;
function resize(){dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1));cv.width=W*dpr;cv.height=H*dpr}
resize(); addEventListener('resize',resize);
const cellXY=(r,c)=>[OX+c*CW+(r%2?CW/2:0)+CW/2,OY+r*CH+CH/2];
const benchXY=i=>[BX+i*BS+BS/2,BY+BS/2];
function hitCell(x,y){let b=null,bd=(CW*.52)**2;for(let r=0;r<ROWS;r++)for(let c=0;c<7;c++){const[cx,cy]=cellXY(r,c),d=(x-cx)**2+(y-cy)**2;if(d<bd){bd=d;b={r,c}}}return b}
function hitBench(x,y){if(y<BY-4||y>BY+BS+4)return -1;const i=Math.floor((x-BX)/BS);return i>=0&&i<9?i:-1}
function toCv(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}

/* ================= 유닛 관리 ================= */
const boardCount=()=>Object.keys(G.board).length;
const getAt=l=>l.t==='bench'?G.bench[l.i]:G.board[l.k]||null;
function setAt(l,u){if(l.t==='bench')G.bench[l.i]=u;else if(u)G.board[l.k]=u;else delete G.board[l.k]}
function locate(u){const i=G.bench.indexOf(u);if(i>=0)return{t:'bench',i};for(const k in G.board)if(G.board[k]===u)return{t:'board',k};return null}
const newUnit=(key,star=1,items=[])=>({id:uid++,key,star,items,pop:performance.now()/1000});
function starBurst(l,star){const[x,y]=locXY(l);const c=STARC[star-1];ring(x,y,c,CW*1.3,.6,5);ring(x,y,'#ffffff',CW*.8,.4,3);for(let i=0;i<18;i++){const a=i/18*Math.PI*2;part({x,y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,c,kind:'star',life:.7,size:5,drag:3,vr:6})}G.fx.push({k:'pillar',x,y,c:'#ffe58f',t:0,life:.8})}
const sellVal=u=>{const c=U[u.key].cost;return u.star===1?c:c*3**(u.star-1)-(c>1?1:0)};

function checkMerge(){
 const combat=G.phase!=='plan'&&G.phase!=='carousel';
 for(let guard=0;guard<10;guard++){
  const groups={};
  const all=G.bench.map((u,i)=>u&&{u,l:{t:'bench',i}}).filter(Boolean);
  if(!combat)for(const k in G.board)all.push({u:G.board[k],l:{t:'board',k}});
  for(const e of all)if(e.u.star<3)(groups[e.u.key+'_'+e.u.star]=groups[e.u.key+'_'+e.u.star]||[]).push(e);
  const g=Object.values(groups).find(g=>g.length>=3);
  if(!g)return;
  g.sort((a,b)=>(a.l.t==='board'?0:1)-(b.l.t==='board'?0:1)||((a.l.i==null?0:a.l.i)-(b.l.i==null?0:b.l.i)));
  const three=g.slice(0,3), items=three.flatMap(e=>e.u.items);
  const nu=newUnit(three[0].u.key,three[0].u.star+1,items.slice(0,3));
  items.slice(3).forEach(giveItem);
  three.forEach(e=>setAt(e.l,null)); setAt(three[0].l,nu);nu.pop=performance.now()/1000;starBurst(three[0].l,nu.star);
  toast(`${U[nu.key].n} ${'★'.repeat(nu.star)} 합성!`);
 }
}
function compactBench(){if(G.bench.length>9){const extra=G.bench.splice(9);for(const u of extra){if(!u)continue;const f=G.bench.indexOf(null);if(f>=0)G.bench[f]=u;else sellUnit(u)}}}
function addToBench(key){const f=G.bench.indexOf(null);if(f>=0){G.bench[f]=newUnit(key);checkMerge();return true}
 G.bench.push(newUnit(key));checkMerge();if(G.bench.length>9&&G.bench[9]){G.bench.pop();return false}compactBench();return true}
function canBuy(key){
 if(G.bench.includes(null))return true;
 const combat=G.phase==='combat'||G.phase==='result';
 const same=G.bench.filter(u=>u&&u.key===key&&u.star===1).length+(combat?0:Object.values(G.board).filter(u=>u.key===key&&u.star===1).length);
 return same>=2;
}
function ownedCount(key){return G.bench.filter(u=>u&&u.key===key&&u.star===1).length+Object.values(G.board).filter(u=>u.key===key&&u.star===1).length}
function buy(i){
 const key=G.shop[i];if(key==null)return;const d=U[key];
 if(G.gold<d.cost)return toast('골드가 부족해요');
 if(!canBuy(key))return toast('대기석이 가득 찼어요');
 G.gold-=d.cost;G.pool[key]--;G.shop[i]=null;addToBench(key);const bi=G.bench.findIndex(u=>u&&u.key===key&&performance.now()/1000-u.pop<.2);if(bi>=0){const[x,y]=benchXY(bi);burst(x,y,COST_C[d.cost],12,150,'star',{size:4,vr:5});ring(x,y,COST_L[d.cost],CW*.6,.4,3)}renderUI();
}
function sellUnit(u){const l=locate(u);if(l)setAt(l,null);G.gold+=sellVal(u);G.pool[u.key]+=3**(u.star-1);u.items.forEach(giveItem);if(G.sel===u){G.sel=null;$('#info').innerHTML='<span class="empty-note">유닛을 클릭하면 능력치와 스킬이 보여요.</span>'}}
function sellAt(l){const u=getAt(l);if(!u)return;toast(`${U[u.key].n} 판매 +${sellVal(u)}`);sellUnit(u);renderUI()}
function locXY(l){if(l.t==='bench')return benchXY(l.i);const[r,c]=l.k.split(',').map(Number);return cellXY(r,c)}
function puff(l,c='#ffffff'){const[x,y]=locXY(l);ring(x,y+10,c,CW*.7,.4,3);for(let i=0;i<8;i++){const a=rnd()*Math.PI*2;part({x:x+Math.cos(a)*12,y:y+14,vx:Math.cos(a)*70,vy:Math.sin(a)*25-20,c:'rgba(255,255,255,.75)',kind:'smoke',life:.45,size:4,drag:3})}}
function moveTo(a,b){
 if(a.t===b.t&&(a.i===b.i&&a.k===b.k))return;
 const ua=getAt(a),ub=getAt(b);
 if(a.t==='bench'&&b.t==='board'&&!ub&&boardCount()>=G.lv)return toast(`배치 한도 ${G.lv}명 — 레벨을 올려야 해요`);
 setAt(a,ub);setAt(b,ua);const nowS=performance.now()/1000;if(ua){ua.pop=nowS;puff(b,b.t==='board'?TEAM[0]:'#ffffff')}if(ub){ub.pop=nowS}renderUI();
}
function giveItem(k){G.items.push(k)}
function equip(u,idx){
 const k=G.items[idx];if(!u||k==null)return;const it=IT[k];G.itemSel=null;
 const live=G.fighters&&!G.bench.includes(u);if(live)setTimeout(()=>toast('전투 중 장착 — 다음 전투부터 적용돼요'),900);
 if(it.comp){const ci=u.items.findIndex(x=>IT[x].comp);if(ci>=0){const nk=ikey(u.items[ci],k);u.items[ci]=nk;G.items.splice(idx,1);toast(`${IT[nk].n} 완성!`);renderUI();refreshInfo();return}}
 if(u.items.length>=3)return toast('아이템은 최대 3개');
 u.items.push(k);G.items.splice(idx,1);renderUI();refreshInfo();
}
function rollCost(lv){let r=rnd()*100;const o=ODDS[lv];for(let i=0;i<5;i++){r-=o[i];if(r<0)return i+1}return 1}
function rollUnit(){for(let cost=rollCost(G.lv);cost>0;cost--){const c=U.filter(d=>d.cost===cost&&G.pool[d.i]>0);if(c.length){let t=c.reduce((s,d)=>s+G.pool[d.i],0)*rnd();for(const d of c){t-=G.pool[d.i];if(t<0)return d.i}return c[0].i}}return null}
function rollShop(){G.shop=[0,1,2,3,4].map(rollUnit);G.deal=true}
function addXp(n){if(G.lv>=9)return;G.xp+=n;while(G.lv<9&&G.xp>=XPNEED[G.lv]){G.xp-=XPNEED[G.lv];G.lv++;toast(`레벨 ${G.lv}! 배치 한도 +1`)}if(G.lv>=9)G.xp=0}
function traitCountsOf(list){const seen=new Set(),cnt={};for(const u of list){if(seen.has(u.key))continue;seen.add(u.key);const d=U[u.key];cnt[d.org]=(cnt[d.org]||0)+1;cnt[d.cls]=(cnt[d.cls]||0)+1}return cnt}
function traitCounts(){const c=traitCountsOf(Object.values(G.board));for(const t in G.emb)c[t]=(c[t]||0)+G.emb[t];return c}
const tierOf=(t,n)=>{let k=-1;TR[t].bp.forEach((b,i)=>{if(n>=b)k=i});return k};

/* ================= 라운드 흐름 ================= */
function income(){
 const base=G.stage===1?3:5, cap=G.aug.includes('int')?8:5, int=Math.min(Math.floor(G.gold/10),cap), st=Math.max(G.ws,G.ls), sb=st>=5?3:st>=4?2:st>=2?1:0;
 G.gold+=base+int+sb; toast(`+${base+int+sb} 골드 (기본 ${base} · 이자 ${int}${sb?` · 연속 ${sb}`:''})`);
}
function startPlan(){
 G.fighters=null;G.proj=[];G.fx=[];G.floats=[];G.loot=[];G.parts=[];G.timers=[];G.phase='plan';
 const t=rtype();
 if(t!=='carousel'){income();addXp(2)}
 G.freeRoll=G.aug.filter(a=>a==='roll').length;
 checkMerge();
 if(G.lock&&G.shop.some(k=>k!=null)){G.lock=false;G.deal=true;setTimeout(()=>toast('잠금해 둔 상점을 유지했어요 (잠금은 자동 해제)'),900)}else{G.lock=false;rollShop()}
 G.timer=G.planTime=t==='carousel'?15:30;
 for(const p of aliveAIs()){p.lv=G.stage===1?G.round:Math.min(9,G.stage+2+p.bonus);p.board=G.stage>=2?genBoard(p):[]}
 G.scout=null;$('#scoutBar').hidden=true;
 G.opp=null;
 if(t==='pvp'){let c=aliveAIs();if(c.length>1)c=c.filter(p=>p!==G.lastOpp);G.opp=pick(c);G.lastOpp=G.opp}
 renderUI();
 banner(`${G.stage}-${G.round}`);
 if(t==='carousel')openCarousel();
 else if((G.stage===2&&G.round===1)||(G.stage===3&&G.round===2)||(G.stage===4&&G.round===2))openAugment();
}
function nextRound(){G.round++;if(G.round>rmax(G.stage)){G.stage++;G.round=1}startPlan()}

function autoFill(){
 const free=[];for(const r of [4,5,6,7])for(let c=0;c<7;c++)if(!G.board[r+','+c])free.push([r,c]);
 for(let i=0;i<9&&boardCount()<G.lv;i++){const u=G.bench[i];if(!u)continue;const ranged=CT[U[u.key].cls].rng>1;
  const order=ranged?free.slice().reverse():free;const spot=order.shift();if(!spot)break;free.splice(free.indexOf(spot),1);
  G.board[spot[0]+','+spot[1]]=u;G.bench[i]=null}
}
function genBoard(ai){
 const lv=ai.lv,s=G.stage,list=[],used=new Set();
 for(let n=0;n<lv;n++){
  const cost=rollCost(lv);let c=U.filter(d=>d.cost===cost&&!used.has(d.i));
  const fav=c.filter(d=>ai.focus.includes(d.org)||ai.focus.includes(d.cls));
  if(fav.length&&rnd()<.7)c=fav;if(!c.length)c=U.filter(d=>d.cost===cost);
  const d=pick(c);used.add(d.i);
  let star=1;const p2=clamp(.05+(s-2)*.22+(cost<=2?.2:0)-(cost>=4?.25:0),0,.9);
  if(rnd()<p2)star=2;if(star===2&&cost<=3&&s>=5&&rnd()<.15+(s-5)*.12)star=3;
  list.push({id:uid++,key:d.i,star,items:[]});
 }
 let ni=Math.min(lv*2,Math.max(0,Math.round((s-1.6)*2.2)));
 const carry=list.filter(u=>CT[U[u.key].cls].rng>1).sort((a,b)=>U[b.key].cost-U[a.key].cost)[0], tank=list.filter(u=>CT[U[u.key].cls].rng===1).sort((a,b)=>U[b.key].cost-U[a.key].cost)[0];
 const order=[carry,tank,carry,tank,carry,tank,...shuffle(list.slice())].filter(Boolean);
 for(const u of order){if(ni<=0)break;if(u.items.length<3){u.items.push(randFull());ni--}}
 const melee=shuffle(list.filter(u=>CT[U[u.key].cls].rng===1)),ranged=shuffle(list.filter(u=>CT[U[u.key].cls].rng>1));
 const spots=r=>shuffle([0,1,2,3,4,5,6]).map(c=>[r,c]);
 const front=[...spots(3),...spots(2),...spots(1),...spots(0)], back=[...spots(0),...spots(1),...spots(2),...spots(3)], taken=new Set();
 const place=(u,arr)=>{const sp=arr.find(([r,c])=>!taken.has(r+','+c));taken.add(sp[0]+','+sp[1]);u.r=sp[0];u.c=sp[1]};
 melee.forEach(u=>place(u,front));ranged.forEach(u=>place(u,back));
 return list;
}

/* ================= 전투 ================= */
const ELEM={fire:['#ff7a2f','#ffd27a'],ice:['#5fd9ff','#e8fbff'],volt:['#ffe14d','#fffbd6'],earth:['#d9a066','#ffe6bd'],shadow:['#b06bff','#efdcff'],light:['#ffe58f','#ffffff']};
const TEAM=['#2ee6c5','#ff3b5c'], TEAM_L=['#b9fff1','#ffc2cc'];
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
const ATYPE={war:'근접 물리',guard:'근접 탱커',assa:'근접 암살 (후방 도약)',snip:'원거리 물리',mage:'원거리 마법',heal:'원거리 지원'};
let FID=1;
function baseFighter(o){return Object.assign({id:FID++,shield:0,atkCd:.25+rnd()*.35,asMul:1,asBonus:0,alive:true,stun:0,target:null,hits:0,mrShred:0,chill:0,burn:null,revive:false,t3:0,flash:0,sq:0,lunge:null,jump:null,casting:false,windup:0,deadT:0,spawnT:0,fx:{},items:[],crit:0,critDmg:1.4,ap:0,dodge:0,amp:0},o)}
function makeFighter(u,side,x,y,tc,mine){
 const d=U[u.key],ct=CT[d.cls],m=1.8**(u.star-1);
 const F=baseFighter({side,u,key:u.key,d,star:u.star,sh:d.sh,cost:d.cost,x,y,maxhp:COSTHP[d.cost]*ct.hp*m,ad:COSTAD[d.cost]*ct.ad*m,as:ct.as,ar:ct.ar,mr:ct.mr,rng:ct.rng,
  mana:ct.mana[0],maxMana:ct.mana[1],crit:.25,items:u.items.slice(),skill:d.sk,skn:d.skn,cls:d.cls,org:d.org,ec:ELEM[d.org][0],el:ELEM[d.org][1]});
 for(const k of u.items){const it=IT[k];for(const s in it.s){const v=it.s[s];if(s==='hp')F.maxhp+=v;else if(s==='mana')F.mana+=v;else if(s==='as')F.asBonus+=v;else F[s]+=v}if(it.fx)F.fx[it.fx]=(F.fx[it.fx]||0)+1}
 const T=t=>{const k=tierOf(t,tc[t]||0);return k<0?0:TR[t].v[k]};
 if(d.org==='earth')F.maxhp+=T('earth');
 if(d.org==='fire'){F.ad*=1+T('fire')/100;F.ap+=T('fire')}
 if(d.org==='shadow')F.crit+=T('shadow')/100;
 if(d.org==='volt')F.asBonus+=T('volt')/100;
 if(d.cls==='war'){F.ar+=T('war');F.mr+=T('war')}
 if(d.cls==='snip')F.amp+=T('snip')/100;
 if(d.cls==='assa')F.critDmg+=T('assa')/100;
 if(d.cls==='mage')F.ap+=T('mage');
 F.mana+=T('heal');
 if(mine){const n=a=>G.aug.filter(x=>x===a).length;F.maxhp+=150*n('hp');F.asBonus+=.15*n('as');F.ap+=20*n('ap')}
 if(F.fx.revive)F.revive=true; if(F.fx.manaReduce)F.maxMana=Math.round(F.maxMana*.8); if(F.fx.startShield)F.shield+=350*F.fx.startShield;
 F.gear=gearList(F.items);F.swingT=0;F.bowT=0;F.rodT=0;
 F.crit=Math.min(1,F.crit); F.hp=F.maxhp; F.mana=Math.min(F.mana,F.maxMana-1);
 return F;
}
function makeCreep(x,y,lvl,big){const hp=(260+lvl*260)*(big?1.8:1);
 return baseFighter({side:1,creep:true,key:-1,d:{n:big?'큰 가시덩이':'가시덩이'},star:1,sh:'creep',cost:0,x,y,maxhp:hp,hp,ad:(22+lvl*16)*(big?1.4:1),as:.6,ar:15+lvl*5,mr:15,rng:1,mana:0,maxMana:9999,big,skill:null,cls:'war',org:'earth',ec:'#ff6b57',el:'#ffc2b5',atkCd:.6})}
function startCombat(){
 if(G.phase!=='plan'||G.over)return;
 closeModal();if(G.scout)setScout(null);autoFill();
 const t=rtype(),tc=traitCounts(),F=[];
 for(const [k,u] of Object.entries(G.board)){const[r,c]=k.split(',').map(Number);const[x,y]=cellXY(r,c);F.push(makeFighter(u,0,x,y,tc,true))}
 let etc={};
 if(t==='pvp'){const list=(G.opp.board&&G.opp.board.length?G.opp.board:genBoard(G.opp));etc=traitCountsOf(list);for(const e of list){const[x,y]=cellXY(e.r,e.c);F.push(makeFighter(e,1,x,y,etc,false))}}
 else{const lvl=G.stage===1?(G.round-2)*.45:G.stage*1.25;const n=G.stage===1?G.round:4;const cols=shuffle([1,2,3,4,5]);
  for(let i=0;i<n;i++){const big=(G.stage>1||G.round===4)&&i===0;const[x,y]=cellXY(i%2?2:1,cols[i%5]);F.push(makeCreep(x,y,lvl,big))}}
 for(const side of [0,1]){const tcs=side?etc:tc;const g=tierOf('guard',tcs.guard||0);if(g>=0)F.filter(f=>f.side===side).forEach(f=>f.shield+=TR.guard.v[g]);
  const ic=tierOf('ice',tcs.ice||0);if(ic>=0)F.filter(f=>f.side!==side).forEach(f=>f.asMul*=1-TR.ice.v[ic]/100);
  const lt=tierOf('light',tcs.light||0);G['light'+side]=lt>=0?TR.light.v[lt]:0;
  for(const f of F.filter(f=>f.side===side&&f.fx.teamShield))for(const a of F)if(a.side===side&&a!==f&&Math.hypot(a.x-f.x,a.y-f.y)<CW*1.6)a.shield+=250}
 G.fighters=F;G.phase='combat';G.ct=0;G.lightT=0;G.proj=[];G.fx=[];G.floats=[];G.loot=[];G.parts=[];G.timers=[];G.hitstop=0;G.shake=0;
 F.forEach((f,i)=>{f.spawnT=-i*.035;if(f.side===1)G.fx.push({k:'portal',x:f.x,y:f.y,t:-i*.035,life:.5,c:TEAM[1]})});
 for(const f of F)if(f.cls==='assa'&&!f.creep){const r=f.side===0?0:7,ty=cellXY(r,0)[1];later(.35+rnd()*.1,()=>{if(!f.alive)return;leap(f,clamp(f.x+(rnd()-.5)*40,OX+20,OX+CW*7.5-20),ty,.32,()=>{ring(f.x,f.y,f.ec,CW*.6);burst(f.x,f.y,f.ec,10,140)})})}
 banner(t==='pvp'?`VS ${G.opp.name}`:'몬스터 라운드','fight');renderUI();
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const aliveSide=s=>G.fighters.filter(f=>f.alive&&f.side===s);
const nearest=(u,l)=>{let b=null,bd=1e9;for(const e of l){const d=dist(u,e);if(d<bd){bd=d;b=e}}return b};
const later=(t,fn)=>G.timers.push({t,fn});
const stop=v=>{G.hitstop=Math.min(.14,Math.max(G.hitstop,v))};
const shake=v=>{G.shake=Math.max(G.shake,v)};
/* --- 파티클/이펙트 --- */
function part(o){if(G.parts.length>700)G.parts.splice(0,80);G.parts.push(Object.assign({t:0,life:.5,vx:0,vy:0,g:0,size:3,c:'#fff',kind:'dot',rot:rnd()*6,vr:0,drag:2},o))}
function burst(x,y,c,n,spd,kind='dot',extra={}){for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,s=spd*(.35+rnd()*.65);part(Object.assign({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c,kind,life:.3+rnd()*.35,size:2+rnd()*2.5},extra))}}
function sparks(x,y,ang,c,n){for(let i=0;i<n;i++){const a=ang+(rnd()-.5)*1.4,s=180+rnd()*220;part({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c,kind:'spark',life:.18+rnd()*.15,size:1.6+rnd(),drag:6})}}
function ring(x,y,c,r=CW*.9,life=.45,w=3){G.fx.push({k:'ring',x,y,c,r,t:0,life,w})}
function shock(x,y,c,r){G.fx.push({k:'shock',x,y,c,r,t:0,life:.5})}
function addFloat(x,y,txt,c,big,kind){if(G.floats.length>90)G.floats.shift();G.floats.push({x:x+(rnd()-.5)*16,y,txt,c,t:0,big,kind,vx:(rnd()-.5)*30})}
function castLabel(u){G.floats.push({x:u.x,y:u.y-46,txt:u.skn,c:u.ec,t:0,kind:'cast'})}
function heal(u,v,quiet){if(!u.alive)return;const h=Math.min(v,u.maxhp-u.hp);if(h<=0)return;u.hp+=h;if(h>12&&!quiet){addFloat(u.x,u.y-22,'+'+Math.round(h),'#7dffb0');for(let i=0;i<3;i++)part({x:u.x+(rnd()-.5)*24,y:u.y+8,vy:-50-rnd()*40,c:'#8dffbf',kind:'plus',life:.7,size:4,drag:1})}}
function shoot(u,t,st,onHit){const d=dist(u,t);G.proj.push(Object.assign({x:u.x,y:u.y-6,t,onHit,d0:Math.max(1,d),vx:0,vy:0,h:0},st,{spd:(st.spd||10)*CW}))}
function leap(u,x1,y1,d,land){u.jump={x0:u.x,y0:u.y,x1,y1,p:0,d,land}}
/* --- 피해 --- */
function dmg(src,t,amt,type,crit,skill){
 if(!t.alive)return 0;
 let a=amt*(1+src.amp)*(src.fx.berserk&&src.hp<src.maxhp*.5?1.35:1)*(crit?src.critDmg:1);
 if(type==='phys')a*=100/(100+Math.max(0,t.ar));else if(type==='magic')a*=100/(100+Math.max(0,t.mr-t.mrShred));
 let left=a;if(t.shield>0){const s=Math.min(t.shield,left);t.shield-=s;left-=s;if(s>0)part({x:t.x,y:t.y,c:'#dff6ff',kind:'hex',life:.3,size:14,drag:0})}
 t.hp-=left;t.flash=1;t.sq=Math.min(.28,.1+a/400);
 t.mana=Math.min(t.maxMana,t.mana+3+(t.fx.manaOnHurt?4:0));
 const ls=(src.fx.lifesteal?.25:0)+(src.fx.justice?.12:0);if(ls&&src.alive)heal(src,a*ls,true);
 addFloat(t.x,t.y-16,Math.round(a)+(crit?'!':''),crit?'#ffb347':type==='magic'?'#a6ccff':type==='true'?'#ffd0d0':'#ffffff',crit||skill,crit?'crit':'');
 if(crit){stop(.05);shake(2.5)}
 if(src.fx.execute&&t.hp>0&&t.hp<t.maxhp*.12&&!t.creep){t.hp=0;addFloat(t.x,t.y-34,'처단','#ff6b6b',1,'crit')}
 if(t.hp<=0)die(t);
 return a;
}
function die(t){
 if(t.revive){t.revive=false;t.hp=t.maxhp*.4;addFloat(t.x,t.y-34,'부활!','#ffe38a',1,'crit');ring(t.x,t.y,'#ffe38a',CW);G.fx.push({k:'pillar',x:t.x,y:t.y,c:'#ffe38a',t:0,life:.7});return}
 t.alive=false;t.hp=0;t.deadT=0;shake(3.5);stop(.04);
 const c=t.creep?'#d05a4b':COST_C[t.cost];
 for(let i=0;i<12;i++){const a=rnd()*Math.PI*2,s=90+rnd()*200;part({x:t.x,y:t.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,g:420,c,kind:'shard',life:.6+rnd()*.4,size:4+rnd()*4,vr:(rnd()-.5)*18,drag:1})}
 burst(t.x,t.y,TEAM[t.side],10,160);ring(t.x,t.y,TEAM[t.side],CW*.8,.5);
 for(let i=0;i<5;i++)part({x:t.x+(rnd()-.5)*20,y:t.y+(rnd()-.5)*14,vy:-20,c:'rgba(180,170,200,.5)',kind:'smoke',life:.8,size:10,drag:1});
 if(t.creep){const loot=rnd()<(G.stage===1?.55:.7)?{k:'item',v:G.stage>=3&&rnd()<.4?randFull():randComp()}:{k:'gold',v:ri(1,3)};G.loot.push(Object.assign({x:t.x,y:t.y,t:0},loot))}
}
function hitAtk(u,t){
 if(!t.alive||!u.alive)return false;
 if(t.dodge&&rnd()<t.dodge){addFloat(t.x,t.y-16,'회피','#cfcfd8');return false}
 const crit=rnd()<u.crit;dmg(u,t,u.ad,'phys',crit,false);
 if(u.fx.chill){t.chill=2;burst(t.x,t.y,'#bfefff',4,60,'shard',{g:0,life:.4})}
 if(u.fx.burn){t.burn={dps:30*u.fx.burn,t:3,src:u}}
 if(u.fx.shred)t.mrShred=Math.min(50,t.mrShred+10);
 if(t.fx.thorns&&u.rng<=1&&t.alive){dmg(t,u,45*t.fx.thorns,'magic',false,true);sparks(u.x,u.y,0,'#9fd8ff',4)}
 return true;
}
/* --- 기본 공격: 근접은 돌진+베기, 저격수는 화살, 마법사는 구체, 치유사는 빛방울 --- */
function attack(u,t){
 const ang=Math.atan2(t.y-u.y,t.x-u.x),GR=u.gear||{};
 if(u.rng>1){
  const kind=GR.bow?'arrow':u.cls==='snip'?'arrow':u.cls==='mage'?'orb':'mote';
  if(GR.bow)u.bowT=.32;if(GR.rod)u.rodT=.4;
  for(let i=0;i<4;i++)part({x:u.x+Math.cos(ang)*14,y:u.y+Math.sin(ang)*14,vx:Math.cos(ang+(rnd()-.5))*120,vy:Math.sin(ang+(rnd()-.5))*120,c:u.el,kind:'dot',life:.15,size:2.5});
  u.sq=-.08;
  shoot(u,t,{kind,c:u.ec,l:u.el,spd:kind==='arrow'?17:kind==='orb'?8.5:9},()=>{
   if(!hitAtk(u,t))return;
   if(kind==='arrow')sparks(t.x,t.y,ang,u.el,5);
   else{ring(t.x,t.y,u.ec,CW*.42,.3,2);burst(t.x,t.y,u.ec,7,120)}
  });
 }else{
  u.lunge={a:ang,t:0,d:u.cls==='assa'?.14:.2};if(GR.sword)u.swingT=.3;
  later(.07,()=>{if(!u.alive||!t.alive)return;if(!hitAtk(u,t))return;
   if(GR.sword){G.fx.push({k:'slash',x:t.x,y:t.y,a:ang,c:'#ffffff',c2:GR.sword.gold?'#ffcf3a':'#b9c6d6',t:0,life:.26,r:34,flip:u.hits%2});sparks(t.x,t.y,ang,'#e8f0ff',6);shake(1.6)}
   G.fx.push({k:'slash',x:t.x,y:t.y,a:ang,c:u.creep?'#ff9d8a':u.el,c2:u.ec,t:0,life:.22,r:u.cls==='guard'?22:26,flip:u.hits%2});
   if(u.cls==='assa')G.fx.push({k:'slash',x:t.x,y:t.y,a:ang+1.2,c:u.el,c2:u.ec,t:-.05,life:.2,r:22,flip:1});
   sparks(t.x,t.y,ang,u.el,u.cls==='guard'?4:7);if(u.cls==='war'||u.cls==='guard')shake(1.2)});
 }
 u.mana=Math.min(u.maxMana,u.mana+10+(u.fx.manaOnHit?5:0));
 if(u.fx.stackAS)u.asBonus+=.05*u.fx.stackAS;
 if(u.fx.stackAP)u.ap+=4*u.fx.stackAP;
 u.hits++;
 if(u.fx.chain&&u.hits%3===0){aliveSide(1-u.side).sort((a,b)=>dist(u,a)-dist(u,b)).slice(0,3).forEach(e=>{G.fx.push({k:'zap',x1:u.x,y1:u.y,x2:e.x,y2:e.y,c:'#8fe9ff',t:0,life:.22});dmg(u,e,70,'magic',false,true)})}
 if(u.fx.double&&rnd()<.25)later(.12,()=>{if(u.alive&&t.alive){if(u.rng>1)shoot(u,t,{kind:'arrow',c:'#ffd39b',l:'#fff',spd:18},()=>hitAtk(u,t));else hitAtk(u,t)}});
}
/* --- 스킬: 0.3초 집중 후 시전 --- */
function beginCast(u){u.casting=true;u.windup=.32;for(let i=0;i<10;i++){const a=rnd()*Math.PI*2,r=34+rnd()*14;part({x:u.x+Math.cos(a)*r,y:u.y+Math.sin(a)*r,vx:-Math.cos(a)*r*3,vy:-Math.sin(a)*r*3,c:u.el,kind:'dot',life:.3,size:2.5,drag:0})}}
function doCast(u){
 if(u.gear){if(u.gear.rod)u.rodT=.6;if(u.gear.sword&&u.rng<=1)u.swingT=.3;if(u.gear.bow&&u.rng>1)u.bowT=.32}
 u.casting=false;u.mana=u.fx.manaRefund?25:0;castLabel(u);
 const sp=SKB[u.cost]*[1,1.5,2.3][u.star-1]*(1+u.ap/100);
 const en=aliveSide(1-u.side),al=aliveSide(u.side);
 const t=u.target&&u.target.alive?u.target:nearest(u,en);
 const sc=()=>!!u.fx.spellcrit&&rnd()<u.crit, c=u.ec, l=u.el;
 switch(u.skill){
  case 'shield':{
   const list=[u,...al.filter(a=>a!==u&&dist(a,u)<CW*1.7)];
   list.forEach((a,i)=>{a.shield+=i?sp*.45:sp*1.1;G.fx.push({k:'barrier',u:a,c,t:-i*.05,life:1.3})});
   shock(u.x,u.y,c,CW*1.7);stop(.04);break}
  case 'strike':
   if(!t)break;
   if(u.rng>1){// 관통 광선 탄
    shoot(u,t,{kind:'lance',c,l,spd:22},()=>{dmg(u,t,sp*1.25,'phys',rnd()<u.crit,true);shock(t.x,t.y,c,CW*.9);sparks(t.x,t.y,Math.atan2(t.y-u.y,t.x-u.x),l,12);stop(.07);shake(4)});
    G.fx.push({k:'beamline',x1:u.x,y1:u.y,x2:t.x,y2:t.y,c,t:0,life:.2});
   }else{// 도약 내려찍기
    leap(u,t.x+(u.x<t.x?-CW*.45:CW*.45),t.y+(u.y<t.y?-CH*.3:CH*.3),.32,()=>{if(!t.alive)return;dmg(u,t,sp*1.25,'phys',rnd()<u.crit,true);shock(u.x,u.y+6,c,CW*1.1);G.fx.push({k:'crack',x:u.x,y:u.y+8,c,t:0,life:.6,seed:rnd()*9});burst(u.x,u.y+8,l,14,200,'shard',{g:500,life:.5});stop(.08);shake(5)});
   }break;
  case 'backstab':{
   let tt=null,bh=1e9;for(const e of en)if(e.hp<bh){bh=e.hp;tt=e}if(!tt)break;
   const x0=u.x,y0=u.y;const nx=clamp(tt.x+(rnd()-.5)*18,OX+12,OX+CW*7.5-12),ny=clamp(tt.y+(u.side===0?-CH*.7:CH*.7),OY+12,OY+ROWS*CH-12);
   for(let i=0;i<4;i++){const p=i/4;G.fx.push({k:'ghost',x:x0+(nx-x0)*p,y:y0+(ny-y0)*p,sh:u.sh,cost:u.cost,c,t:-i*.03,life:.35})}
   u.x=nx;u.y=ny;u.target=tt;burst(x0,y0,c,10,120,'smoke',{life:.5,size:8});
   later(.08,()=>{if(!tt.alive)return;dmg(u,tt,sp*1.3,'phys',rnd()<u.crit,true);G.fx.push({k:'xslash',x:tt.x,y:tt.y,c:l,c2:c,t:0,life:.3});sparks(tt.x,tt.y,0,l,10);stop(.09);shake(4)});break}
  case 'heal':
   al.slice().sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp).slice(0,2).forEach((a,i)=>{G.fx.push({k:'beam',x1:u.x,y1:u.y,x2:a.x,y2:a.y,c:'#8dffbf',t:0,life:.35,w:4});
    later(.1+i*.08,()=>{G.fx.push({k:'pillar',x:a.x,y:a.y,c:l==='#ffffff'?'#bfffd9':l,t:0,life:.7});heal(a,sp*.85)})});break;
  case 'stun':
   if(!t)break;
   G.fx.push({k:'zap',x1:u.x,y1:u.y,x2:t.x,y2:t.y,c:'#fff27a',t:0,life:.3,thick:1});
   later(.05,()=>{if(!t.alive)return;dmg(u,t,sp*.9,'magic',sc(),true);t.stun=Math.max(t.stun,1.5);ring(t.x,t.y,'#fff27a',CW*.7);burst(t.x,t.y,'#fff6a8',10,180,'spark');stop(.06);shake(3)});break;
  case 'bolt':{
   let far=null,fd=-1;for(const e of en){const d=dist(u,e);if(d>fd){fd=d;far=e}}if(!far)break;
   shoot(u,far,{kind:'comet',c,l,spd:12},()=>{dmg(u,far,sp*1.35,'magic',sc(),true);shock(far.x,far.y,c,CW*.8);burst(far.x,far.y,l,16,220);stop(.06);shake(3)});break}
  case 'volley':
   en.slice().sort((a,b)=>dist(u,a)-dist(u,b)).slice(0,3).forEach((e,i)=>later(i*.09,()=>{if(!u.alive||!e.alive)return;
    shoot(u,e,{kind:'arrow',c,l,spd:13,h:38,big:1},()=>{dmg(u,e,sp*.6,'phys',rnd()<u.crit,true);sparks(e.x,e.y,-Math.PI/2,l,8);ring(e.x,e.y,c,CW*.5,.3,2);shake(1.5)})}));break;
  case 'nova':
   shock(u.x,u.y,c,CW*1.8);G.fx.push({k:'crack',x:u.x,y:u.y+6,c,t:0,life:.7,seed:rnd()*9});
   for(let i=0;i<24;i++){const a=i/24*Math.PI*2;part({x:u.x,y:u.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,c:l,kind:'spark',life:.35,size:2,drag:4})}
   stop(.06);shake(4.5);
   for(const e of en){const d=dist(u,e);if(d<CW*1.8)later(d/CW*.06,()=>{if(e.alive){dmg(u,e,sp*.75,'magic',sc(),true);burst(e.x,e.y,c,6,120)}})}break;
  case 'meteor':{
   if(!t)break;const tx=t.x,ty=t.y;
   G.fx.push({k:'target',x:tx,y:ty,c,t:0,life:.5,r:CW*1.4});
   G.fx.push({k:'meteor',x0:tx+60,y0:ty-260,x1:tx,y1:ty,c,l,t:0,life:.48,org:u.org});
   later(.48,()=>{shock(tx,ty,c,CW*1.5);ring(tx,ty,l,CW*1.2,.6,5);G.fx.push({k:'crack',x:tx,y:ty,c,t:0,life:.8,seed:rnd()*9});
    burst(tx,ty,c,26,300,'shard',{g:600,life:.6});burst(tx,ty,l,18,240);for(let i=0;i<6;i++)part({x:tx+(rnd()-.5)*40,y:ty+(rnd()-.5)*30,vy:-30,c:'rgba(160,150,180,.45)',kind:'smoke',life:1,size:14,drag:1});
    stop(.11);shake(8);
    for(const e of aliveSide(1-u.side))if(Math.hypot(e.x-tx,e.y-ty)<CW*1.4)dmg(u,e,sp*.85,'magic',sc(),true)});break}
  case 'drain':
   if(!t)break;
   G.fx.push({k:'tether',a:u,b:t,c,t:0,life:.6});
   for(let i=0;i<10;i++)later(i*.05,()=>{if(t.alive&&u.alive)part({x:t.x,y:t.y,vx:(u.x-t.x)*2.2+(rnd()-.5)*60,vy:(u.y-t.y)*2.2+(rnd()-.5)*60,c:l,kind:'dot',life:.45,size:3,drag:0})});
   later(.12,()=>{if(!t.alive)return;const done=dmg(u,t,sp,'magic',sc(),true);heal(u,done);ring(t.x,t.y,c,CW*.6);stop(.05);shake(2.5)});break;
 }
 if(u.fx.healOnCast)heal(u,u.maxhp*.15);
}
function step(dt){
 if(G.hitstop>0){G.hitstop-=dt;return}
 G.ct+=dt;const F=G.fighters;
 for(const tm of G.timers){tm.t-=dt;if(tm.t<=0&&!tm.done){tm.done=true;tm.fn()}}
 G.timers=G.timers.filter(t=>!t.done);
 G.lightT+=dt;if(G.lightT>=3){G.lightT-=3;for(const s of [0,1])if(G['light'+s])for(const a of aliveSide(s)){heal(a,a.maxhp*G['light'+s]/100);part({x:a.x,y:a.y-10,vy:-40,c:'#fff3b0',kind:'star',life:.6,size:5,drag:1})}}
 for(const u of F){
  if(!u.alive)continue;
  u.flash=Math.max(0,u.flash-dt*7);if(u.swingT>0)u.swingT-=dt;if(u.bowT>0)u.bowT-=dt;if(u.rodT>0)u.rodT-=dt;u.sq*=Math.exp(-dt*14);if(u.trail==null||u.trail<u.hp)u.trail=u.hp;else u.trail+=(u.hp-u.trail)*Math.min(1,dt*2.5);
  if(u.lunge){u.lunge.t+=dt;if(u.lunge.t>=u.lunge.d)u.lunge=null}
  if(u.spawnT<1)continue;
  if(u.jump){const j=u.jump;j.p=Math.min(1,j.p+dt/j.d);u.x=j.x0+(j.x1-j.x0)*j.p;u.y=j.y0+(j.y1-j.y0)*j.p;if(j.p>=1){u.jump=null;j.land&&j.land()}continue}
  if(u.fx.regen)u.hp=Math.min(u.maxhp,u.hp+u.maxhp*.02*dt);
  if(u.burn){u.burn.t-=dt;u.hp-=u.burn.dps*dt;if(rnd()<dt*12)part({x:u.x+(rnd()-.5)*20,y:u.y,vy:-60,c:'#ff8a3d',kind:'dot',life:.4,size:3,drag:1});if(u.hp<=0){die(u);if(!u.alive)continue}if(u.burn&&u.burn.t<=0)u.burn=null}
  if(u.chill>0)u.chill-=dt;
  if(u.fx.teamMana){u.t3+=dt;if(u.t3>=3){u.t3=0;for(const a of aliveSide(u.side))if(dist(a,u)<CW*2)a.mana=Math.min(a.maxMana,a.mana+10)}}
  if(u.stun>0){u.stun-=dt;continue}
  if(u.casting){u.windup-=dt;if(u.windup<=0)doCast(u);continue}
  const en=aliveSide(1-u.side);if(!en.length)continue;
  if(!u.target||!u.target.alive||(G.ct%1<dt&&dist(u,u.target)>(u.rng+.3)*CW))u.target=nearest(u,en);
  const t=u.target,d=dist(u,t)/CW;
  if(u.skill&&u.mana>=u.maxMana){beginCast(u);continue}
  if(d<=u.rng+.25){u.atkCd-=dt;if(u.atkCd<=0){attack(u,t);const as=Math.min(3,u.as*(1+u.asBonus)*u.asMul*(u.chill>0?.75:1));u.atkCd=1/as}}
  else{const sp=CW*2*dt,dx=t.x-u.x,dy=t.y-u.y,L=Math.hypot(dx,dy)||1;u.x+=dx/L*sp;u.y+=dy/L*sp}
 }
 const A=F.filter(f=>f.alive&&!f.jump);
 for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);const mn=CW*.6;if(d<mn){if(d<.01){dx=rnd()-.5;dy=rnd()-.5;d=Math.hypot(dx,dy)}const p=(mn-d)/2;a.x-=dx/d*p;a.y-=dy/d*p;b.x+=dx/d*p;b.y+=dy/d*p}}
 for(const u of A){u.x=clamp(u.x,OX+12,OX+CW*7.5-12);u.y=clamp(u.y,OY+12,OY+ROWS*CH-12)}
 for(const p of G.proj){
  if(!p.t.alive){p.done=true;burst(p.x,p.y,p.c,4,60);continue}
  const dx=p.t.x-p.x,dy=p.t.y-p.y,L=Math.hypot(dx,dy),s=p.spd*dt;
  p.vx=dx/(L||1);p.vy=dy/(L||1);p.prog=clamp(1-L/p.d0,0,1);
  if(p.kind==='orb'||p.kind==='comet'||p.kind==='lance'||p.kind==='mote'){if(rnd()<(p.kind==='mote'?.4:.9))part({x:p.x,y:p.y-(p.h?Math.sin(p.prog*Math.PI)*p.h:0),vx:(rnd()-.5)*30,vy:(rnd()-.5)*30,c:p.kind==='lance'?p.l:p.c,kind:'dot',life:.25,size:p.kind==='comet'?4:2.5,drag:3})}
  if(L<=s+4){p.done=true;p.onHit()}else{p.x+=p.vx*s;p.y+=p.vy*s}
 }
 G.proj=G.proj.filter(p=>!p.done);
 const a=aliveSide(0).length,b=aliveSide(1).length;
 if(!a||!b||G.ct>40){G.endT=(G.endT||0)+dt;if(G.endT>.5||G.ct>40){G.endT=0;endCombat(a>0&&b===0)}}
}
function endCombat(win){
 G.phase='result';G.resT=2;const t=rtype();let msg;
 if(t==='pvp'){
  const surv=G.fighters.filter(f=>f.alive&&f.side===(win?0:1)).reduce((s,f)=>s+(f.star===3?3:f.star===2?2:1),0);
  const dm=STG_DMG[Math.min(G.stage,8)]+surv;
  if(win){G.ws++;G.ls=0;G.gold+=1;G.opp.hp-=dm;msg=`승리 · ${G.opp.name} -${dm}`}else{G.ls++;G.ws=0;me().hp-=dm;msg=`패배 · -${dm}`}
  simulateOthers();
 }else{
  if(!G.loot.length)G.loot.push({k:'item',v:randComp(),x:W/2,y:OY+2*CH,t:0});
  if(G.stage===1&&!G.loot.some(l=>l.k==='item'))G.loot.push({k:'item',v:randComp(),x:W/2,y:OY+2*CH,t:0});
  let gs=0,is=0;for(const l of G.loot){if(l.k==='gold'){G.gold+=l.v;gs+=l.v}else{giveItem(l.v);is++}}
  msg=win?'몬스터 처치':'몬스터 라운드 종료';toast(`전리품: 아이템 ${is}개${gs?` · 골드 ${gs}`:''}`);
 }
 if(win){for(const f of G.fighters)if(f.alive&&f.side===0)part({x:f.x,y:f.y-20,vy:-70,c:'#fff3b0',kind:'star',life:.9,size:6,drag:1});const cc=['#ff8a3d','#ffc531','#2fe0a8','#3d9bff','#ff5fa8','#a46bff'];for(let i=0;i<70;i++)part({x:rnd()*W,y:-10-rnd()*60,vx:(rnd()-.5)*80,vy:60+rnd()*120,g:140,c:pick(cc),kind:'confetti',life:2+rnd(),size:3+rnd()*3,vr:(rnd()-.5)*8,drag:.6})}
 banner(msg,win?'win':'lose');renderUI();
}
function simulateOthers(){
 const list=shuffle(aliveAIs().filter(p=>p!==G.opp));
 for(let i=0;i<list.length;i+=2){const a=list[i],b=list[i+1]||pick(G.players.filter(p=>p.alive&&p!==a));
  const pa=a.lv+rnd()*3+(a.hp/100),pb=b.lv+rnd()*3+(b.hp/100);const loser=pa>=pb?b:a;
  if(loser.me)continue;loser.hp-=STG_DMG[Math.min(G.stage,8)]+ri(1,loser.lv?Math.max(2,loser.lv-1):3)}
}
function finishRound(){
 for(const p of G.players)if(p.alive&&p.hp<=0){p.alive=false;p.place=G.players.filter(q=>q.alive).length+1}
 if(!me().alive)return gameOver(me().place);
 if(!aliveAIs().length)return gameOver(1);
 nextRound();
}
function gameOver(place){
 PROF.games=(PROF.games||0)+1;if(!PROF.best||place<PROF.best)PROF.best=place;saveProf();
 G.over=true;G.phase='over';renderUI();
 openModal(place===1?'1등! 공룡의 왕':`${place}등으로 탈락`,`${G.stage}-${G.round} 라운드까지 버텼어요.`,`<div class="row"><button class="pri" data-pick="restart">다시 하기</button></div>`,v=>{if(v==='restart')newGame()});
}

/* ================= 공동 선택 · 증강 ================= */
function openCarousel(){
 G.phase='carousel';
 const s=G.stage,costs=s===1?[1]:s===2?[1,2]:s===3?[2,3]:s===4?[3,4]:[3,4,5];
 const opts=[...Array(8)].map(()=>({key:pick(U.filter(d=>costs.includes(d.cost))).i,item:s>=4&&rnd()<.35?randFull():randComp()}));
 const order=shuffle(G.players.filter(p=>p.alive)).sort((a,b)=>a.hp-b.hp),pos=order.indexOf(me());
 shuffle([...opts.keys()]).slice(0,pos).forEach(i=>opts[i].taken=true);
 G.carOpts=opts;
 const body=`<div class="mtimer"><div id="mtb"></div></div><div class="opts">${opts.map((o,i)=>{const d=U[o.key];return `<button class="opt c${d.cost} ${o.taken?'taken':''}" style="--i:${i}" data-pick="${i}">${svg(d.sh,d.cost,56)}<b>${d.n}</b><small>${ORG[d.org]} · ${CLS[d.cls]}</small>${itHTML(o.item,null,'sm')}<small>${o.taken?'다른 플레이어가 선택':IT[o.item].n}</small></button>`}).join('')}</div>`;
 openModal(`${G.stage}-${G.round} 공동 선택`,`체력이 낮은 순서로 고릅니다. 이번엔 ${pos+1}번째 차례 — 유닛과 아이템을 하나 가져가세요.`,body,v=>carPick(+v));
}
function carPick(i){
 const o=G.carOpts[i];if(!o||o.taken||G.phase!=='carousel')return;
 G.phase='plan-wait';closeModal();
 if(G.pool[o.key]>0)G.pool[o.key]--;
 if(!addToBench(o.key))toast('대기석이 가득 차 아이템만 받았어요');
 giveItem(o.item);renderUI();
 setTimeout(()=>{if(!G.over)nextRound()},700);
}
function openAugment(){
 const base=shuffle(AUGS.slice()).slice(0,2),t=pick(Object.keys(TR));
 const emb={k:'emb',n:`${TR[t].n} 상징`,d:`${TR[t].n} 특성 개수 +1 (항상 적용)`,now:()=>{G.emb[t]=(G.emb[t]||0)+1}};
 const opts=shuffle([...base,emb]);G.augOpts=opts;
 openModal('증강 선택','셋 중 하나를 고르세요. 효과는 게임이 끝날 때까지 유지돼요.',`<div class="opts">${opts.map((a,i)=>`<button class="opt aug" style="--i:${i}" data-pick="${i}"><span class="gem"></span><b>${a.n}</b><small>${a.d}</small></button>`).join('')}</div>`,v=>{
  const a=G.augOpts[+v];if(!a)return;G.aug.push(a.k);if(a.now)a.now();closeModal();toast(`증강: ${a.n}`);renderUI()});
}

/* ================= 모달 · 토스트 ================= */
let modalCb=null;
function openModal(t,s,body,cb){$('#mBody').onclick=null;$('#mTitle').textContent=t;$('#mSub').textContent=s;$('#mBody').innerHTML=body;modalCb=cb;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true;modalCb=null}
const modalOpen=()=>!$('#modal').hidden;
$('#mBody').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b&&modalCb)modalCb(b.dataset.pick);const c=e.target.closest('[data-cinfo]');if(c)$('#comboInfo').textContent=c.dataset.tip});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&modalCb&&modalCb.dismiss)closeModal()});
let bT,tT;
function banner(t,cls){const b=$('#banner');b.querySelector('span').textContent=t;b.className='';void b.offsetWidth;b.className='on '+(cls||'');clearTimeout(bT);bT=setTimeout(()=>b.className='',1500)}
function toast(t){const b=$('#toast');b.textContent=t;b.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>b.classList.remove('on'),1800)}

/* ================= UI 렌더 ================= */
const UIS={gold:null,lv:null,hp:null,tiers:{},php:{},items:0};
function goldPop(n){const e=document.createElement('span');e.className='gpop'+(n<0?' neg':'');e.textContent=(n>0?'+':'')+n;$('#goldBox').appendChild(e);setTimeout(()=>e.remove(),1100)}
function renderUI(){
 const t=rtype(),inPlan=G.phase==='plan';
 $('#stg').textContent=`${G.stage}-${G.round}`;
 $('#phaseTxt').textContent=G.phase==='over'?'게임 종료':t==='carousel'?'공동 선택 — 하나를 골라요':t==='creep'?(inPlan?'준비 · 몬스터 라운드':'전투 중 · 몬스터'):(inPlan?`준비 · 다음 상대 ${G.opp?G.opp.name:''}`:`전투 중 · VS ${G.opp?G.opp.name:''}`);
 $('#cnt').textContent=`유닛 ${boardCount()}/${G.lv}`;
 $('#cnt').classList.toggle('warn',boardCount()<G.lv&&inPlan&&G.bench.some(Boolean));
 $('#goBtn').disabled=!inPlan;
 $('#spdBtn').textContent=`×${G.speed}`;
 const hp=Math.max(0,me().hp);$('#myHp').textContent=hp;
 if(UIS.hp!=null&&hp<UIS.hp){const b=$('#hpBox');b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}UIS.hp=hp;
 if(UIS.gold!=null&&G.gold!==UIS.gold){goldPop(G.gold-UIS.gold);const g=$('#gold');g.classList.remove('bump');void g.offsetWidth;g.classList.add('bump')}UIS.gold=G.gold;
 $('#gold').textContent=G.gold;
 const st=$('#streak');st.textContent=G.ws>=2?`${G.ws}연승`:G.ls>=2?`${G.ls}연패`:'';st.classList.toggle('w',G.ws>=2);
 if(UIS.lv!=null&&G.lv>UIS.lv){const b=$('#lvBadge');b.classList.remove('up');void b.offsetWidth;b.classList.add('up')}UIS.lv=G.lv;
 $('#lv').textContent=G.lv;
 $('#xpTxt').textContent=G.lv>=9?'최대 레벨':`경험치 ${G.xp}/${XPNEED[G.lv]}`;
 $('#xpBar div').style.width=G.lv>=9?'100%':`${G.xp/XPNEED[G.lv]*100}%`;
 $('#xpBtn').disabled=G.gold<4||G.lv>=9||G.over;
 $('#rollBtn').innerHTML=G.freeRoll?`새로고침 <i>무료</i>`:`새로고침 <i>2</i>`;
 $('#rollBtn').disabled=(G.gold<2&&!G.freeRoll)||G.over;
 $('#lockBtn').textContent=G.lock?'잠금 해제':document.body.classList.contains('land')?'잠금':'상점 잠금';
 $('#lockBtn').classList.toggle('pri',G.lock);
 $('#odds').innerHTML=ODDS[G.lv].map((p,i)=>`<span><b style="background:${COST_C[i+1]}"></b>${p}%</span>`).join('');
 const deal=G.deal;G.deal=false;
 $('#cards').innerHTML=G.shop.map((k,i)=>{if(k==null)return '<div class="card empty"></div>';const d=U[k];
  return `<button class="card c${d.cost} ${ownedCount(k)>=2?'hot':''} ${G.gold<d.cost?'poor':''} ${deal?'deal':''}" style="--i:${i}" data-buy="${i}" data-tip="${d.n} (${d.cost}코스트)\n${ORG[d.org]} · ${CLS[d.cls]}\n${ATYPE[d.cls]}\n스킬 ${d.skn}: ${SKD[d.sk]}">${ownedCount(k)>=2?'<span class="cflag">합성!</span>':''}<span class="art">${svg(d.sh,d.cost,54)}</span><span class="cname${d.n.length>6?' long':''}">${d.n}</span><span class="ctr"><span class="chip">${icon(d.org,ELEM[d.org][0],12)}${ORG[d.org]}</span><span class="chip">${icon(d.cls,'#6e6496',12)}${CLS[d.cls]}</span></span><span class="ccost">${d.cost}</span></button>`}).join('');
 const tc=traitCounts(),ks=Object.keys(tc).sort((a,b)=>(tierOf(b,tc[b])-tierOf(a,tc[a]))||tc[b]-tc[a]);
 const newT={};
 $('#traits').innerHTML=ks.length?ks.map(k=>{const tr=TR[k],ti=tierOf(k,tc[k]);newT[k]=ti;const popped=ti>=0&&ti>(UIS.tiers[k]==null?-1:UIS.tiers[k]);
  const tip=`${tr.n}\n`+tr.bp.map((b,i)=>`(${b}) ${tr.d(tr.v[i])}`).join('\n');
  const col=ORG[k]?ELEM[k][0]:'#6a55e8';
  return `<div data-k="${k}" class="tr ${ti>=0?'on t'+Math.min(2,ti+(tr.bp.length===2&&ti===1?1:0)):''} ${popped?'pop':''}" data-tip="${tip}"><div class="tb">${icon(k,ti>=0?'#25301d':col,18)}</div><div><div class="tn">${tr.n}<b class="tcnt">${tc[k]}</b></div><div class="tp">${tr.bp.map((b,i)=>i===ti?`<b>${b}</b>`:b).join(' › ')}</div></div></div>`}).join(''):'<span class="empty-note">보드에 유닛을 올리면 시너지가 표시돼요.</span>';
 UIS.tiers=newT;
 for(const el of $('#traits').querySelectorAll('.tr'))el.onclick=()=>{G.sel=null;G.selF=null;const k=el.dataset.k,tr=TR[k],n=traitCounts()[k]||0,ti=tierOf(k,n);$('#info').innerHTML=`<div class="ih"><span class="tbig">${icon(k,ORG[k]?ELEM[k][0]:'#6a55e8',30)}</span><div><b>${tr.n}</b><div class="mute">${ORG[k]?'속성':'직업'} · 현재 ${n}개</div></div></div>`+tr.bp.map((b,i)=>`<div class="tline ${i===ti?'on':''}"><b>${b}</b> ${tr.d(tr.v[i])}</div>`).join('')+`<div class="mute" style="font-size:12px">해당 유닛: ${U.filter(d=>d.org===k||d.cls===k).map(d=>d.n).join(', ')}</div>`;$('#infoSec').classList.add('has')};
 $('#cards').classList.toggle('locked',!!G.lock);
 const ni=G.items.length;
 $('#itemBench').innerHTML=ni?G.items.map((k,i)=>itHTML(k,i,(i>=UIS.items?'new ':'')+(G.itemSel===i?'sel':''))).join(''):'<span class="empty-note">몬스터 라운드와 공동 선택에서 얻어요.</span>';
 UIS.items=ni;
 renderPlayers();
}
function renderPlayers(){
 const box=$('#players');
 if(box.children.length!==G.players.length){box.innerHTML=G.players.map((p,i)=>`<div class="pl" data-p="${i}"><span class="av">${svg(p.av,p.avc,24)}</span><span class="nm"></span><span class="hpn"></span><div class="hpb"><div class="tr2"></div><div class="fl"></div></div></div>`).join('')}
 const order=G.players.slice().sort((a,b)=>(b.alive-a.alive)||b.hp-a.hp);
 G.players.forEach((p,i)=>{const el=box.children[i],hp=clamp(p.hp,0,100);
  el.className=`pl ${p.me?'me':''} ${p===G.opp?'opp':''} ${p.alive?'':'dead'} ${p===G.scout?'scout':''}`;el.title=p.me?'내 보드':`${p.name} · Lv ${p.lv||1} — 눌러서 보드 보기`;el.style.order=order.indexOf(p);
  el.querySelector('.nm').textContent=p.name+(p===G.opp?' · 상대':'');
  el.querySelector('.hpn').textContent=p.alive?Math.max(0,p.hp):p.place+'등';
  el.querySelector('.fl').style.width=hp+'%';el.querySelector('.tr2').style.width=hp+'%';
  const prev=UIS.php[i];if(prev!=null&&p.hp<prev){el.classList.remove('hit');void el.offsetWidth;el.classList.add('hit')}UIS.php[i]=p.hp});
}
function infoHTML(F,sellable){
 const d=F.d,r=n=>Math.round(n);
 const as=Math.min(3,F.as*(1+F.asBonus)*F.asMul).toFixed(2);
 return `<div class="ih">${svg(d.sh,d.cost,46)}<div><b>${d.n}</b> <span style="color:${STARC[F.star-1]}">${'★'.repeat(F.star)}</span><div class="mute">${d.cost}코스트 · ${ORG[d.org]} · ${CLS[d.cls]}</div><div class="atype" style="--ec:${ELEM[d.org][0]}">${icon(d.cls,ELEM[d.org][0],12)} ${ATYPE[d.cls]}</div></div></div>
 <div class="stats"><span>체력<em>${r(F.hp)}/${r(F.maxhp)}</em></span><span>공격력<em>${r(F.ad)}</em></span><span>공격 속도<em>${as}</em></span><span>사거리<em>${F.rng}</em></span><span>방어력<em>${r(F.ar)}</em></span><span>마법 저항<em>${r(F.mr)}</em></span><span>마나<em>${r(F.mana)}/${F.maxMana}</em></span><span>주문력<em>${r(F.ap)}</em></span><span>치명타<em>${r(F.crit*100)}%</em></span><span>보호막<em>${r(F.shield)}</em></span></div>
 <div class="skill"><b>${d.skn}</b> — ${SKD[d.sk]} <span class="mute">(위력 ${r(SKB[d.cost]*[1,1.5,2.3][F.star-1]*(1+F.ap/100))})</span></div>
 ${F.items.length?F.items.map(k=>`<div class="irow">${itHTML(k,null,'sm')}<span>${IT[k].n}</span></div>`).join(''):'<span class="empty-note">장착 아이템 없음</span>'}
 ${sellable?`<button id="sellSel">판매 <i>+${sellVal(F.u)}</i></button>`:''}`;
}
function showInfo(u){G.sel=u;G.selF=null;refreshInfo()}
function hideInfo(){G&&(G.sel=null,G.selF=null);$('#infoSec').classList.remove('has');$('#info').innerHTML='<span class="empty-note">유닛을 클릭하면 능력치와 스킬이 보여요.</span>'}
$('#infoX').onclick=hideInfo;
// 정보창 밖을 누르면 닫기 (유닛을 누르면 다시 열림)
document.addEventListener('pointerdown',e=>{const sec=$('#infoSec');if(sec.classList.contains('has')&&!e.target.closest('#infoSec'))hideInfo()},true);
function refreshInfo(){
 $('#infoSec').classList.toggle('has',!!(G&&(G.sel||G.selF)));
 if(G.selF){if(!G.selF.d||G.selF.creep){$('#info').innerHTML=`<b>${G.selF.d.n}</b><div class="mute">중립 몬스터 · 처치하면 전리품</div>`;return}$('#info').innerHTML=infoHTML(G.selF,false);return}
 const u=G.sel;if(!u||!locate(u))return;
 const F=makeFighter(u,0,0,0,traitCounts(),true);$('#info').innerHTML=infoHTML(F,true);
 const b=$('#sellSel');if(b)b.onclick=()=>{const l=locate(u);if(l&&(l.t==='bench'||G.phase==='plan'))sellAt(l)};
}

/* ================= 그리기 ================= */
const IC={
 war:[P([[.62,-.95],[.95,-.62],[-.1,.43],[-.43,.1]])+P([[-.72,.02],[-.02,.72],[-.18,.88],[-.88,.18]])+P([[-.5,.38],[-.38,.5],[-.82,.94],[-.94,.82]])],
 guard:[SH.shield[0]],
 assa:[P([[0,-1],[.22,.22],[-.22,.22]])+P([[-.5,.22],[.5,.22],[.5,.38],[-.5,.38]])+P([[-.11,.38],[.11,.38],[.11,.95],[-.11,.95]])],
 snip:[C(0,0,.66)+C(0,0,.46)+C(0,0,.14)+P([[-.08,-1],[.08,-1],[.08,-.7],[-.08,-.7]])+P([[-.08,.7],[.08,.7],[.08,1],[-.08,1]])+P([[-1,-.08],[-.7,-.08],[-.7,.08],[-1,.08]])+P([[.7,-.08],[1,-.08],[1,.08],[.7,.08]]),1],
 mage:[star(4,.3)],
 heal:[SH.cross[0]],
 fire:['M0 -1C.55 -.45 .85 0 .65 .5C.5 .92 -.5 .92 -.65 .5C-.8 .1 -.45 -.2 -.3 -.55C-.18 -.25 -.05 -.15 -.05 -.15C.08 -.45 .02 -.75 0 -1Z'],
 ice:[star(6,.3)], volt:[SH.bolt[0]], earth:[P([[-1,.75],[-.35,-.45],[-.05,.05],[.35,-.8],[1,.75]])], shadow:[SH.crescent[0]], light:[star(8,.48)]
};
const IPATH={};for(const k in IC)IPATH[k]=new Path2D(IC[k][0]);
const icon=(k,color,size)=>`<svg viewBox="-1.15 -1.15 2.3 2.3" width="${size}" height="${size}" aria-hidden="true"><path d="${IC[k][0]}" fill="${color}" fill-rule="${IC[k][1]?'evenodd':'nonzero'}"/></svg>`;
const easeBack=p=>{const c=1.9;p=clamp(p,0,1)-1;return 1+(c+1)*p*p*p+c*p*p};
function hexPath(x,y,R){ctx.beginPath();for(let i=0;i<6;i++){const a=rad(60*i-90);ctx.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))}ctx.closePath()}
function drawShape(x,y,r,sh,cost,alpha,glow,flash,sx=1,sy=1,glowC,flip,gear,anim){
 if(DINO[sh])return drawDino(x,y,r*1.45,DINO[sh],cost,alpha,glow,flash,sx,sy,glowC,flip,gear,anim);
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(r*sx,r*sy);
 const p=PATHS[sh],rule=SH[sh][1]?'evenodd':'nonzero';
 if(glow){ctx.shadowColor=glowC||COST_C[cost];ctx.shadowBlur=glow}
 const g=ctx.createLinearGradient(-1,-1,1,1);g.addColorStop(0,COST_L[cost]);g.addColorStop(.55,COST_C[cost]);g.addColorStop(1,shadeC(COST_C[cost]));
 ctx.fillStyle=g;ctx.fill(p,rule);ctx.shadowBlur=0;
 ctx.save();ctx.clip(p,rule);const hl=ctx.createRadialGradient(-.4,-.55,0,-.4,-.55,.9);hl.addColorStop(0,'rgba(255,255,255,.55)');hl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=hl;ctx.fillRect(-1.3,-1.3,2.6,2.6);
 if(flash>0){ctx.globalAlpha=alpha*Math.min(1,flash);ctx.fillStyle='#ffffff';ctx.fillRect(-1.3,-1.3,2.6,2.6)}
 ctx.restore();
 ctx.lineWidth=2/(r*Math.min(sx,sy));ctx.strokeStyle='rgba(14,8,26,.7)';ctx.stroke(p);
 ctx.restore();
}
/* ---- 착용 장비: 아이템을 공룡이 실제로 입고 든다 ---- */
function gearList(items){const m={};for(const k of items||[]){const it=IT[k];if(!it)continue;const cs=it.comp?[k]:[it.a,it.b];for(const c of cs){if(!m[c])m[c]={gold:false,n:0};m[c].n++;if(!it.comp)m[c].gold=true}}return m}
function drawGear(D,GR,lw,AN){AN=AN||{sw:-1,bw:-1,rd:-1};const A=D.anc;if(!A)return;const[bx,by,brx,bry,tilt]=A.body,k=Math.max(.65,brx/.38),body=D.parts[D.bodyIdx].p;
 const tr=g=>g.gold?'#ffcf3a':'#1f160f',TW=g=>lw*(g.gold?2.4:1.6);ctx.lineJoin='round';ctx.lineCap='round';
 if(GR.chain){const g=GR.chain;ctx.save();ctx.clip(body);const gr=ctx.createLinearGradient(0,by-bry,0,by+bry);gr.addColorStop(0,'#f3f6fa');gr.addColorStop(.6,'#aab4c2');gr.addColorStop(1,'#6c7787');ctx.fillStyle=gr;
  ctx.beginPath();ctx.ellipse(bx+brx*.28,by-bry*.08,brx*.74,bry*1.15,rad(tilt),0,7);ctx.fill();ctx.strokeStyle='rgba(55,65,80,.45)';ctx.lineWidth=lw*.8;
  for(let yy=by-bry,row=0;yy<by+bry;yy+=.055,row++)for(let xx=bx-brx*.5+(row%2)*.028;xx<bx+brx*1.1;xx+=.056){ctx.beginPath();ctx.arc(xx,yy,.021,0,Math.PI);ctx.stroke()}
  ctx.strokeStyle=tr(g);ctx.lineWidth=TW(g)*1.4;ctx.beginPath();ctx.ellipse(bx+brx*.28,by-bry*.08,brx*.74,bry*1.15,rad(tilt),0,7);ctx.stroke();ctx.restore()}
 if(GR.belt){const g=GR.belt;ctx.save();ctx.clip(body);ctx.translate(bx-brx*.22,by);ctx.rotate(rad(tilt+10));ctx.fillStyle='#6b3e1e';ctx.fillRect(-.055,-bry*1.3,.11,bry*2.6);ctx.fillStyle='#4a2a12';ctx.fillRect(-.055,-bry*1.3,.025,bry*2.6);ctx.restore();
  ctx.save();ctx.translate(bx-brx*.22,by+bry*.3);ctx.rotate(rad(tilt+10));ctx.fillStyle='#f2c14e';ctx.fillRect(-.05,-.045,.1,.09);ctx.fillStyle='#6b3e1e';ctx.fillRect(-.025,-.022,.05,.044);ctx.strokeStyle=tr(g);ctx.lineWidth=TW(g);ctx.strokeRect(-.05,-.045,.1,.09);ctx.restore()}
 if(GR.cloak){const g=GR.cloak,n=A.neck,b=A.back;ctx.beginPath();ctx.moveTo(n[0]+.05,n[1]-.03);ctx.quadraticCurveTo(b[0]+.08,b[1]-.1,b[0]-brx*.45,b[1]+.01);
  ctx.quadraticCurveTo(bx-brx*1.05,by-bry*.25,bx-brx*.98,by+bry*.62);ctx.lineTo(bx-brx*.74,by+bry*.4);ctx.lineTo(bx-brx*.55,by+bry*.66);ctx.lineTo(bx-brx*.34,by+bry*.36);ctx.lineTo(bx-brx*.12,by+bry*.55);
  ctx.quadraticCurveTo(bx+brx*.25,by-bry*.15,n[0]-.03,n[1]+.07);ctx.closePath();const cg=ctx.createLinearGradient(0,b[1]-.1,0,by+bry*.6);cg.addColorStop(0,'#e0533f');cg.addColorStop(1,'#8e2230');ctx.fillStyle=cg;ctx.fill();ctx.strokeStyle=tr(g);ctx.lineWidth=TW(g);ctx.stroke();
  ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(n[0]+.03,n[1]+.01,.035,0,7);ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle='#1f160f';ctx.stroke()}
 if(GR.tear){const g=GR.tear,n=A.neck,c=A.chest;ctx.strokeStyle='#3a2a1a';ctx.lineWidth=lw*1.3;ctx.beginPath();ctx.moveTo(n[0]-.04,n[1]);ctx.quadraticCurveTo(c[0]-.08,c[1]+.02,c[0],c[1]+.03);ctx.stroke();
  ctx.save();ctx.translate(c[0],c[1]+.09);ctx.scale(.075,.075);ctx.shadowColor='#7fe8ff';ctx.shadowBlur=12;const dg=ctx.createRadialGradient(-.3,-.2,0,0,0,1.2);dg.addColorStop(0,'#e8fdff');dg.addColorStop(1,'#1f9ec4');ctx.fillStyle=dg;ctx.fill(IIPATH.tear);ctx.shadowBlur=0;ctx.lineWidth=lw/.075*1.2;ctx.strokeStyle=tr(g);ctx.stroke(IIPATH.tear);ctx.restore()}
 if(GR.bow&&AN.bw>=0){const g=GR.bow,h=A.biped?A.hand:A.chest,p=AN.bw,pull=p<.45?p/.45:Math.max(0,1-(p-.45)/.15);
  ctx.save();ctx.translate(h[0]+.12*k,h[1]-.05);const R_=.3*k,a0=rad(-65),a1=rad(65),ex0=Math.cos(a0)*R_,ey0=Math.sin(a0)*R_,ex1=Math.cos(a1)*R_,ey1=Math.sin(a1)*R_,px=ex0-.18*k*pull;
  ctx.strokeStyle='#1f160f';ctx.lineWidth=lw*4.6;ctx.beginPath();ctx.arc(0,0,R_,a0,a1);ctx.stroke();ctx.strokeStyle=g.gold?'#e6b33a':'#8a5a2b';ctx.lineWidth=lw*2.8;ctx.stroke();
  ctx.strokeStyle='#f4ecd8';ctx.lineWidth=lw*1.1;ctx.beginPath();ctx.moveTo(ex0,ey0);ctx.lineTo(px,0);ctx.lineTo(ex1,ey1);ctx.stroke();
  if(p<.6){ctx.strokeStyle='#5a341a';ctx.lineWidth=lw*1.8;ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(R_+.08*k,0);ctx.stroke();ctx.fillStyle='#dfe6ee';ctx.beginPath();ctx.moveTo(R_+.13*k,0);ctx.lineTo(R_+.06*k,-.03);ctx.lineTo(R_+.06*k,.03);ctx.fill()}
  ctx.restore()}
 else if(GR.bow){const g=GR.bow,b=A.back;ctx.save();ctx.translate(b[0]-brx*.15,b[1]-.02);ctx.rotate(rad(-25));ctx.strokeStyle='#1f160f';ctx.lineWidth=lw*4.6;ctx.beginPath();ctx.arc(0,.3*k,.34*k,rad(-150),rad(-30));ctx.stroke();
  ctx.strokeStyle=g.gold?'#e6b33a':'#8a5a2b';ctx.lineWidth=lw*2.8;ctx.stroke();const a0=rad(-150),a1=rad(-30);ctx.strokeStyle='#f4ecd8';ctx.lineWidth=lw*.9;ctx.beginPath();ctx.moveTo(Math.cos(a0)*.34*k,.3*k+Math.sin(a0)*.34*k);ctx.lineTo(Math.cos(a1)*.34*k,.3*k+Math.sin(a1)*.34*k);ctx.stroke();ctx.restore()}
 const blade=(x,y,ang,len,g)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rad(ang));const w=.04*k;ctx.beginPath();ctx.moveTo(0,-w);ctx.lineTo(len-.06*k,-w);ctx.lineTo(len,0);ctx.lineTo(len-.06*k,w);ctx.lineTo(0,w);ctx.closePath();
  const bg=ctx.createLinearGradient(0,-w,0,w);bg.addColorStop(0,'#ffffff');bg.addColorStop(.5,'#c9d3de');bg.addColorStop(1,'#7f8b99');ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle=tr(g);ctx.lineWidth=TW(g);ctx.stroke();
  ctx.fillStyle='#f2c14e';ctx.fillRect(-.015,-w*2.2,.03,w*4.4);ctx.strokeStyle='#1f160f';ctx.lineWidth=lw;ctx.strokeRect(-.015,-w*2.2,.03,w*4.4);ctx.fillStyle='#5a341a';ctx.fillRect(-.1*k,-w*.7,.085*k,w*1.4);ctx.restore()};
 if(GR.sword){const g=GR.sword;let len=(g.n>1?.7:.58)*k;const piv=A.biped?A.hand:[A.back[0]+brx*.25,A.back[1]+.04];let ang=A.biped?-58:-160;
  if(AN.sw>=0){const p=AN.sw,e=1-Math.pow(1-p,3),a0=A.biped?-150:-185,a1=A.biped?35:-5;ang=a0+(a1-a0)*e;len*=1.3;
   ctx.save();ctx.globalAlpha*=Math.max(0,1-p*1.1);ctx.strokeStyle=g.gold?'#ffe27a':'#ffffff';ctx.lineWidth=.13*k;ctx.lineCap='round';ctx.beginPath();ctx.arc(piv[0],piv[1],len*.78,rad(a0+(a1-a0)*Math.max(0,e-.45)),rad(ang));ctx.stroke();
   ctx.globalAlpha*=.45;ctx.lineWidth=.26*k;ctx.stroke();ctx.restore()}
  blade(piv[0],piv[1],ang,len,g)}
 if(GR.rod){const g=GR.rod;let x0,y0,x1,y1;if(A.biped){const h=A.hand;x0=h[0]+.03;y0=h[1]+.28;x1=h[0]+.06;y1=h[1]-.42*k}else{const b=A.back;x0=b[0]-brx*.5;y0=b[1]+.05;x1=b[0]+brx*.1;y1=b[1]-.45*k}
  ctx.strokeStyle='#1f160f';ctx.lineWidth=lw*4;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.strokeStyle='#8a5a2b';ctx.lineWidth=lw*2.4;ctx.stroke();
  const pw=AN.rd>=0?Math.sin(AN.rd*Math.PI):0;if(pw>0){ctx.save();ctx.globalAlpha*=pw*.7;ctx.strokeStyle='#bff0ff';ctx.lineWidth=.03*k;ctx.beginPath();ctx.arc(x1,y1,.12*k+pw*.12*k,0,7);ctx.stroke();ctx.restore()}
  ctx.save();ctx.shadowColor=g.gold?'#ffe27a':'#6fd0ff';ctx.shadowBlur=14+pw*26;const og=ctx.createRadialGradient(x1-.02,y1-.02,0,x1,y1,.08*k*(1+pw*.5));og.addColorStop(0,'#ffffff');og.addColorStop(.4,'#8fe0ff');og.addColorStop(1,'#2a7fd0');ctx.fillStyle=og;ctx.beginPath();ctx.arc(x1,y1,.075*k*(1+pw*.5),0,7);ctx.fill();ctx.restore();ctx.strokeStyle=tr(g);ctx.lineWidth=TW(g);ctx.beginPath();ctx.arc(x1,y1,.075*k,0,7);ctx.stroke()}
 if(GR.glove){const g=GR.glove,h=A.hand;if(A.biped){ctx.fillStyle='#e07a2a';ctx.beginPath();ctx.ellipse(h[0]-.03,h[1]-.01,.06*k,.045*k,rad(30),0,7);ctx.fill();ctx.strokeStyle=tr(g);ctx.lineWidth=TW(g);ctx.stroke();for(const d of [-.03,.02])ctx.fillStyle='#e8ecf0',ctx.fill(new Path2D(spike(h[0]+.02,h[1]+d,.025,.07,10)))}
  else{const w=(A.legW||.09)*1.35;ctx.fillStyle='#e07a2a';ctx.fillRect(h[0]-w,h[1]-.05,w*2.1,.1);ctx.strokeStyle=tr(g);ctx.lineWidth=TW(g);ctx.strokeRect(h[0]-w,h[1]-.05,w*2.1,.1);ctx.fillStyle='#e8ecf0';for(const d of [-.5,0,.5])ctx.fill(new Path2D(spike(h[0]+d*w,h[1]-.05,.03,.06,-90)))}}
}
function drawDino(x,y,r,D,cost,alpha,glow,flash,sx,sy,glowC,flip,gear,anim){
 const pal=D.pal,ol=shadeC(pal[1]);
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(r*sx*(flip?-1:1),r*sy);
 const lw=1/(r*Math.min(sx,sy));ctx.lineJoin='round';ctx.lineCap='round';
 if(glow){ctx.shadowColor=glowC||COST_C[cost];ctx.shadowBlur=glow}
 ctx.strokeStyle=COST_C[cost];ctx.lineWidth=lw*6.5;for(const q of D.parts)if(q.clip<0)ctx.stroke(q.p);ctx.shadowBlur=0;
 ctx.strokeStyle=ol;ctx.lineWidth=lw*2.6;for(const q of D.parts)if(q.clip<0)ctx.stroke(q.p);
 const g=ctx.createLinearGradient(0,-1,0,1);g.addColorStop(0,pal[1]);g.addColorStop(.36,pal[0]);g.addColorStop(1,pal[0]);
 for(const q of D.parts){ctx.fillStyle=q.f==='base'?g:LAYC[q.f](cost,pal);if(q.clip>=0){ctx.save();ctx.clip(D.parts[q.clip].p);ctx.fill(q.p);ctx.restore();continue}ctx.fill(q.p);
  if(q.pz&&D.patP){ctx.save();ctx.clip(q.p);ctx.fillStyle=hexA(pal[1],.55);ctx.fill(D.patP);ctx.restore()}}
 for(const q of D.det){if(q.t==='line'){ctx.lineWidth=lw*1.3;ctx.strokeStyle=hexA(ol,.85);ctx.stroke(q.p)}else if(q.t==='thin'){ctx.lineWidth=lw*.9;ctx.strokeStyle=hexA(ol,.4);ctx.stroke(q.p)}
  else{ctx.fillStyle=LAYC[q.t]?LAYC[q.t](cost,pal):'#3a2a2a';ctx.fill(q.p);if(q.t==='ivory'){ctx.lineWidth=lw*.7;ctx.strokeStyle=hexA(ol,.6);ctx.stroke(q.p)}}}
 if(gear)drawGear(D,gear,lw,anim);
 const[ex,ey,er]=D.eye;ctx.fillStyle='#fff8e6';ctx.beginPath();ctx.arc(ex,ey,er,0,7);ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle=ol;ctx.stroke();
 ctx.fillStyle='#d99a24';ctx.beginPath();ctx.arc(ex+er*.12,ey,er*.72,0,7);ctx.fill();ctx.fillStyle='#1a1020';ctx.beginPath();ctx.ellipse(ex+er*.15,ey,er*.2,er*.6,0,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex-er*.2,ey-er*.35,er*.22,0,7);ctx.fill();
 if(flash>0){ctx.globalAlpha=alpha*Math.min(1,flash)*.85;ctx.fillStyle='#fff';for(const q of D.parts)ctx.fill(q.p)}
 ctx.restore();
}
function shadeC(c){const SHADE=shadeC.m||(shadeC.m={});if(SHADE[c])return SHADE[c];const n=parseInt(c.slice(1),16);const f=v=>Math.round(v*.55).toString(16).padStart(2,'0');return SHADE[c]='#'+f(n>>16&255)+f(n>>8&255)+f(n&255)}
function plate(x,y,side,r,a=1){
 ctx.save();ctx.globalAlpha=a;const c=TEAM[side];ctx.translate(x,y+r*.95);ctx.scale(1,.34);
 const g=ctx.createRadialGradient(0,0,0,0,0,r*1.3);g.addColorStop(0,hexA(c,.5));g.addColorStop(1,hexA(c,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.3,0,7);ctx.fill();
 ctx.lineWidth=6;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(0,0,r*1.02,0,7);ctx.stroke();ctx.lineWidth=3.5;ctx.strokeStyle=c;ctx.stroke();ctx.restore();
}
function badge(x,y,cls,side){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(14,9,24,.92)';ctx.beginPath();ctx.arc(0,0,7.5,0,7);ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=TEAM[side];ctx.stroke();
 ctx.scale(4.6,4.6);ctx.fillStyle=TEAM_L[side];ctx.fill(IPATH[cls],IC[cls][1]?'evenodd':'nonzero');ctx.restore();
}
function bars(x,y,hp,max,shield,mana,maxMana,side,creep,trail){
 const w=42,bx=x-w/2,by=y;
 ctx.fillStyle='rgba(8,5,14,.82)';ctx.beginPath();ctx.roundRect(bx-1.5,by-1.5,w+3,creep?8:11,3);ctx.fill();
 const p=clamp(hp/max,0,1);const g=ctx.createLinearGradient(0,by,0,by+5);g.addColorStop(0,side?'#ff8a96':'#7dffd9');g.addColorStop(1,side?'#e0283f':'#13b893');
 if(trail>hp){ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(bx,by,w*clamp(trail/max,0,1),5)}ctx.fillStyle=g;ctx.fillRect(bx,by,w*p,5);
 if(shield>0){ctx.fillStyle='rgba(235,245,255,.92)';ctx.fillRect(bx+Math.min(w*p,w-w*Math.min(1,shield/max)),by,w*Math.min(1,shield/max),5)}
 ctx.fillStyle='rgba(8,5,14,.8)';for(let v=300;v<max;v+=300){const tx=bx+w*v/max;ctx.fillRect(tx,by,1,v%1500===0?5:3)}
 if(!creep){ctx.fillStyle='#4aa3ff';ctx.fillRect(bx,by+6,w*clamp(mana/maxMana,0,1),3);if(mana>=maxMana){ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(bx,by+6,w,3)}}
}
function drawUnitStatic(u,x,y,side,alpha=1,now){
 const d=U[u.key],pp=u.pop?easeBack((now-u.pop)*3.5):1,r=(14+u.star*3.2)*Math.max(.05,pp),bob=Math.sin(now*2.6+u.id)*1.4;
 plate(x,y,side,r,alpha*.9);
 drawShape(x,y-4+bob,r,d.sh,d.cost,alpha,(d.cost>=4||u.star===3)?14:0,0,1,1,null,side===1,u.items&&u.items.length?gearList(u.items):null);
 ctx.textAlign='center';ctx.font='900 11px sans-serif';ctx.fillStyle=STARC[u.star-1];ctx.fillText('★'.repeat(u.star),x,y-r-10+bob);
 badge(x-r*.95,y+r*.55,d.cls,side);
 
}
function itemsRow(items,x,y){const S=14;items.forEach((k,i)=>{const it=IT[k],ix=x-items.length*(S+1)/2+i*(S+1),iy=y;
 ctx.save();ctx.beginPath();ctx.roundRect(ix,iy,S,S,3);const g=ctx.createLinearGradient(ix,iy,ix+S,iy+S);g.addColorStop(.5,it.c1);g.addColorStop(.5,it.c2);ctx.fillStyle=g;ctx.fill();
 ctx.lineWidth=it.comp?1.2:1.8;ctx.strokeStyle=it.comp?'#25301d':'#ffc531';ctx.stroke();
 const ic=it.comp?k:(CIDX[it.a]<=CIDX[it.b]?it.a:it.b);ctx.translate(ix+S/2,iy+S/2);ctx.scale(S*.36,S*.36);ctx.fillStyle='#fff';ctx.fill(IIPATH[ic],IICON[ic][1]?'evenodd':'nonzero');ctx.restore()})}
function drawFighter(f,now){
 let a=1,sc=1;
 if(!f.alive){if(f.deadT>=.3)return;a=1-f.deadT/.3;sc=1+f.deadT*1.2}
 if(f.spawnT<1)sc*=easeBack(f.spawnT);
 if(sc<=0)return;
 let x=f.x,y=f.y;
 if(f.lunge){const p=f.lunge.t/f.lunge.d,k=Math.sin(p*Math.PI)*CW*.32;x+=Math.cos(f.lunge.a)*k;y+=Math.sin(f.lunge.a)*k}
 const hgt=f.jump?Math.sin(f.jump.p*Math.PI)*52:0;
 const r=(f.creep?(f.big?24:18):14+f.star*3.2)*sc*(f.casting?1+.15*Math.sin(clamp(1-f.windup/.32,0,1)*Math.PI/2):1);
 const bob=f.jump||f.stun>0?0:Math.sin(now*3+f.id)*1.4;
 plate(f.x,f.y,f.side,r,a*(f.jump?.55:.95));
 if(f.casting){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y-4,0,x,y-4,r*2.2);g.addColorStop(0,hexA(f.ec,.55));g.addColorStop(1,hexA(f.ec,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y-4,r*2.2,0,7);ctx.fill();ctx.restore()}
 if(f.burn){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,120,40,.18)';ctx.beginPath();ctx.arc(x,y-4,r*1.3,0,7);ctx.fill();ctx.restore()}
 const sq=f.sq;
 drawShape(x,y-4-hgt+bob,r,f.sh,f.cost,a,(f.cost>=4||f.star===3||f.casting)?16:0,f.flash,1+sq,1-sq,f.casting?f.ec:null,f.side===1,f.items.length?f.gear:null,{sw:f.swingT>0?1-f.swingT/.3:-1,bw:f.bowT>0?1-f.bowT/.32:-1,rd:f.rodT>0?1-Math.max(0,f.rodT)/.6:-1});
 if(f.chill>0){ctx.save();ctx.globalAlpha=.35;ctx.fillStyle='#bfefff';ctx.beginPath();ctx.arc(x,y-4,r*1.05,0,7);ctx.fill();ctx.restore()}
 if(!f.alive)return;
 const by=y-r-17-hgt+bob;
 bars(x,by,f.hp,f.maxhp,f.shield,f.mana,f.maxMana,f.side,f.creep,f.trail);
 if(!f.creep){ctx.textAlign='center';ctx.font='900 11px sans-serif';ctx.fillStyle=STARC[f.star-1];ctx.fillText('★'.repeat(f.star),x,by-4);badge(x-r*.95,y+r*.5-hgt,f.cls,f.side)}
 if(f.stun>0){for(let i=0;i<3;i++){const an=now*6+i*2.1;ctx.save();ctx.translate(x+Math.cos(an)*12,by-12+Math.sin(an)*4);ctx.scale(4,4);ctx.fillStyle='#fff27a';ctx.fill(IPATH.mage);ctx.restore()}}
}
function drawProj(p){
 const y=p.y-(p.h?Math.sin((p.prog||0)*Math.PI)*p.h:0),ang=Math.atan2(p.vy,p.vx)-(p.h?Math.cos((p.prog||0)*Math.PI)*.6:0);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(p.x,y);ctx.rotate(ang);
 if(p.kind==='arrow'){const L=p.big?24:18,g=ctx.createLinearGradient(-L,0,0,0);g.addColorStop(0,hexA(p.c,0));g.addColorStop(1,p.l);ctx.strokeStyle=g;ctx.lineWidth=p.big?3.5:2.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(0,0);ctx.stroke();
  ctx.fillStyle=p.l;ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-3.5);ctx.lineTo(-3,3.5);ctx.closePath();ctx.fill()}
 else if(p.kind==='lance'){const g=ctx.createLinearGradient(-46,0,8,0);g.addColorStop(0,hexA(p.c,0));g.addColorStop(.7,p.c);g.addColorStop(1,'#fff');ctx.strokeStyle=g;ctx.lineCap='round';ctx.lineWidth=9;ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(-46,0);ctx.lineTo(6,0);ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=3.5;ctx.stroke()}
 else{const R=p.kind==='comet'?11:p.kind==='orb'?8:6,g=ctx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#ffffff');g.addColorStop(.35,p.l);g.addColorStop(1,hexA(p.c,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
  if(p.kind==='comet'){const t=ctx.createLinearGradient(-34,0,0,0);t.addColorStop(0,hexA(p.c,0));t.addColorStop(1,hexA(p.c,.8));ctx.fillStyle=t;ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(-34,0);ctx.lineTo(0,6);ctx.fill()}}
 ctx.restore();
}
function drawFx(e,now){
 const k=clamp(e.t/e.life,0,1);if(e.t<0)return;
 ctx.save();
 switch(e.k){
  case 'ring':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.strokeStyle=e.c;ctx.lineWidth=e.w*(1-k)+1;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r*(.3+.7*Math.sqrt(k)),e.r*(.3+.7*Math.sqrt(k))*.72,0,0,7);ctx.stroke();break;
  case 'shock':{ctx.globalCompositeOperation='lighter';const R=e.r*(.2+.8*Math.sqrt(k));ctx.translate(e.x,e.y);ctx.scale(1,.72);const g=ctx.createRadialGradient(0,0,R*.55,0,0,R);g.addColorStop(0,hexA(e.c,0));g.addColorStop(.8,hexA(e.c,.55*(1-k)));g.addColorStop(1,hexA(e.c,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();break}
  case 'portal':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.strokeStyle=e.c;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(e.x,e.y+14,26*(1-k*.4),9*(1-k*.4),0,0,7);ctx.stroke();ctx.fillStyle=hexA(e.c,.25*(1-k));ctx.fillRect(e.x-14,e.y-40*(1-k)+14,28,40*(1-k));break;
  case 'slash':{ctx.globalCompositeOperation='lighter';ctx.translate(e.x,e.y);ctx.rotate(e.a+(e.flip?Math.PI*.15:-Math.PI*.15));if(e.flip)ctx.scale(1,-1);
   const sw=Math.PI*1.1,s0=-sw/2+(-.4+k*.8),R=e.r;ctx.globalAlpha=1-k*k;
   ctx.beginPath();ctx.arc(-R*.4,0,R,s0,s0+sw*Math.min(1,k*2.5));ctx.arc(-R*.4,0,R*.72,s0+sw*Math.min(1,k*2.5),s0,true);ctx.closePath();
   const g=ctx.createLinearGradient(-R,0,R,0);g.addColorStop(0,hexA(e.c2,.1));g.addColorStop(1,e.c);ctx.fillStyle=g;ctx.fill();break}
  case 'xslash':{ctx.globalCompositeOperation='lighter';ctx.translate(e.x,e.y);ctx.globalAlpha=1-k;ctx.lineCap='round';const L=30*Math.min(1,k*4);
   for(const s of [1,-1]){ctx.strokeStyle=e.c2;ctx.lineWidth=8;ctx.globalAlpha=(1-k)*.4;ctx.beginPath();ctx.moveTo(-L,-L*s*.9);ctx.lineTo(L,L*s*.9);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.globalAlpha=1-k;ctx.stroke()}break}
  case 'beam':case 'beamline':{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.lineCap='round';ctx.strokeStyle=e.c;ctx.lineWidth=(e.w||6)*(1-k)+1;ctx.beginPath();ctx.moveTo(e.x1,e.y1);ctx.lineTo(e.x2,e.y2);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();break}
  case 'zap':{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;ctx.lineJoin='round';const n=8,dx=e.x2-e.x1,dy=e.y2-e.y1;
   for(const [w,c] of [[e.thick?7:5,hexA(e.c,.45)],[e.thick?2.5:1.6,'#ffffff']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(e.x1,e.y1);
    for(let i=1;i<n;i++){const p=i/n,j=(Math.sin(i*12.9+Math.floor(now*30)*7.1)*.5)*16;ctx.lineTo(e.x1+dx*p-dy/Math.hypot(dx,dy)*j,e.y1+dy*p+dx/Math.hypot(dx,dy)*j)}ctx.lineTo(e.x2,e.y2);ctx.stroke()}break}
  case 'barrier':{if(!e.u.alive)break;ctx.globalCompositeOperation='lighter';const R=26+e.u.star*3,al=k<.15?k/.15:1-(k-.15)/.85;ctx.globalAlpha=al;ctx.translate(e.u.x,e.u.y-4);ctx.rotate(now*1.5);
   ctx.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R)}ctx.closePath();ctx.fillStyle=hexA(e.c,.12);ctx.fill();ctx.strokeStyle=hexA(e.c,.9);ctx.lineWidth=2;ctx.stroke();
   ctx.rotate(-now*3);ctx.setLineDash([4,6]);ctx.beginPath();ctx.arc(0,0,R*.8,0,7);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.2;ctx.stroke();break}
  case 'pillar':{ctx.globalCompositeOperation='lighter';const al=Math.sin(k*Math.PI);const g=ctx.createLinearGradient(0,e.y-90,0,e.y+10);g.addColorStop(0,hexA(e.c[0]==='#'?e.c:'#bfffd9',0));g.addColorStop(1,hexA(e.c[0]==='#'?e.c:'#bfffd9',.55*al));ctx.fillStyle=g;ctx.fillRect(e.x-14,e.y-90,28,100);
   ctx.globalAlpha=al;ctx.strokeStyle='#d6ffe7';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(e.x,e.y+10,18,6,0,0,7);ctx.stroke();break}
  case 'ghost':ctx.globalAlpha=(1-k)*.5;drawShape(e.x,e.y-4,20,e.sh,e.cost,(1-k)*.5,10,0,1,1,e.c);break;
  case 'target':ctx.globalAlpha=.8*(1-k*k);ctx.strokeStyle=e.c;ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.lineDashOffset=-now*40;ctx.beginPath();ctx.ellipse(e.x,e.y,e.r,e.r*.72,0,0,7);ctx.stroke();ctx.fillStyle=hexA(e.c,.12*k);ctx.fill();break;
  case 'meteor':{const p=k*k,x=e.x0+(e.x1-e.x0)*p,y=e.y0+(e.y1-e.y0)*p;ctx.fillStyle=`rgba(0,0,0,${.35*k})`;ctx.beginPath();ctx.ellipse(e.x1,e.y1+6,30*k,10*k,0,0,7);ctx.fill();
   ctx.globalCompositeOperation='lighter';const ang=Math.atan2(e.y1-e.y0,e.x1-e.x0);ctx.translate(x,y);ctx.rotate(ang);
   const t=ctx.createLinearGradient(-90,0,0,0);t.addColorStop(0,hexA(e.c,0));t.addColorStop(1,hexA(e.c,.9));ctx.fillStyle=t;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(-90,0);ctx.lineTo(0,14);ctx.fill();
   const g=ctx.createRadialGradient(0,0,0,0,0,18);g.addColorStop(0,'#fff');g.addColorStop(.4,e.l);g.addColorStop(1,hexA(e.c,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,18,0,7);ctx.fill();break}
  case 'crack':{ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle=hexA(e.c,.9);ctx.lineWidth=2;ctx.translate(e.x,e.y);ctx.scale(1,.6);
   for(let i=0;i<7;i++){let a=i/7*Math.PI*2+e.seed,R=0;ctx.beginPath();ctx.moveTo(0,0);for(let j=0;j<4;j++){R+=10+((i*7+j*3+e.seed*10)%9);a+=Math.sin(i*3+j)*.35;ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R)}ctx.stroke()}break}
  case 'tether':{if(!e.a.alive||!e.b.alive)break;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-k;const dx=e.a.x-e.b.x,dy=e.a.y-e.b.y,L=Math.hypot(dx,dy)||1;
   for(const [w,c] of [[6,hexA(e.c,.4)],[2,'#ffd6f5']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();for(let i=0;i<=16;i++){const p=i/16,o=Math.sin(p*Math.PI*3+now*18)*6*Math.sin(p*Math.PI);ctx.lineTo(e.b.x+dx*p-dy/L*o,e.b.y+dy*p+dx/L*o)}ctx.stroke()}break}
 }
 ctx.restore();
}
function drawPart(p){
 const k=p.t/p.life,a=1-k;ctx.save();
 switch(p.kind){
  case 'dot':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-k*.6),0,7);ctx.fill();break;
  case 'spark':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.strokeStyle=p.c;ctx.lineWidth=p.size;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);ctx.stroke();break;
  case 'shard':ctx.globalAlpha=a;ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.c;ctx.beginPath();ctx.moveTo(0,-p.size);ctx.lineTo(p.size*.7,p.size*.6);ctx.lineTo(-p.size*.7,p.size*.6);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;ctx.stroke();break;
  case 'smoke':ctx.globalAlpha=a*.6;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1+k*1.5),0,7);ctx.fill();break;
  case 'plus':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=p.c;ctx.fillRect(p.x-p.size,p.y-1.3,p.size*2,2.6);ctx.fillRect(p.x-1.3,p.y-p.size,2.6,p.size*2);break;
  case 'star':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(p.size,p.size);ctx.fillStyle=p.c;ctx.fill(IPATH.mage);break;
  case 'confetti':ctx.globalAlpha=Math.min(1,a*2);ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(1,Math.cos(p.t*9+p.size));ctx.fillStyle=p.c;ctx.fillRect(-p.size,-p.size*.5,p.size*2,p.size);break;
  case 'mote':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(k*Math.PI)*.6;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x+Math.sin(p.t*3+p.rot)*6,p.y,p.size,0,7);ctx.fill();break;
  case 'hex':ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.8;ctx.strokeStyle=p.c;ctx.lineWidth=2;hexPath(p.x,p.y-4,p.size*(1+k*.5));ctx.stroke();break;
 }
 ctx.restore();
}
function drawFloat(f){
 const k=f.t/(f.kind==='cast'?1.1:.9);ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 if(f.kind==='cast'){const y=f.y-k*14;ctx.globalAlpha=k<.1?k/.1:k>.75?(1-k)/.25:1;ctx.font='400 14px Jua,sans-serif';const w=ctx.measureText(f.txt).width+18;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(f.x-w/2,y-11,w,22,11);ctx.fill();ctx.strokeStyle=f.c;ctx.lineWidth=2.5;ctx.stroke();ctx.fillStyle='#25301d';ctx.fillText(f.txt,f.x,y+1);ctx.restore();return}
 const pop=1+.7*Math.max(0,1-k/.12),sz=(f.big?17:12)*(f.kind==='crit'?1.25:1)*pop;
 ctx.globalAlpha=k>.6?(1-k)/.4:1;ctx.font=`900 ${sz}px "Noto Sans KR",sans-serif`;const x=f.x+f.vx*k,y=f.y-Math.sqrt(k)*34;
 ctx.lineWidth=3.5;ctx.strokeStyle='rgba(10,5,18,.85)';ctx.strokeText(f.txt,x,y);ctx.fillStyle=f.c;ctx.fillText(f.txt,x,y);ctx.restore();
}
let hover=null,drag=null,itemDrag=null;
function draw(now){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 if(G.shake>.2)ctx.translate((rnd()-.5)*G.shake*2,(rnd()-.5)*G.shake*2);
 const R=CW/Math.sqrt(3)-2;
 for(let r=0;r<ROWS;r++)for(let c=0;c<7;c++){const[x,y]=cellXY(r,c);const mine=r>=4;
  hexPath(x,y+3,R);ctx.fillStyle='rgba(20,30,10,.4)';ctx.fill();
  hexPath(x,y,R);const g=ctx.createLinearGradient(x,y-R,x,y+R);g.addColorStop(0,mine?'#9bd98f':'#eaa979');g.addColorStop(1,mine?'#4e9a5e':'#b86740');
  ctx.fillStyle=g;ctx.fill();
  const sh=Math.max(0,Math.sin(x*.018-y*.01+now*1.6));if(sh>.6){ctx.fillStyle=`rgba(255,255,255,${(sh-.6)*.45})`;ctx.fill()}
  ctx.strokeStyle=mine?'rgba(235,255,225,.8)':'rgba(255,236,220,.8)';ctx.lineWidth=1.6;ctx.stroke();
  hexPath(x,y,R*.62);ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.stroke()}
 const midY=OY+4*CH;const mg=ctx.createLinearGradient(OX,0,OX+CW*7.5,0);mg.addColorStop(0,'rgba(255,255,255,0)');mg.addColorStop(.5,'rgba(255,255,255,.85)');mg.addColorStop(1,'rgba(255,255,255,0)');ctx.strokeStyle=mg;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(OX,midY);ctx.lineTo(OX+CW*7.5,midY);ctx.stroke();
 ctx.font='700 11px "Noto Sans KR",sans-serif';ctx.textAlign='left';ctx.font='400 14px Jua,sans-serif';ctx.fillStyle='#ffe0cc';ctx.fillText('▲ 적 진영',OX+4,OY-5);ctx.textAlign='right';ctx.fillStyle='#e2ffd8';ctx.fillText('내 진영 ▼',W-BX-2,BY-6);ctx.textAlign='left';
 const dragging=drag&&drag.moved?drag:itemDrag&&itemDrag.cv?itemDrag:null;
 if(dragging&&hover&&hover.cell&&hover.cell.r>=4&&G.phase==='plan'){const[x,y]=cellXY(hover.cell.r,hover.cell.c);hexPath(x,y,R);ctx.fillStyle=`rgba(255,255,255,${.35+.2*Math.sin(now*10)})`;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke()}
 for(let i=0;i<9;i++){const x=BX+i*BS+3,y=BY+3;ctx.fillStyle=dragging&&hover&&hover.bench===i?'rgba(255,255,255,.45)':'rgba(25,40,18,.45)';ctx.beginPath();ctx.roundRect(x,y,BS-6,BS-6,12);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;ctx.stroke()}
 ctx.fillStyle='#fff';ctx.font='400 14px Jua,sans-serif';ctx.textAlign='left';ctx.fillText('대기석',BX+2,BY-6);
 const dragU=drag&&drag.moved?drag.u:null;
 // 사거리 미리보기
 if(G.phase==='plan'){let ru=null,rx,ry;if(dragU){ru=dragU;rx=drag.x;ry=drag.y}else if(hover&&hover.cell&&hover.cell.r>=4){const k=hover.cell.r+','+hover.cell.c;if(G.board[k]){ru=G.board[k];[rx,ry]=cellXY(hover.cell.r,hover.cell.c)}}
  if(ru){const rr=(CT[U[ru.key].cls].rng+.25)*CW;ctx.save();ctx.strokeStyle='rgba(46,230,197,.55)';ctx.setLineDash([5,6]);ctx.lineDashOffset=-now*20;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(rx,ry,rr,rr*.87,0,0,7);ctx.stroke();ctx.restore()}}
 if(G.fighters){
  for(const l of G.loot){const b=Math.abs(Math.sin((l.t||0)*5))*Math.max(0,8-(l.t||0)*8);ctx.save();ctx.globalCompositeOperation='lighter';const c=l.k==='gold'?'#f5b82e':'#7dd3ff';const g=ctx.createRadialGradient(l.x,l.y-b,0,l.x,l.y-b,12);g.addColorStop(0,'#fff');g.addColorStop(.4,c);g.addColorStop(1,hexA(c,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(l.x,l.y-b,12,0,7);ctx.fill();ctx.restore()}
  for(const e of G.fx)if(e.k==='crack'||e.k==='target'||e.k==='shock'||e.k==='portal')drawFx(e,now);
  const fs=G.fighters.slice().sort((a,b)=>a.y-b.y);
  for(const f of fs)drawFighter(f,now);
  for(const e of G.fx)if(!(e.k==='crack'||e.k==='target'||e.k==='shock'||e.k==='portal'))drawFx(e,now);
  for(const p of G.proj)drawProj(p);
 }else if(G.scout){
  for(const e of G.scout.board){const[x,y]=cellXY(7-e.r,e.c);drawUnitStatic(e,x,y,1,1,now)}
  if(!G.scout.board.length){ctx.font='400 17px Jua,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('아직 보드에 유닛이 없어요',W/2,OY+5.6*CH)}
 }else{
  for(const k in G.board){const u=G.board[k];if(u===dragU)continue;const[r,c]=k.split(',').map(Number);const[x,y]=cellXY(r,c);drawUnitStatic(u,x,y,0,1,now)}
 }
 if(!G.scout)for(let i=0;i<9;i++){const u=G.bench[i];if(!u||u===dragU)continue;const[x,y]=benchXY(i);drawUnitStatic(u,x,y+2,0,1,now)}
 for(const p of G.parts)drawPart(p);
 for(const f of G.floats)drawFloat(f);
 if(dragU)drawUnitStatic(dragU,drag.x,drag.y,0,.85,now);
 if(G.phase==='plan'&&!G.fighters&&!boardCount()&&!G.bench.some(Boolean)){ctx.font='400 17px Jua,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(37,48,29,.8)';const ty=OY+5.6*CH+Math.sin(now*3)*4;ctx.strokeText('아래 상점에서 공룡을 사서 보드에 올려 보세요',W/2,ty);ctx.fillStyle='#fff';ctx.fillText('아래 상점에서 공룡을 사서 보드에 올려 보세요',W/2,ty)}
}

/* ================= 입력 ================= */
function hoverAt(x,y){return{cell:hitCell(x,y),bench:hitBench(x,y)}}
cv.addEventListener('pointerdown',e=>{
 if(!G||G.over||modalOpen())return;
 const[x,y]=toCv(e);
 if(G.itemSel!=null&&G.items[G.itemSel]!=null){const u=unitAtCanvas(x,y);if(u){equip(u,G.itemSel);return}G.itemSel=null;renderUI()}
 if(G.scout){const c=hitCell(x,y);const u=c&&G.scout.board.find(b=>b.r===7-c.r&&b.c===c.c);if(u){G.selF=makeFighter(u,1,0,0,traitCountsOf(G.scout.board),false);G.sel=null;refreshInfo()}return}const bi=hitBench(x,y);
 if(bi>=0&&G.bench[bi])drag={from:{t:'bench',i:bi},u:G.bench[bi],x,y,sx:x,sy:y,moved:false};
 else if(G.phase==='plan'){const c=hitCell(x,y);if(c&&c.r>=4){const k=c.r+','+c.c;if(G.board[k])drag={from:{t:'board',k},u:G.board[k],x,y,sx:x,sy:y,moved:false}}}
 else if(G.fighters){let b=null,bd=26*26;for(const f of G.fighters)if(f.alive){const d=(f.x-x)**2+(f.y-y)**2;if(d<bd){bd=d;b=f}}if(b){G.selF=b;G.sel=null;refreshInfo()}}
 if(drag)cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{const[x,y]=toCv(e);hover=hoverAt(x,y);if(drag){drag.x=x;drag.y=y;if(!drag.moved&&Math.hypot(x-drag.sx,y-drag.sy)>6){drag.moved=true;document.body.classList.add('dragU');$('#sellOv').textContent=`여기에 놓으면 판매 +${sellVal(drag.u)}`}}});
cv.addEventListener('pointerup',e=>{
 if(!drag)return;const d=drag;drag=null;document.body.classList.remove('dragU');
 if(!d.moved){showInfo(d.u);return}
 const el=document.elementFromPoint(e.clientX,e.clientY);
 if(el&&el.closest('#shop,#lR')){if(d.from.t==='bench'||G.phase==='plan')sellAt(d.from);return}
 if(getAt(d.from)!==d.u)return;
 const[x,y]=toCv(e);const bi=hitBench(x,y);
 if(bi>=0)return moveTo(d.from,{t:'bench',i:bi});
 const c=hitCell(x,y);if(c&&c.r>=4&&G.phase==='plan')moveTo(d.from,{t:'board',k:c.r+','+c.c});
});
cv.addEventListener('pointercancel',()=>{drag=null;document.body.classList.remove('dragU')});
cv.addEventListener('pointerleave',()=>{if(!drag)hover=null});
/* --- 아이템: 끌어서 장착 / 눌러서 선택 → 유닛 누르기 / 재료끼리 겹치면 조합 미리보기 --- */
function unitAtCanvas(x,y){
 const bi=hitBench(x,y);if(bi>=0)return G.bench[bi];
 if(G.scout)return null;
 if(G.fighters){let b=null,bd=30*30;for(const f of G.fighters)if(f.alive&&f.side===0&&f.u){const d=(f.x-x)**2+(f.y-4-y)**2;if(d<bd){bd=d;b=f}}return b?b.u:null}
 const c=hitCell(x,y);return c&&c.r>=4?G.board[c.r+','+c.c]||null:null;
}
function itemInfoHTML(k){const it=IT[k];
 const head=`<div class="ih">${itHTML(k,null,'lg')}<div><b>${it.n}</b><div class="mute">${it.comp?'재료 아이템':`${IT[it.a].n} + ${IT[it.b].n}`}</div></div></div>`;
 if(!it.comp)return head+`<div class="skill">${it.d}</div><div class="stats1">${fmtS(it.s)}</div>`;
 const have=new Set(G?G.items:[]);
 return head+`<div class="stats1">${it.d}</div><div class="mute" style="font-size:12px">이 재료로 만들 수 있는 아이템 (보유한 재료는 강조)</div><div class="recipes">${COMP.map(c=>{const r=IT[ikey(k,c.k)];return `<div class="rcp ${have.has(c.k)?'have':''}" data-rk="${r.k}">${itHTML(c.k,null,'xs')}<span>→</span>${itHTML(r.k,null,'xs')}<span class="rn">${r.n}</span></div>`}).join('')}</div>`;
}
function showItemInfo(k,extra){G.sel=null;G.selF=null;$('#info').innerHTML=(extra||'')+itemInfoHTML(k);$('#infoSec').classList.add('has')}
$('#info').addEventListener('click',e=>{const r=e.target.closest('[data-rk]');if(r)showItemInfo(r.dataset.rk)});
$('#itemBench').addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-item]');if(!el||!G||G.over)return;e.preventDefault();
 itemDrag={i:+el.dataset.item,cv:false,sx:e.clientX,sy:e.clientY,moved:false};hideTip();
});
addEventListener('pointermove',e=>{if(!itemDrag)return;const g=$('#ghost');
 if(!itemDrag.moved&&Math.hypot(e.clientX-itemDrag.sx,e.clientY-itemDrag.sy)>8){itemDrag.moved=true;g.innerHTML=itHTML(G.items[itemDrag.i]);g.style.display='block'}
 if(!itemDrag.moved)return;g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';
 const r=cv.getBoundingClientRect();itemDrag.cv=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;if(itemDrag.cv){const[x,y]=toCv(e);hover=hoverAt(x,y)}});
addEventListener('pointerup',e=>{
 if(!itemDrag)return;const d=itemDrag;itemDrag=null;$('#ghost').style.display='none';
 if(!d.moved){G.itemSel=G.itemSel===d.i?null:d.i;renderUI();if(G.itemSel!=null){showItemInfo(G.items[d.i],'<div class="selhint">장착할 유닛을 누르세요</div>')}else hideInfo();return}
 if(!d.cv){const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('[data-item]');
  if(t&&+t.dataset.item!==d.i){const a=G.items[d.i],b=G.items[+t.dataset.item];if(IT[a].comp&&IT[b].comp){showItemInfo(ikey(a,b),`<div class="selhint">${IT[a].n} + ${IT[b].n} 조합 미리보기 — 같은 유닛에게 장착하면 완성돼요</div>`)}}
  return}
 const[x,y]=toCv(e);const u=unitAtCanvas(x,y);
 if(u)equip(u,d.i);else toast('유닛 위에 놓아야 장착돼요');
});
$('#cards').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(b&&!G.over)buy(+b.dataset.buy)});
function reroll(){if(G.over)return;if(G.freeRoll>0)G.freeRoll--;else if(G.gold>=2)G.gold-=2;else return toast('골드가 부족해요');rollShop();renderUI()}
function buyXp(){if(G.over||G.lv>=9)return;if(G.gold<4)return toast('골드가 부족해요');G.gold-=4;addXp(4);renderUI()}
$('#rollBtn').onclick=reroll;$('#xpBtn').onclick=buyXp;
$('#lockBtn').onclick=()=>{G.lock=!G.lock;toast(G.lock?'상점 잠금 — 다음 라운드에 지금 상점이 그대로 유지돼요':'상점 잠금 해제');renderUI()};
/* --- 다른 플레이어 보드 보기 --- */
function setScout(p){
 if(!G)return;
 if(p&&(p.me||!p.alive))p=null;
 if(p&&G.phase!=='plan'){toast('준비 시간에 다른 플레이어 보드를 볼 수 있어요');return}
 G.scout=p;G.selF=null;hideInfo();
 const bar=$('#scoutBar');bar.hidden=!p;
 if(p){const tc=traitCountsOf(p.board),ks=Object.keys(tc).filter(k=>tierOf(k,tc[k])>=0).sort((a,b)=>tc[b]-tc[a]);
  $('#scAv').innerHTML=svg(p.av,p.avc,30);$('#scName').textContent=p.name+'의 보드';
  $('#scMeta').textContent=`Lv ${p.lv} · 체력 ${Math.max(0,p.hp)} · 유닛 ${p.board.length}`+(p===G.opp?' · 다음 상대':'');
  $('#scTr').innerHTML=ks.length?ks.map(k=>`<span class="sct">${icon(k,ORG[k]?ELEM[k][0]:'#6a55e8',12)}${TR[k].n} ${tc[k]}</span>`).join(''):'<span class="sct">발동 시너지 없음</span>';
  banner(p.name,'fight')}
 renderPlayers();
}
$('#players').addEventListener('click',e=>{const el=e.target.closest('[data-p]');if(!el||!G)return;const p=G.players[+el.dataset.p];setScout(p===G.scout?null:p)});
$('#scBack').onclick=()=>setScout(null);
$('#goBtn').onclick=startCombat;
$('#spdBtn').onclick=()=>{G.speed=G.speed===1?2:G.speed===2?3:1;renderUI()};
addEventListener('keydown',e=>{if(!G)return;if(e.target.closest&&e.target.closest('input,textarea'))return;const k=e.key.toLowerCase();if(modalOpen())return;
 if(k==='d'||k==='ㅇ')reroll();else if(k==='f'||k==='ㄹ')buyXp();else if(k==='e'||k==='ㄷ'){if(hover&&hover.bench>=0&&G.bench[hover.bench])sellAt({t:'bench',i:hover.bench});else if(hover&&hover.cell&&G.phase==='plan'&&G.board[hover.cell.r+','+hover.cell.c])sellAt({t:'board',k:hover.cell.r+','+hover.cell.c})}});
$('#comboBtn').onclick=()=>{
 let pickA=null,pickB=null;
 const body=`<div class="calc"><div class="slots"><div class="slot" id="slA">재료 1</div><span class="plus">+</span><div class="slot" id="slB">재료 2</div><span class="plus">=</span><div class="slot res" id="slR">?</div></div>
  <div class="cbtns">${COMP.map(c=>`<button class="cb" data-cc="${c.k}" aria-label="${c.n}">${itHTML(c.k)}<small>${c.n}</small></button>`).join('')}</div>
  <div id="comboInfo" class="mute">재료 두 개를 차례로 누르면 완성 아이템 능력치가 나와요.</div></div>
  <details class="fullgrid"><summary>전체 조합표 보기 (36종)</summary><div class="combo"><div></div>${COMP.map(c=>itHTML(c.k).replace('class="it','class="hd it')).join('')}${COMP.map(a=>itHTML(a.k).replace('class="it','class="hd it')+COMP.map(b=>itHTML(ikey(a.k,b.k)).replace('class="it','data-gk="'+ikey(a.k,b.k)+'" class="it')).join('')).join('')}</div></details>
  <div class="row"><button data-pick="close">닫기</button></div>`;
 openModal('아이템 조합 계산기','재료 8종 · 완성 아이템 36종. 같은 유닛에게 재료 2개를 주면 완성돼요.',body,()=>{});
 const show=k=>{const it=IT[k];$('#slR').innerHTML=itHTML(k);$('#comboInfo').innerHTML=`<b>${it.n}</b> <span class="mute">(${IT[it.a].n} + ${IT[it.b].n})</span><br>${it.d}<br><span class="mute">${fmtS(it.s)}</span>`};
 const upd=()=>{$('#slA').innerHTML=pickA?itHTML(pickA):'재료 1';$('#slB').innerHTML=pickB?itHTML(pickB):'재료 2';
  for(const b of $('#mBody').querySelectorAll('[data-cc]'))b.classList.toggle('on',b.dataset.cc===pickA||b.dataset.cc===pickB);
  if(pickA&&pickB)show(ikey(pickA,pickB));else{$('#slR').textContent='?';$('#comboInfo').innerHTML=pickA?`<b>${IT[pickA].n}</b> ${IT[pickA].d} — 두 번째 재료를 고르세요`:'재료 두 개를 차례로 누르면 완성 아이템 능력치가 나와요.'}};
 $('#mBody').onclick=e=>{const c=e.target.closest('[data-cc]');if(c){const k=c.dataset.cc;if(!pickA||(pickA&&pickB)){pickA=k;pickB=null}else pickB=k;upd();return}
  const g=e.target.closest('[data-gk]');if(g){const it=IT[g.dataset.gk];pickA=it.a;pickB=it.b;upd();$('#mBody').querySelector('.calc').scrollIntoView({block:'nearest'});return}
  const sl=e.target.closest('#slA,#slB');if(sl){if(sl.id==='slA'){pickA=pickB;pickB=null}else pickB=null;upd();return}
  if(e.target.closest('[data-pick="close"]')){$('#mBody').onclick=null;closeModal()}};
 modalCb=null;
};
$('#helpBtn').onclick=()=>{
 const shapes=[1,2,3,4,5].map(c=>`<h4>${c}코스트</h4><div class="shapes">${U.filter(d=>d.cost===c).map(d=>`<div>${svg(d.sh,c,34)}<br>${d.n}</div>`).join('')}</div>`).join('');
 openModal('공룡체스 하는 법','롤토체스 입문 규칙을 단순화한 프로토타입입니다.',`<div class="help">
 <div class="legend"><span><i style="background:#2ee6c5"></i>아군 (청록 받침·체력바)</span><span><i style="background:#ff3b5c"></i>적군 (빨강 받침·체력바)</span></div>
 <div><h4>공격 유형</h4><ul><li>전사·수호자·암살자: 근접 — 돌진하며 베기 (암살자는 시작 때 적 후방으로 도약)</li><li>저격수: 화살 · 마법사: 빛나는 구체 · 치유사: 작은 빛방울</li><li>유닛 오른쪽 아래 배지 = 직업, 이펙트 색 = 속성 (불꽃 주황 · 얼음 하늘 · 번개 노랑 · 대지 갈색 · 그림자 보라 · 빛 금빛)</li><li>마나가 차면 잠깐 빛을 모은 뒤 스킬 시전</li></ul></div>
 <div><h4>라운드</h4><ul><li>1-1 공동 선택 → 1-2~1-4 몬스터 라운드(아이템 획득)</li><li>2-1부터 다른 플레이어와 전투, x-3은 공동 선택(체력 낮은 순), x-7은 몬스터</li><li>2-1 · 3-2 · 4-2 시작 때 증강 3개 중 1개 선택</li><li>준비 시간 30초. 지면 체력이 깎이고 0이 되면 탈락</li></ul></div>
 <div><h4>골드 · 레벨</h4><ul><li>매 라운드 기본 5골드 + 이자(10골드당 1, 최대 5) + 연승·연패 보너스</li><li>새로고침 2골드(D), 경험치 4골드(F), 매 라운드 경험치 +2</li><li>레벨 = 보드에 올릴 수 있는 유닛 수. 레벨이 높을수록 비싼 공룡이 잘 나와요</li></ul></div>
 <div><h4>유닛 · 합성</h4><ul><li>같은 공룡 1성 3개 → 2성, 2성 3개 → 3성 (자동 합성, 아이템은 합쳐짐)</li><li>유닛을 상점 쪽으로 끌어다 놓거나 E 키로 판매</li><li>같은 특성(속성 6종 · 직업 6종)을 2/4/6개 모으면 시너지 발동</li></ul></div>
 <div><h4>아이템</h4><ul><li>재료 8종. 같은 유닛에게 재료 2개를 주면 완성 아이템(36종)</li><li>유닛당 최대 3개. 조합표 버튼으로 언제든 확인</li><li>장착하면 공룡이 직접 착용해요: 대검=칼, 곡궁=활, 사슬 갑옷=갑옷, 망토=빨간 망토, 지팡이=마법 지팡이, 눈물=목걸이, 허리띠=벨트, 장갑=건틀릿 (완성 아이템은 금테)</li></ul></div>
 ${shapes}<div class="row"><button class="pri" data-pick="close">계속하기</button><button data-pick="restart">새 게임</button><button data-pick="logout">로그아웃</button></div></div>`,v=>{if(v==='close')closeModal();if(v==='restart')newGame();if(v==='logout'){closeModal();G=null;showLogin()}});
};
/* tooltip */
const tip=$('#tip');function hideTip(){tip.hidden=true}
document.addEventListener('pointerover',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(!el||itemDrag||e.pointerType==='touch'){hideTip();return}tip.textContent=el.dataset.tip;tip.hidden=false});
document.addEventListener('pointermove',e=>{if(tip.hidden)return;const x=Math.min(innerWidth-250,e.clientX+14),y=Math.min(innerHeight-tip.offsetHeight-8,e.clientY+14);tip.style.left=x+'px';tip.style.top=y+'px'});
document.addEventListener('pointerout',e=>{if(e.target.closest&&e.target.closest('[data-tip]'))hideTip()});

/* ================= 루프 ================= */
let last=performance.now(),infoT=0;
function loop(ts){
 if(!G){last=ts;requestAnimationFrame(loop);return}
 const dt=Math.min(.05,(ts-last)/1000);last=ts;const now=ts/1000;
 if(G.phase==='plan'&&!modalOpen()){G.timer-=dt;if(G.timer<=0)startCombat()}
 else if(G.phase==='carousel'){G.timer-=dt;const b=$('#mtb');if(b)b.style.width=Math.max(0,G.timer/G.planTime*100)+'%';if(G.timer<=0){const free=G.carOpts.map((o,i)=>o.taken?-1:i).filter(i=>i>=0);carPick(pick(free))}}
 else if(G.phase==='combat'){const sub=dt*G.speed/Math.ceil(G.speed);for(let i=0;i<Math.ceil(G.speed);i++){if(G.phase!=='combat')break;step(sub)}}
 else if(G.phase==='result'){G.resT-=dt;if(G.resT<=0)finishRound()}
 const fdt=dt*(G.phase==='combat'?G.speed:1);
 for(const e of G.fx){e.t+=fdt;if(e.k==='meteor'&&e.t>0&&e.t<e.life){const p=(e.t/e.life)**2;part({x:e.x0+(e.x1-e.x0)*p,y:e.y0+(e.y1-e.y0)*p,vx:(rnd()-.5)*60,vy:-30,c:e.l,kind:'dot',life:.35,size:4,drag:2})}}
 G.fx=G.fx.filter(e=>e.t<e.life);
 for(const p of G.parts){p.t+=fdt;p.vy+=p.g*fdt;const dr=Math.exp(-p.drag*fdt);p.vx*=dr;p.vy*=dr;p.x+=p.vx*fdt;p.y+=p.vy*fdt;p.rot+=p.vr*fdt}
 G.parts=G.parts.filter(p=>p.t<p.life);
 for(const f of G.floats)f.t+=fdt;G.floats=G.floats.filter(f=>f.t<(f.kind==='cast'?1.1:.9));
 if(G.fighters)for(const f of G.fighters){if(f.spawnT<1)f.spawnT=Math.min(1,f.spawnT+fdt*3.2);if(!f.alive)f.deadT+=fdt}
 for(const l of G.loot)l.t=(l.t||0)+dt;
 G.shake*=Math.exp(-dt*12);
 if(rnd()<dt*7)part({x:OX+rnd()*CW*7.5,y:OY+ROWS*CH-rnd()*40,vy:-18-rnd()*20,c:pick(['#fff6b0','#e4ffb0','#ffe9a0']),kind:'mote',life:3+rnd()*2,size:1.2+rnd()*1.6,drag:0,rot:rnd()*6});
 const tn=$('#timeNum'),tv=G.phase==='plan'||G.phase==='carousel'?Math.max(0,Math.ceil(G.timer)):'';if(tn.textContent!==String(tv))tn.textContent=tv;const urg=tv!==''&&tv<=5;tn.classList.toggle('urgent',urg);$('#timerWrap').classList.toggle('urgent',urg);
 $('#timerBar').style.width=(G.phase==='plan'||G.phase==='carousel'?clamp(G.timer/G.planTime,0,1)*100:G.phase==='combat'?clamp(1-G.ct/40,0,1)*100:0)+'%';
 infoT+=dt;if(infoT>.25&&G.selF){infoT=0;refreshInfo()}
 draw(now);requestAnimationFrame(loop);
}
$('#logo').innerHTML=svg('T5',5,32);
/* 배경: 원시림 풍경 (하늘·화산·호수·고사리·야자·나무) */
function buildScene(){let r=11;const R=()=>(r=(r*9301+49297)%233280)/233280;
 const palm=(x,y,h,lean,c)=>{let o=`<path d="M${x} ${y}Q${x+lean*.5} ${y-h*.55} ${x+lean} ${y-h}" stroke="${c}" stroke-width="${h*.045}" fill="none" stroke-linecap="round"/>`;const tx=x+lean,ty=y-h;
  for(let i=0;i<7;i++){const a=-160+i*24+R()*8,L=h*(.38+R()*.12),ex=tx+Math.cos(rad(a))*L,ey=ty+Math.sin(rad(a))*L*.7+L*.25;o+=`<path d="M${tx} ${ty}Q${(tx+ex)/2} ${ty-L*.25} ${ex} ${ey}Q${(tx+ex)/2+3} ${ty-L*.05} ${tx} ${ty}Z" fill="${c}"/>`}return o};
 const fern=(x,y,sz,c)=>{let o='';for(let i=0;i<9;i++){const a=-170+i*20,ex=x+Math.cos(rad(a))*sz,ey=y+Math.sin(rad(a))*sz*.75;o+=`<path d="M${x} ${y}Q${(x+ex)/2} ${(y+ey)/2-sz*.25} ${ex} ${ey}" stroke="${c}" stroke-width="${sz*.09}" fill="none" stroke-linecap="round" stroke-dasharray="${sz*.06} ${sz*.03}"/>`}return o};
 const conif=(x,y,h,c)=>`<path d="M${x} ${y-h}L${x+h*.22} ${y}L${x-h*.22} ${y}Z" fill="${c}"/>`;
 let far='';for(let i=0;i<46;i++){const x=i*36+R()*20,h=40+R()*70;far+=R()<.6?conif(x,560,h,'#3f6f6a'):`<ellipse cx="${x}" cy="${555-h*.3}" rx="${h*.3}" ry="${h*.35}" fill="#4a7a6a"/>`}
 let mid='';for(let i=0;i<9;i++){const x=40+i*190+R()*60;mid+=palm(x,690+R()*30,150+R()*90,(R()-.5)*90,'#2f5a2c')}
 let near='';for(let i=0;i<14;i++){near+=fern(R()*1600,800+R()*90,70+R()*60,R()<.5?'#2a5224':'#1f4220')}
 let smoke='';for(let i=0;i<6;i++)smoke+=`<circle class="smk" cx="${470+i*8}" cy="${300-i*22}" r="${18+i*7}" fill="#8e8a96" opacity=".55" style="animation-delay:${-i*1.3}s"/>`;
 let shimmer='';for(let i=0;i<14;i++){const y=600+R()*85,x=200+R()*1200;shimmer+=`<rect class="shm" x="${x}" y="${y}" width="${30+R()*80}" height="2.5" rx="1" fill="#ffffff" style="animation-delay:${-R()*4}s"/>`}
 const ptero=(d,y,sc)=>`<g class="ptr" style="animation-duration:${d}s;animation-delay:${-R()*d}s"><g transform="translate(0 ${y}) scale(${sc})"><path d="M0 0Q-18 -16 -40 -6Q-20 -8 -6 4Q4 6 10 2Q24 -10 44 -8Q22 -18 0 0Z" fill="#2a3346"/></g></g>`;
 return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">
 <defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d69c4"/><stop offset=".42" stop-color="#7fb8e6"/><stop offset=".62" stop-color="#f1d3a2"/><stop offset=".7" stop-color="#f6ad72"/></linearGradient>
 <radialGradient id="sunG" cx="1360" cy="470" r="420" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff2c8" stop-opacity=".95"/><stop offset=".25" stop-color="#ffc77a" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>
 <linearGradient id="lakeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6f0"/><stop offset="1" stop-color="#5e98c0"/></linearGradient>
 <linearGradient id="mistG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset=".5" stop-color="#f6efe6" stop-opacity=".75"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
 <linearGradient id="trunkG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2a1c"/><stop offset=".5" stop-color="#4a4a30"/><stop offset="1" stop-color="#22261a"/></linearGradient></defs>
 <rect width="1600" height="900" fill="url(#skyG)"/><rect width="1600" height="900" fill="url(#sunG)"/>
 ${smoke}
 <path d="M200 520L420 300Q470 270 520 300L760 520Z" fill="#7383b8"/><path d="M420 300Q470 270 520 300L500 330L480 318L460 336L440 318Z" fill="#f4f6fb"/>
 <path d="M560 520L700 360Q730 340 760 360L930 520Z" fill="#8796c4"/><path d="M700 360Q730 340 760 360L748 380L730 370L712 384Z" fill="#f4f6fb"/>
 <path d="M0 540Q300 470 620 520T1250 500T1600 520V600H0Z" fill="#8fa9b8" opacity=".7"/>
 <rect x="0" y="470" width="1600" height="140" fill="url(#mistG)"/>
 ${far}
 <rect x="0" y="575" width="1600" height="140" fill="url(#lakeG)"/>${shimmer}
 <path d="M0 610Q200 590 380 640T760 660T1150 630T1600 650V900H0Z" fill="#3e6a34"/>
 ${mid}
 <path d="M0 760Q260 720 520 770T1050 760T1600 770V900H0Z" fill="#2b4d26"/>
 ${near}
 <path d="M60 900C80 600 40 300 110 0H210C170 300 210 600 190 900Z" fill="url(#trunkG)"/><path d="M110 0H150C130 250 150 520 140 900H110C120 600 95 300 110 0Z" fill="#5c7a3a" opacity=".55"/>
 <path d="M1430 900C1450 600 1400 300 1470 0H1600V900Z" fill="url(#trunkG)"/><path d="M1470 0H1520C1500 300 1530 600 1500 900H1460C1480 600 1450 300 1470 0Z" fill="#5c7a3a" opacity=".5"/>
 <path d="M1600 560Q1300 600 1050 760" stroke="#2c2a1c" stroke-width="26" fill="none" stroke-linecap="round"/><path d="M1600 552Q1300 592 1050 752" stroke="#6a8a40" stroke-width="8" fill="none" stroke-linecap="round" opacity=".6"/>
 ${ptero(46,170,1)}${ptero(58,230,.7)}${ptero(70,130,.55)}
 </svg>`}
$('#bg').innerHTML=buildScene();
/* ================= 로그인 ================= */
function showLogin(){
 document.body.classList.remove('ingame');
 const L=$('#login');L.hidden=false;L.classList.remove('out');
 $('#nick').value=PROF.nick||'';$('#lerr').textContent='';
 $('#avPick').innerHTML=AVS.map(([k,c])=>`<button type="button" class="avo" role="radio" aria-checked="${k===PROF.av}" data-av="${k}" aria-label="${k}">${svg(k,c,40)}</button>`).join('');
 $('#lrec').innerHTML=PROF.games?`지금까지 <b>${PROF.games}판</b> · 최고 <b>${PROF.best}등</b>`:'첫 게임이에요. 행운을 빌어요!';
 setTimeout(()=>{try{$('#nick').focus()}catch(e){}},300);
}
function enter(nick){
 document.body.classList.add('ingame');if(matchMedia('(pointer:coarse)').matches)goLandscape();
 PROF.nick=nick;saveProf();
 $('#whoAv').innerHTML=svg(PROF.av,AVS.find(a=>a[0]===PROF.av)[1],24);$('#whoName').textContent=nick;
 const L=$('#login');L.classList.add('out');setTimeout(()=>{L.hidden=true;newGame()},420);
}
$('#avPick').addEventListener('click',e=>{const b=e.target.closest('[data-av]');if(!b)return;PROF.av=b.dataset.av;for(const x of $('#avPick').children)x.setAttribute('aria-checked',x===b)});
$('#loginForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#nick').value.trim();
 const bad=v.length<2?'닉네임은 2자 이상이에요':!/^[가-힣ㄱ-ㅎa-zA-Z0-9_ ]+$/.test(v)?'한글·영문·숫자·_만 쓸 수 있어요':'';
 if(bad){$('#lerr').textContent=bad;const n=$('#nick');n.classList.remove('bad');void n.offsetWidth;n.classList.add('bad');return}
 enter(v)});
$('#guestBtn').onclick=()=>enter('게스트'+ri(100,999));
$('#who').onclick=()=>$('#helpBtn').click();
$('#lName').textContent='공룡체스';
$('#lLogo').innerHTML=svg('T5',5,96);
$('.parade').innerHTML=['T1','S2','C3','St4','A5','R1','P2','D3','T4','C5'].map((k,i)=>`<span style="animation-delay:${-i*1.4}s">${svg(k,+k.slice(-1),48)}</span>`).join('');
/* ================= 가로 레이아웃 (폰) ================= */
async function goLandscape(){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'});if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}}
$('#fsBtn').onclick=()=>{if(document.fullscreenElement){document.exitFullscreen().catch(()=>{})}else goLandscape()};
$('#rotFs').onclick=()=>goLandscape();
$('#rotSkip').onclick=()=>document.body.classList.add('rotok');
const LANDQ=matchMedia('(orientation: landscape) and (max-height: 620px)');
const HOMES=[];
function mv(el,to){if(!el)return;HOMES.push([el,el.parentNode,el.nextSibling]);to.appendChild(el)}
function applyLayout(){
 const on=LANDQ.matches;
 if(on===document.body.classList.contains('land'))return;
 if(on){
  ['#stageBadge','#timeNum','#hpBox'].forEach(s=>mv($(s),$('#lHud')));
  mv($('#phaseBox'),$('#lPhase'));mv($('#cnt'),$('#lPhase'));
  mv($('#goBtn'),$('#lGo'));
  ['#spdBtn','#comboBtn','#helpBtn','#fsBtn'].forEach(s=>mv($(s),$('#lBtns')));
  mv($('#traits').parentNode,$('#lTr'));mv($('#itemBench').parentNode,$('#lIt'));
  mv($('#players').parentNode,$('#lPl'));mv($('#boardWrap'),$('#lBd'));mv($('#infoSec'),$('#boardWrap'));
  mv($('#goldBox'),$('#lGold'));mv($('#lockBtn'),$('#lGold'));
  mv($('#lvLine'),$('#lLv'));mv($('#xpBar'),$('#lLv'));
  mv($('#cards'),$('#lCards'));
  mv($('#rollBtn'),$('#lShopBtns'));mv($('#xpBtn'),$('#lShopBtns'));mv($('#sellOv'),$('#lR'));
 }else{
  while(HOMES.length){const[el,p,n]=HOMES.pop();p.insertBefore(el,n&&n.parentNode===p?n:null)}
 }
 document.body.classList.toggle('land',on);
 $('#lockBtn').textContent=G&&G.lock?'잠금 해제':on?'잠금':'상점 잠금';
 $('#fsBtn').textContent=on?'전체':'전체화면';
 $('#xpBtn').innerHTML='경험치 <i>4</i>';
}
LANDQ.addEventListener?LANDQ.addEventListener('change',applyLayout):LANDQ.addListener(applyLayout);
applyLayout();
showLogin();requestAnimationFrame(loop);
window.__G=()=>G;window.__svg=svg; // 디버그용: 콘솔에서 __G()로 게임 상태 확인
}
