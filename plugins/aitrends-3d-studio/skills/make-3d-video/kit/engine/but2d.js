// engine/but2d.js — 7.1.0: the drawing pen for OBJECTS (a letter, a map, an x-ray of a wall, a sign, a mark on the ground). No people: every person,
// in a 3D shot and in a full-frame insert, is a Tiệm Ảnh Thờ 2.5D one (engine/nguoi25d, example examples/chen-net). Import it from /engine/the2d.js.
//   S(d, w, c) line · F(d, f) fill · X(d, f, w, inner) filled shape with ink edge, inner is clipped to it · O(x, y, a, b, f) ellipse · T(transform, svg) group
//   lop(parts, f, more) several shapes → ONE outer edge · cap(p, a, q, b) tapered capsule · ong(points, radii) smooth tube · noi(points) polygon · bz(a, b, c, d) curve points · phang(d) path → points
//   netBut(k) line weight of everything after it (1 = as drawn) · bu(hex) the colour to paint so that the veTay lens shows `hex`
// Each returns an SVG string; paint(g, svg, colourMap) of but2d_canvas.js puts it on a canvas.
export { paint } from './but2d_canvas.js';
export const K = '#131313', UNIT = 0.00135;   // K: the ink of the 2.5D people, so an object and a person in the same cut have the same line · UNIT: metres per drawing unit
let LN = 1; export const netBut = (k = 1) => { LN = k; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rgb = (c) => { const n = parseInt(String(c).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, hex = (v) => '#' + v.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
// The veTay lens cools and saturates everything (warm colours lose their warmth, navy turns bright blue). The pen mixes its colours the
// other way first, so on screen they come out as approved. Fit: out − in = M · [r g b r² g² b² 1], 0..255, colours in 0..1.
const LECH = [[200.8, 38.5, -81.3, -165.1, -25.9, 64.0, -35.7], [-19.0, 231.6, -28.7, 15.5, -197.3, 20.9, -34.9], [5.5, -164.9, 244.6, -7.9, 123.3, -211.2, 7.0]], daBu = new Map();
export function bu(c) { if (!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c || '')) return c; let r = daBu.get(c); if (r) return r; const v0 = rgb(c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c); let v = v0;
  if (Math.min(...v0) > 214) { r = hex(v0.map(x => Math.min(x, 238))); daBu.set(c, r); return r; }   // near white: kept under the bloom
  for (let i = 0; i < 3; i++) { const n = v.map(x => x / 255), f = [...n, ...n.map(x => x * x), 1], d = LECH.map(m => m.reduce((s, k, j) => s + k * f[j], 0)); v = v0.map((x, j) => clamp(x - 0.85 * clamp(d[j], -45, 45), 0, 255)); }
  r = hex(v); daBu.set(c, r); return r; }
// ---- pen
let uid = 0; export const id = () => 'u' + (++uid);
export const S=(d,w=4.2,c=K)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${+(w*LN).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const F=(d,f)=>`<path d="${d}" fill="${f}"/>`;
export const X=(d,f,w=4.2,inner='')=>{const i=id();return F(d,f)+(inner?`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${inner}</g>`:'')+S(d,w)};
export const O=(x,y,a,b,f=K)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
export const T=(t,s)=>`<g transform="${t}">${s}</g>`;
// ---- shapes
const B = 3.2, f1 = (x) => +x.toFixed(1);
export const cap=(p,a,q,b)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);
 if(d<=Math.abs(a-b)+.01){const [c,k]=a>b?[p,a]:[q,b];return `M${f1(c[0]-k)},${f1(c[1])} a${k},${k} 0 1 1 ${2*k},0 a${k},${k} 0 1 1 ${-2*k},0Z`}
 const g=Math.atan2(q[1]-p[1],q[0]-p[0]),o=Math.acos((a-b)/d),P=(c,k,t)=>`${f1(c[0]+k*Math.cos(t))},${f1(c[1]+k*Math.sin(t))}`;
 return `M${P(p,a,g+o)} A${a},${a} 0 ${o<Math.PI/2?1:0} 1 ${P(p,a,g-o)} L${P(q,b,g-o)} A${b},${b} 0 ${o>Math.PI/2?1:0} 1 ${P(q,b,g+o)}Z`};
export const lop=(ms,f,them='')=>{const B0=B*LN,g=(m,a)=>`<path d="${m.d||m}" ${a}${m.mask?` mask="url(#${m.mask})"`:''}/>`;
 return ms.map(m=>g(m,`fill="${K}" stroke="${K}" stroke-width="${(B0*2).toFixed(2)}" stroke-linejoin="round"`)).join('')+ms.map(m=>g(m.hoVien?m.d:m,`fill="${m.f||f}" stroke="${m.f||f}" stroke-width=".6"`)).join('')+them};
export function phang(d){const t=d.match(/[MCLQZ]|-?[\d.]+/g),o=[];let i=0,c='',p=[0,0];const n=()=>+t[i++];
 while(i<t.length){if(/[A-Z]/.test(t[i]))c=t[i++];if(c=='Z')continue;
  if(c=='M'){p=[n(),n()];o.push(p);c='L'}
  else if(c=='L'){const q=[n(),n()];for(let k=1;k<=6;k++)o.push([p[0]+(q[0]-p[0])*k/6,p[1]+(q[1]-p[1])*k/6]);p=q}
  else{const a=[n(),n()],b=c=='C'?[n(),n()]:a,q=[n(),n()];for(let k=1;k<=24;k++){const s=k/24,u=1-s;o.push([0,1].map(j=>u*u*u*p[j]+3*u*u*s*a[j]+3*u*s*s*b[j]+s*s*s*q[j]))}p=q}}
 return o}
export const noi=(ps,kin=true)=>'M'+ps.map(q=>f1(q[0])+','+f1(q[1])).join(' L')+(kin?'Z':'');
export const bz=(a,b,c,d)=>{const o=[];for(let i=0;i<=10;i++){const t=i/10,u=1-t;o.push([0,1].map(j=>u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j]))}return o};
/** ong cong muot qua cac diem ps, ban kinh rs: mot net, khong khop gay */
export const ong=(ps,rs,n=7)=>{const o=[],at=(i,f)=>f[Math.max(0,Math.min(f.length-1,i))],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<ps.length-1;i++)for(let k=i?1:0;k<=n;k++){const t=k/n,g=j=>cr(at(i-1,ps)[j],ps[i][j],ps[i+1][j],at(i+2,ps)[j],t);o.push([g(0),g(1),Math.max(2,cr(at(i-1,rs),rs[i],rs[i+1],at(i+2,rs),t))])}
 return o.slice(1).map((b,i)=>cap(o[i],o[i][2],b,b[2])).join(' ')};
