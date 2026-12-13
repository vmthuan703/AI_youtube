// DAU TEO (mat ban 3 da duyet): 5 huong x 12 net mat + khau hinh + cham mat
import {NVS} from './nguoi2d_dan.js';
import {GIO,nhipMat} from './nguoi2d_song.js';
export const K='#173e5a', LI='#ff8287';
let NV=NVS.teo; export const setNV=n=>{NV=n};
let uid=0; export const id=()=>'u'+(++uid);
export const S=(d,w=4.2,c=K)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${+(w*NV.ln).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const F=(d,f)=>`<path d="${d}" fill="${f}"/>`;
export const X=(d,f,w=4.2,inner='')=>{const i=id();return F(d,f)+(inner?`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${inner}</g>`:'')+S(d,w)};
export const O=(x,y,a,b,f=K)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
export const T=(t,s)=>`<g transform="${t}">${s}</g>`;
let LX=0,LY=0; const cham=(p,k=1)=>O(p[0]+LX,p[1]+LY,7.2*k,11.6*k);
const liec=(p,a,b,lx,ly=0,q=6.2)=>{const i=id(),e=`cx="${p[0]}" cy="${p[1]}" rx="${a}" ry="${b}"`;return `<clipPath id="${i}"><ellipse ${e}/></clipPath><ellipse ${e} fill="#fff"/><g clip-path="url(#${i})">${O(p[0]+lx,p[1]+ly,q,q*1.1)}</g><ellipse ${e} fill="none" stroke="${K}" stroke-width="3.6"/>`};
const lim=(p,w,lx,ng=0)=>`<path d="M${p[0]+lx-6.5},${p[1]} a6.5,8 0 0 0 13,0Z" fill="${K}"/>`+S(`M${p[0]-w},${p[1]-ng} Q${p[0]},${p[1]+2} ${p[0]+w},${p[1]+ng}`,3.8);
const ma=(x,y,o=.6,a=19,b=11)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#ff4d55" opacity="${o}" filter="url(#teoMo)"/>`;
const A=[-6,0],C=[44,-6];
const MAY={thuong:['M-34,-33 C-26,-44 -8,-45 6,-36','M33,-42 C40,-49 52,-50 61,-44'],buon:['M-38,-26 C-26,-24 -8,-30 2,-47','M35,-50 C40,-38 52,-31 64,-32'],tuc:['M-38,-46 C-24,-46 -10,-38 8,-14','M32,-18 C38,-34 50,-46 68,-50'],cao:['M-32,-46 C-24,-57 -6,-58 6,-50','M33,-54 C40,-62 52,-62 61,-56'],doi:['M-36,-36 C-24,-38 -8,-32 8,-19','M33,-25 C40,-35 52,-41 66,-39'],lech:['M-34,-27 C-22,-29 -6,-25 8,-18','M32,-44 C38,-56 54,-58 64,-48'],so:['M-27,-12 C-30,-40 2,-46 8,-16','M30,-20 C30,-44 56,-48 60,-20']};
const nuocmat=(x,y)=>`<path d="M${x-8},${y+9} q8,8 16,0" fill="#a9d8ff" stroke="#6ca9ee" stroke-width="3"/>`;
const suoi=(x,y,z)=>`<path d="M${x-7},${y} C${x-11},${y+26} ${x-5},${y+44} ${x-9},${z} Q${x},${z+14} ${x+8},${z} C${x+6},${y+44} ${x+10},${y+26} ${x+6},${y}Z" fill="#bfe3ff" stroke="#6ca9ee" stroke-width="2.6"/>`;
const MAT={ // [mat gan, mat xa]
 cham:()=>[cham(A),cham(C)], nham:()=>[S('M-22,1 Q-7,9 9,1',4),S('M33,-5 Q45,2 57,-6',4)],
 cuoi:()=>[S('M-22,4 C-16,-10 0,-11 8,2',4.4),S('M33,-2 C38,-13 50,-14 57,-4',4.4)], khinh:()=>[lim(A,17,7),lim(C,13,5)],
 treu:()=>[S('M-20,-9 L1,1 L-20,11',4.2),cham(C)], nghi:()=>[lim(A,17,9),liec(C,12,12,6)], doi:()=>[liec(A,16,11.5,-9,1),liec(C,12,11.5,-7,1)],
 tuc:()=>[lim([-6,3],16,6,5),lim([44,-2],12,-3,-5)], nguong:()=>[liec(A,15,11,8),liec(C,11.5,11,6)], soc:()=>[liec([-6,0],18,23,2,0,4.6),liec([46,-6],14,21,1,0,4.4)],
 so:()=>[cham(A,.92),cham(C,.92)], meu:()=>[cham(A)+nuocmat(...A),cham(C)+nuocmat(...C)], khoc:()=>[S('M-23,-2 C-16,9 0,9 8,1',4.4)+suoi(-10,8,68),S('M34,-5 C40,4 50,4 58,-6',4.4)+suoi(50,2,56)]};
const I=(d,f=LI,i='')=>X(d,f,3.8,i);
const MIENG={ thuong:()=>S('M8,70 Q20,76 33,67'), mim:()=>S('M10,71 L31,69'),
 cuoi:()=>I('M-14,54 C6,62 36,60 58,48 C58,74 44,90 24,90 C4,90 -10,74 -14,54Z',LI,O(26,92,20,12,'#ffb5b8')+F('M-20,40 H70 V55 Q24,72 -20,62Z','#fff')+(NV.sun?F('M24,50 L38,49 L38,68 L24,69Z',LI)+S('M24,63 L24,50 M38,62 L38,49',2.8):'')+S('M-12,61 Q24,71 57,55',2.6)),
 khinh:()=>S('M2,72 C16,78 34,72 46,60'), treu:()=>S('M-8,58 C8,68 36,66 56,52',3.8)+I('M10,64 C18,66 32,65 40,61 C44,78 40,92 28,93 C16,94 10,82 10,64Z')+S('M25,66 L27,80',2.8),
 nghi:()=>S('M6,73 C18,75 32,70 42,61'), doi:()=>S('M2,78 Q22,60 42,74')+S('M-4,71 Q4,76 1,85 M40,66 Q40,75 48,80',3.4), tuc:()=>I('M-2,62 L46,54 L50,76 L6,84Z','#fff')+S('M2,73 L48,65',3),
 nguong:()=>S('M14,71 Q22,66 30,69'), soc:()=>I('M2,90 C2,62 16,52 28,52 C42,52 54,62 56,82 C40,76 18,80 2,90Z'), so:()=>I('M-12,64 C-6,54 2,62 10,60 C18,57 22,51 30,57 C38,62 44,50 54,54 C60,57 59,68 52,68 C44,66 40,72 32,71 C24,68 20,73 12,73 C4,71 -2,77 -10,74 C-15,71 -14,68 -12,64Z'),
 meu:()=>S('M8,78 Q20,64 36,74'), khoc:()=>I('M4,74 C4,56 16,50 24,50 C34,50 42,56 42,70 C42,84 32,90 22,90 C12,90 4,84 4,74Z',LI,O(22,92,15,9,'#ffb5b8')),
 a:()=>I('M2,62 C14,58 32,57 42,57 C42,76 34,86 22,86 C10,86 3,76 2,62Z',LI,O(22,90,14,8,'#ffb5b8')), e:()=>I('M2,66 C14,63 32,62 42,61 C42,72 34,77 22,77 C10,77 3,74 2,66Z'), o:()=>I('M12,70 C12,60 18,57 23,57 C29,57 34,61 34,69 C34,78 28,82 23,82 C17,82 12,78 12,70Z')};
// net mat = [may, mat, mieng, do ma]
export const NET={lanh:['thuong','cham','mim',0],hien:['thuong','cuoi','khinh',.25],lo:['buon','cham','mim',0],thuong:['thuong','cham','thuong',0],cuoi:['cao','cuoi','cuoi',.4],khinh:['tuc','khinh','khinh',0],treu:['lech','treu','treu',0],nghi:['lech','nghi','nghi',0],doi:['doi','doi','doi',.35],tuc:['tuc','tuc','tuc',0],nguong:['thuong','nguong','nguong',.8],soc:['cao','soc','soc',0],so:['so','so','so',0],meu:['buon','meu','meu',.25],khoc:['buon','khoc','khoc',.45]};
export const TEN={lanh:'Lạnh tanh',hien:'Cười hiền',lo:'Lo lắng',thuong:'Bình thường',cuoi:'Cười sún răng',khinh:'Khinh khỉnh',treu:'Lè lưỡi trêu',nghi:'Nghi ngờ',doi:'Dỗi',tuc:'Tức đỏ mặt',nguong:'Ngượng',soc:'Sốc',so:'Sợ tím trán',meu:'Mếu',khoc:'Khóc òa'};
/** net rieng: mi, nep nhan, rau, tan nhang, quang mat */
function dacDiem(v,mk){let s='';const gan={'34':[-6,0],truoc:[-27,0],nghieng:[38.8,0]}[v],xa={'34':[44,-6],truoc:[27,0]}[v],mo=['cham','so','meu'].includes(mk),c=NV.nhanMau||'#b98a5c';
 if(NV.mi&&mo){const m=(p,q)=>S(`M${p[0]-q*3},${p[1]-12} Q${p[0]+q*8},${p[1]-13} ${p[0]+q*13},${p[1]-4}`,3);s+=m(gan,v=='nghieng'?-1:-1);if(xa)s+=m(xa,v=='truoc'?1:1)}
 if(NV.quang){const m=p=>`<path d="M${p[0]-14},${p[1]+13} Q${p[0]},${p[1]+24} ${p[0]+13},${p[1]+12}" fill="none" stroke="#8ba3ab" stroke-width="4" stroke-linecap="round"/>`;s+=m(gan);if(xa)s+=m(xa)}
 if(NV.nhan){const m=(p,q)=>S(`M${p[0]-11},${p[1]+17} Q${p[0]},${p[1]+23} ${p[0]+11},${p[1]+16} M${p[0]+q*19},${p[1]-4} l${q*9},-5 M${p[0]+q*19},${p[1]+3} l${q*10},2`,2.4,c);s+=m(gan,-1);if(xa&&v=='truoc')s+=m(xa,1);else if(xa)s+=S(`M${xa[0]-9},${xa[1]+17} Q${xa[0]},${xa[1]+22} ${xa[0]+9},${xa[1]+15}`,2.4,c);
  s+=S({'34':'M6,44 Q-8,54 -8,70 M50,42 Q58,50 58,62 M-12,-58 Q14,-64 40,-62',truoc:'M-18,46 Q-32,54 -32,70 M18,46 Q32,54 32,70 M-26,-58 Q0,-64 26,-58',nghieng:'M46,46 Q36,56 37,70 M18,-56 Q34,-62 50,-60'}[v],2.4,c)}
 if(NV.rau||NV.ria){const ds={'34':[[-6,84],[6,91],[19,93],[32,91],[45,85],[54,75],[0,78],[13,84],[27,85],[40,80]],truoc:[[-34,80],[-21,90],[-7,95],[7,95],[21,90],[34,80],[-25,81],[-11,87],[4,88],[18,85]],nghieng:[[22,88],[32,92],[43,92],[53,87],[58,78],[28,82],[39,85],[50,80]]}[v];if(NV.rau)s+=ds.map(([a,b])=>S(`M${a},${b} l1,4`,2.6,'#8d7258')).join('');
  if(NV.ria)s+=S({'34':'M4,56 Q18,48 24,53 Q34,46 44,50',truoc:'M-20,56 Q-8,48 0,53 Q8,48 20,56',nghieng:'M46,54 Q56,47 63,50'}[v],5,NV.toc)}
 if(NV.kinh){const q={'34':[[-6,0,25,24],[45,-6,19,23]],truoc:[[-27,2,25,24],[27,2,25,24]],nghieng:[[42,0,17,24]]}[v];s+=q.map(([x,y,a,b])=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${NV.kinh=='den'?'#1f2a3c':'none'}" stroke="${K}" stroke-width="3.6"/>`).join('')+S({'34':'M19,-3 L26,-5 M-31,-2 L-72,2',truoc:'M-2,0 L2,0 M-52,0 L-72,4 M52,0 L72,4',nghieng:'M25,-2 L-18,4'}[v],3.6)}
 if(NV.tan)s+=({'34':[[-30,24],[-20,30],[-31,35],[58,22],[64,29]],truoc:[[-48,26],[-38,32],[-49,37],[48,26],[38,32],[49,37]],nghieng:[[14,26],[24,32],[13,37]]}[v]).map(([a,b])=>O(a,b,2.5,2.5,'#c98a52')).join('');
 return s}
const CN={'34':-12,truoc:0,nghieng:-22,sau34:-16,sau:0};
/** bui toc / duoi ngua / non / rong: truoc = ve de len, sau = ve lot duoi dau */
function phuKien(v,lop){let s='';
 if(NV.bui){const q={'34':[-112,26,33,0],nghieng:[-114,30,34,0],sau34:[-62,42,37,1],sau:[0,40,40,1]}[v];if(q&&q[3]==lop){const [x,y,R]=q;s+=X(`M${x-R},${y} C${x-R},${y-R*1.2} ${x+R},${y-R*1.2} ${x+R},${y} C${x+R},${y+R*1.1} ${x-R},${y+R*1.1} ${x-R},${y}Z`,NV.toc)+S(`M${x-R*.5},${y+R*.1} C${x-R*.4},${y-R*.6} ${x+R*.5},${y-R*.5} ${x+R*.4},${y+R*.1} C${x+R*.3},${y+R*.45} ${x-R*.15},${y+R*.4} ${x-R*.1},${y+R*.05}`,2.6,NV.toc=='#1f3b57'?'#4c6c8c':'#8d949f')}}
 if(NV.duoi){const q={'34':[-96,16,0],nghieng:[-98,18,0],sau34:[-60,40,1],sau:[0,38,1]}[v];if(q&&q[2]==lop){const [x,y]=q;s+=X(`M${x-16},${y-8} C${x-44},${y+40} ${x-40},${y+110} ${x-14},${y+160} C${x+4},${y+130} ${x+24},${y+60} ${x+16},${y-8}Z`,NV.toc)+X(`M${x-19},${y-6} L${x+19},${y-6} L${x+17},${y+10} L${x-20},${y+10}Z`,'#e07a9b',3)}}
 if(NV.rong&&lop){const w=(d)=>S(d,9,K)+S(d,5,'#6fa64f');s+=w('M-60,-146 C-40,-120 -66,-104 -52,-78 C-44,-62 -58,-50 -54,-36')+(v=='sau34'||v=='sau'?'':w('M44,-152 C60,-132 48,-114 62,-98'))+w('M-96,-104 C-112,-82 -98,-62 -110,-40')}
 if(NV.seo&&lop&&v!='truoc'&&v!='sau')s+=S({'34':'M-52,-112 L-30,-100 M-46,-100 L-38,-112',nghieng:'M-40,-112 L-18,-104 M-32,-100 L-26,-115',sau34:'M-40,-112 L-18,-104 M-32,-100 L-26,-115'}[v],3.4,NV.sk);
 if(NV.non&&lop){const c=CN[v],me=NV.non=='me',m=me?'#d9b36c':'#f2dc9e',n=me?'#a98445':'#cfae62',R=me?152:166,d=me?`M${-R},-66 Q${-R*.5},-136 0,-204 Q${R*.5},-136 ${R},-66 L${R-14},-58 L${R-22},-66 L${R-38},-50 C40,-40 -10,-38 -60,-42 L-70,-54 L-80,-43 C-112,-48 -138,-56 ${-R},-66Z`:`M${-R},-68 Q${-R*.5},-138 0,-208 Q${R*.5},-138 ${R},-68 C${R*.7},-40 ${-R*.7},-40 ${-R},-68Z`;
  let t=[.3,.52,.74].map(k=>S(`M${-R*k},${-206+138*k} Q0,${-206+172*k} ${R*k},${-206+138*k}`,2.6,n)).join('')+[-.62,-.3,0,.3,.62].map(k=>S(`M${k*8},-196 Q${k*R*.55},-130 ${k*R*.98},${-47-Math.abs(k)*9}`,2,n)).join('');
  if(me)t+=F('M46,-112 L70,-104 L62,-84 L44,-92Z','#8f6c34')+S('M40,-118 L74,-100 M42,-88 L70,-82',2.4,'#8f6c34');
  s+=T(`translate(${c},4)${me?' rotate(-5)':''}`,X(d,m,4.2,t))}
 return s}
function quaiNon(v){if(!NV.non)return '';const d={'34':'M-72,-46 C-70,20 -52,78 -8,106 M72,-46 C80,30 74,84 22,108',truoc:'M-78,-46 C-80,20 -58,84 0,110 C58,84 80,20 78,-46',nghieng:'M-16,-46 C-18,20 -6,74 14,104'}[v];return d?S(d,4.6,NV.quai||'#7d5f48'):''}
const uotToc=v=>!NV.uot?'':({'34':'M-58,-40 C-54,-26 -56,-14 -50,-4 C-44,-16 -44,-28 -42,-44Z M-22,-54 C-20,-38 -24,-26 -16,-14 C-10,-28 -12,-42 -8,-62Z M56,-74 C58,-60 54,-50 62,-40 C66,-52 66,-62 70,-70Z',truoc:'M-60,-42 C-56,-28 -58,-16 -52,-6 C-46,-18 -46,-30 -44,-46Z M-18,-58 C-16,-42 -20,-30 -12,-18 C-6,-32 -8,-46 -4,-68Z M52,-66 C54,-52 50,-42 58,-32 C62,-44 62,-54 66,-58Z',nghieng:'M0,-46 C4,-32 0,-20 8,-10 C14,-22 12,-36 16,-56Z M44,-80 C46,-66 42,-58 50,-48 C54,-60 54,-68 58,-72Z'}[v]?X({'34':'M-58,-40 C-54,-26 -56,-14 -50,-4 C-44,-16 -44,-28 -42,-44 M-22,-54 C-20,-38 -24,-26 -16,-14 C-10,-28 -12,-42 -8,-62 M56,-74 C58,-60 54,-50 62,-40 C66,-52 66,-62 70,-70',truoc:'M-60,-42 C-56,-28 -58,-16 -52,-6 C-46,-18 -46,-30 -44,-46 M-18,-58 C-16,-42 -20,-30 -12,-18 C-6,-32 -8,-46 -4,-68 M52,-66 C54,-52 50,-42 58,-32 C62,-44 62,-54 66,-58',nghieng:'M0,-46 C4,-32 0,-20 8,-10 C14,-22 12,-36 16,-56 M44,-80 C46,-66 42,-58 50,-48 C54,-60 54,-68 58,-72'}[v],NV.toc,2):'');
function net(ex,v,kh){
 const n=NET[ex],mn=kh.may||n[0],may=MAY[mn].map(d=>S(d,(mn=='so'?3.6:3.8)*NV.may)),mk=kh.mat||n[1],mat=MAT[mk](),mg=MIENG[kh.mieng||n[2]]();
 const mui=ex=='so'?S('M24,26 Q29,18 34,25',3.6):ex=='soc'?'':S('M28,20 L39,31 L33,41',3.8);
 const them=dacDiem(v,mk); if(v=='34') return may.join('')+mat.join('')+(NV.mui?T(`translate(32,30) scale(${NV.mui}) translate(-32,-30)`,mui):mui)+mg+them;
 if(v=='truoc'){const g=T(`translate(-21,${mn=='cao'?9:mn=='tuc'?3:2})`,may[0]),to=['cham','so','meu'].includes(mk)?1:1.18;
  return g+(mn=='lech'?T('translate(27,0) scale(1.12,1) translate(-46,4)',may[1]):T('scale(-1,1)',g))+T('translate(-21,0)',mat[0])+T(`translate(27,0) scale(${to},1) translate(-44,6)`,mat[1])
   +(ex=='so'?T('translate(-29,2)',mui):ex=='soc'?'':S('M-2,20 L-12,32 L-5,42',3.8))+T('translate(0,7) skewY(6) translate(-23,0)',mg)+them}
 if(v=='nghieng') return T('translate(38,0) scale(.8,1) translate(7,0)',may[0]+mat[0])+T('translate(66,4) scale(.66,1) translate(-56,0)',mg)+them;
 return ''}
/** v: truoc | 34 | nghieng | sau34 | sau (lat guong de du 8 huong). kh: {may,mat,mieng} ghi de tung phan */
export function dau(v='34',ex='thuong',kh={}){if(GIO.t!=null)kh=nhipMat(kh,NV,NET[ex]?.[1]);LX=(kh.lx||0)*5;LY=(kh.ly||0)*4;let s=dau0(v,ex,kh);if(NV.non){const i=id();s=`<clipPath id="${i}"><rect x="-400" y="-64" width="800" height="600"/></clipPath><g clip-path="url(#${i})">${s}</g>`}s=phuKien(v,0)+s;s=T(`translate(0,${+(112*(1-NV.sy)).toFixed(1)}) scale(${NV.sx},${NV.sy})`,s+uotToc(v)+quaiNon(v)+phuKien(v,1));
 // 5.6.0: the pen remembers where each head lands (nguoi2d_canvas.js), so motion QC can see a drawn head or hat cut by the frame
 return GIO.t==null?s:'<g data-dau="'+(NV.non?212:NV.bui&&v!='truoc'?150:162)+'" data-ten="'+(NV.ten||'')+'"'+s.slice(2)}
function dau0(v,ex,kh){
 const f=ex=='tuc'?'#ff9f9c':NV.sk, o=NET[ex][3], tim=ex=='so'?'<rect x="-110" y="-110" width="220" height="104" fill="url(#teoTim)"/>':'';
 const tai=(x,y,s)=>X(`M${x+s*22},${y-26} C${x+s*8},${y-40} ${x-s*16},${y-30} ${x-s*16},${y-4} C${x-s*16},${y+18} ${x-s*2},${y+34} ${x+s*20},${y+30}Z`,f);
 const mat=(d,trong)=>{const i=id();return F(d,f)+`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${trong}</g>`};
 if(v=='34') return F('M-98,-40 C-104,-10 -96,20 -80,30 L-70,-30Z',NV.toc)+S('M-98,-40 C-104,-10 -96,20 -80,30')+mat('M-78,-70 L-74,30 L-58,54 L-44,56 L-20,98 C-4,106 16,108 34,105 C56,100 72,82 77,58 L66,-80 L20,-130Z',tim+(o?ma(-34,34,o)+ma(66,28,o,13,11):''))+F('M-70,-12 C-96,-26 -108,-2 -102,20 C-97,40 -78,56 -56,52Z',f)+S('M-76,-8 C-98,-18 -108,0 -102,20 C-97,40 -80,55 -58,53')+S('M66,-74 L77,58 C72,82 56,100 34,105 C16,108 -4,106 -20,98')+X(NV.TOC[v],NV.toc)+net(ex,v,kh);
 if(v=='truoc'){const m='M-76,-70 L-71,54 C-64,82 -30,106 0,106 C30,106 64,82 71,54 L76,-70 L30,-130Z';return tai(-88,22,1)+tai(88,22,-1)+mat(m,tim+(o?ma(-46,38,o)+ma(46,38,o):''))+S(m)+X(NV.TOC[v],NV.toc)+net(ex,v,kh)}
 if(v=='nghieng'){const m='M-70,-40 L-40,50 L-10,96 C40,108 62,92 64,74 L60,62 L66,50 L62,44 L78,32 L62,10 L58,-70 L34,-110Z';return mat(m,tim+(o?ma(18,38,o):'')+net(ex,v,kh))+S('M56,-70 L62,10 L78,32 C74,38 68,40 62,42 L67,50 L61,59 C66,68 66,78 60,86 C48,102 14,108 -10,96')+X(NV.TOC[v],NV.toc)+F('M-22,-34 C-50,-30 -68,-4 -62,20 C-57,42 -38,56 -18,50Z',f)+S('M-34,-8 C-56,-20 -68,0 -62,20 C-57,42 -38,56 -20,50')}
 if(v=='sau34') return mat('M-60,-40 L-30,60 L6,102 C50,104 68,90 72,62 L66,-70Z',tim+(o?ma(66,36,o,14,11):'')+(ex=='khoc'||ex=='cuoi'?S('M60,2 Q66,8 72,2',4):O(66,0,3,8)))+S('M64,-60 L73,58 C70,82 54,98 34,103 C24,105 14,105 6,102')+S({buon:'M56,-40 L66,-30',tuc:'M56,-30 L66,-40'}[NET[ex][0]]||'M56,-34 L66,-38',3.6)+X(NV.TOC[v],NV.toc)+T('translate(-8,5) scale(.86)',F('M54,-10 C30,-28 12,-6 14,18 C16,40 34,56 54,50Z',f)+S('M50,-12 C30,-26 12,-6 14,18 C16,40 34,56 52,50'));
 return tai(-92,20,1)+tai(92,20,-1)+X(NV.TOC.sau,NV.toc)}
export const DEFS='<filter id="teoMo" x="-60%" y="-90%" width="220%" height="280%"><feGaussianBlur stdDeviation="3.2"/></filter><linearGradient id="teoTim" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#4b2b93"/><stop offset="1" stop-color="#8f74cf" stop-opacity="0"/></linearGradient>';
