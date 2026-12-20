// tools/bao_app.mjs (7.0.0): tells the editing app "Bàn dựng" what the plugin is working on, so the user can watch (low quality) and comment at the same time.
//   node tools/bao_app.mjs dang --project P --canh s004,s007 --viec "sửa góc máy" [--lo k01]     before editing a shot file (one record per --lo)
//   node tools/bao_app.mjs xong --project P [--lo k01]                                           the batch is finished
//   node tools/bao_app.mjs hoi  --project P --canh s052 --vi "vì sao hỏng" --cach "cách 1" --cach "cách 2" [--cau "câu lời"] [--anh build/stills_k01/s052_1.jpg]   rule C5: only when the replacement changes the story; add --lo, questions are answered per batch
//   node tools/bao_app.mjs doc  --project P                                                       comments the user sent that are not handled yet
// render.mjs calls luotDung() by itself: every still, sheet, gif, QC and video run writes build/ban_dung/truc_tiep/<pid>.json and one small picture per shot.
// Files (all optional, the app only reads them; a failure here never stops a render):
//   build/ban_dung/dang_sua.json          { "<lo>": { lo, canh:[ids], viec, luc, het } }
//   build/ban_dung/truc_tiep/<pid>.json   { pid, kieu, lo, canh:[ids], dangVe, anh:[{canh,t,tep,luc}], batDau, capNhat, het, ketQua }
//   build/ban_dung/truc_tiep/<canh>.jpg   480 px wide, the newest picture of that shot
//   story/gop_y.json                      a C5 question is one item with tt 'hoi', tu 'claude', cach [2 ways]
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RONG = 480, gio = () => new Date().toISOString();
const docJson = (f, md) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { return md; } };
const ngu = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
// write to a temp file, then rename: the app never reads half a file (Windows may hold the target for a moment, so retry)
function ghi(f, s) { fs.mkdirSync(path.dirname(f), { recursive: true }); const t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, s);
  for (let i = 0; ; i++) { try { fs.renameSync(t, f); return; } catch (e) { if (i > 20) { fs.rmSync(t, { force: true }); throw e; } ngu(30); } } }
// same lock as the app (O_EXCL <file>.lock, stale after 2 minutes)
function coKhoa(f, viec) { const k = f + '.lock', t0 = Date.now(); fs.mkdirSync(path.dirname(f), { recursive: true });
  for (;;) { try { fs.closeSync(fs.openSync(k, 'wx')); break; } catch (e) { if (e.code !== 'EEXIST' && e.code !== 'EPERM') throw e;
    let m = 0; try { m = fs.statSync(k).mtimeMs; } catch {} if (m && Date.now() - m > 120000) { fs.rmSync(k, { force: true }); continue; } if (Date.now() - t0 > 8000) throw new Error('file is locked: ' + path.basename(f)); ngu(60); } }
  try { return viec(); } finally { fs.rmSync(k, { force: true }); } }

// called by render.mjs. Returns { ve(shot), anh(shot, t, buffer), het(line) }; every method swallows its own errors.
export function luotDung(project, { kieu, lo = null, canh = [] }) {
  const thu = path.join(project, 'build', 'ban_dung', 'truc_tiep'), tep = path.join(thu, `${process.pid}.json`);
  const D = { pid: process.pid, kieu, lo, canh, dangVe: null, anh: [], batDau: Date.now(), capNhat: Date.now(), het: null, ketQua: null };
  const an = (f) => (...x) => { try { return f(...x); } catch {} };
  const luu = an(() => { D.capNhat = Date.now(); ghi(tep, JSON.stringify(D)); }), dangNen = new Set(), sau = new Map(), cho = [];
  an(() => { for (const f of fs.existsSync(thu) ? fs.readdirSync(thu) : []) if (/^\d+\.json$/.test(f) && Date.now() - fs.statSync(path.join(thu, f)).mtimeMs > 864e5) fs.rmSync(path.join(thu, f), { force: true }); })();
  luu(); let lanVe = 0;
  const nen = an((id, t, img) => {   // one ffmpeg per picture, never two for the same shot: a newer picture waits and replaces an older waiting one
    if (!id) return; if (dangNen.has(id) || dangNen.size > 3) { sau.set(id, [t, img]); return; } dangNen.add(id); const ten = String(id).replace(/[^\w-]/g, '_') + '.jpg', tam = path.join(thu, `_${process.pid}_${ten}`);
    const c = spawn('ffmpeg', ['-y', '-v', 'error', '-i', 'pipe:0', '-frames:v', '1', '-vf', `scale=${RONG}:-2`, '-q:v', '6', '-f', 'image2', '-update', '1', tam], { stdio: ['pipe', 'ignore', 'ignore'], windowsHide: true });
    c.stdin.on('error', () => {}); cho.push(new Promise(ok => { const tiep = () => { dangNen.delete(id); const k = sau.keys().next().value; if (k !== undefined) { const v = sau.get(k); sau.delete(k); nen(k, ...v); } ok(); };
      const xong = an((ma) => { if (ma === 0) { fs.renameSync(tam, path.join(thu, ten)); D.anh = D.anh.filter(a => a.canh !== id).concat({ canh: id, t: +(+t).toFixed(2), tep: `build/ban_dung/truc_tiep/${ten}`, luc: Date.now() }).slice(-60); luu(); } else fs.rmSync(tam, { force: true }); });
      c.on('error', tiep); c.on('close', (ma) => { xong(ma); tiep(); }); }));
    c.stdin.end(img); });
  return {
    ve: an((id) => { if (id === D.dangVe) return; D.dangVe = id; if (Date.now() - lanVe > 500) { lanVe = Date.now(); luu(); } }),
    anh: nen,
    het: async (dong) => { try { const cuoi = Date.now() + 5000; for (let n = -1; n !== cho.length && Date.now() < cuoi;) { n = cho.length; await Promise.race([Promise.all(cho), new Promise(r => setTimeout(r, 5000).unref())]); } } catch {} D.het = Date.now(); D.dangVe = null; D.ketQua = String(dong || '').slice(0, 400); luu(); },
  };
}

