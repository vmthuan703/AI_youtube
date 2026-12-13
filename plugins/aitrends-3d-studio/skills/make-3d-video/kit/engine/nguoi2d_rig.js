// KHUNG XUONG 2D CUA TEO. ve(dang) -> chuoi SVG. Chay duoc trong node va trinh duyet.
// Goc: 0 = thong xuong, duong = ve phia truoc (ben phai hinh). "g" = gan / trai hinh, "x" = xa / phai hinh.
import {K,setNV,S,F,X,O,T,id,dau,DEFS} from './nguoi2d_dau.js';
import {NVS} from './nguoi2d_dan.js';
import {nhipThan} from './nguoi2d_song.js';
export {K,DEFS,NVS};
let C=NVS.teo; export const chonNV=(n,ln)=>{C=n&&typeof n=='object'?n:NVS[n||'teo'];if(ln>1)C={...C,ln:C.ln*ln};setNV(C)};
const B=3.2, r=d=>d*Math.PI/180, f1=x=>+x.toFixed(1);
// ================= HINH HOC
export const cap=(p,a,q,b)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);
 if(d<=Math.abs(a-b)+.01){const [c,k]=a>b?[p,a]:[q,b];return `M${f1(c[0]-k)},${f1(c[1])} a${k},${k} 0 1 1 ${2*k},0 a${k},${k} 0 1 1 ${-2*k},0Z`}
 const g=Math.atan2(q[1]-p[1],q[0]-p[0]),o=Math.acos((a-b)/d),P=(c,k,t)=>`${f1(c[0]+k*Math.cos(t))},${f1(c[1]+k*Math.sin(t))}`;
 return `M${P(p,a,g+o)} A${a},${a} 0 ${o<Math.PI/2?1:0} 1 ${P(p,a,g-o)} L${P(q,b,g-o)} A${b},${b} 0 ${o>Math.PI/2?1:0} 1 ${P(q,b,g+o)}Z`};
/** nhieu manh -> MOT vien ngoai chung, khong lo khop */
export const lop=(ms,f,them='')=>{const B0=B*C.ln,g=(m,a)=>`<path d="${m.d||m}" ${a}${m.mask?` mask="url(#${m.mask})"`:''}/>`;
 return ms.map(m=>g(m,`fill="${K}" stroke="${K}" stroke-width="${(B0*2).toFixed(2)}" stroke-linejoin="round"`)).join('')+ms.map(m=>g(m.hoVien?m.d:m,`fill="${m.f||f}" stroke="${m.f||f}" stroke-width=".6"`)).join('')+them};
export function phang(d){const t=d.match(/[MCLQZ]|-?[\d.]+/g),o=[];let i=0,c='',p=[0,0];const n=()=>+t[i++];
 while(i<t.length){if(/[A-Z]/.test(t[i]))c=t[i++];if(c=='Z')continue;
  if(c=='M'){p=[n(),n()];o.push(p);c='L'}
  else if(c=='L'){const q=[n(),n()];for(let k=1;k<=6;k++)o.push([p[0]+(q[0]-p[0])*k/6,p[1]+(q[1]-p[1])*k/6]);p=q}
  else{const a=[n(),n()],b=c=='C'?[n(),n()]:a,q=[n(),n()];for(let k=1;k<=24;k++){const s=k/24,u=1-s;o.push([0,1].map(j=>u*u*u*p[j]+3*u*u*s*a[j]+3*u*s*s*b[j]+s*s*s*q[j]))}p=q}}
 return o}
export const noi=(ps,kin=true)=>'M'+ps.map(q=>f1(q[0])+','+f1(q[1])).join(' L')+(kin?'Z':'');
export const bz=(a,b,c,d)=>{const o=[];for(let i=0;i<=10;i++){const t=i/10,u=1-t;o.push([0,1].map(j=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j]))}return o};
const tr2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
/** ong cong muot qua cac diem ps, ban kinh rs: mot net, khong khop gay */
export const ong=(ps,rs,n=7)=>{const o=[],at=(i,f)=>f[Math.max(0,Math.min(f.length-1,i))],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<ps.length-1;i++)for(let k=i?1:0;k<=n;k++){const t=k/n,g=j=>cr(at(i-1,ps)[j],ps[i][j],ps[i+1][j],at(i+2,ps)[j],t);o.push([g(0),g(1),Math.max(2,cr(at(i-1,rs),rs[i],rs[i+1],at(i+2,rs),t))])}
 return o.slice(1).map((b,i)=>cap(o[i],o[i][2],b,b[2])).join(' ')};
