// Vẽ một vai (vai.mjs) thành thẻ rời cho 5 góc. Chạy: node tools/the25d/the.mjs <vai>  -> ra/the_<vai>/*.png + ra/<vai>.json (cả dây chuyền: lam_vai.sh)
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
import va, { EXPR } from './vai.mjs';
import { fileURLToPath } from 'node:url';
const G = fileURLToPath(new URL('./', import.meta.url)).replace(/\\/g, '/'), here = G + 'ra/', id = process.argv[2];
fs.mkdirSync(here, { recursive: true }); let t = fs.readFileSync(G + 'cast_rig.mjs', 'utf8');
t = va(t);
const doi = (a, b, n) => { const k = t.split(a).length - 1; if (k !== n) throw new Error(`đổi "${a.slice(0, 60)}": có ${k}, cần ${n}`); t = t.split(a).join(b); };
const rx = (r, b, n) => { const k = (t.match(r) ?? []).length; if (k !== n) throw new Error(`regex ${r}: có ${k}, cần ${n}`); t = t.replace(r, b); };
doi(`from './khoa_rig.mjs'`, `from '${pathToFileURL(G + 'khoa_rig.mjs')}'`, 1);
rx(/^  ik2, buildLightingFilter/m, '  ik2 as ik2goc, buildLightingFilter', 1); rx(/^export \{ EXPRESSIONS.*$/m, 'export { EXPRESSIONS };\nexport const CO = { thang: false };\nconst ik2 = (a, b, l1, l2, d) => CO.thang ? { mid: [a[0], a[1] + l1], end: [a[0], a[1] + l1 + l2] } : ik2goc(a, b, l1, l2, d);\nconst T = (n, s) => `<g data-l="${n}">${s}</g>`;', 1);
doi(`(C.baseHunch ? 5 : 0)`, `(C.baseHunch && !CO.thang ? 5 : 0)`, 1);
doi('s += drawLegLimb(L.hipW, L.knee, L.ankle, bw, C);', `s += T('chan' + (L.k < 0 ? 'A' : 'B'), drawLegLimb(L.hipW, L.knee, L.ankle, bw, C));`, 1);
rx(/s \+= (isBack \? shoeBack\(.*\) : shoeFront\(.*\));/g, `s += T('giay' + (L.k < 0 ? 'A' : 'B'), $1);`, 1);
rx(/const g = (drawLegLimb\(hipW.*?, C\)) \+ (shoe(?:Q|Side)\(.*\));$/gm, `const g = T('chan' + (near ? 'A' : 'B'), $1) + T('giay' + (near ? 'A' : 'B'), $2);`, 2);
doi('<g transform="${mstr(MR)}"><path d="${pelvis}"', '<g data-l="hong" transform="${mstr(MR)}"><path d="${pelvis}"', 1);
doi('if (!C.dressSkirt) s += `<g transform="${mstr(MR)}">', 'if (!C.dressSkirt) s += `<g data-l="hong" transform="${mstr(MR)}">', 2);
doi('<g transform="${mstr(MR)}"><defs>', '<g data-l="vay" transform="${mstr(MR)}"><defs>', 2); doi('<g transform="${mstr(MR)}"><path d="${sk}"', '<g data-l="vay" transform="${mstr(MR)}"><path d="${sk}"', 1);
doi('<g transform="${mstr(MN)}">', '<g data-l="co" transform="${mstr(MN)}">', 3); doi('<g transform="${mstr(MU)}">', '<g data-l="than" transform="${mstr(MU)}">', 3);
rx(/    s \+= (drawArmLimb\(.*\));$/gm, `    s += T('tay' + (A.k < 0 ? 'A' : 'B'), $1);`, 1); rx(/    s \+= (handVar\(.*\));$/gm, `    s += T('ban' + (A.k < 0 ? 'A' : 'B'), $1);`, 1); rx(/      s \+= (sleeveSvg\(.*\));$/gm, `      s += T('ao' + (A.k < 0 ? 'A' : 'B'), $1);`, 1);
rx(/    let a = (drawArmLimb\(.*\));$/gm, `    let a = T('tay' + (near ? 'A' : 'B'), $1);`, 2); rx(/    a \+= (handVar\(.*\));$/gm, `    a += T('ban' + (near ? 'A' : 'B'), $1);`, 1); rx(/    a \+= (kind === .*\));$/gm, `    a += T('ban' + (near ? 'A' : 'B'), $1);`, 1); rx(/      a \+= (sleeveSvg\(.*\));$/gm, `      a += T('ao' + (near ? 'A' : 'B'), $1);`, 2);
doi('let s = hairObj.extraBack;', `let s = T('tocsau', hairObj.extraBack);`, 1); doi('<g transform="translate(0 -72) scale(${e.hairX', '<g data-l="toc" transform="translate(0 -72) scale(${e.hairX', 1);
doi('s += mouthRaw(mx, my, e, C) +', `s += T('mieng', mouthRaw(mx, my, e, C)) +`, 1); doi(`mouthRaw(40, 38, { mouth: sideMouth }, C) +`, `T('mieng', mouthRaw(40, 38, { mouth: sideMouth }, C)) +`, 1);
doi('<g transform="${mstr(MH)}">', '<g data-l="dau" transform="${mstr(MH)}">', 3);
// góc chéo: túi áo, thắt lưng không được thò ra ngoài thân (cổ áo vẫn được nhô lên)
doi('s += `<g transform="translate(${isBackQ ? -8 : 14} 0) scale(.86 1)">${shirtDetailsFront(C, P.scarfSwing ?? 0, isBackQ)}</g></g>`;', 's += `<defs><clipPath id="${id}ct"><path d="${shirt}"/><rect x="-90" y="60" width="180" height="66"/></clipPath></defs><g clip-path="url(#${id}ct)"><g transform="translate(${isBackQ ? -8 : 14} 0) scale(.86 1)">${shirtDetailsFront(C, P.scarfSwing ?? 0, isBackQ)}</g></g><path d="${shirt}" fill="none" ${S()}/></g>`;', 1);
// tóc dài của Mẹ che hết má khi nhìn chéo từ sau lưng (bản gốc lộ mảnh má như lưỡi dao)
doi('  if (bq) {\n    const cw', "  if (bq && !C.ears && C.hairStyle !== 'mom_long_eerie') {\n    const cw", 1);
// tay áo dài / tay lỡ: đầu vai bo tròn liền từ khớp vai, giơ tay không hở
doi('function drawArmLimb(u, el, wr, hwKnots, C) {', `function drawArmLimb(u, el, wr, hwKnots, C) {
  if (CO.thang && C.sleeveType !== 'short') { const r = C.sleeveType === 'long' ? hwKnots[0][1] * 1.15 : 13.5, v = [u[0], u[1] - 16], n = nextId('vai'), k = hwKnots.map(([s, w], i) => [i ? s + 14 : 0, w]);
    return \`<circle cx="\${v[0]}" cy="\${v[1]}" r="\${r}" fill="\${C.shirt}" \${S()}/>\` + tayGoc([v[0], v[1] + 2], el, wr, k, C) + \`<defs><clipPath id="\${n}"><circle cx="\${v[0]}" cy="\${v[1]}" r="\${r - 1.6}"/></clipPath></defs><g clip-path="url(#\${n})"><rect x="\${v[0] - 30}" y="\${v[1] - 30}" width="60" height="36" fill="\${C.shirt}"/><rect x="\${v[0] + r * .3}" y="\${v[1] - 30}" width="30" height="36" fill="\${C.shirtD}"/></g>\`; }
  return tayGoc(u, el, wr, hwKnots, C); }
function tayGoc(u, el, wr, hwKnots, C) {`, 1);
t += '\nexport { SIDE, L_ARM, L_LEG };\n'; fs.writeFileSync(`${here}_mo_${id}.mjs`, t);
const R = await import(pathToFileURL(`${here}_mo_${id}.mjs`)), C = R.CHARACTERS[id], bw = C.bodyWidth, hk = C.baseHunch, E = R.EXPRESSIONS;
const pw = createRequire(G + '../../package.json')('playwright');
const svg = (v, pose = {}) => { const hs = C.heightScale; const s = R.renderCharacter(id, { view: +v, pose }).svg; return R.CO.thang ? s.replace(/<g transform="translate\(0 [\d.-]+\) scale\([\d. ]+\)">/, '<g>') : s; };
const AN = 'svg g,svg path,svg rect,svg ellipse,svg circle,svg line{visibility:hidden}', hien = (n) => `${AN}[data-l=${n}],[data-l=${n}] *{visibility:visible!important}clipPath *{visibility:visible!important}`, an = (n) => `[data-l=${n}],[data-l=${n}] *{visibility:hidden!important}`;
const MAT = { thuong: {}, nham: { open: 0 }, met: E.tired, so: E.scared, soc: E.shock, ...EXPR }, MIENG = { flat: { mouth: 'flat' }, A: { mouth: 'A' }, O: { mouth: 'O' }, E: { mouth: 'E' }, down: { mouth: 'down' }, breath: { mouth: 'breath' }, oNho: { mouth: 'o' }, soc: E.shock };
const P = [], meta = { id, hs: C.heightScale, gu: hk ? 5 : 0, nghieng: C.defaultHeadTilt, mieng: C.defaultMouth, vayxoe: C.dressSkirt, vai: C.sleeveType === 'short' ? 16 : 5, views: {} };
R.CO.thang = true;
for (const v of ['0', '45', '90', '135', '180']) {
  const f = v % 180 === 0, q = v % 90 !== 0, [hx, hy] = f ? [.3, 1] : q ? [.15, .8] : [-.25, .6], sq = ([x, y]) => [x * (1 + hk * hx), y * (1 - hk * hy) + 322 * hk * hy];
  const sh = (f ? [[-63 * bw, 128], [63 * bw, 128]] : q ? [[-59 * bw, 128], [42 * bw, 126]] : [R.SIDE.sh, [R.SIDE.sh[0] - 4, R.SIDE.sh[1] + 2]]).map(sq), hip = f ? [[-26 * bw, 336], [26 * bw, 336]] : q ? [[-22 * bw, 336], [20 * bw, 336]] : [[0, 336], [0, 336]], N = v === '135' ? [4, 5] : q ? [7, 7] : f ? [0, 0] : [6, 6];
  const nghi = f ? [[-12 * bw, 229], [12 * bw, 229]] : q ? [[-11 * bw, 228], [8 * bw, 224]] : [[18, 225], [12, 222]], duoi = f ? [[-26, 646], [26, 646]] : q ? [[-18, 652], [24, 640]] : [[0, 646], [0, 646]];
  const pose = (o = {}) => { const A = [sh[0][0], 900], B = [sh[1][0], 900]; return { wristL: A, wristR: B, wristN: A, wristF: B, head: 0, ...o }; };
  const add = (n, p, css, sc = 4) => P.push({ v, n, svg: svg(v, p), sc, css });
  for (const n of ['hong', 'vay', 'co', 'than', 'tayA', 'tayB', 'aoA', 'aoB', 'chanA', 'chanB', 'giayA', 'giayB']) { const p = pose(); if (svg(v, p).includes(`data-l="${n}"`)) add(n, p, hien(n)); }
  for (const h of ['relax', 'hold', 'point', 'spread', 'halfFist']) for (const s of 'AB') add(`ban${s}_${h}`, pose({ handL: h, handR: h, handN: h, handF: h, closeUp: h !== 'relax' }), hien('ban' + s), 6);
  if (+v > 100) add('mat_thuong', pose(), hien('dau'), 6);
  else { for (const [k, e] of Object.entries(MAT)) add('mat_' + k, pose({ face: e }), hien('dau') + an('toc') + an('tocsau') + an('mieng'), 6);
    for (const n of ['toc', 'tocsau']) if (svg(v, pose()).match(new RegExp(`data-l="${n}"[^>]*><(?!/g)`))) add(n, pose(), hien(n), 6);
    for (const [k, e] of Object.entries(MIENG)) add('mieng_' + k, pose({ face: e }), hien('mieng'), 6); }
  if (C.non) { const o = f ? [0, 16] : q ? [v === '135' ? 5 : 7, 16] : [14, 10]; P.push({ v, n: 'non', sc: 6, css: '', svg: `<g transform="translate(${o}) scale(${C.headScale}) translate(0 ${322 * hk * hy * .7}) rotate(-5)"><path d="M-96,-34 L-6,-104 Q0,-108 6,-104 L96,-34 Q0,-8 -96,-34Z" fill="#a8925c" stroke="#131313" stroke-width="4.5" stroke-linejoin="round"/><path d="M14,-97 L96,-34 Q62,-24 34,-21 Z" fill="#6d5c36"/><path d="M-76,-50 Q0,-28 76,-50 M-56,-65 Q0,-47 56,-65 M-35,-81 Q0,-69 35,-81 M-60,-30 L-5,-102 M-24,-23 L-2,-102 M18,-22 L2,-102 M56,-28 L5,-102" fill="none" stroke="#131313" stroke-width="1.5" opacity=".55"/><path d="M-62,-30 l-9,9 M-40,-25 l-3,10 M40,-24 l7,10 M70,-29 l3,11" stroke="#8d7945" stroke-width="2.6" stroke-linecap="round"/><path d="M-96,-34 L-6,-104 Q0,-108 6,-104 L96,-34 Q0,-8 -96,-34Z" fill="none" stroke="#131313" stroke-width="4.5" stroke-linejoin="round"/></g>` }); }
  meta.views[v] = { neck: sq([N[0], 104]), headP: sq([N[1], 98]), armL: f || q ? R.L_ARM : R.SIDE.LA, legL: R.L_LEG, arm: { A: sh[0], B: sh[1] }, leg: { A: hip[0], B: hip[1] }, nghi, duoi, the: {} };
}
R.CO.thang = false; for (const v of ['0', '45', '90', '135', '180']) P.push({ v, n: 'GOC', svg: svg(v), sc: 2, css: 'svg>g>g>ellipse:first-child{visibility:hidden}' });
const B = [-170, -80, 340, 780], dir = `${here}the_${id}/`; fs.mkdirSync(dir, { recursive: true }); const br = await pw.chromium.launch();
await Promise.all([0, 1, 2, 3].map(async (w) => { const pages = {}; for (let i = w; i < P.length; i += 4) { const p = P[i];
  const pg = pages[p.sc] ??= await br.newPage({ viewport: { width: B[2], height: B[3] }, deviceScaleFactor: p.sc });
  await pg.setContent(`<style>body{margin:0}${p.css}</style><svg xmlns="http://www.w3.org/2000/svg" width="${B[2]}" height="${B[3]}" viewBox="${B.join(' ')}">${p.svg}</svg>`);
  await pg.screenshot({ path: `${dir}${p.v}_${p.n}.png`, omitBackground: true }); } }));
await br.close(); meta.box = B; meta.ds = P.map(p => [p.v, p.n, p.sc]); fs.writeFileSync(`${here}${id}.json`, JSON.stringify(meta)); console.log(id, P.length, 'thẻ');