// ---------- command line ----------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [lenh, ...a] = process.argv.slice(2), o = {}, cach = [];
  for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2), v = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; if (k === 'cach') cach.push(v); else o[k] = v; }
  const ra = (s, ma = 0) => { console.log('RESULT ' + s); process.exit(ma); };
  const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  if (typeof o.project !== 'string') ra('fail usage: node tools/bao_app.mjs dang|xong|hoi|doc --project P …', 1);
  const P = fs.existsSync(path.resolve(o.project)) ? path.resolve(o.project) : path.join(ROOT, 'projects', o.project);
  const sj = docJson(path.join(P, 'story', 'shots.json'), null); if (!sj) ra('fail no story/shots.json in ' + P, 1);
  const canh = typeof o.canh === 'string' ? o.canh.split(',').map(x => x.trim()).filter(Boolean) : [], la = canh.filter(id => !sj.shots.some(s => s.id === id));
  if (la.length) ra(`fail no such shot: ${la.join(',')}`, 1);
  const lo = typeof o.lo === 'string' ? o.lo : 'chinh', fd = path.join(P, 'build', 'ban_dung', 'dang_sua.json'), fg = path.join(P, 'story', 'gop_y.json');
  const choXuLy = () => docJson(fg, { ds: [] }).ds.filter(g => g.gui && (g.tt === 'moi' || g.tt === 'molai'));
  const nhac = () => { const n = choXuLy(); return n.length ? `; ${n.length} user comment(s) waiting: ${n.slice(0, 6).map(g => `#${g.so} ${g.canh || 'film'}`).join(', ')} (read: bao_app.mjs doc)` : ''; };
  if (lenh === 'dang') { if (!canh.length || typeof o.viec !== 'string') ra('fail dang needs --canh and --viec', 1);
    coKhoa(fd, () => { const d = docJson(fd, {}); d[lo] = { lo, canh, viec: o.viec.slice(0, 200), luc: Date.now(), het: null }; ghi(fd, JSON.stringify(d, null, 1)); }); ra(`ok editing ${canh.join(',')}${nhac()}`); }
  if (lenh === 'xong') { let co = false; coKhoa(fd, () => { const d = docJson(fd, {}); if (d[lo]) { co = true; d[lo].het = Date.now(); ghi(fd, JSON.stringify(d, null, 1)); } }); ra(co ? `ok ${lo} finished${nhac()}` : `fail no open record "${lo}"`, co ? 0 : 1); }
  if (lenh === 'doc') { const n = choXuLy(); for (const g of n) { console.log(`#${g.so} ${g.canh || 'film'} ${g.t}s [${g.tt}]: ${g.noi}${g.anh ? '  image: ' + g.anh : ''}`); for (const l of g.tl || []) console.log(`   ${l.ai === 'claude' ? 'Claude' : 'User'}: ${l.noi}`); } ra(`ok ${n.length} comment(s)`); }
  if (lenh === 'hoi') {
    if (canh.length !== 1 || typeof o.vi !== 'string' || cach.filter(x => typeof x === 'string').length !== 2) ra('fail hoi needs one --canh, --vi "why" and exactly two --cach "way" (C5)', 1);
    const s = sj.shots.find(x => x.id === canh[0]), cau = typeof o.cau === 'string' ? o.cau : s.line || '', anh = typeof o.anh === 'string' ? path.resolve(P, o.anh) : null; if (anh && !fs.existsSync(anh)) ra('fail image not found: ' + o.anh, 1);
    const so = coKhoa(fg, () => { const d = docJson(fg, null) || (fs.existsSync(fg) ? ra('fail story/gop_y.json is unreadable, not touched', 1) : { so: 0, ds: [] });
      const cu = d.ds.find(g => g.tu === 'claude' && g.canh === s.id && g.tt === 'hoi'); if (cu) return -cu.so;
      const g = { so: ++d.so, tu: 'claude', luat: 'C5', lo, canh: s.id, t: +((s.start + s.end) / 2).toFixed(2), noi: `Cảnh này chưa dựng được.${cau ? ` Lời: "${cau}".` : ''} Vì sao: ${o.vi}`.slice(0, 2000), cach, vung: null, tt: 'hoi', gui: gio(), luc: gio(), tl: [{ ai: 'claude', noi: `Bạn chọn giúp: (1) ${cach[0]}; (2) ${cach[1]}`, luc: gio() }] };
      if (anh) { const r = `story/gop_y_anh/${g.so}${path.extname(anh).toLowerCase()}`; fs.mkdirSync(path.join(P, 'story', 'gop_y_anh'), { recursive: true }); fs.copyFileSync(anh, path.join(P, r)); g.anh = r; }
      d.ds.push(g); ghi(fg, JSON.stringify(d, null, 1)); return g.so; });
    ra(so < 0 ? `ok ${s.id} is already asked as #${-so}` : `ok asked the user #${so} about ${s.id}`); }
  ra('fail command: dang | xong | hoi | doc', 1);
}