const huong=a=>[Math.sin(r(a)),Math.cos(r(a))], cong=(p,d,l)=>[p[0]+d[0]*l,p[1]+d[1]*l];
export const ho=()=>C;
export const L={tren:150,duoi:128,dui:186,ong:166};
// ================= BAN TAY: co tay o goc, tay huong +x, ngon cai phia -y
// 5.2.0: moi ban tay la MOT net ve tay kin (d), khong ghep tu khuc tron nua: long ban tay day, ngon mup, chi vai net ngan ben trong
const TRUNG='C8,21 0,18 -6,17Z';
export const TAY={
 tha:{d:'M-6,-17 C4,-19 10,-24 19,-30 C28,-37 41,-38 45,-31 C47,-25 41,-20 36,-15 C48,-17 63,-13 72,-3 C80,6 79,18 69,21 C55,26 34,27 18,23 '+TRUNG,n:['M36,-15 C31,-13 28,-9 27,-4','M50,7 C57,7 65,9 71,12']},
 ru:{d:'M-6,-17 C6,-20 20,-25 35,-25 C52,-25 66,-15 72,-1 C77,10 76,22 68,25 C61,27 57,22 54,17 C53,24 47,29 40,26 C30,27 16,24 8,21 C2,19 0,18 -6,17Z',n:['M54,17 C51,10 46,5 39,3']},
 nam:{d:'M-6,-17 C4,-20 11,-26 23,-29 C39,-33 56,-27 61,-13 C66,1 65,18 56,25 C45,32 26,31 14,25 '+TRUNG,n:['M22,-11 C32,-17 45,-15 48,-7 C49,0 40,3 31,2','M62,2 C57,1 53,2 50,4','M62,13 C57,12 52,12 48,14']},
 chi:{d:'M-6,-17 C6,-20 16,-27 30,-28 C46,-29 72,-29 87,-27 C98,-25 98,-11 87,-10 C77,-9 66,-9 58,-8 C65,1 65,18 56,25 C44,31 26,30 14,25 '+TRUNG,n:['M24,-6 C34,-12 47,-9 48,-2 C48,5 39,6 32,5','M61,10 C56,9 52,10 48,12']},
 xoe:{d:'M-6,-17 C4,-20 7,-28 12,-39 C17,-51 26,-60 36,-57 C45,-54 45,-45 40,-37 C37,-32 37,-28 41,-27 C52,-32 65,-40 77,-39 C88,-37 88,-26 79,-22 C70,-18 61,-15 54,-13 C65,-15 79,-18 88,-15 C98,-11 96,2 86,3 C75,4 63,3 55,3 C65,5 77,9 84,14 C91,20 86,30 76,28 C67,26 58,21 51,18 C58,23 66,29 70,35 C74,43 66,50 58,46 C47,41 38,34 28,29 C18,25 6,21 -6,17Z',n:[]},
 chong:{d:'M-6,-17 C8,-19 26,-22 42,-16 C58,-10 75,3 78,13 C79,22 67,25 56,25 C38,28 18,25 8,21 C2,19 0,18 -6,17Z',n:['M50,4 C58,6 66,10 72,15']},
 cai:{d:'M-6,-17 C3,-20 8,-28 11,-41 C13,-56 20,-67 30,-65 C40,-62 38,-50 36,-40 C35,-34 36,-30 40,-29 C54,-29 62,-18 62,-5 C64,11 63,21 55,26 C43,32 26,30 14,25 '+TRUNG,n:['M62,-11 C53,-12 45,-12 38,-10','M64,2 C54,1 46,2 39,3','M62,14 C53,13 46,14 40,15']},
 hai:{d:'M-6,-17 C6,-21 18,-26 32,-29 C48,-34 65,-43 78,-43 C90,-42 91,-31 81,-26 C71,-21 62,-17 54,-14 C66,-15 82,-17 91,-14 C100,-10 98,3 88,4 C78,5 67,5 58,5 C61,14 59,23 50,27 C38,31 24,29 14,25 '+TRUNG,n:['M24,-2 C33,-7 45,-4 47,3 C47,9 39,11 32,10']},
 ba:{d:'M-6,-17 C6,-21 18,-27 32,-30 C46,-36 62,-44 74,-43 C86,-41 86,-30 77,-26 C68,-21 60,-18 53,-15 C65,-17 80,-19 89,-16 C98,-12 97,0 87,2 C76,3 64,2 56,2 C65,4 77,8 84,13 C91,20 85,29 76,27 C66,25 58,22 51,20 C44,28 26,29 14,25 '+TRUNG,n:['M22,0 C31,-5 42,-2 44,5 C44,11 36,13 29,12']},
 bon:{d:'M-6,-17 C6,-21 18,-27 32,-30 C46,-36 62,-44 74,-43 C86,-41 86,-30 77,-26 C68,-21 60,-18 53,-15 C65,-17 80,-19 89,-16 C98,-12 97,0 87,2 C76,3 64,2 56,2 C65,4 77,8 84,13 C91,20 85,29 76,27 C67,25 58,21 51,18 C58,23 66,29 70,35 C74,43 66,50 58,46 C47,41 38,34 28,29 C18,25 6,21 -6,17Z',n:['M14,-2 C24,-7 38,-4 40,3 C39,9 31,10 24,9']},
 cam:{d:'M-6,-17 C4,-20 12,-28 25,-32 C42,-36 58,-29 62,-15 C66,0 65,18 57,25 C45,32 26,31 14,25 '+TRUNG,n:['M16,-14 C27,-23 44,-24 47,-16 C49,-9 38,-6 27,-5','M64,-3 C56,-5 48,-3 42,0','M64,9 C56,7 49,9 43,12','M58,20 C52,18 47,19 42,21']},
 che:{d:'M-6,-17 C3,-20 10,-27 19,-36 C27,-44 38,-43 39,-35 C39,-28 35,-22 34,-19 C48,-23 66,-21 75,-12 C83,-3 80,13 70,18 C54,25 30,27 14,23 C8,21 0,18 -6,17Z',n:['M48,-4 L75,-5','M48,7 L75,6']}};
export const TENTAY={tha:'Thả lỏng',ru:'Buông rũ',nam:'Nắm đấm',chi:'Chỉ ngón',xoe:'Xòe năm ngón',chong:'Chống xuống',cam:'Cầm, nhón',che:'Khép ngón, che'};
// AO BA LO. Quai om doc vai, vong nach la mot duong cong, than loe nhe xuong gau
const NACH={p:'C58,124 67,129 73,139 C62,168 56,206 63,232 C66,244 72,250 77,256',t:'C-72,250 -66,244 -62,232 C-56,206 -62,168 -73,139 C-67,129 -58,124 -50,122'};
const HONG='C75,305 74,350 79,400 C83,440 88,458 90,475 C62,493 -62,493 -90,475 C-88,458 -83,440 -79,400 C-74,350 -75,305 -77,256';
const COAO={truoc:'M-50,122 C-47,168 -28,194 0,194 C28,194 47,168 50,122',sau:'M-50,122 C-40,146 -20,157 0,157 C20,157 40,146 50,122',nghieng:'M25,139 C28,156 37,170 48,178',gay:'M-46,160 C-36,157 -29,149 -26,137'};
const AO={truoc:COAO.truoc+' '+NACH.p+' '+HONG+' '+NACH.t+'Z',sau:COAO.sau+' '+NACH.p+' '+HONG+' '+NACH.t+'Z',
 nghieng:COAO.nghieng+' C60,212 65,256 63,310 C61,370 63,430 67,473 C34,491 -38,491 -68,473 C-64,430 -56,380 -60,330 C-68,260 -70,200 -46,160 C-36,157 -29,149 -26,137 C-12,134 10,134 25,139Z'};
const tron=(a,b,t)=>a+(b-a)*t;
const CD={'34':-22,truoc:0,nghieng:-26,sau34:-10,sau:0}, CO={'34':[-56,4],truoc:[-31,31],nghieng:[-60,4],sau34:[-44,28],sau:[-32,32]};
// ================= DEP TO ONG (nghieng, truoc, sau)
const chanDat={n:()=>X('M-17,-14 C-30,6 -32,30 -14,36 L62,37 C80,34 78,14 60,6 C44,0 30,-8 18,-18',C.sk,3.4)+S('M66,16 l7,6 M58,27 l14,1',2.4),t:()=>X('M-18,-18 C-28,10 -36,30 -28,36 C-12,42 12,42 28,36 C36,30 28,10 18,-18',C.sk,3.4)+[-14,-5,4,13].map(i=>S(`M${i},37 v-8`,2.4)).join(''),s:()=>X('M-19,-20 C-25,4 -26,26 -17,34 C-6,40 6,40 17,34 C26,26 25,4 19,-20',C.sk,3.4)+S('M-9,10 Q0,4 9,10',2.6)};
const LO=[[0,0],[11,-2],[21,2],[5,8],[16,8]];
export const depN=()=>{if(!C.dep)return chanDat.n();const w=3.5/1.5;return T('translate(0,14) scale(1.5)',X('M-22,4 C-27,20 -20,25 0,25 L44,25 C63,25 65,9 52,3 L-14,2Z',C.dep,w)+X('M-14,-12 C-21,3 -19,13 -6,14 L40,14 C53,12 52,-1 39,-6 C28,-9 20,-12 14,-16',C.sk,w)+S('M42,0 L44,6',w*.8)+X('M-2,-15 C14,-21 33,-9 36,14 L-5,15 C-9,4 -8,-8 -2,-15Z',C.dep,w)+(C.lo?LO.map(([a,b])=>O(8+a,-2+b,2,2.5)).join(''):S('M2,-9 C14,-13 26,-5 29,8',w*.8)))};
export const depT=()=>{if(!C.dep)return chanDat.t();const w=3.5/1.6;return T('translate(0,22) scale(1.6)',X('M-25,2 C-29,24 29,24 25,2Z',C.dep,w)+X('M-13,-24 C-20,-8 -24,4 -20,12 C-10,17 10,17 20,12 C24,4 20,-8 13,-24',C.sk,w)+[-10,-3,4,11].map(i=>S(`M${i},14 v-5`,w*.7)).join('')+X('M-15,-18 C-6,-23 6,-23 15,-18 L24,3 C9,-3 -9,-3 -24,3Z',C.dep,w)+(C.lo?[[-9,-12],[0,-13],[9,-12],[-5,-6],[5,-6]].map(([i,j])=>O(i,j,1.9,2.3)).join(''):S('M-15,-9 C-6,-14 6,-14 15,-9',w*.8)))};
const depS=()=>{if(!C.dep)return chanDat.s();const w=3.5/1.6;return T('translate(0,22) scale(1.6)',X('M-24,-2 C-28,20 28,20 24,-2Z',C.dep,w)+X('M-13,-26 C-17,-8 -18,8 -10,12 C-4,15 4,15 10,12 C18,8 17,-8 13,-26',C.sk,w)+S('M-7,-2 Q0,-6 7,-2',w*.8))};
/** goc tay de ban tay cham diem dich (he toa do than). gap = chieu gap khuyu, 1 hoac -1 */
export function ik(S0,D,gap=1,l1=L.tren,l2=L.duoi){const dx=D[0]-S0[0],dy=D[1]-S0[1],d=Math.min(l1+l2-1,Math.max(Math.abs(l1-l2)+1,Math.hypot(dx,dy))),g=Math.atan2(dx,dy),u=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d)),w=Math.acos((l1*l1+l2*l2-d*d)/(2*l1*l2));
 return {a:(g-gap*u)*180/Math.PI,b:gap*(180-w*180/Math.PI)}}
