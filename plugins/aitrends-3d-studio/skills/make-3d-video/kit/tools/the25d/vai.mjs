// Dàn vai Mẹ dọa tập 4 vẽ bằng khuôn Tiệm Ảnh Thờ: vá lên BẢN SAO của cast_rig.mjs (bản gốc không đổi)
const CHUNG = { eyeScale: 1, pupilScale: 1, noCatchlight: false, cloudyEye: false, deepSocket: false, browW: 2.1, defaultMouth: 'flat', wrinkles: 0, cheekHatch: false, mole: false, glasses: false, stubble: false, collarbone: false, dressSkirt: false, whiteSocks: false, baseHunch: 0, defaultHeadTilt: 0, sleeveType: 'short', bare: true, ears: true, chanTo: 1 };
const be = { ...CHUNG, age: 10, bodyWidth: .86, headScale: 1.16, faceShape: 'round_kid', eyeScale: 1.08, ong: .40, skin: '#dad3c8', skinD: '#a59c92', hair: '#17181c', strand: '#565b63' };
const teo = { ...be, heightScale: .80, hairStyle: 'teo', shirtStyle: 'tee', shirt: '#c7a437', shirtD: '#866b20', co: '#a8862a', pant: '#33507f', pantD: '#1d2f4e' };
export const MD4 = {
  teo: { ...teo, id: 'teo', name: 'Tèo' },
  teo_hon: { ...teo, id: 'teo_hon', name: 'Tèo, hồn dưới ao', skin: '#b4c8d1', skinD: '#7590a0', shirt: '#9c9550', shirtD: '#5f6337', co: '#7f7b42', pant: '#2e4766', pantD: '#1a2b41', hair: '#141a20', deepSocket: true, wet: true, beo: true, defaultHeadTilt: 2 },
  dua_kia: { ...teo, id: 'dua_kia', name: 'Đứa kia (Đèn trong xác Tèo)', hairStyle: 'teo_uot', skin: '#c2d1c8', skinD: '#839890', shirt: '#a39a52', shirtD: '#666134', co: '#86803f', pant: '#2d4368', pantD: '#1a2840', hair: '#0f1114', deepSocket: true, noCatchlight: true, pupilScale: .66, eyeScale: 1.16, wet: true, defaultHeadTilt: -4 },
  den: { ...be, id: 'den', name: 'Đèn, con bà Tư', heightScale: .77, bodyWidth: .80, headScale: 1.16, hairStyle: 'den', ears: false, shirtStyle: 'ao_den', shirt: '#55656b', shirtD: '#333f45', co: '#333f45', pant: '#4a4238', pantD: '#2b2620', ong: .62, skin: '#b9c6c0', skinD: '#788883', deepSocket: true, wet: true, wrinkles: 0, browW: 1.8, defaultHeadTilt: 3 },
  me: { ...CHUNG, id: 'me', name: 'Mẹ', age: 36, heightScale: .96, bodyWidth: .90, headScale: 1, faceShape: 'gaunt_mom', hairStyle: 'grandma_bun', hair: '#17171a', strand: '#4f545b', ears: false, shirtStyle: 'ao_canh', sleeveType: 'three_quarter', shirt: '#8b6446', shirtD: '#563b28', pant: '#2b3242', pantD: '#171b26', ong: .86, skin: '#d8d0c5', skinD: '#a2978c', wrinkles: 1, browW: 1.9, seo: true, defaultHeadTilt: 2 },
  ba_tu: { ...CHUNG, id: 'ba_tu', name: 'Bà Tư', age: 62, heightScale: .88, bodyWidth: .88, headScale: 1.03, baseHunch: .10, faceShape: 'elder_gaunt', hairStyle: 'grandma_bun', hair: '#83888e', strand: '#d3d7da', ears: false, shirtStyle: 'ao_canh', sleeveType: 'long', shirt: '#5f4a5d', shirtD: '#392b38', pant: '#2a2833', pantD: '#15141b', ong: .90, skin: '#d0c9be', skinD: '#979087', wrinkles: 3, cheekHatch: true, browW: 1.6, deepSocket: true, defaultMouth: 'down', defaultHeadTilt: 2.5, non: true },
  bo: { ...CHUNG, id: 'bo', name: 'Bố', age: 40, heightScale: 1.07, bodyWidth: 1.10, headScale: .98, baseHunch: .02, faceShape: 'square_dad', hairStyle: 'dad_part', hair: '#17181b', strand: '#555a60', shirtStyle: 'so_mi', shirt: '#d0d2cb', shirtD: '#8d918a', pant: '#3b4941', pantD: '#222b26', ong: .42, chanTo: 1.12, skin: '#cfc3b4', skinD: '#978a7c', wrinkles: 2, stubble: true, browW: 3.1 },
  ti: { ...be, id: 'ti', name: 'Tí', heightScale: .76, bodyWidth: .95, headScale: 1.18, hairStyle: 'ti', shirtStyle: 'ke', shirt: '#d8d4c7', shirtD: '#9a9588', co: '#97412f', soc: '#97412f', pant: '#566040', pantD: '#333a26', tanNhang: true },
};
MD4.me_bun = { ...MD4.me, id: 'me_bun', name: 'Mẹ, lội ao', ong: .50, bun: true, shirtD: '#49331f', defaultHeadTilt: 0 };
MD4.bo_bun = { ...MD4.bo, id: 'bo_bun', name: 'Bố, lội ao', bun: true };
export const EXPR = { khoc: { open: .62, browRot: 10, browUp: 2, tear: 1, mouth: 'down' }, mem: { open: .95, browRot: 7, browUp: 3, lid: 1.1 } };