/** tinh moi khop */
export function khung(p){chonNV(p.nv,p.ln);
 const v=p.v||'34',ng=v=='nghieng',tt=p.tt??(ng?0:1),ch=v.endsWith('34')||ng,le=(p.lean||0)+(ng?C.lung[0]*(p.thang?0:1):0),be=(p.bend||0)+(ng?C.lung[1]*(p.thang?0:1):0),N=48,sp=[[0,0,le-be/2]];
 for(let i=1;i<=N;i++){const a=le+be*((i-.5)/N-.5),q=sp[i-1],h=388/N*(p.tl??1);sp.push([q[0]+Math.sin(r(a))*h,q[1]-Math.cos(r(a))*h,le+be*(i/N-.5)])}
 const M=(u,y)=>{u*=C.wb;const t=(500-y)/388*N,i=Math.max(0,Math.min(N-1,Math.floor(t))),k=t-i,a=sp[i],b=sp[i+1],an=r(a[2]+(b[2]-a[2])*Math.max(0,Math.min(1,k)));return [a[0]+(b[0]-a[0])*k+Math.cos(an)*u,a[1]+(b[1]-a[1])*k+Math.sin(an)*u]};
 const ng1=sp[N][2]-(ng&&!p.thang?C.lung[0]+C.lung[1]/2:0),hong=q=>M(tron(q<0?-8:14,q<0?-53:ch?47:53,tt),tron(q<0?505:499,505,tt));
 const vai=(q,c)=>{const nh=Math.min(1,Math.max(0,(Math.abs(c.a)-70)/70));return M(tron((q<0?-2:14)+(c.vx||0),q<0?-62+nh*6:(ch?55:62)-nh*6,tt),tron(188-nh*12,170-nh*16,tt))};
 const N0=M(tron(5,0,tt),tron(124,112,tt)+C.co*(1+tt));const a0=r(p.dau||0),c0=CD[p.vd||v], hd=(x,y)=>{const x0=(x-c0)*C.hs*(p.latDau?-1:1),y0=(y-112)*C.hs;return [N0[0]+x0*Math.cos(a0)-y0*Math.sin(a0),N0[1]+x0*Math.sin(a0)+y0*Math.cos(a0)]};
 const tay=q=>{let c={a:q*(v=='nghieng'?14:16),b:-q*(v=='nghieng'?4:9),h:0,k:'tha',...(q<0?p.tg:p.tx)};if(c.cam||c.goi){const g=c.cam?hd(20,106):chan(q).g;c.goi=c.cam||c.goi;const s0=vai(q,c),t=[g[0]+c.goi[0],g[1]+c.goi[1]],n=ik(s0,t,c.gap??1,L.tren*(c.lt??1),L.duoi*(c.ld??1)),hh=c.hTD!=null?c.hTD-(n.a+n.b):c.h;c={...c,a:n.a+ng1,b:n.b,h:hh,goi:null,cam:null}}if(c.P){let {sh,el,wr}=c.P;const goc=(u,v)=>Math.atan2(v[0]-u[0],v[1]-u[1])*180/Math.PI,dd=(u,v)=>Math.hypot(v[0]-u[0],v[1]-u[1]),a0=goc(sh,el),s=vai(q,{...c,a:a0}),lech=[sh[0]-s[0],sh[1]-s[1]],_=c.P.tuDo&&(el=[el[0]-lech[0]*.5,el[1]-lech[1]*.5],wr=[wr[0]-lech[0],wr[1]-lech[1]]),e=[el[0]-lech[0]*.5,el[1]-lech[1]*.5],w=goc(s,e),w2=dd(e,wr)<14?w:goc(e,wr);let b=w2-w;b=((b+540)%360+360)%360-180;return {...c,a:w,b,h:c.h||0,lt:Math.max(.05,dd(s,e)/L.tren),ld:Math.max(.05,dd(e,wr)/L.duoi),s,e,ct:wr,w,w2:w+b,hw:w+b+(c.h||0)}}
  const s=vai(q,c),w=c.a-ng1*(c.tuyet?0:1),e=cong(s,huong(w),L.tren*(c.lt??1)),w2=w+c.b,ct=cong(e,huong(w2),L.duoi*(c.ld??1));return {...c,s,e,ct,w,w2,hw:w2+c.h}};
 const chan=q=>{const c={a:ng?0:q*4,k:0,f:0,...(q<0?p.cg:p.cx)},h=hong(q);if(c.P){let {hp,kn,an}=c.P;const lx=h[0]-hp[0];kn=[kn[0]+lx*.5,kn[1]];an=[an[0]+lx,an[1]];const goc=(u,v)=>Math.atan2(v[0]-u[0],v[1]-u[1])*180/Math.PI,dd=(u,v)=>Math.hypot(v[0]-u[0],v[1]-u[1]),g=[kn[0]-(hp[0]-h[0])*.5,kn[1]-(hp[1]-h[1])*.5],a=goc(h,g),w=goc(g,an);return {...c,a,k:a-w,dt:Math.max(.05,dd(h,g)/C.dui),ot:Math.max(.05,dd(g,an)/C.ong),h,g,m:an,w}}
  const g=cong(h,huong(c.a),C.dui),w=c.a-c.k,m=cong(g,huong(w),C.ong);return {...c,h,g,m,w}};
 const K0={v,ng,M,tt,cg:chan(-1),cx:chan(1),tg:tay(-1),tx:tay(1),N:N0,hd,ng1};
 const R=p.rot?r(p.rot):0,xo=q=>R?[q[0]*Math.cos(R)-q[1]*Math.sin(R),q[0]*Math.sin(R)+q[1]*Math.cos(R)]:q;
 K0.xo=xo; const bt=[];  // diem co the cham dat: [x,y,ban kinh]
 for(const c of [K0.cg,K0.cx]){const a=r(-c.f),pt=(x,y)=>xo([c.m[0]+x*Math.cos(a)-y*Math.sin(a),c.m[1]+x*Math.sin(a)+y*Math.cos(a)]),kd=v=='34'?.9:v=='sau34'?.74:1,z=(ch||ng)?[[-34*kd,51],[88*kd,51]]:[[-20,48],[20,48]];c.got=pt(...z[0]);c.mui=pt(...z[1]);bt.push([...c.got,2],[...c.mui,2],[...xo(c.g),33])}
 bt.push([...xo([0,0]),70],[...xo(M(-50,330)),30],[...xo(K0.hd(-14,-32)),140]);
 for(const c of [K0.tg,K0.tx])bt.push([...xo(cong(c.ct,huong(c.hw),42)),17]);
 K0.bt=bt; K0.day=Math.max(...bt.map(q=>q[1]+q[2])); return K0}
export function ve(p){chonNV(p.nv,p.ln);p=nhipThan({lean:0,...p},C,!p.tg?.P&&!p.tx?.P);
 const k=khung(p),{v,ng,M}=k,vd=p.vd||v,sau=v.startsWith('sau'),tt=k.tt,ch=v.endsWith('34'),kU=ng?1:.6+.4*tt,nang=c=>Math.min(1,Math.max(0,(Math.abs(c.a)-60)/80)),nL=ng?0:nang(k.tg),nR=ng?0:nang(k.tx),
  U=(u,y)=>{const w=Math.max(0,1-(u/100)**2);let x=ch?(u>0?u*.93:u)+10*w*(z=>z*z*(3-2*z))(Math.min(1,Math.max(0,(y-118)/80))):u;const n=u<0?nL:nR;if(n)y-=n*Math.min(1,Math.abs(u)/84)**1.5*Math.max(0,Math.min(1,(y-140)/110))*(16-9*Math.max(0,Math.min(1,(y-270)/190)));return M(x*kU,y)},map=(d,kin=true)=>noi(phang(d).map(q=>U(...q)),kin),ex=p.ex||'thuong';let s='';
 // --- tay
 /* cang tay: bap day o gan khuyu, thon dan ve co tay */const cang=(e,w)=>ong([e,tr2(e,w,.35),tr2(e,w,.7),w],[22.5,24,20.5,17.5].map(x=>x*C.rb));
 const mtay=(c,q,mk)=>{const vn=ng&&q<0&&!(C.tay>0)?[{d:(()=>{const o=[],u0=tron(-1,-40,tt);for(let i=0;i<30;i++){const t=i/30*2*Math.PI;o.push(M(u0+31*Math.cos(t),202+50*Math.sin(t)))}return noi(o)})()}]:[];const w=r(90-c.hw),gl=c.gl??(ng?1:(q<0?1:-1)),t=TAY[c.k]||TAY.tha,R=C.rb**.7,h=(x,y)=>(x*=R,y*=R,[c.ct[0]+x*Math.cos(w)-y*gl*Math.sin(w),c.ct[1]+x*Math.sin(w)+y*gl*Math.cos(w)]);
  const ms=[...vn,{d:cap(c.s,(C.tay>0?20:27)*C.rb,c.e,(C.tay>1?19:23)*C.rb),mask:mk},{d:cang(c.e,c.ct)},{d:noi(phang(t.d).map(z=>h(...z)))}];
  let n=t.n.map(d=>S(noi(phang(d).map(z=>h(...z)),false),2.9)).join('');
  if(Math.abs(c.b)>62){const u=huong(c.w),z=huong(c.w2),m=[z[0]-u[0],z[1]-u[1]],l=Math.hypot(...m)||1,g=[m[0]/l,m[1]/l];n+=S(noi([cong(c.e,g,6),cong(c.e,g,27)],false),2.9)}
  return [ms,n]};
 const veTay=(c,q,mk)=>{let [m,n]=mtay(c,q,mk);let t=lop(m,C.sk,n+(C.nhanTay?doNhan(c,q):''));
  if(coTay){let mm=mk,df='';if(ng&&q<0){mm=id();const a=cong(c.s,huong(c.w+180),2),u=huong(c.w),z=[u[1],-u[0]],v1=cong(cong(c.s,z,-34*C.rb),u,20),v2=cong(cong(c.s,z,34*C.rb),u,20),v3=cong(v2,u,-64*C.rb),v4=cong(v1,u,-64*C.rb);df=`<mask id="${mm}" maskUnits="userSpaceOnUse" x="-1200" y="-1200" width="2400" height="2400"><rect x="-1200" y="-1200" width="2400" height="2400" fill="#fff"/><clipPath id="${mm}c"><path d="${khungAo()}"/></clipPath><path d="${noi([v1,v2,v3,v4])}" clip-path="url(#${mm}c)" fill="#000"/></mask>`}
   t+=df+lop(ongTay(c).map(d=>({d,mask:mm,hoVien:1})),C.mau)+vienTay(c)+(ng&&q>0?'':rapVai(c,q))+(Math.abs(c.b)>50&&C.tay>1?S(noi([cong(c.e,huong((c.w+c.w2)/2+(c.b>0?90:-90)),4),cong(c.e,huong((c.w+c.w2)/2+(c.b>0?90:-90)),22)],false),2.8,C.nep):'')}
  return t+(c.do?doVat(c):'')};
 const doNhan=(c,q)=>{const d=huong(c.hw);return [20,30,40].map(l=>{const o=cong(c.ct,d,l),n=[d[1],-d[0]];return S(noi([cong(o,n,-7),cong(o,n,5)],false),2,'#7fa89c')}).join('')};
 /** do cam tay: quat nan, den dau */
 const doVat=c=>{const o=cong(c.ct,huong(c.hw),34);if(c.do=='quat')return T(`translate(${f1(o[0])},${f1(o[1])}) rotate(${f1(180-c.hw)})`,S('M0,26 L0,-40',9)+S('M0,26 L0,-40',5,'#c79a55')+X('M-12,-34 C-74,-52 -86,-122 -40,-150 C-14,-164 14,-164 40,-150 C86,-122 74,-52 12,-34Z','#e8cf95',3.4,[-40,-20,0,20,40].map(a=>S(`M0,-30 L${a*1.7},-160`,2.2,'#b98f4b')).join('')+[-70,-100,-128].map(y=>S(`M-90,${y+10} Q0,${y-12} 90,${y+10}`,2.2,'#b98f4b')).join('')));
  return T(`translate(${f1(o[0])},${f1(o[1])})`,`${[230,165,105,60].map(R=>`<circle cx="0" cy="66" r="${R}" fill="#ffd36a" opacity=".13"/>`).join("")}`+S('M-26,44 C-30,2 30,2 26,44',3.6)+X('M-20,40 C-26,64 -20,84 -14,92 L14,92 C20,84 26,64 20,40Z','#fff4cf',3.2)+`<path d="M0,56 C12,72 8,86 0,88 C-8,86 -12,72 0,56Z" fill="#ff9d2e"/>`+X('M-26,92 L26,92 L32,122 L-32,122Z','#8c6239',3.4))};
 // --- chan
 /** 5.2.0 ngoi ghe: ca cai chan la MOT ong mem: dui be ra tren mat ghe, goi tron, sau goi co nep, ong quan rong dan */
 const mi=(a,b,t)=>tr2(a,b,t),Wc=.35+.65*C.wb,
  chanMem=c=>{const l=mi(c.g,c.m,.32),bs=ng?[-l[1]+c.g[1],l[0]-c.g[0]]:[0,0],q=Math.hypot(...bs)||1,b=[l[0]+bs[0]/q*5,l[1]+bs[1]/q*5];return lop([{d:ong([c.h,mi(c.h,c.g,.5),mi(c.h,c.g,.86),mi(c.g,c.m,.08),b,mi(c.g,c.m,.7),c.m],[43,41,35,32,32,23,19].map(x=>x*C.rb))}],C.sk)},
  quanMem=c=>{if(C.quan=='dui'||C.quan=='vay'){const e=mi(c.h,c.g,C.quan=='vay'?.95:.74),d=[c.g[0]-c.h[0],c.g[1]-c.h[1]],l=Math.hypot(...d)||1,u=[d[0]/l,d[1]/l],n=[u[1],-u[0]],z=(o,a,t=0)=>[o[0]+n[0]*a+u[0]*t,o[1]+n[1]*a+u[1]*t],w=52*Wc,a=mi(c.h,c.g,.2);
    return [ong([c.h,mi(c.h,e,.5),mi(c.h,e,.8)],[47,47,46].map(x=>x*Wc)),noi([z(a,-46*Wc),...bz(z(e,-w),z(e,-w*.5,8),z(e,w*.5,8),z(e,w)),z(a,46*Wc)])]}
   const t=C.quan=='xan'?.5:.88,e=mi(c.g,c.m,t),a=mi(c.g,c.m,t-.3),d=[c.m[0]-c.g[0],c.m[1]-c.g[1]],l=Math.hypot(...d)||1,u=[d[0]/l,d[1]/l],n=[u[1],-u[0]],z=(o,x,k=0)=>[o[0]+n[0]*x+u[0]*k,o[1]+n[1]*x+u[1]*k];
   return [ong([c.h,mi(c.h,c.g,.5),mi(c.h,c.g,.87),mi(c.g,c.m,.09),mi(c.g,c.m,.36),a],[49,47,42,40,38,38].map(x=>x*Wc)),noi([z(a,-38*Wc),...bz(z(a,-38*Wc),z(a,-39*Wc,30),z(e,-45*Wc,-30),z(e,-46*Wc)),...bz(z(e,-46*Wc),z(e,-18*Wc,8),z(e,18*Wc,8),z(e,46*Wc)),...bz(z(e,46*Wc),z(e,45*Wc,-30),z(a,39*Wc,30),z(a,38*Wc))])]},
  nepNgoi=c=>{const d=[c.g[0]-c.h[0],c.g[1]-c.h[1]],e=[c.m[0]-c.g[0],c.m[1]-c.g[1]],a=Math.hypot(...d)||1,b=Math.hypot(...e)||1,tr=[e[0]/b-d[0]/a,e[1]/b-d[1]/a],l=Math.hypot(...tr);if(l<.7||C.quan!='dai')return '';const g=[tr[0]/l,tr[1]/l],o=[c.g[0]+g[0]*52*Wc,c.g[1]+g[1]*52*Wc],v=C.nepQuan||'#2f4059';return S(noi([o,[o[0]-g[0]*20+d[0]/a*9,o[1]-g[1]*20+d[1]/a*9]],false),2.6,v)+S(noi([o,[o[0]-g[0]*15+e[0]/b*15,o[1]-g[1]*15+e[1]/b*15]],false),2.6,v)};
 const da=(c,tren)=>{if(p.ghe)return chanMem(c);const d=huong(c.w),n=11,em=t=>t*t*(3-2*t),pt=t=>{const l=ng?-6*Math.sin(Math.PI*Math.min(1,t*1.15)):0,q=cong(c.g,d,C.ong*(c.ot??1)*t);return [q[0]+d[1]*l,q[1]-d[0]*l]},bk=t=>C.rb*(33-12*em(Math.max(0,Math.min(1,(t-.12)/.88)))),m=[tren?cap(cong(c.h,huong(c.a),C.dui*(c.dt??1)*.56),37*C.rb,c.g,33*C.rb):cap(c.h,42*C.rb,c.g,33*C.rb)];for(let i=0;i<n;i++)m.push(cap(pt(i/n),bk(i/n),pt((i+1)/n),bk((i+1)/n)));return lop(m,C.sk)};
 const dep=c=>T(`translate(${f1(c.m[0])},${f1(c.m[1])}) rotate(${f1(-c.f)})`,v=='truoc'?depT():v=='sau'?depS():ch?`<g transform="scale(${v=='34'?.9:.74},1)">${depN()}</g>`:depN());
 const quanDai=(c,tren)=>{const w0=(ng?51:46)*C.wb,d=huong(c.a),e=huong(c.w),n=[e[1],-e[0]],t=C.quan=='xan'?.5:.9,o=cong(c.g,e,C.ong*(c.ot??1)*t),z=(u,k=0)=>[o[0]+n[0]*u+e[0]*k,o[1]+n[1]*u+e[1]*k],bk=ng?41:40,bl=C.quan=='xan'?38:ng?43:41;
   return [cap(tren?cong(c.h,d,34):c.h,tren?51:w0,c.g,bk),cap(c.g,bk,cong(c.g,e,C.ong*(c.ot??1)*.2),bk-1),noi([[c.g[0]+n[0]*-bk,c.g[1]+n[1]*-bk],...bz(z(-bl),z(-bl*.4,8),z(bl*.4,8),z(bl)),[c.g[0]+n[0]*bk,c.g[1]+n[1]*bk]])]};
 const quan=(c,tren)=>{if(p.ghe)return tren?[quanMem(c)[0]]:quanMem(c);if(C.quan!='dui'&&C.quan!='vay')return quanDai(c,tren);const d=huong(c.a),n=[d[1],-d[0]],dn=Math.min(1,(c.dt??1)*1.3),e=cong(c.h,d,C.dui*(c.dt??1)*.76),z=(o,u)=>[o[0]+n[0]*u,o[1]+n[1]*u];const w0=(ng?51:46)*C.wb,w1=(ng?55:53)*C.wb;if(tren){const b=cong(c.h,d,34*dn),g=cong(c.h,d,70*dn);return [cap(b,51,g,54),noi([z(b,-51),...bz(z(e,-w1),z(cong(e,d,9),-w1*.4),z(cong(e,d,9),w1*.4),z(e,w1)),z(b,51)])]}return [cap(c.h,w0,cong(c.h,d,30*dn),w0),noi([z(c.h,-w0),...bz(z(e,-w1),z(cong(e,d,9),-w1*.4),z(cong(e,d,9),w1*.4),z(e,w1)),z(c.h,w0)])]};
 const bang=c=>{const o=cong(c.g,huong(c.w),44);return T(`translate(${f1(o[0])},${f1(o[1])}) rotate(${f1(-c.w-14)})`,`<rect x="-21" y="-10" width="42" height="20" rx="9" fill="#fff" stroke="${K}" stroke-width="2.8"/>`+S('M-7,-10 v20 M7,-10 v20',2))};
 const chan=(c,b,t)=>da(c,t)+dep(c)+(b&&C.bang&&!sau?bang(c):'')+(p.vet?vet(c):'');
 /** dau vet tren ong chan: seo bong, lan roi, vet ngon tay, bun */
 const vet=c=>{const d=huong(c.w),n=[d[1],-d[0]],V=p.vet,z=(t,u)=>cong(cong(c.g,d,C.ong*(c.ot??1)*t),n,u*C.rb),me=c===k.cg?p.benG:p.benX;let t='';
  if(V.scar&&V.scar==me)t+=X(noi([[.8,-13],[.76,-3],[.8,8],[.87,14],[.94,9],[.97,-4],[.9,-15]].map(q=>z(...q))),'#d98f7e',2.2)+S(noi([z(.85,-7),z(.88,6)],false),2.2,'#f2cdbf');
  if(V.welts)for(let i=0;i<V.welts;i++)t+=S(noi([z(.2+i*.42/V.welts,-19),z(.27+i*.42/V.welts,19)],false),5,'#d9605c');
  if(V.marks&&V.marks==me)for(let i=0;i<5;i++)t+=S(noi([z(.66+i*.07,-16),z(.69+i*.07,12)],false),7.5,'#8fb0b0')+S(noi([z(.66+i*.07,-16),z(.69+i*.07,12)],false),5,'#f4faf6');
  if(V.mud)for(const [a,b,r0] of [[.35,-8,6],[.5,12,5],[.62,-12,8],[.74,6,9],[.86,-6,11],[.95,8,10]])t+=O(...z(a,b).map(f1),r0*(.6+V.mud*.6),r0*(.5+V.mud*.5),'#7b5c38');
  return t};
 const hongD=p.ghe&&ng?noi(phang('M-52,-70 C-80,-34 -84,22 -66,40 C-56,49 -20,48 30,48 L60,44 L56,-64Z').map(q=>[q[0]*C.wb,q[1]])):map(ng?'M-60,452 L61,452 C62,480 56,510 46,542 C24,560 -36,560 -50,542 C-64,512 -65,480 -60,452Z':'M-78,452 L78,452 C88,480 97,510 100,540 L-100,540 C-97,510 -88,480 -78,452Z');
 const vach=(d,w,c)=>S(map(d,false),w,c),e202=()=>{const o=[],u0=tron(-1,-40,tt);for(let i=0;i<30;i++){const t=i/30*2*Math.PI;o.push(M(u0+31*Math.cos(t),202+50*Math.sin(t)))}return noi(o)};
 const coTay=C.tay>0;
 /** ong tay ao: mot hoac hai doan, cua tay phang */
 const ongTay=c=>{const t=C.tay,o=[],r0=32*(.4+.6*C.rb),r1=(t<1?37:31)*(.3+.7*C.rb),u=huong(c.w),l1=L.tren*(c.lt??1);
  const doan=(a,d,l,ra,rb)=>{const b=cong(a,d,l),n=[d[1],-d[0]],z=(p,k)=>[p[0]+n[0]*k,p[1]+n[1]*k];return noi([z(a,-ra),...bz(z(b,-rb),z(cong(b,d,5),-rb*.4),z(cong(b,d,5),rb*.4),z(b,rb)),z(a,ra)])};
  if(t<1){o.push(cap(c.s,r0,cong(c.s,u,6),r0),doan(c.s,u,l1*t,r0,r1))}else{const d=huong(c.w2),l2=L.duoi*(c.ld??1)*(t-1);o.push(cap(c.s,r0,c.e,r1),doan(c.e,d,l2,r1,(t>1.6?30:29)*C.rb));if(t<1.6){const b=cong(c.e,d,l2-20);o.push(doan(b,d,24,33*C.rb,34*C.rb))}}return o};
 const vienTay=c=>{const t=C.tay,d=t<1?huong(c.w):huong(c.w2),a=t<1?c.s:c.e,L0=t<1?L.tren*(c.lt??1)*t:L.duoi*(c.ld??1)*(t-1),n=[d[1],-d[0]],xan=t>1&&t<1.6,l=xan?L0-20:L0-9,b=cong(a,d,l),R0=(t<1?36*(.3+.7*C.rb)/C.rb:xan?32:29)*C.rb,g=(k,e)=>cong(cong(b,n,k),d,e);return S(noi(bz(g(-R0,0),g(-R0*.4,5),g(R0*.4,5),g(R0,0)),false),C.soc?8:xan?3:2.8,C.soc||(xan?K:C.nep))};
 const khe=C.ao=='canh'?'L12,489 C9,480 6,474 3,468 C0,475 -4,483 -8,490 L-8,490':'';
 const HK='C80,168 77,212 77,250 C75,305 74,350 79,400 C83,440 88,458 '+(C.coBe?'88,466 C74,486 44,492 ':'90,475 C64,487 38,489 ')+(khe?'12,489 '+khe+' C-38,490 '+(C.coBe?'-72,486 -88,466':'-64,487 -90,475'):'0,489 C-38,489 -64,487 -90,475')+' C-88,458 -83,440 -79,400 C-74,350 -75,305 -77,250 C-77,212 -80,168 -68,143Z',
  HS='C-64,487 -38,489 0,489'; // gau sau lien mot duong
 const AOK={truoc:'M-38,126 C-34,148 -16,158 0,158 C16,158 34,148 38,126 L68,143 '+HK,
  sau:'M-38,126 C-28,136 -12,140 0,140 C12,140 28,136 38,126 L68,143 C80,168 77,212 77,250 C75,305 74,350 79,400 C83,440 88,458 90,475 C62,493 -62,493 -90,475 C-88,458 -83,440 -79,400 C-74,350 -75,305 -77,250 C-77,212 -80,168 -68,143Z',
  nghieng:'M-40,128 C-20,146 10,154 32,148 C52,168 64,214 65,262 C65,320 61,370 63,420 C64,445 66,460 68,473 C34,491 -38,491 -69,473 C-65,430 -57,380 -61,330 C-70,262 -74,190 -40,128Z'};
 const khungAo=()=>map((coTay?AOK:AO)[ng?'nghieng':sau?'sau':'truoc']);
 /** phan co ao nam SAU co nguoi: thay long ao sau gay */
 const coSau=()=>!coTay||sau?'':X(map(ng?'M-40,128 C-44,118 -38,112 -28,112 C-6,116 22,128 33,142 L32,150 C10,156 -20,146 -40,128Z':C.coBe?'M-40,130 C-38,106 -20,102 0,102 C20,102 38,106 40,130 C30,150 -30,150 -40,130Z':'M-39,128 C-38,112 -18,108 0,108 C18,108 38,112 39,128 C30,150 -30,150 -39,128Z'),C.nep,3.2);
 /** phan co ao om phia truoc co */
 const coTruoc=()=>{if(!coTay)return '';const p=(d,f=C.vien)=>X(map(d),f,3.2);
  if(C.coBe){if(ng)return p('M-42,118 C-24,132 8,142 33,140 C40,152 44,166 46,180 C32,178 18,170 10,160 C-12,158 -34,148 -46,136 C-47,128 -46,122 -42,118Z');
   if(sau)return p('M-40,112 C-26,122 26,122 40,112 C46,122 50,134 52,146 C26,154 -26,154 -52,146 C-50,134 -46,122 -40,112Z');
   return p('M-39,114 C-34,134 -18,150 2,160 C-6,172 -14,182 -24,190 C-40,174 -52,158 -56,142 C-52,130 -46,120 -39,114Z')+p('M39,114 C36,134 22,150 2,160 C10,172 18,182 28,188 C42,174 52,158 55,142 C52,130 46,120 39,114Z')}
  if(ng)return p('M-41,121 C-22,139 10,147 33,141 C36,145 37,149 37,153 C10,161 -24,152 -45,133 C-45,128 -44,124 -41,121Z');
  if(sau)return p('M-40,118 C-26,128 26,128 40,118 C43,122 45,126 46,131 C28,142 -28,142 -46,131 C-45,126 -43,122 -40,118Z');
  return p('M-40,118 C-38,140 -18,150 0,150 C18,150 38,140 40,118 C43,121 45,125 47,130 C42,154 22,163 0,163 C-22,163 -42,154 -47,130 C-45,125 -43,121 -40,118Z')};
 /** duong rap vai */
 const rapVai=(c,q)=>Math.abs(c.a)>55?'':S(ng?(()=>{const o=[],u=huong(c.w),z=[u[1],-u[0]];for(let i=0;i<=20;i++){const t=Math.PI*(i/20);o.push(cong(cong(c.s,z,-Math.cos(t)*35*C.rb),u,14-Math.sin(t)*36*C.rb))}return noi(o,false)})():noi(phang(`M${q*66},143 C${q*53},170 ${q*50},206 ${q*60},234`).map(z=>U(...z)),false),2.8,C.nep);
 const aoTay=(tays)=>{const g=ng?'nghieng':sau?'sau':'truoc',be=p.bend||0,coD={truoc:'M-33,124 C-26,148 -14,157 0,157 C14,157 26,148 33,124',sau:'M-33,124 C-24,138 -12,143 0,143 C12,143 24,138 33,124',nghieng:'M-37,139 C-16,152 12,154 28,146'}[g];
  let t=lop([{d:khungAo()},...tays.flatMap(c=>ongTay(c)).map(d=>({d}))],C.mau);const i=id();
  let tr='';
  if(C.soc)tr+=[226,282,338,394,444].map(y=>vach(ng?`M-100,${y-6} C-40,${y+12} 40,${y+12} 100,${y-6}`:`M-110,${y-8} C-50,${y+12} 50,${y+12} 110,${y-8}`,15,C.soc)).join('');
  t+=`<clipPath id="${i}"><path d="${khungAo()}"/></clipPath><g clip-path="url(#${i})">${tr}</g>`;
  if(C.ao=='canh'){const o=(x,y)=>{const z=U(x,y);return O(f1(z[0]),f1(z[1]),4.2,4.2,C.vien)+S(`M${f1(z[0]-4)},${f1(z[1])} a4,4 0 1 0 8,0 a4,4 0 1 0 -8,0`,1.8)};
   if(!ng&&!sau){t+=vach('M1,160 C4,260 5,380 3,470',2.8)+[190,248,306,364,422].map(y=>o(12,y)).join('')+(C.tui===0?'':vach('M-72,388 L-28,391 L-30,444 C-44,450 -62,450 -74,442 L-72,388',2.6)+vach('M30,391 L72,388 L74,442 C62,450 46,450 32,444 L30,391',2.6))}
   else if(ng)t+=vach('M30,150 C42,200 50,300 50,480',2.6)+(C.tui===0?'':vach('M2,394 L38,393 L39,440 C28,446 14,446 3,442 L2,394',2.6))+vach('M-24,440 L-25,486',2.6);
   else t+=vach('M0,143 C2,260 -2,380 0,486',2.4,C.nep)+vach('M-40,170 C-20,180 20,180 40,170',2.4,C.nep)}
  return t+coTruoc()+tays.map(vienTay).join('')+(ng&&be>18?vach('M72,318 C54,330 38,332 24,326',2.8,C.nep):'')+(ng||C.ao=='canh'||C.soc?'':vach('M-74,398 C-64,406 -56,418 -54,432',2.8,C.nep)+vach('M76,404 C68,412 62,422 61,434',2.8,C.nep))+(C.ao=='phong'?vach(ng?'M-63,464 C-38,479 34,479 62,464':'M-84,465 C-58,480 58,480 84,465',2.4,C.nep):'')};
 const ao=(tays=[])=>{if(coTay)return aoTay(tays);const be=p.bend||0;
  if(ng) return X(map(AO.nghieng),C.mau,3.5,vach(COAO.nghieng,15,C.vien)+vach(COAO.gay,15,C.vien)+S(e202(),15,C.vien))+(be>18?vach('M62,318 C46,330 30,332 16,326',2.8,C.nep)+vach('M60,354 C48,363 36,364 28,360',2.8,C.nep):vach('M-56,396 C-46,404 -38,416 -36,430',2.8,C.nep)+vach('M44,470 C46,446 42,428 47,412',2.8,C.nep));
  return X(map(AO[sau?'sau':'truoc']),C.mau,3.5,vach(COAO[sau?'sau':'truoc'],15,C.vien)+vach('M74,138 '+NACH.p.slice(NACH.p.indexOf('C62')),15,C.vien)+vach('M-77,256 '+NACH.t.slice(0,NACH.t.lastIndexOf(' C')),15,C.vien))+vach('M-74,396 C-64,404 -56,416 -54,430',2.8,C.nep)+vach('M76,404 C68,412 62,422 61,434',2.8,C.nep)+vach('M-68,262 C-58,266 -50,274 -46,286',2.8,C.nep)+vach('M-84,465 C-58,480 58,480 84,465',2.4,C.nep)+(sau?vach('M0,196 C3,230 2,262 0,290',2.8,C.nep):'')};
 // --- co + vai
 const [nl,nr]=p.latDau?[CO[vd][1],CO[vd][0]]:CO[vd],h=k.hd;let gr='',cf=C.sk;
 if(ex=='tuc'){const i=id(),n=k.N;gr=`<linearGradient id="${i}" gradientUnits="userSpaceOnUse" x1="${f1(n[0])}" x2="${f1(n[0])}" y1="${f1(n[1]-34)}" y2="${f1(n[1]+16)}"><stop stop-color="#ff9f9c"/><stop offset="1" stop-color="${C.sk}"/></linearGradient>`;cf=`url(#${i})`}
 const co=ng?noi([...bz(h(nl,30),h(nl+2,80),M(-32,112),M(-44,156)),M(-50,200),M(-30,240),M(34,240),M(48,206),...bz(M(46,180),M(34,150),M(22,126),h(nr,50))]):noi([...bz(h(nl,30),h(nl,84),M(-30*kU,108),coTay?M(-32*kU,130):U(-50,127)),...(coTay?[U(-34,150)]:[U(-72,143)]),U(-34,185),U(-34,215),U(34,215),U(34,185),...(coTay?[U(34,150)]:[U(72,143)]),...bz(coTay?M(32*kU,130):U(50,127),M(30*kU,108),h(nr,84),h(nr,30))]);
 const coM={d:co,f:cf},dt=p.truoc||'';   // truoc: 'g','x','gx' = tay nao nam truoc ao
 const th=(c,t)=>dt.includes(t)||(!dt&&Math.abs(c.a)<72);
 const lp={xa:'',chan:'',than:'',tay:'',co:'',dau:''};
 const noiVay=()=>C.quan!='vay'?[]:[noi([M(-50,500),M(50,500),cong(k.cx.h,huong(k.cx.a),C.dui*(k.cx.dt??1)*.8),cong(k.cg.h,huong(k.cg.a),C.dui*(k.cg.dt??1)*.8)])];
 if(ng){
  const tx=veTay(k.tx,1),cg=t=>chan(k.cg,true,t),q=()=>lop([hongD,...quan(k.cg)],C.mauQuan);
  if(!p.xaTren) lp.xa=tx; lp.chan+=chan(k.cx)+lop(quan(k.cx),C.mauQuan)+(p.ghe?nepNgoi(k.cx):''); if(p.xaTren==1) lp.chan+=tx;
  if(p.dui) {const ic=id();lp.than+=cg(true)+q()+coSau()+lop([coM],C.sk)+ao()+`<mask id="${ic}" maskUnits="userSpaceOnUse" x="-900" y="-900" width="1800" height="1800"><path d="${khungAo()}" fill="#fff" stroke="#fff" stroke-width="7.5"/></mask><g mask="url(#${ic})">${lop(quan(k.cg,true),C.mauQuan)}</g>${p.ghe?nepNgoi(k.cg):''}`} else {lp.chan+=cg()+q();lp.than+=coSau()+lop([coM],C.sk)+ao()}
 } else {
  lp.chan+=chan(k.cg,false)+chan(k.cx,true)+lop([hongD,...quan(k.cg),...quan(k.cx),...noiVay()],C.mauQuan,sau||C.quan=='vay'?'':S(noi([M(ch?-3:0,496),M(ch?-3:0,538)],false),3));
  const ms=[coM],nn=[];for(const [c,q] of [[k.tx,1],[k.tg,-1]]){const [m,n]=mtay(c,q);ms.push(...m);nn.push(n)}
  lp.than+=coSau()+lop(ms,C.sk,nn.join(''))+ao([[k.tx,'x'],[k.tg,'g']].filter(([c,t])=>!th(c,t)).map(z=>z[0]))+[[k.tx,'x'],[k.tg,'g']].filter(([c,t])=>!th(c,t)&&c.do).map(z=>doVat(z[0])).join('');
 }
 /** co ao luon nam tren vai ao; ban tay o gan cam thi ve lai tren co ao */
 function coVaTay(){if(!coTay)return '';const i=id(),o=M(0,150);let t=coTruoc(),l='';for(const [c,q,m] of [[k.tx,1,'x'],[k.tg,-1,'g']]){if(!th(c,m)||(ng&&m=='x')||Math.hypot(c.ct[0]-o[0],c.ct[1]-o[1])>165)continue;const [ms,n]=mtay(c,q);l+=lop(ms.slice(1),C.sk,n)+(C.tay>1?lop([cap(c.e,30*C.rb,cong(c.e,huong(c.w2),6),30*C.rb),...ongTay(c).slice(1)].map(d=>({d})),C.mau)+vienTay(c):'')}
  return t+l}
 const tayTruoc=(c,q)=>{ // tay nam truoc ao
  const d=huong(c.w),nx=[-q*d[1],q*d[0]],E=cong(cong(c.s,d,84*(c.lt??1)),nx,26.3-27+27*C.rb),A=U(q*74,138),V=M(0,505),X0=U(q*86,262),trong=Math.abs(c.a)<34&&(c.lt??1)>.8;
  if(coTay&&Math.abs(c.a)>72){const i=id();return `<mask id="${i}" maskUnits="userSpaceOnUse" x="-1200" y="-1200" width="2400" height="2400"><rect x="-1200" y="-1200" width="2400" height="2400" fill="#fff"/><clipPath id="${i}c"><path d="${khungAo()}"/></clipPath><circle cx="${f1(c.s[0])}" cy="${f1(c.s[1])}" r="${f1(48*C.rb)}" clip-path="url(#${i}c)" fill="#000"/></mask>`+veTay(c,q,i)}
  if(coTay){const i=id(),k1=trong?E:cong(cong(c.s,d,44),nx,30*C.rb),vung=noi([U(0,110),U(q*30,118),U(q*63,139),cong(c.s,d,0),cong(cong(c.s,d,(trong?70:40)*(c.lt??1)),nx,10),cong(k1,nx,4),U(0,trong?270:230)]);return `<mask id="${i}" maskUnits="userSpaceOnUse" x="-1200" y="-1200" width="2400" height="2400"><rect x="-1200" y="-1200" width="2400" height="2400" fill="#fff"/><path d="${vung}" fill="#000"/></mask>`+veTay(c,q,i)}
  const nach=trong?bz(A,U(q*60,166),cong(E,d,-36),E):phang('M'+(q*74)+',138 C'+(q*62)+',168 '+(q*56)+',206 '+(q*63)+',232').map(z=>U(...z));
  const i=id(),I=U(q*50,122),O2=U(0,125),O3=U(0,trong?300:238),cu=nach.at(-1),vung=noi([O2,I,U(q*60,120),...nach,O3]);
  return `<mask id="${i}" maskUnits="userSpaceOnUse" x="-900" y="-900" width="1800" height="1800"><rect x="-900" y="-900" width="1800" height="1800" fill="#fff"/><path d="${vung}" fill="#000"/></mask>`+veTay(c,q,i)+(trong?`<clipPath id="${i}c"><path d="${vung}"/></clipPath><g clip-path="url(#${i}c)">${S(noi(nach,false),15,C.vien)}</g>`:'')+S(noi(nach,false),3.3)};
 lp.tay=ng?veTay(k.tg,-1):(th(k.tx,'x')?tayTruoc(k.tx,1):'')+(th(k.tg,'g')?tayTruoc(k.tg,-1):'');lp.co=coVaTay();
 const D=T(`translate(${f1(k.N[0])},${f1(k.N[1])}) rotate(${f1(p.dau||0)}) scale(${p.latDau?-C.hs:C.hs},${C.hs}) translate(${-CD[vd]},-112)`,dau(vd,ex,p.kh||{}));
 lp.than=gr+lp.than;lp.dau=D;lp.k=k;if(p.lop)return lp;
 s=lp.xa+lp.chan+lp.than+(p.tayTrenDau?D+lp.tay+lp.co:lp.tay+lp.co+D);
 return p.rot?T(`rotate(${f1(p.rot)})`,s):s}