export default function va(t, doi0) {
  const doi = (a, b) => { const k = t.split(a).length - 1; if (k !== 1) throw new Error(`MD4: "${a.slice(0, 70)}" có ${k}`); t = t.split(a).join(b); };
  doi('// 2. HÌNH HỌC & SKINNING DÙNG CHUNG', `Object.assign(CHARACTERS, ${JSON.stringify(MD4)});\nlet LUNG = false;\n// 2.`);
  // ---------- mắt: nước mắt, giọt nước
  doi('function eye(x, y, e, C, sx = 1, inner = 1) {', `function eye(x, y, e, C, sx = 1, inner = 1) {
  let s = eyeGoc(x, y, e, C, sx, inner);
  if (e.tear) s += \`<path d="M\${x - 5 * inner * sx},\${y + 8} Q\${x - 8 * inner * sx},\${y + 26} \${x - 6 * inner * sx},\${y + 42} Q\${x - 3 * inner * sx},\${y + 46} \${x - 1 * inner * sx},\${y + 41} Q\${x - 3 * inner * sx},\${y + 24} \${x - 1 * inner * sx},\${y + 8}Z" fill="#dfeaee" fill-opacity=".9" stroke="\${INK}" stroke-width="1"/>\`;
  return s;
}
function eyeGoc(x, y, e, C, sx = 1, inner = 1) {`);
  // ---------- tóc + tai
  doi('  // 5) KHOA\n  else {', `  else if (C.hairStyle === 'teo' || C.hairStyle === 'teo_uot') {
    const uot = C.hairStyle === 'teo_uot';
    if (back) d = \`M\${L + 3},-10 C\${L - 2},-50 \${-w * .7},-80 -2,-74 Q4,-70 10,-75 C\${w * .9},-78 \${R + 1},-46 \${R - 3},-10 Q\${R - 8},14 \${R - 16},26 L\${w * .5},20 L\${w * .3},34 L4,24 L\${-w * .3},35 L\${-w * .52},20 L\${L + 14},26 Q\${L + 6},10 \${L + 3},-10 Z\`;
    else if (side) d = \`M-43,26 C-53,10 -57,-16 -54,-34 C-48,-64 -20,-82 4,-74 Q10,-71 16,-75 C42,-76 54,-56 50,-34 Q44,-18 34,-22 Q16,-36 8,-20 Q4,-6 -2,2 Q-16,0 -20,12 Q-28,26 -43,26 Z\`;
    else { const c = 22 * sy * .35;
      d = \`M\${L + 6},12 C\${L - 3},-8 \${L - 4},-30 \${L + 4},-46 C\${L + 16},-76 \${c - 12},-85 \${c + 10},-73 C\${c + 28},-83 \${R - 4},-70 \${R + 1},-44 C\${R + 4},-26 \${R + 2},-8 \${R - 6},10 Q\${R - 10},-8 \${R - 13},-22 Q\${c + 26},-30 \${c + 18},-50 Q\${c + 2},-26 \${L + 15},-17 Q\${L + 12},-4 \${L + 6},12 Z\`; }
    if (uot && !back) { const c = side ? 18 : 22 * sy * .35 - 8; for (const [a, b, g] of [[-22, 5, 27], [-9, 4, 18], [5, 5, 33], [20, 4, 20]]) extraFront += \`<path d="M\${c + a - b},-30 Q\${c + a - b + 1},\${-30 + g * .6} \${c + a},\${-28 + g} Q\${c + a + b},\${-30 + g * .5} \${c + a + b},-32 Z" fill="\${H}" stroke="\${INK}" stroke-width="1.6"/>\`;
      extraFront += \`<path d="M\${c + 5},8 q-3,6 0,8 q3,-2 0,-8Z M\${c - 22},0 q-3,6 0,8 q3,-2 0,-8Z" fill="#dbe7ea" stroke="\${INK}" stroke-width="1"/>\`; }
    if (C.beo) { const bx = side ? -18 : back ? 14 : -20; extraFront += \`<g transform="translate(\${bx} -62) rotate(-14)"><ellipse cx="0" cy="0" rx="11" ry="6" fill="#4f6a3c" \${S(1.8)}/><path d="M-9,0 L9,0" stroke="\${INK}" stroke-width="1"/><ellipse cx="13" cy="5" rx="7" ry="4" fill="#5d7a46" \${S(1.6)}/><path d="M-4,5 Q-8,18 -5,30 M2,6 Q4,16 1,24" fill="none" stroke="#33462a" stroke-width="1.8"/></g>\`; }
  }
  else if (C.hairStyle === 'ti') {
    if (back) d = \`M\${L + 5},-12 C\${L + 5},-48 \${-w * .86},-68 0,-68 C\${w * .86},-68 \${R - 5},-48 \${R - 5},-12 Q\${R - 9},8 \${R - 14},14 Q0,22 \${L + 14},14 Q\${L + 9},8 \${L + 5},-12 Z\`;
    else if (side) d = \`M-42,10 C-50,-4 -53,-20 -50,-34 C-44,-56 -16,-68 10,-67 C34,-65 45,-50 44,-33 Q28,-40 10,-38 Q2,-26 0,-8 Q-12,-4 -20,8 Z\`;
    else { const c = 22 * sy * .35; d = \`M\${L + 7},2 C\${L + 1},-14 \${L + 1},-30 \${L + 4},-40 C\${L + 12},-64 \${-w * .5 + c},-68 \${c},-68 C\${w * .5 + c},-68 \${R - 12},-64 \${R - 4},-40 C\${R - 1},-30 \${R - 1},-14 \${R - 7},2 Q\${R - 9},-16 \${R - 12},-31 Q\${c},-41 \${L + 12},-31 Q\${L + 9},-16 \${L + 7},2 Z\`; }
    if (!back) extraFront += \`<path d="M-26,-55 L-12,-48 M-22,-46 L-16,-57" stroke="#b9b1a4" stroke-width="2.2" stroke-linecap="round"/>\`;
  }
  else if (C.hairStyle === 'den') {
    if (back) d = \`M\${L},-16 C\${L},-50 \${-w * .9},-71 0,-71 C\${w * .9},-71 \${R},-50 \${R},-16 C\${R + 1},6 \${R - 4},24 \${R - 12},32 L\${w * .55},26 L\${w * .36},38 L\${w * .1},29 L\${-w * .14},39 L\${-w * .38},28 L\${-w * .6},36 L\${L + 10},28 C\${L + 4},20 \${L},6 \${L},-16 Z\`;
    else if (side) d = \`M-42,30 C-56,14 -57,-14 -54,-28 C-50,-56 -22,-72 6,-71 C34,-69 50,-50 48,-18\` + locks(48, -8, -17, [[1, 11], [1, 6], [1.2, 14]], sw) + \` Q-10,4 -10,20 L-18,14 L-24,28 L-32,20 Z\`;
    else { const c = 22 * sy * .38, lx = L + c * .6, rx = R + c * .6;
      d = \`M\${lx + 13},28 L\${lx + 6},20 C\${lx - 3},10 \${lx - 3},-2 \${lx},-18 C\${lx + 1},-50 \${-w * .9 + c},-71 \${c},-71 C\${w * .9 + c},-71 \${rx - 1},-50 \${rx},-18 C\${rx + 3},-2 \${rx + 2},10 \${rx - 5},20 L\${rx - 12},28 Q\${rx - 12},8 \${rx - 16},-16\` + locks(rx - 16, lx + 16, -17, [[.2, 13], [.15, 6], [.22, 16], [.2, 8], [.23, 12]], sw) + \` Q\${lx + 12},8 \${lx + 13},28 Z\`; }
  }
  // 5) KHOA
  else {`);
  doi('  return { extraBack, main: main + extraFront };', `  if (C.ears) { const tai = (x, k = 1) => \`<g transform="translate(\${x} 8) scale(\${k} 1)"><path d="M6,-11 C-4,-16 -10,-6 -8,2 C-7,11 0,15 6,9Z" fill="\${C.skin}" \${S(FW)}/><path d="M2,-5 Q-4,-3 -2,5" fill="none" stroke="\${INK}" stroke-width="1.5"/></g>\`;
    if (side) extraFront += tai(-8); else if (yaw > 100 && yaw < 170) extraBack += tai(-w); else if (back) extraBack += tai(-w - 1) + tai(w + 1, -1); else extraBack += tai(-w - 1) + (yaw < 20 ? tai(w + 1, -1) : ''); }
  return { extraBack, main: main + extraFront };`);
  // tàn nhang của Tí, vệt nước trên da
  doi(`    if (C.mole) s += \`<circle cx="\${mx + 17}"`, `    if (C.tanNhang) s += [-27, -22, -25, 24, 29, 26].map((q, i) => \`<circle cx="\${mx + q}" cy="\${ny + [2, 5, 9][i % 3]}" r="1.3" fill="\${C.skinD}" stroke="none"/>\`).join('');
    if (C.wet) s += \`<path d="M\${mx - 30},\${my - 22} q-2,12 0,20 M\${mx + 30},\${my - 30} q3,10 1,18" fill="none" stroke="#e6f0f0" stroke-width="2" stroke-linecap="round" opacity=".7"/>\`;
    if (C.mole) s += \`<circle cx="\${mx + 17}"`);
  // chếch sau (135), vai lộ tai: má hẹp bo theo chân tóc, có tai và đường hàm (bản cũ cắt tóc ngang như miếng dán)
  doi('  if (bq) {\n    const cw', `  if (bq && C.ears) {
    const x = w - 17, ck = nextId('k'), cp = \`M\${w + 14},-13 C\${x + 12},-15 \${x + 7},-8 \${x + 6},2 L\${x + 4},20 Q\${x + 1},44 \${w * .42},66 L130,74 L130,-13Z\`;
    s += \`<defs><clipPath id="\${ck}"><path d="\${cp}"/></clipPath></defs><g clip-path="url(#\${id})"><path d="\${cp}" fill="\${C.skin}"/><g clip-path="url(#\${ck})"><path d="M\${w - 2},-16 Q\${w - 4},24 \${w * .6},72 L130,74 L130,-16Z" fill="\${C.skinD}"/></g><path d="M\${w + 14},-13 C\${x + 12},-15 \${x + 7},-8 \${x + 6},2 L\${x + 5},10" fill="none" \${S()}/></g>\`;
    s += \`<path d="M\${x + 3},22 Q\${x},42 \${w * .40},57" fill="none" stroke="\${INK}" stroke-width="2" stroke-linecap="round"/><path clip-path="url(#\${ck})" d="\${outline}" fill="none" \${S()}/>\`;
    s += \`<g transform="translate(\${x + 1} 9)"><path d="M6,-12 C-3,-17 -9,-7 -7,2 C-6,11 0,16 6,10Z" fill="\${C.skin}" \${S(FW)}/><path d="M2,-5 Q-3,-3 -1,6" fill="none" stroke="\${INK}" stroke-width="1.5"/></g>\`;
  }
  if (bq) {
    const cw`);
  // ---------- áo
  doi('function shirtDetailsFront(C, scarfSwing = 0, isBack = false) {', `function vet(C) { return (C.wet ? \`<path d="M-90,340 L-90,272 Q-66,286 -52,270 Q-34,256 -18,276 Q2,292 20,268 Q38,252 54,276 Q70,290 90,266 L90,340Z" fill="\${C.shirtD}" opacity=".55"/>\` : '') + (C.bun ? \`<path d="M-90,340 L-90,300 Q-60,310 -44,296 Q-24,290 -10,308 Q12,316 30,298 Q52,290 90,306 L90,340Z" fill="#4a3c2e" opacity=".85"/><circle cx="-30" cy="280" r="5" fill="#4a3c2e"/><circle cx="26" cy="262" r="4" fill="#4a3c2e"/><circle cx="8" cy="284" r="3" fill="#4a3c2e"/>\` : ''); }
function coTron(C, isBack, m) { return isBack ? \`<path d="M-21,94 Q0,104 21,94 Q23,99 21,102 Q0,112 -21,102 Q-23,98 -21,94Z" fill="\${m}" \${S(2.4)}/>\` : \`<path d="M-19,90 Q0,117 19,90Z" fill="\${C.skin}"/><path d="M-20,93 Q0,117 20,93 Q24,98 21,103 Q0,127 -21,103 Q-24,98 -20,93Z" fill="\${m}" \${S(2.4)}/>\`; }
const NEP = '<path d="M-58,152 Q-50,166 -48,184 M58,152 Q50,166 48,184 M-44,306 Q-30,300 -26,290 M44,300 Q34,296 30,286" fill="none" stroke="' + INK + '" stroke-width="1.6" opacity=".5"/>';
function chiTietNgang(C) {
  let s = '';
  if (C.soc) s += [156, 188, 220, 252, 284, 316].map(y => \`<path d="M-60,\${y + 2} L60,\${y}" stroke="\${C.soc}" stroke-width="8.5"/>\`).join('');
  if (C.shirtStyle === 'ao_canh') s += \`<path d="M-4,262 L22,261 L21,296 L-3,298Z" fill="\${C.shirtD}" opacity=".5" stroke="\${INK}" stroke-width="1.6"/>\`;
  if (C.shirtStyle === 'ao_den') s += \`<path d="M-22,212 L2,208 L4,232 L-20,236Z" fill="#6b6a55" stroke="\${INK}" stroke-width="1.6" stroke-dasharray="4 3"/>\`;
  return s + vet(C);
}
function shirtDetailsFront(C, scarfSwing = 0, isBack = false) {
  if (C.shirtStyle === 'tee') return NEP + vet(C) + coTron(C, isBack, C.co);
  if (C.shirtStyle === 'ke') return [156, 188, 220, 252, 284, 316].map(y => \`<path d="M-90,\${y} Q0,\${y + 5} 90,\${y}" fill="none" stroke="\${C.soc}" stroke-width="8.5"/>\`).join('') + NEP + coTron(C, isBack, C.co);
  if (C.shirtStyle === 'ao_canh') return NEP + (isBack ? '' : \`<path d="M0,112 L0,334" stroke="\${INK}" stroke-width="\${IN}"/>\` + [134, 170, 206, 242, 278, 314].map(y => \`<circle cx="5" cy="\${y}" r="2.3" fill="#c9bfb0" stroke="\${INK}" stroke-width="1"/>\`).join('') + \`<path d="M-46,256 L-16,256 L-17,296 L-45,296Z M16,256 L46,256 L45,296 L17,296Z" fill="\${C.shirtD}" opacity=".5" stroke="\${INK}" stroke-width="1.6"/>\`) + vet(C) + coTron(C, isBack, C.shirt);
  if (C.shirtStyle === 'so_mi') return NEP + vet(C) + (isBack ? \`<path d="M-31,93 Q0,104 31,93 Q34,100 29,106 Q0,117 -29,106 Q-34,100 -31,93Z" fill="\${C.shirt}" \${S(2.6)}/>\` : \`<path d="M0,128 L0,334" stroke="\${INK}" stroke-width="\${IN}"/>\` + [150, 190, 230, 270, 310].map(y => \`<circle cx="5" cy="\${y}" r="2.2" fill="#9a9c98" stroke="\${INK}" stroke-width="1"/>\`).join('') + \`<path d="M-15,92 L0,130 L15,92Z" fill="\${C.skin}" \${S(2)}/><path d="M-15,90 L-33,102 L-24,128 L0,130Z M15,90 L33,102 L24,128 L0,130Z" fill="\${C.shirt}" \${S(2.6)}/>\`);
  if (C.shirtStyle === 'ao_den') return NEP + (isBack ? '' : \`<path d="M0,114 L0,334" stroke="\${INK}" stroke-width="\${IN}"/>\` + [206, 250, 294].map(y => \`<circle cx="5" cy="\${y}" r="2.4" fill="#2a2a28"/>\`).join('')) + \`<path d="M\${isBack ? -10 : -50},\${isBack ? 180 : 218} l26,-3 l3,27 l-27,3Z" fill="#6b6a55" stroke="\${INK}" stroke-width="1.8"/><path d="M\${isBack ? -13 : -53},\${isBack ? 184 : 222} l5,0 M\${isBack ? 14 : -26},\${isBack ? 192 : 230} l6,-1 M\${isBack ? -2 : -42},\${isBack ? 206 : 244} l0,-5" stroke="#c9c6b4" stroke-width="1.6"/><path d="M34,334 L38,314 L44,334Z M-30,334 L-27,322 L-22,334Z" fill="#1d2124" opacity=".8"/>\` + vet(C) + coTron(C, isBack, C.co)
    + (isBack ? '' : \`<path d="M-17,100 Q-10,142 0,158 Q10,142 17,100" fill="none" stroke="#2a211a" stroke-width="2.4"/><circle cx="0" cy="166" r="9.5" fill="#8a6f35" \${S(2.2)}/><rect x="-3" y="163" width="6" height="6" fill="#23201a" stroke="\${INK}" stroke-width="1"/><circle cx="-1" cy="176" r="6.5" fill="#75602f" \${S(1.8)}/><rect x="-3" y="174" width="4" height="4" fill="#23201a"/>\`);`);
  doi('  s += shirtDetailsFront(C, P.scarfSwing ?? 0, isBack) + `</g>`;', '  s += `<defs><clipPath id="${id}ct"><path d="${shirt}"/><rect x="-40" y="60" width="80" height="62"/></clipPath></defs><g clip-path="url(#${id}ct)">${shirtDetailsFront(C, P.scarfSwing ?? 0, isBack)}</g><path d="${shirt.replace(/^M-14,94/, "M-14,94")}" fill="none" ${S()}/></g>`;');
  doi("  s += `</g>` + arm(true);\n  s += `<g transform=\"${mstr(MH)}\"><g transform=\"translate(20 10)\">", "  s += `<g clip-path=\"url(#${id})\">${chiTietNgang(C)}</g><path d=\"${shirt}\" fill=\"none\" ${S()}/></g>` + arm(true);\n  s += `<g transform=\"${mstr(MH)}\"><g transform=\"translate(20 10)\">");
  // ---------- chân trần, quần đùi / quần xắn, bùn, sẹo bỏng
  doi('function renderFrontOrBack(C, P, isBack) {', 'function renderFrontOrBack(C, P, isBack) {\n  LUNG = isBack;'); doi('function renderQuarter(C, P, isBackQ) {', 'function renderQuarter(C, P, isBackQ) {\n  LUNG = false;');
  doi('function drawLegLimb(hipW, knee, ankle, bw, C) {', `function drawLegLimb(hipW, knee, ankle, bw, C) {
  if (C.ong) {
    const l1 = Math.hypot(knee[0] - hipW[0], knee[1] - hipW[1]), l2 = Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]), k = bw * C.chanTo;
    const c = skinChain(hipW, knee, ankle, [[0, 20 * k], [l1 * .6, 17 * k], [l1, 13.2 * k], [l1 + l2 * .3, 13.4 * k], [l1 + l2 * .75, 9.5 * k], [l1 + l2, 8.6 * k]]);
    let o = limb7(c.pts, c.hw, C.skin, C.skinD, 3);
    if (C.bun) { const a = lerp2(knee, ankle, .30), m = lerp2(a, ankle, .5), q = skinChain(a, m, ankle, [[0, 13.6 * k], [l2 * .35, 11 * k], [l2 * .7, 9.4 * k]]); o += limb7(q.pts, q.hw, '#4a3c2e', '#2d241b', 3) + \`<path d="M\${a[0] - 13 * k},\${a[1] + 2} q4,-12 8,-1 q5,-16 9,0 q5,-9 9,1" fill="#4a3c2e"/>\`; }
    const ben = LUNG ? hipW[0] < 0 : hipW[0] > 0 || bw < C.bodyWidth * .99;
    if (C.seo && ben && !C.bun) { const a = lerp2(knee, ankle, .80); o += \`<path d="M\${a[0] - 6},\${a[1] + 1} q5,-8 11,-3 q5,8 1,18 q-6,7 -11,1 q-5,-8 -1,-16Z" fill="#9a5a4c" stroke="#5d2f28" stroke-width="1.4"/><path d="M\${a[0] - 3},\${a[1] + 6} q4,-3 7,0 M\${a[0] - 4},\${a[1] + 12} q5,-2 8,1" fill="none" stroke="#c48a78" stroke-width="1.5"/>\`; }
    const f = C.ong * (l1 + l2), trong = f <= l1 * .98, e2 = trong ? lerp2(hipW, knee, f / l1) : lerp2(knee, ankle, (f - l1) / l2), m = trong ? lerp2(hipW, e2, .5) : knee, g = C.ong < .7 ? 1 : .92, we = (trong ? 26.5 : C.ong < .7 ? 19 : 15.5) * bw * (trong ? C.chanTo : 1);
    const a1 = Math.hypot(m[0] - hipW[0], m[1] - hipW[1]), a2 = Math.hypot(e2[0] - m[0], e2[1] - m[1]), q = skinChain(hipW, m, e2, [[0, 27 * bw], [a1 * .6, (trong ? 27 : 24.5) * bw * g], [a1, (trong ? 26.5 : 20.5) * bw * g], [a1 + a2, we]]);
    const n = unit([-(e2[1] - m[1]), e2[0] - m[0]]);
    return o + limb7(q.pts, q.hw, C.pant, C.pantD, 0) + \`<path d="M\${add(e2, n, we)} Q\${e2[0]},\${e2[1] + 4} \${add(e2, n, -we)}" fill="none" \${S(3.4)}/>\` + (C.bun ? \`<path d="M\${add(e2, n, we * .9)[0]},\${e2[1] - 3} Q\${e2[0]},\${e2[1] - 16} \${add(e2, n, -we * .9)[0]},\${e2[1] - 3}Z" fill="#4a3c2e" opacity=".8"/>\` : '');
  }`);
  // bàn chân trần: vạch ngón
  doi('const SHOE_SIDE =', `const TRAN = new Set(Object.values(CHARACTERS).filter(c => c.bare).map(c => c.shoe));
const ngon = (col, d) => TRAN.has(col) ? \`<path d="\${d}" fill="none" stroke="\${INK}" stroke-width="1.5" stroke-linecap="round"/>\` : '';
const SHOE_SIDE =`);
  for (const [a, d] of [['const shoeFront =', 'M8,27 L9,21 M13,28 L13.5,22 M18,27 L18,22'], ['const shoeQ =', 'M11,25 L11,20 M15.5,25.5 L15.5,20.5 M19.5,24.5 L19,20'], ['const shoeSide =', 'M48,679 L47,672 M55,679 L54,672 M62,678 L61,671']]) {
    const i = t.indexOf(a), j = t.indexOf('</g>`;', i); t = t.slice(0, j) + '${ngon(col, "' + d + '")}' + t.slice(j); }
  return t;
}
for (const c of Object.values(MD4)) c.shoe ??= c.bun ? '#54463a' : c.skin;