/** khoang x cham dat (de ve bong) */
export const bong=k=>{const g=k.bt.filter(q=>q[1]+q[2]>k.day-70);return [Math.min(...g.map(q=>q[0]-q[2]*.7)),Math.max(...g.map(q=>q[0]+q[2]*.7))]};
/** dat nhan vat dung tren mat dat tai (x,y) */
export const dat=(p,x,y,sc=1)=>T(`translate(${f1(x)},${f1(y-(p.bay||0)*sc)}) scale(${f1((p.lat?-sc:sc)*(p.bop??1)*1e3)/1e3},${sc}) translate(0,${f1(-khung(p).day)})`,ve(p));
/** rieng mot ban tay kem cang tay (bang mau). goc: huong ban tay */
export function tayLe(t,goc){const w=r(90-goc),c=(x,y)=>[x*Math.cos(w)-y*Math.sin(w),x*Math.sin(w)+y*Math.cos(w)],q=TAY[t];return lop([{d:cap(c(-88,0),22,c(0,0),17.5)},{d:noi(phang(q.d).map(z=>c(...z)))}],C.sk,q.n.map(d=>S(noi(phang(d).map(z=>c(...z)),false),2.9)).join(''))}
// hai canh tay nhin tu mat nhan vat (T.pov): e = khuyu (duoi mep hinh), ct = co tay, k = the ban tay, gl = ben (+1 / -1)
export function tayMat(nv,ln,e,ct,k,gl){chonNV(nv,ln);const w2=Math.atan2(ct[0]-e[0],ct[1]-e[1])*180/Math.PI,w=r(90-w2),t=TAY[k]||TAY.tha,R=C.rb**.7,h=(x,y)=>(x*=R,y*=R,[ct[0]+x*Math.cos(w)-y*gl*Math.sin(w),ct[1]+x*Math.sin(w)+y*gl*Math.cos(w)]);
 let o=lop([{d:cap(e,30*C.rb,ct,17.5*C.rb)},{d:noi(phang(t.d).map(z=>h(...z)))}],C.sk,t.n.map(d=>S(noi(phang(d).map(z=>h(...z)),false),2.9)).join(''));
 if(C.tay>1){const K1=C.tay>1.6?.8:.45,g=[e[0]+(ct[0]-e[0])*K1,e[1]+(ct[1]-e[1])*K1],d=huong(w2),n=[d[1],-d[0]],m=cong(g,d,12);o+=lop([{d:cap(e,40*C.rb,g,27*C.rb)}],C.mau)+S(noi([cong(m,n,-25*C.rb),cong(m,n,25*C.rb)],false),2.8,C.nep)}
 return o}
