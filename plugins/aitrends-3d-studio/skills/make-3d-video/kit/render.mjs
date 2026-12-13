// render.mjs — deterministic frame renderer (headless Chromium + Three.js -> ffmpeg), parallel workers.
//   node render.mjs --project projects/my-video                      full video  -> build/video_silent.mp4
//   node render.mjs --project P --from 30 --to 45 --scale 0.5         preview a range
//   node render.mjs --project P --sheet                               one still per shot -> build/sheets/*.png
//   node render.mjs --project P --stills 3.5,12,40 [--stills-dir NAME] stills at times -> build/stills (or build/stills_NAME, safe for parallel agents)
//   node render.mjs --project P --styles cinematic,ink,toon,golden,neon,noir --at 3.5,12,40   style comparison grid
//   node render.mjs --project P --bench                               time this machine (GPU or CPU) and estimate the full render
// --legacy renders with the 0.2.x look (before/after comparisons).
//   node render.mjs --project P --turn360 TEO,MOM_QUE                4.9 12-view 360° set + 3 face close-ups per role -> P/build/turn360/<ROLE>/
//   node render.mjs --project P --gif [id,id]                         1.0.2 a small looping GIF per shot (build/gifs) to check motion
//   node render.mjs --catalog [id,id]                                  1.0.5 one still per ready-made set -> examples/catalog/build/sheets
//   node render.mjs --project P --qc [--every 0.5]                   1.0.2 motion QC: clipping, hidden faces, camera in walls, sliding feet, snapping joints
//   node render.mjs --project P --sheet --changed                    2.2 only the shots whose scene files changed since the last sheet -> build/sheets/sheet_changed.png
//   node render.mjs --project P --sheet --only s004,s007             2.2 only these shots (also with --qc and --gif) -> build/sheets/sheet_only.png
// Every run ends with ONE line that starts with 'RESULT ' (ok|fail, what was written, problems): wait for it, don't read the progress.
// Options: --workers N  --scale K  --fps N  --style ID  --quality draft|standard|high|max  --debug  --format png|jpeg  --crf N  --preset X
//          --no-gate "reason" (5.6.0: every rendered video passes tools/gate.py: a frozen shot fails the render)
//          --gl auto|gpu|swiftshader  --angle d3d11|gl|vulkan|metal  --encoder auto|x264|nvenc  --out FILE  --chrome PATH
// Quality (config.json "quality", default high): draft = no anti-aliasing, fast encode; standard = FXAA, CRF 18;
// high = 4x MSAA, CRF 14 slow x264; max = 4x MSAA + 1.5x supersampling, PNG capture, CRF 10 (~2.5x slower than high). Output is H.264 High, yuv420p,
// BT.709, GOP = fps/2 — the settings YouTube recommends for uploads (pair with config fps 60 for 1080p60).
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = {}; { const a = process.argv.slice(2); for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) { const k = a[i].slice(2); const v = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true; args[k] = v; } } }
// 1.0.5: --catalog renders one still per ready-made set (engine/catalog.json) into examples/catalog/build/sheets
if (args.catalog) { const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine', 'catalog.json'), 'utf8')); const only = typeof args.catalog === 'string' ? new Set(args.catalog.split(',')) : null;
  const sets = C.sets; args.project = path.join(ROOT, 'examples', 'catalog'); args.sheet = true; args.only = only;   // shots.json always lists every set; --catalog id,id renders only those and keeps the other stills
  fs.writeFileSync(path.join(args.project, 'story', 'shots.json'), JSON.stringify({ title: 'catalog', duration: sets.length * 2, shots: sets.map((e, i) => ({ id: e.id, start: i * 2, end: i * 2 + 2, line: '', camera: 'manual' })) }, null, 1));
  const cf = path.join(args.project, 'config.json'), cfg = JSON.parse(fs.readFileSync(cf, 'utf8')); cfg.duration = sets.length * 2; fs.writeFileSync(cf, JSON.stringify(cfg, null, 1)); }
// 2.2: --roles renders one still per role in the project's scenes/roles_new.js (tools/roles_preview_shot.js) -> build/sheets/roles.png
let ROLES_SRC = null;
if (args.roles && args.project) { ROLES_SRC = path.resolve(args.project); const rn = path.join(ROLES_SRC, 'scenes', 'roles_new.js');
  if (!fs.existsSync(rn)) { console.log('RESULT fail this project has no scenes/roles_new.js'); process.exit(1); }
  const ids = [...fs.readFileSync(rn, 'utf8').matchAll(/^export const (\w+)/gm)].map(m => m[1]);
  const pv = path.join(ROLES_SRC, 'build', 'roles_preview'); fs.rmSync(pv, { recursive: true, force: true });
  fs.mkdirSync(path.join(pv, 'scenes', 'shots'), { recursive: true }); fs.mkdirSync(path.join(pv, 'story'), { recursive: true });
  fs.copyFileSync(rn, path.join(pv, 'scenes', 'shots', '_roles_new.js'));
  fs.copyFileSync(path.join(ROOT, 'tools', 'roles_preview_shot.js'), path.join(pv, 'scenes', 'shots', 'roles.js'));
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', 'catalog', 'config.json'), 'utf8'));
  Object.assign(cfg, { title: 'new roles', duration: ids.length * 2, style: 'cine' }); fs.writeFileSync(path.join(pv, 'config.json'), JSON.stringify(cfg, null, 1));
  fs.writeFileSync(path.join(pv, 'story', 'shots.json'), JSON.stringify({ title: 'roles', duration: ids.length * 2, shots: ids.map((id, i) => ({ id, start: i * 2, end: i * 2 + 2, line: '', camera: 'manual' })) }, null, 1));
  args.project = pv; args.sheet = true; }
// 4.9: --turn360 ROLE,ROLE renders the 12-view 360° set per role (tools/turn360_shot.js, plain background, veTay + Miko face), then
// tools/turn360_sheet.py cuts it into <project>/build/turn360/<ROLE>/*.png + <ROLE>_360.jpg. Roles: the project's roles_new.js, else the roster.
let TURN_SRC = null, TURN_IDS = null;
if (args.turn360 && args.project) { TURN_SRC = path.resolve(args.project); TURN_IDS = String(args.turn360).split(',').map(x => x.trim()).filter(Boolean);
  if (!TURN_IDS.length) { console.log('RESULT fail --turn360 needs role names, e.g. --turn360 TEO,MOM_QUE'); process.exit(1); }
  const pv = path.join(TURN_SRC, 'build', 'turn360_render'); fs.rmSync(pv, { recursive: true, force: true });
  fs.mkdirSync(path.join(pv, 'scenes', 'shots'), { recursive: true }); fs.mkdirSync(path.join(pv, 'story'), { recursive: true });
  const rn = path.join(TURN_SRC, 'scenes', 'roles_new.js'); fs.writeFileSync(path.join(pv, 'scenes', 'shots', '_roles_new.js'), fs.existsSync(rn) ? fs.readFileSync(rn) : 'export {};\n');
  fs.writeFileSync(path.join(pv, 'scenes', 'shots', '_list.js'), `export const ROLES360 = ${JSON.stringify(TURN_IDS)};\n`);
  fs.copyFileSync(path.join(ROOT, 'tools', 'turn360_shot.js'), path.join(pv, 'scenes', 'shots', 'turn.js'));
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', 'catalog', 'config.json'), 'utf8'));
  Object.assign(cfg, { title: '360', duration: TURN_IDS.length * 15, style: args.style || 'veTay', fadeIn: 0, fadeOut: 0 }); fs.writeFileSync(path.join(pv, 'config.json'), JSON.stringify(cfg, null, 1));
  fs.writeFileSync(path.join(pv, 'story', 'shots.json'), JSON.stringify({ title: '360', duration: TURN_IDS.length * 15, shots: TURN_IDS.map((id, i) => ({ id: 'r_' + id, start: i * 15, end: i * 15 + 15, line: '', camera: 'manual' })) }, null, 1));
  args.project = pv; args.stills = TURN_IDS.flatMap((_, r) => Array.from({ length: 15 }, (_, i) => (r * 15 + i + (i === 11 ? 0.1 : 0.5)).toFixed(2))).join(','); args['stills-dir'] = 'turn360'; }
// 5.1.0: --poses [id,id] renders the low-pose sheet of the 2D people (tools/pose_sheet_shot.js) -> <project>/build/pose_sheet/build/sheets
if (args.poses && args.project) { const pv = path.join(path.resolve(args.project), 'build', 'pose_sheet'); fs.rmSync(pv, { recursive: true, force: true });
  fs.mkdirSync(path.join(pv, 'scenes', 'shots'), { recursive: true }); fs.mkdirSync(path.join(pv, 'story'), { recursive: true });
  const src = fs.readFileSync(path.join(ROOT, 'tools', 'pose_sheet_shot.js'), 'utf8'); fs.writeFileSync(path.join(pv, 'scenes', 'shots', 'poses.js'), src);
  const all = ['xomVo', 'voRau', 'crouch', 'hug', 'sit', 'sitKid', 'sitHi', 'sitBed', 'bet', 'xep', 'quy', 'quySad', 'lie', 'thang', 'lieMe', 'khoanh', 'khoanhMe', 'om'];
  const ids = args.poses === true ? all : String(args.poses).split(',').filter(i => all.includes(i)); if (!ids.length) { console.log('RESULT fail --poses knows: ' + all.join(',')); process.exit(1); }
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', 'catalog', 'config.json'), 'utf8')); Object.assign(cfg, { title: 'pose sheet', duration: ids.length * 2, style: 'veTay' }); fs.writeFileSync(path.join(pv, 'config.json'), JSON.stringify(cfg, null, 1));
  fs.writeFileSync(path.join(pv, 'story', 'shots.json'), JSON.stringify({ title: 'poses', duration: ids.length * 2, shots: ids.map((id, i) => ({ id, start: i * 2, end: i * 2 + 2, line: '', camera: 'manual' })) }, null, 1));
  args.project = pv; if (!args.qc) args.sheet = true; }
// 5.4.0: --khung [ten,ten] renders the approved frames of the hard poses in real sets (tools/khung_mau_shot.js) -> <project>/build/khung_mau/build/sheets
if (args.khung && args.project) { const pv = path.join(path.resolve(args.project), 'build', 'khung_mau'); fs.rmSync(pv, { recursive: true, force: true });
  fs.mkdirSync(path.join(pv, 'scenes', 'shots'), { recursive: true }); fs.mkdirSync(path.join(pv, 'story'), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'tools', 'khung_mau_shot.js'), path.join(pv, 'scenes', 'shots', 'khung.js'));
  const all = ['namNgua', 'namNghieng', 'chamNguoiNam', 'bet', 'xom', 'voRau', 'boGoi', 'xepBang', 'ngoiGhe', 'quy', 'guc', 'om', 'be'], sai = ['saiSauLung', 'saiTrenCao', 'saiOmBang'], ids = args.khung === true ? all : String(args.khung).split(',').filter(i => all.includes(i) || sai.includes(i)); if (!ids.length) { console.log('RESULT fail --khung knows: ' + all.join(',')); process.exit(1); }
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', 'catalog', 'config.json'), 'utf8')); Object.assign(cfg, { title: 'khung mau', duration: ids.length * 2, style: 'veTay', fadeIn: 0, fadeOut: 0 }); fs.writeFileSync(path.join(pv, 'config.json'), JSON.stringify(cfg, null, 1));
  fs.writeFileSync(path.join(pv, 'story', 'shots.json'), JSON.stringify({ title: 'khung mau', duration: ids.length * 2, shots: ids.map((id, i) => ({ id, start: i * 2, end: i * 2 + 2, line: '', camera: 'manual' })) }, null, 1));
  args.project = pv; if (!args.qc) args.sheet = true; }
// 5.5.0: --dong-tac [ten,ten] films the way into the approved frames and out of them (tools/dong_tac_shot.js, 5.5 s each) -> <project>/build/dong_tac/build/video_silent.mp4 (with --qc: only the check)
if (args['dong-tac'] && args.project) { const pv = path.join(path.resolve(args.project), 'build', 'dong_tac'); fs.rmSync(pv, { recursive: true, force: true });
  fs.mkdirSync(path.join(pv, 'scenes', 'shots'), { recursive: true }); fs.mkdirSync(path.join(pv, 'story'), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'tools', 'dong_tac_shot.js'), path.join(pv, 'scenes', 'shots', 'dt.js'));
  const all = ['xom', 'voRau', 'ngoiGhe', 'quy', 'xepBang', 'bet', 'boGoi'], ids = args['dong-tac'] === true ? all : String(args['dong-tac']).split(',').filter(i => all.includes(i)); if (!ids.length) { console.log('RESULT fail --dong-tac knows: ' + all.join(',')); process.exit(1); }
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', 'catalog', 'config.json'), 'utf8')); Object.assign(cfg, { title: 'dong tac', duration: ids.length * 5.5, fps: 60, style: 'veTay', fadeIn: 0, fadeOut: 0 }); fs.writeFileSync(path.join(pv, 'config.json'), JSON.stringify(cfg, null, 1));
  fs.writeFileSync(path.join(pv, 'story', 'shots.json'), JSON.stringify({ title: 'dong tac', duration: ids.length * 5.5, shots: ids.map((id, i) => ({ id: 'dt_' + id, start: i * 5.5, end: i * 5.5 + 5.5, line: '', camera: 'manual' })) }, null, 1));
  args.project = pv; }
// 3.4.0: --ages renders the age design sheet (tools/age_sheet_shot.js) for the three body ages -> <project>/build/ages_preview/build/sheets
if (args.ages && args.project) { const pv = path.join(path.resolve(args.project), 'build', 'ages_preview'); fs.rmSync(pv, { recursive: true, force: true });
  fs.mkdirSync(path.join(pv, 'scenes', 'shots'), { recursive: true }); fs.mkdirSync(path.join(pv, 'story'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'tools', 'age_sheet_shot.js'), path.join(pv, 'scenes', 'shots', 'ages.js'));
  const ids = ['ages_stand', 'ages_reach', 'ages_head', 'ages_floor', 'ages_crouch'];
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'examples', 'catalog', 'config.json'), 'utf8')); Object.assign(cfg, { title: 'age sheet', duration: ids.length * 2, style: 'cine' }); fs.writeFileSync(path.join(pv, 'config.json'), JSON.stringify(cfg, null, 1));
  fs.writeFileSync(path.join(pv, 'story', 'shots.json'), JSON.stringify({ title: 'ages', duration: ids.length * 2, shots: ids.map((id, i) => ({ id, start: i * 2, end: i * 2 + 2, line: '', camera: 'manual' })) }, null, 1));
  args.project = pv; args.sheet = true; }
if (!args.project) { console.error('usage: node render.mjs --project projects/<name> [options]'); process.exit(1); }
// 4.7.0: --project accepts a slug (me-doa-2) or a path (projects/me-doa-2); me-doa-2 agents lost minutes to the mismatch
if (typeof args.project === 'string' && !fs.existsSync(path.resolve(args.project)) && fs.existsSync(path.join(ROOT, 'projects', args.project))) args.project = path.join(ROOT, 'projects', args.project);
const PROJECT = path.resolve(args.project);
const BUILD = path.join(PROJECT, 'build'); fs.mkdirSync(BUILD, { recursive: true });
// 2.2: --only id,id and --changed limit --sheet / --qc / --gif to some shots, so a fix is checked on a small sheet instead of all of them.
// --changed: the shots whose files under scenes/shots changed since the last sheet (build/sheets/.stamp); a change in scenes/sets,
// scenes/cast.js or story/shots.json means every shot.
const STAMP = path.join(BUILD, 'sheets', '.stamp');
// 4.1.0: build/.qc_stamp is written when a motion QC run ends with 0 red; --changed-qc checks only the shots changed since then
// (a change in _kit.js, props, sets, cast or shots.json = every shot), and a full render skips its own QC when nothing changed.
const QC_STAMP = path.join(BUILD, '.qc_stamp');
function changedShots(stamp = STAMP) {
  const since = fs.existsSync(stamp) ? fs.statSync(stamp).mtimeMs : 0; if (!since) return null;
  const files = listScenes(path.join(PROJECT, 'scenes'), '').map(f => path.join(PROJECT, 'scenes', f)).concat(path.join(PROJECT, 'story', 'shots.json'));
  const ids = new Set();
  for (const f of files) { if (!fs.existsSync(f) || fs.statSync(f).mtimeMs <= since) continue;
    if (!f.includes(path.join('scenes', 'shots') + path.sep)) return null;   // a set, the cast or the timeline changed: every shot
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/registerShot\(\s*['"]([^'"]+)['"]/g)) ids.add(m[1]); }
  return ids;
}
const PARTIAL = !!(args.only || args.changed) && !args.catalog;
if (typeof args.only === 'string') args.only = new Set(args.only.split(',').map(x => x.trim()).filter(Boolean));
let RESULT = null;   // 2.2: the one closing line, set by each mode and printed in finally
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

function listScenes(dir, base) { let out = []; if (!fs.existsSync(dir)) return out; for (const f of fs.readdirSync(dir).sort()) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) out = out.concat(listScenes(p, `${base}/${f}`)); else if (f.endsWith('.js') && !f.startsWith('_')) out.push(`${base}/${f}`); } return out; }
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__manifest') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(listScenes(path.join(PROJECT, 'scenes'), '/project/scenes'))); }
  const p = url.startsWith('/project/') ? path.join(PROJECT, url.slice(9)) : path.join(ROOT, url);
  if (!(p.startsWith(ROOT) || p.startsWith(PROJECT)) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(res);
}).listen(0);
const PORT = server.address().port;
// GPU: Windows/macOS use the graphics card by default (--gl auto); Linux defaults to SwiftShader (CPU) unless --gl gpu.
// GPU mode launches the full Chromium in new-headless mode (channel 'chromium'), which keeps hardware WebGL.
const gl = args.gl || (process.platform === 'linux' ? 'swiftshader' : 'auto');
const GPU_MODE = gl !== 'swiftshader';
const ANGLE = { win32: 'd3d11', darwin: 'metal', linux: 'gl' }[process.platform] || 'default';
const LAUNCH = { args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage',
  ...(GPU_MODE ? ['--enable-gpu', '--enable-gpu-rasterization', `--use-angle=${args.angle || ANGLE}`] : ['--use-angle=swiftshader'])] };
if (GPU_MODE && !args.chrome && !process.env.CHROME_PATH) LAUNCH.channel = 'chromium';
const OPEN = new Set();   // 4.9: browsers still open when a run fails; closed at the end, or node hangs until it is killed
async function launch() {
  const keep = b => { OPEN.add(b); b.on('disconnected', () => OPEN.delete(b)); return b; };
  try { return keep(await chromium.launch(LAUNCH)); }
  catch (e) { if (!LAUNCH.channel) throw e; delete LAUNCH.channel; return keep(await chromium.launch(LAUNCH)); }   // full Chromium missing -> headless shell
}
// Encoder: x264 (CPU, best quality per bit) or NVENC (NVIDIA hardware encoder; frees the CPU when frames render on the GPU).
// --encoder / config.json "encoder": auto (NVENC when the GPU renders and ffmpeg has it) | x264 | nvenc
function nvencWorks() { const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=320x240:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-'], { timeout: 20000 }); return r.status === 0; }
// Browser: Playwright's own Chromium; else CHROME_PATH / --chrome; else a pre-installed one (cloud images ship /opt/pw-browsers).
{ const own = (() => { try { return chromium.executablePath(); } catch { return ''; } })();
  const pick = args.chrome || process.env.CHROME_PATH || (own && fs.existsSync(own) ? '' : findChrome());
  if (pick) LAUNCH.executablePath = pick; }
function findChrome() {
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, '/opt/pw-browsers', path.join(os.homedir(), '.cache', 'ms-playwright')].filter(Boolean);
  for (const r of roots) { if (!fs.existsSync(r)) continue;
    for (const d of fs.readdirSync(r).sort().reverse()) { for (const rel of ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-win/chrome.exe']) { const p = path.join(r, d, rel); if (fs.existsSync(p)) return p; } } }
  return '';
}
const CFG = JSON.parse(fs.readFileSync(path.join(PROJECT, 'config.json'), 'utf8'));
const FPS = +(args.fps || CFG.fps || 24);   // --fps overrides config.json (e.g. 30 for a quick preview of a 60 fps project)
const QUALITY = {
  draft: { crf: 23, preset: 'veryfast', ss: 1, format: 'jpeg' },
  standard: { crf: 18, preset: 'medium', ss: 1, format: 'jpeg' },
  high: { crf: 14, preset: 'slow', ss: 1, format: 'jpeg' },
  max: { crf: 10, preset: 'slower', ss: 1.5, format: 'png' },
};
const QN = QUALITY[args.quality] ? args.quality : QUALITY[CFG.quality] ? CFG.quality : 'high', Q = QUALITY[QN];
if (args.gif && !args.scale) args.scale = '0.35';
if (args.qc && !args.scale) args.scale = '0.5';   // 5.1.0: QC measures the 3D scene, not pixels: same findings at half size, 3x faster
const PREVIEW = !!(args.from || args.to || (args.scale && +args.scale < 1));
const SS = PREVIEW || args.sheet || args.stills || args.styles || args.gif ? 1 : +(args.ss || Q.ss);
const FORMAT = (args.format || (PREVIEW ? 'jpeg' : Q.format)) === 'jpeg' ? 'jpeg' : 'png';

async function openPlayer(browser, style) {
  const qs = new URLSearchParams(); if (args.scale) qs.set('scale', args.scale); qs.set('quality', PREVIEW && !args.quality ? 'standard' : QN); if (SS > 1) qs.set('ss', SS); if (args.fps) qs.set('fps', args.fps); if (args.palette) qs.set('palette', args.palette); if (args.legacy) qs.set('legacy', '1'); if (style || args.style) qs.set('style', style || args.style); if (args.debug) qs.set('debug', '1'); if (args.bench) qs.set('prof', '1');
  const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  page.on('console', m => { const t = m.text(); if (/ERROR|missing/i.test(t)) console.log('[page]', t); });
  await page.goto(`http://localhost:${PORT}/player.html?${qs}`);
  await page.waitForFunction('window.READY === true || !!window.BOOT_ERROR', null, { timeout: 120000 });
  const boot = await page.evaluate('window.BOOT_ERROR'); if (boot) throw new Error('Player failed to boot: ' + boot);
  if (!RENDERER) { RENDERER = await page.evaluate(() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return 'no WebGL'; const e = g.getExtension('WEBGL_debug_renderer_info'); return String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); });
    const cpu = /swiftshader|llvmpipe|software|basic render/i.test(RENDERER);
    console.log(`WebGL: ${RENDERER}  ${cpu ? '(CPU rendering — slow)' : '(GPU)'}`);
    if (cpu && GPU_MODE) console.log('  GPU not in use: update the graphics driver, try --gl gpu --angle d3d11|gl|vulkan, or --chrome "<path to Chrome>". Run with --bench to compare.'); }
  const [w, h] = await page.evaluate('window.OUT'); await page.setViewportSize({ width: w, height: h });
  return page;
}
// capture: JPEG q96 is visually lossless under x264 and ~10x faster to grab than PNG; quality max uses PNG
const shot = (page, f) => page.evaluate(i => window.renderFrame(i), f).then(() => page.screenshot({ type: FORMAT, ...(FORMAT === 'jpeg' ? { quality: 96 } : {}) }));
let OUTW = 0, OUTH = 0, RENDERER = '';
// 2.0: video memory. The film picture (style `cine`) keeps a 4096 shadow map, a depth pre-pass, AO and reflection targets per worker,
// about 1.4 GB at 1080p. Workers are capped by the card's FREE memory, and on a card with little room the encoder moves to the CPU,
// so a 6 GB card no longer runs out half-way (NVENC needs its own share).
function vram() { try { const r = spawnSync('nvidia-smi', ['--query-gpu=memory.total,memory.used', '--format=csv,noheader,nounits'], { timeout: 8000, encoding: 'utf8' }); if (r.status !== 0) return null;
  const [tot, used] = r.stdout.trim().split('\n')[0].split(',').map(x => +x); return isFinite(tot) && isFinite(used) ? { total: tot, free: tot - used } : null; } catch { return null; } }
const VRAM = vram(), STYLE_ID = args.style || CFG.style || 'pearl', FILM = (STYLE_ID === 'cine' || STYLE_ID === 'veTay') && !args.legacy;
const PER_WORKER = ({ '720p': 0.5, '1080p': 1, '1440p': 1.7, '2160p': 3.4, '4k': 3.4 }[CFG.resolution || '1080p'] || 1) * (+(args.scale || 1)) ** 2 * (FILM ? 1400 : 520);   // MB
const ENCODER = (() => { const e = args.encoder || CFG.encoder || 'auto'; if (e === 'x264' || args.sheet || args.stills || args.styles || args.bench && e !== 'nvenc') return 'x264';
  if (e === 'nvenc') { if (nvencWorks()) return 'nvenc'; console.log('NVENC requested but ffmpeg cannot use it here (no NVIDIA GPU/driver, or an ffmpeg build without nvenc): using x264.'); return 'x264'; }
  if (FILM && VRAM && VRAM.total < 7000) return 'x264';   // 2.0: keep a small card's memory for the frames
  return GPU_MODE && nvencWorks() ? 'nvenc' : 'x264'; })();
const NV_CQ = { draft: 28, standard: 22, high: 18, max: 15 };
const fmtT = s => `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}s`;

// --qc (1.0.2): motion QC over sampled frames (engine/qc3d.js) → build/qc_motion.json + a table. Red issues block the full render
// (renderVideo runs this first) unless --force. --every S sets the sampling step (default 0.5 s), --from/--to a range.
async function runQC(quiet = false) {
  const qcStart = new Date();
  const browser = await launch(); const page = await openPlayer(browser); const fps = FPS, total = await page.evaluate('window.TOTAL_FRAMES');
  await page.waitForFunction('typeof window.qcSample === "function"', null, { timeout: 20000 });
  const step = Math.max(1, Math.round((+args.every || 0.5) * fps)), f0 = Math.max(1, Math.round((+args.from || 0) * fps)), f1 = Math.min(total - 2, args.to ? Math.round(+args.to * fps) : total - 2);
  const groups = new Map(); let n = 0;
  const ranges = args.only ? (await page.evaluate('window.SHOT_LIST')).filter(s => args.only.has(s.id)).map(s => [Math.round(s.start * fps), Math.round(s.end * fps)]) : null;
  for (let f = f0; f <= f1; f += step) { if (ranges && !ranges.some(([a, b]) => f >= a && f < b)) continue; const r = await page.evaluate(i => window.qcSample(i), f); n++;
    for (const is of r.issues) { const k = `${r.shot}|${is.kind}|${is.msg.replace(/[\d.]+/g, '#')}`; const g = groups.get(k) || { shot: r.shot, kind: is.kind, sev: is.sev, msg: is.msg, times: [] };
      if (is.sev === 'red') g.sev = 'red'; g.times.push(r.t); groups.set(k, g); } }
  // 4.1.0: a shot that throws (SHOT ERROR / IMPORT ERROR) is red: before, QC said 0 red while 7 shots crashed (bedFix is not defined)
  for (const e of await page.evaluate('window.ERRORS || []')) { const m = /^(\S+?)@([\d.]+):\s*(.*)$/.exec(e), shot = m ? m[1] : 'import', msg = 'crash: ' + (m ? m[3] : e);
    const k = `${shot}|error|${msg}`; const g = groups.get(k) || { shot, kind: 'error', sev: 'red', msg, times: [] }; g.times.push(m ? +m[2] : 0); groups.set(k, g); }
  const YEN = await page.evaluate('window.qcStill ? window.qcStill() : []'), YEN_MIN = 7;   // 5.6.0: frozen shots (same measure as tools/gate.py)
  await browser.close();
  // 4.3.0: 0 samples is not "0 red": the range or the duration was wrong and nothing was checked
  if (n === 0) groups.set('qc|samples', { shot: 'qc', kind: 'samples', sev: 'red', msg: `0 frames sampled (frames ${f0}..${f1} of ${total}${args.only ? ', filtered by --only' : ''}): check story.duration, --from/--to`, times: [0] });
  const MAU = args.khung || args.poses || args['dong-tac'] || args.turn360 || args.roles || args.catalog;   // sample sheets: one still per pose, nothing is meant to move
  if (!MAU) for (const y of YEN) if (y.n >= 2 && (y.vung < YEN_MIN || y.im > 50) && String(y.ly || '').trim().length < 8) groups.set(`${y.id}|still`, { shot: y.id, kind: 'still', sev: 'red', msg: `frozen: only ${y.vung}% of the picture ever changes (needs ${YEN_MIN}%), nothing moves in ${y.im}% of the steps; let people, water, light or the camera move, or say why in shots.json "still"`, times: y.t });
  // a head that a tilt or a pull-out crosses in at most half of the shot, and that is whole at the end of the shot, is a camera move, not a cut head
  const lastT = new Map(YEN.map(y => [y.id, y.cuoi])), daiT = new Map(YEN.map(y => [y.id, y.dai])); for (const g of groups.values()) if (g.kind === 'frame' && /\(drawn\)/.test(g.msg) && g.sev === 'red' && g.times.length * step / fps <= 0.5 * (daiT.get(g.shot) ?? 0) && !g.times.some(t => t >= (lastT.get(g.shot) ?? 0) - 0.1)) g.sev = 'amber';
  const issues = [...groups.values()].sort((a, b) => (a.sev === b.sev ? 0 : a.sev === 'red' ? -1 : 1) || a.times[0] - b.times[0]);
  const red = issues.filter(i => i.sev === 'red').length, amber = issues.length - red;
  // 2.3: every shots.json qcIgnore in this run is named in the RESULT line, so the main conversation sees what a batch silenced
  let ignored = []; try { const sj = JSON.parse(fs.readFileSync(path.join(PROJECT, 'story', 'shots.json'), 'utf8').replace(/^﻿/, ''));
    ignored = (sj.shots || []).filter(s => s.qcIgnore && [].concat(s.qcIgnore).length && (!args.only || args.only.has(s.id))).map(s => `${s.id}:${[].concat(s.qcIgnore).join('+')}`); } catch {}
  fs.writeFileSync(path.join(BUILD, 'qc_motion.json'), JSON.stringify({ samples: n, step: step / fps, red, amber, qcIgnore: ignored, issues, still: YEN }, null, 1));
  if (!quiet || red) { console.log(`Motion QC: ${n} samples, ${red} red, ${amber} amber  (build/qc_motion.json)`);
    for (const i of issues.slice(0, 60)) console.log(`  ${i.sev === 'red' ? 'RED  ' : 'amber'} ${String(i.shot).padEnd(14)} ${i.kind.padEnd(8)} ${i.msg}  @ ${i.times.slice(0, 5).join(', ')}${i.times.length > 5 ? ' …' : ''}s`); }
  const ign = ignored.length ? `, qcIgnore ${ignored.length} (${ignored.slice(0, 6).join(' ')}${ignored.length > 6 ? ' …' : ''})` : ', qcIgnore 0';
  if (!quiet) RESULT = `${red ? 'fail' : 'ok'} motion QC${args.only ? ' (' + (args.only.size > 12 ? args.only.size + ' shots' : [...args.only].join(',')) + ')' : ''}: ${red} red, ${amber} amber${ign} -> build/qc_motion.json${red ? '; first: ' + issues[0].shot + ' ' + issues[0].msg : ''}`;
  // 4.1.0: 0 red -> stamp with the time QC started (files edited during the run stay 'changed'); never from a time range
  // a partial run (--only) stamps only when it covered every shot changed since the last stamp, so nothing unchecked is marked as passed
  const covered = !args.only || (() => { const c = changedShots(QC_STAMP); return !!c && [...c].every(id => args.only.has(id)); })();
  if (!red && !args.from && !args.to && covered) { try { fs.writeFileSync(QC_STAMP, qcStart.toISOString()); fs.utimesSync(QC_STAMP, qcStart, qcStart); } catch {} }
  return { red, amber };
}
// 1.0.6: checks story/shots.json before a full render: shots in order, no overlap, each shot has an id, and the
// story duration equals the last shot's end (a mismatch makes the audio and picture end at different times).
function shotsProblems() {
  const p = []; let s;
  try { s = JSON.parse(fs.readFileSync(path.join(PROJECT, 'story', 'shots.json'), 'utf8').replace(/^﻿/, '')); } catch (e) { return [`story/shots.json unreadable: ${e.message}`]; }
  const shots = s.shots || [];
  if (!shots.length) return ['story/shots.json has no shots'];
  const ids = new Set();
  shots.forEach((sh, i) => {
    if (!sh.id) p.push(`shot #${i + 1} has no id`);
    else if (ids.has(sh.id)) p.push(`shot id ${sh.id} is used twice`); else ids.add(sh.id);
    if (!(typeof sh.start === 'number' && typeof sh.end === 'number') || sh.end <= sh.start) p.push(`shot ${sh.id || i + 1}: bad start/end`);
    if (i && typeof sh.start === 'number' && sh.start < shots[i - 1].end - 0.01) p.push(`shot ${sh.id || i + 1} starts before the previous shot ends`);
  });
  const last = shots[shots.length - 1].end;
  if (typeof s.duration === 'number' && s.duration < last - 0.02) console.log(`note: story.duration ${s.duration}s is shorter than the last shot's end ${last}s: using ${last}s (auto-synced; run tools/plan_shots.py to store it)`);
  else if (typeof s.duration === 'number' && Math.abs(s.duration - last) > 0.02) p.push(`story.duration ${s.duration}s differs from the last shot's end ${last}s`);
  return p;
}

async function renderVideo() {
  const b0 = await launch(); const p0 = await openPlayer(b0);
  const total = await p0.evaluate('window.TOTAL_FRAMES'), fps = FPS; [OUTW, OUTH] = await p0.evaluate('window.OUT');
  const missing = (await p0.evaluate('window.SHOT_LIST')).filter(s => !s.ok); if (missing.length) console.log(`WARNING: ${missing.length} shots have no scene file yet: ${missing.slice(0, 12).map(s => s.id).join(', ')}${missing.length > 12 ? ' …' : ''}`);
  await b0.close();
  // 1.0.6: a full render refuses to start with a broken timeline or missing scene files (unless --force).
  const fullRender = !args.from && !args.to && !PREVIEW;
  if (fullRender) {
    const problems = [...shotsProblems(), ...missing.map(s => `shot ${s.id} has no scene file`)];
    if (problems.length && !args.force) { problems.slice(0, 20).forEach(p => console.log('  ' + p)); throw new Error(`${problems.length} problem(s) in story/shots.json or scenes: fix them, or render anyway with --force`); }
  }
  // 4.1.0: QC only what changed since the last 0-red QC; nothing changed -> no QC (it took ~35 min on a 9-minute video)
  let qcOnly = null; if (!args.from && !args.to && !args['no-qc'] && !PREVIEW && !args['full-qc']) { qcOnly = changedShots(QC_STAMP);
    if (qcOnly && !qcOnly.size) { console.log('Motion QC: passed before and no shot changed since (build/.qc_stamp): skipped'); args['no-qc'] = true; } else if (qcOnly) console.log(`Motion QC: only the ${qcOnly.size} shot(s) changed since the last 0-red QC`); }
  if (!args.from && !args.to && !args['no-qc'] && !PREVIEW) { const keep = args.only; if (qcOnly) args.only = qcOnly; const q = await runQC(true); args.only = keep; if (q.red && !args.force) throw new Error(`motion QC found ${q.red} red issue(s): fix them (node render.mjs --project P --qc) or render anyway with --force`); }
  const f0 = Math.max(0, Math.round((+args.from || 0) * fps)), f1 = Math.min(total, args.to ? Math.round(+args.to * fps) : total);
  // default workers: half the CPU threads (max 8); on a GPU, cap by video memory (≈0.5 GB/worker at 1080p, 1.2 GB at 4K on a 6 GB card)
  let vramCap = GPU_MODE ? ({ '1440p': 5, '2160p': 3, '4k': 3 }[CFG.resolution] || 8) : 8;
  if (GPU_MODE && VRAM) { const fit = Math.max(1, Math.floor((VRAM.free - 500) / PER_WORKER)); if (fit < vramCap) { vramCap = fit; if (!args.workers) console.log(`GPU memory: ${VRAM.free} MB free of ${VRAM.total} MB, about ${Math.round(PER_WORKER)} MB per worker -> ${fit} worker(s)${ENCODER === 'x264' ? ', CPU encoder' : ''}`); } }
  const W = Math.max(1, Math.min(+(args.workers || Math.max(1, Math.min(vramCap, Math.floor(os.cpus().length / 2)))), Math.ceil((f1 - f0) / 24)));
  // 4.1.0: the video is cut into segments at shot starts (about 4 per worker, at least 20 s), each encoded on its own and kept
  // in build/parts_cache/<key>.mp4. The key holds the frames, the shots' scene files (mtime), the shared project files (_kit.js,
  // props, sets, cast, shots.json, config.json), the engine and the encode settings: after a fix only the segments with a changed
  // shot are rendered again; the rest is copied. --no-cache renders everything. Time ranges and previews do not use the cache.
  const cacheOn = fullRender && !args['no-cache'];
  const partsDir = path.join(BUILD, cacheOn ? 'parts_cache' : 'parts'); if (!cacheOn) fs.rmSync(partsDir, { recursive: true, force: true }); fs.mkdirSync(partsDir, { recursive: true });
  let done = 0; const t0 = Date.now(); const errs = new Set();
  const SL = (await (async () => { const b1 = await launch(); const p1 = await openPlayer(b1); const l = await p1.evaluate('window.SHOT_LIST'); await b1.close(); return l; })()) || [];
  const fileOf = {}, shared = []; for (const f of listScenes(path.join(PROJECT, 'scenes'), '')) { const fp = path.join(PROJECT, 'scenes', f);
    if (f.replace(/\\/g, '/').startsWith('shots/')) { for (const m of fs.readFileSync(fp, 'utf8').matchAll(/registerShot\(\s*['"]([^'"]+)['"]/g)) fileOf[m[1]] = fp; } else shared.push(fp); }
  for (const f of ['story/shots.json', 'config.json']) shared.push(path.join(PROJECT, f));
  const mt = (f) => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } };
  const engineM = Math.max(0, ...fs.readdirSync(path.join(ROOT, 'engine')).map(f => mt(path.join(ROOT, 'engine', f))), mt(path.join(ROOT, 'render.mjs')), mt(path.join(ROOT, 'player.html')));
  const base = JSON.stringify({ shared: shared.map(mt), engineM, OUTW, OUTH, fps, QN, ENCODER, SS, crf: args.crf, cq: args.cq, preset: args.preset, style: args.style });
  const starts = [...new Set([f0, ...SL.map(x => Math.round(x.start * fps)).filter(f => f > f0 && f < f1)])].sort((x, y) => x - y);
  const target = Math.max(20 * fps, Math.ceil((f1 - f0) / (W * 4))), segs = [];
  for (let i = 0; i < starts.length; i++) { const a = starts[i], last = segs[segs.length - 1]; if (last && a - last.a < target) continue; if (last) last.b = a; segs.push({ a, b: f1 }); }
  const { createHash } = await import('node:crypto');
  for (const [k, g] of segs.entries()) { g.ids = SL.filter(x => Math.round(x.end * fps) > g.a && Math.round(x.start * fps) < g.b).map(x => x.id);
    g.key = createHash('sha1').update(base + JSON.stringify([g.a, g.b, g.ids, g.ids.map(id => mt(fileOf[id]))])).digest('hex').slice(0, 16);
    g.out = path.join(partsDir, cacheOn ? `seg_${g.key}.mp4` : `part_${String(k).padStart(3, '0')}.mp4`); g.hit = cacheOn && fs.existsSync(g.out) && fs.statSync(g.out).size > 1000; }
  const todo = segs.filter(g => !g.hit), nTodo = todo.reduce((n, g) => n + g.b - g.a, 0);
  if (cacheOn && segs.some(g => g.hit)) console.log(`Render cache: ${segs.length - todo.length}/${segs.length} segment(s) unchanged and reused; rendering ${todo.length} (${(nTodo / fps).toFixed(1)} s)`);
  console.log(`Rendering frames ${f0}-${f1} (${((f1 - f0) / fps).toFixed(1)} s @ ${fps} fps, ${Math.round(OUTW / SS)}x${Math.round(OUTH / SS)}, quality ${PREVIEW && !args.quality ? 'preview' : QN}${SS > 1 ? `, ${SS}x supersampled` : ''}, encoder ${ENCODER}) with ${Math.min(W, todo.length) || 0} worker(s)…`);
  const enc = PREVIEW && !args.quality ? QUALITY.draft : Q;
  const vf = SS > 1 ? ['-vf', `scale=${Math.round(OUTW / SS / 2) * 2}:${Math.round(OUTH / SS / 2) * 2}:flags=lanczos`] : [];
  const qn = PREVIEW && !args.quality ? 'draft' : QN, gop = String(Math.max(1, Math.round(fps / 2)));
  const codec = ENCODER === 'nvenc'
    ? ['-c:v', 'h264_nvenc', '-preset', qn === 'draft' ? 'p3' : qn === 'standard' ? 'p5' : 'p7', '-tune', 'hq', '-rc', 'vbr', '-cq', String(args.cq || NV_CQ[qn]), '-b:v', '0', '-maxrate', '80M', '-bufsize', '160M', '-spatial-aq', '1', '-profile:v', 'high', '-bf', '2']
    : ['-c:v', 'libx264', '-preset', args.preset || enc.preset, '-crf', String(args.crf || enc.crf), '-profile:v', 'high', '-tune', 'animation', '-bf', '2', '-x264-params', 'aq-mode=3'];
  let next = 0;
  const work = async () => {
    if (next >= todo.length) return; const browser = await launch(); const page = await openPlayer(browser);
    while (next < todo.length) { const g = todo[next++], tmp = g.out + '.tmp.mp4';
      const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', ...vf, ...codec, '-pix_fmt', 'yuv420p', '-g', gop,
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', String(fps), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = g.a; f < g.b; f++) {
        const img = await shot(page, f); if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r)); done++;
        if (done % Math.max(48, Math.round(nTodo / 10)) === 0) { const el = (Date.now() - t0) / 1000, eta = (el / done) * (nTodo - done); process.stdout.write(`  ${done}/${nTodo} frames  ${(done / el).toFixed(2)} fps  elapsed ${fmtT(el)}  eta ${fmtT(eta)}\n`); }
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r));
      const segErr = (await page.evaluate('window.ERRORS')).filter(e => e.startsWith('import') || g.ids.some(id => e.startsWith(id + '@'))); segErr.forEach(e => errs.add(e));
      if (segErr.length && cacheOn) { g.out = tmp; } else fs.renameSync(tmp, g.out);   // a segment with a crash is used once, never cached
    }
    await browser.close();
  };
  await Promise.all([...Array(Math.max(1, Math.min(W, todo.length)))].map(() => work()));
  const parts = segs.map(g => g.out);
  if (cacheOn) { const keep = new Set(parts.map(p => path.basename(p))); for (const f of fs.readdirSync(partsDir)) if (!keep.has(f) && f !== 'list.txt') fs.rmSync(path.join(partsDir, f), { force: true }); }
  const list = path.join(partsDir, 'list.txt'); fs.writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
  // --out: absolute, or relative to the project (build/fix.mp4), or a path already inside the project
  const outArg = args.out ? path.resolve(args.out) : null;
  const out = !args.out ? path.join(BUILD, args.from || args.to ? 'preview.mp4' : 'video_silent.mp4') : (path.isAbsolute(args.out) || outArg.startsWith(PROJECT + path.sep)) ? outArg : path.join(PROJECT, args.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', c => (c ? rej(new Error('concat failed')) : res())));
  if (errs.size) { console.log(`\n${errs.size} shot error(s):`); [...errs].slice(0, 40).forEach(e => console.log('  ' + e)); }
  console.log(`\nDone: ${out}  (${fmtT((Date.now() - t0) / 1000)})`);
  RESULT = `${errs.size ? 'fail' : 'ok'} ${path.relative(PROJECT, out)} in ${fmtT((Date.now() - t0) / 1000)}${errs.size ? `; ${errs.size} shot error(s), first: ${[...errs][0]}` : ''}`;
  // 1.0.6: a full render records its result in build/render_status.json. audio/mix.py refuses to mux a video whose
  // status is not ok (unless --force), and this run exits with code 1 when shots raised errors.
  if (fullRender) {
    const ok = errs.size === 0;
    fs.writeFileSync(path.join(BUILD, 'render_status.json'), JSON.stringify({ ok, shotErrors: [...errs], video: out, at: new Date().toISOString() }, null, 1));
    if (!ok) { console.log(`RENDER HAS ${errs.size} SHOT ERROR(S): mux is blocked until fixed or re-run with --force`); if (!args.force) process.exitCode = 1; }
  }
  // 1.0.4: the picture scorecard (tools/qc_metrics.py: brightness, colour, dark / empty / still frames, shot pace) runs on the
  // finished video by itself, writes build/qc_scorecard.md + .json, and feeds the lesson book below. --no-scorecard skips it.
  if (!PREVIEW && !args.from && !args.to && !args['no-scorecard']) { const py = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const r = spawnSync(py, [path.join(ROOT, 'tools', 'qc_metrics.py'), '--video', out, '--project', PROJECT], { encoding: 'utf8', cwd: ROOT });
    if (r.status) console.log('Scorecard not written: ' + String(r.stderr || r.error || '').trim().split('\n').pop());
    else { const md = String(r.stdout || ''), bad = (md.match(/\| CHECK/g) || []).length; console.log(`Scorecard: ${bad ? bad + ' number(s) to check' : 'all in range'} → build/qc_scorecard.md`);
      for (const row of md.split('\n').filter(l => l.includes('| CHECK')).slice(0, 8)) console.log('  ' + row.replace(/\s*\|\s*/g, ' | ').trim());
      RESULT += `; scorecard ${bad ? bad + ' to check' : 'all in range'}`; } }
  // 5.6.0: the gate looks at the finished picture of every render, previews too. A frozen shot makes the render fail and blocks the mix: fix it, don't send it.
  if (args['no-gate'] && String(args['no-gate'] === true ? '' : args['no-gate']).length < 8) console.log('--no-gate needs a reason ("..."): the gate runs');
  if (!args['no-gate'] || String(args['no-gate'] === true ? '' : args['no-gate']).length < 8) { const py = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const r = spawnSync(py, [path.join(ROOT, 'tools', 'gate.py'), '--project', PROJECT, '--video', out, ...(args.from || args.to ? ['--from', String(+args.from || 0)] : [])], { encoding: 'utf8', cwd: ROOT, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    console.log(String(r.stdout || '').trim() || 'gate could not run: ' + String(r.stderr || r.error || '').trim().split('\n').pop());
    if (r.status) { const last = String(r.stdout || r.stderr || '').trim().split('\n').pop().replace(/^RESULT \w+ /, ''); RESULT = RESULT.replace(/^ok/, 'fail') + '; ' + last + '; fix these shots before anybody sees the file';
      process.exitCode = 2; if (fullRender) fs.writeFileSync(path.join(BUILD, 'render_status.json'), JSON.stringify({ ok: false, shotErrors: [...errs], gate: last, video: out, at: new Date().toISOString() }, null, 1)); }
    else RESULT += '; gate picture ok'; }
  // 1.0.3: after every final render, record this video's problems in the channel lesson book (channel/LESSONS.md)
  if (!PREVIEW && !args.from && !args.to && !args.out && !args['no-lessons']) { try { const { record } = await import('./tools/retro.mjs');
    const e = record(PROJECT, { errors: [...errs], missing: missing.map(s => s.id), renderSec: Math.round((Date.now() - t0) / 1000) });
    console.log(`Lessons: ${e.project} recorded → channel/LESSONS.md (checklist for the next video)`); } catch (err) { console.log('Lessons not recorded: ' + err.message); } }
}
// grid of labelled images, laid out by the browser (works on every OS)
async function contactSheet(browser, items, outFile, cols = 4, cellW = 480) {
  const page = await browser.newPage({ viewport: { width: cols * (cellW + 12) + 12, height: 400 } });
  const html = `<html><body style="margin:0;background:#111;font:600 15px sans-serif;color:#eee"><div style="display:grid;grid-template-columns:repeat(${cols},${cellW}px);gap:12px;padding:12px">${items.map(it => `<div><img src="data:image/${FORMAT};base64,${it.img.toString('base64')}" style="width:${cellW}px;display:block;border-radius:4px"><div style="padding:5px 2px">${it.label.replace(/</g, '&lt;')}</div></div>`).join('')}</div></body></html>`;
  await page.setContent(html); await page.screenshot({ path: outFile, fullPage: true }); await page.close();
}
async function renderStills() {
  const browser = await launch(); const styles = args.styles ? String(args.styles).split(',') : [args.style || null];
  // 4.7.0: parallel agents shared build/stills and wiped each other's. --stills-dir NAME writes to build/stills_NAME (own folder, own result file);
  // plain --stills with files already in build/stills and no --only refuses unless --wipe.
  const dir = path.join(BUILD, args.styles ? 'styles' : args.sheet ? 'sheets' : args['stills-dir'] ? 'stills_' + String(args['stills-dir']).replace(/[^\w-]/g, '') : 'stills');
  if (!args.sheet && !args.styles && !args['stills-dir'] && !args.only && !args.wipe && fs.existsSync(dir) && fs.readdirSync(dir).length) { RESULT = 'fail build/stills already has files and would be wiped: add --stills-dir <name> (own folder) or --wipe'; console.log(RESULT); process.exitCode = 1; return; }
  if (!args.only) fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const all = [], errs = [];
  for (const st of styles) {
    const page = await openPlayer(browser, st); const fps = FPS;
    let targets;
    if (args.sheet) targets = (await page.evaluate('window.SHOT_LIST')).filter(s => !args.only || args.only.has(s.id)).map(s => ({ t: s.start + (s.end - s.start) * 0.45, label: `${s.id}  ${s.start.toFixed(1)}s${s.ok ? '' : '  (MISSING)'}` }));
    else targets = String(args.stills || args.at || '1').split(',').map(Number).map(t => ({ t, label: `${t}s` }));
    for (const tg of targets) { const img = await shot(page, Math.round(tg.t * fps)); const name = `${st ? st + '_' : ''}${tg.label.split(' ')[0].replace(/[^\w.]/g, '')}_${tg.t.toFixed(2)}.${FORMAT}`; fs.writeFileSync(path.join(dir, name), img); all.push({ img, label: `${st ? `[${st}] ` : ''}${tg.label}`, st }); }
    (await page.evaluate('window.ERRORS')).forEach(e => { errs.push(e); console.log('  shot error:', e); }); await page.close();
  }
  if (args.styles) { const n = all.length / styles.length; await contactSheet(browser, all, path.join(dir, 'style_grid.png'), n, 420); }
  const sheets = [];
  if (args.styles) sheets.push(path.join(dir, 'style_grid.png'));
  else if (PARTIAL) { const f = path.join(dir, `sheet_${args.changed ? 'changed' : 'only'}${args.tag ? '_' + String(args.tag).replace(/[^\w-]/g, '') : ''}.png`); if (all.length) { await contactSheet(browser, all, f, Math.min(4, all.length), +(args.cell || 440)); sheets.push(f); } }
  else { const per = 24; for (let i = 0; i < all.length; i += per) { const f = path.join(dir, `sheet_${String(i / per + 1).padStart(2, '0')}.png`); await contactSheet(browser, all.slice(i, i + per), f, Math.min(4, all.length), +(args.cell || 440)); sheets.push(f); } }
  if (args.sheet && !args.catalog) fs.writeFileSync(STAMP, new Date().toISOString());
  await browser.close(); console.log(`Wrote ${all.length} stills + contact sheet(s) to ${dir}`);
  const missing = all.filter(a => /MISSING/.test(a.label)).map(a => a.label.split(' ')[0]);
  RESULT = `${errs.length || missing.length ? 'fail' : 'ok'} ${all.length} still(s) -> ${sheets.map(f => path.relative(PROJECT, f)).join(', ') || path.relative(PROJECT, dir)}${missing.length ? `; MISSING ${missing.join(',')}` : ''}${errs.length ? `; ${errs.length} shot error(s), first: ${errs[0]}` : ''}`;
}
// --gif [ids] (1.0.2): a looping GIF per shot (10 fps, small) to judge motion — stills hide jerks and sliding feet.
// ids: comma-separated shot ids, default all. --gifFps N, --scale K (default 0.35). Output build/gifs/<id>.gif.
async function renderGifs() {
  const browser = await launch(); const page = await openPlayer(browser); const fps = FPS, gfps = +(args.gifFps || 10);
  const list = (await page.evaluate('window.SHOT_LIST')).filter(s => (args.gif === true || String(args.gif).split(',').includes(s.id)) && (!args.only || args.only.has(s.id)));
  const dir = path.join(BUILD, 'gifs'); fs.mkdirSync(dir, { recursive: true });
  for (const sh of list) {
    const tmp = path.join(dir, '_' + sh.id); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); let k = 0;
    for (let t = sh.start; t < sh.end - 1e-6; t += 1 / gfps) { await page.evaluate(i => window.renderFrame(i), Math.round(t * fps)); fs.writeFileSync(path.join(tmp, `f${String(k++).padStart(4, '0')}.png`), await page.screenshot({ type: 'png' })); }
    const out = path.join(dir, `${sh.id}.gif`);
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(gfps), '-i', path.join(tmp, 'f%04d.png'), '-vf', 'split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', '-loop', '0', out]);
    if (r.status) console.log('  gif failed:', sh.id, String(r.stderr).slice(0, 200)); fs.rmSync(tmp, { recursive: true, force: true });
  }
  await browser.close(); console.log(`Wrote ${list.length} GIF(s) to ${dir}`); RESULT = `ok ${list.length} GIF(s) -> ${path.relative(PROJECT, dir)}`;
}
// --bench: time one worker on frames spread across the video, then estimate the full render for this machine
async function bench() {
  const browser = await launch(); const page = await openPlayer(browser); const total = await page.evaluate('window.TOTAL_FRAMES'); [OUTW, OUTH] = await page.evaluate('window.OUT');
  const n = +(args.frames || 12), picks = [...Array(n)].map((_, i) => Math.floor(((i + 0.5) / n) * (total - 2)));
  let tr = 0, tc = 0, gl3 = 0, gr = 0, k = 0;
  for (const f of picks) {
    await page.evaluate(i => window.renderFrame(i), f);                     // warm-up (builds the shot)
    const a = Date.now(); await page.evaluate(i => window.renderFrame(i), f + 1); const b = Date.now();
    const pr = await page.evaluate('window.PROF'); await page.screenshot({ type: FORMAT, ...(FORMAT === 'jpeg' ? { quality: 96 } : {}) }); const c = Date.now();
    tr += b - a; tc += c - b; gl3 += (pr.anim || 0) + (pr.gl || 0); gr += pr.grade || 0; k++;
  }
  await browser.close();
  const per = (tr + tc) / k, fpsW = 1000 / per, cores = os.cpus().length;
  const W = +(args.workers || Math.max(1, Math.min(8, Math.floor(cores / 2)))), cpu = /swiftshader|llvmpipe|software/i.test(RENDERER);
  const eff = cpu ? Math.min(W, cores / 2) * 0.75 : W * 0.8;    // CPU rendering shares cores between workers; GPU scales better
  const est = total / (fpsW * eff);
  console.log(`\nBench (${n} frames at ${OUTW}x${OUTH}, quality ${QN}, ${FPS} fps project):`);
  console.log(`  per frame: ${per.toFixed(0)} ms  (3D + 2D ${(tr / k - gr / k).toFixed(0)} ms, colour grade ${(gr / k).toFixed(0)} ms, capture ${(tc / k).toFixed(0)} ms)`);
  console.log(`  one worker ≈ ${fpsW.toFixed(2)} frames/s; ${W} workers ≈ ${(fpsW * eff).toFixed(2)} frames/s (estimate)`);
  console.log(`  this video: ${total} frames ≈ ${fmtT(est)} to render (+ encode). Encoder: ${ENCODER}. CPU threads: ${cores}.`);
  RESULT = `ok bench ${cpu ? 'CPU' : 'GPU'} ${per.toFixed(0)} ms/frame, this video ≈ ${fmtT(est)}`;
}
// 1.0.5: building shots needs a finished set match (every missing set decided, every shots.json set known). Projects made before
// 1.0.5 have no story/set_match.json and pass with a note. --force renders anyway.
function setGate() {
  if (args.catalog || args.roles || args.bench || args.force || PROJECT.startsWith(path.join(ROOT, 'examples'))) return;
  const py = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  if (!fs.existsSync(path.join(PROJECT, 'story', 'set_match.json'))) console.log('set match: none for this project (made before 1.0.5), skipped');
  else {
    const r = spawnSync(py, [path.join(ROOT, 'tools', 'set_match.py'), '--project', PROJECT, '--check', '--shots', '--quiet'], { encoding: 'utf8', cwd: ROOT });
    if (r.status) { console.error((r.stdout || '') + (r.stderr || '')); console.error('set match not ready: decide the missing sets (tools/set_match.py --decide) or render anyway with --force'); console.log('RESULT fail set match not ready'); process.exit(3); }
  }
  // 1.0.6: every character must come from the channel roster (tools/cast_check.py), same gate as the set match.
  if (fs.existsSync(path.join(PROJECT, 'scenes', 'cast.js'))) {
    const c = spawnSync(py, [path.join(ROOT, 'tools', 'cast_check.py'), '--project', PROJECT], { encoding: 'utf8', cwd: ROOT });
    if (c.status) { console.error((c.stdout || '') + (c.stderr || '')); console.error('cast check failed: use a roster role or a project role (tools/cast_check.py explains) or render anyway with --force'); console.log('RESULT fail cast check'); process.exit(4); }
  }
}
if (args['changed-qc'] && args.qc) { const c = changedShots(QC_STAMP); args.only = c;
  if (!c) console.log('--changed-qc: no earlier 0-red QC, or _kit.js / props / a set / the cast / shots.json changed: every shot');
  else if (!c.size) { console.log('RESULT ok motion QC: nothing changed since the last 0-red QC'); server.close(); process.exit(0); }
  else console.log(`--changed-qc: ${[...c].join(', ')}`); }
if (args.changed && !args.catalog) { const c = changedShots(); args.only = c;
  if (!c) console.log('--changed: no earlier sheet, or a set / the cast / shots.json changed: every shot');
  else if (!c.size) { console.log('RESULT ok nothing changed since the last sheet'); server.close(); process.exit(0); }
  else console.log(`--changed: ${[...c].join(', ')}`); }
setGate();
try { if (args.bench) await bench(); else if (args.qc) { const q = await runQC(); if (q.red) process.exitCode = 2; } else if (args.gif) await renderGifs(); else if (args.sheet || args.stills || args.styles) { await renderStills();
    if (TURN_SRC) { const py = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), out = path.join(TURN_SRC, 'build', 'turn360');
      const r = spawnSync(py, [path.join(ROOT, 'tools', 'turn360_sheet.py'), '--stills', path.join(BUILD, 'stills_turn360'), '--roles', TURN_IDS.join(','), '--out', out], { encoding: 'utf8', cwd: ROOT });
      if (r.status) { console.error((r.stdout || '') + (r.stderr || '')); RESULT = 'fail turn360 sheet'; } else RESULT = `ok turn360 ${TURN_IDS.length} role(s) -> ${path.relative(ROOT, out)}`; }
    if (ROLES_SRC && fs.existsSync(path.join(BUILD, 'sheets', 'sheet_01.png'))) { const to = path.join(ROLES_SRC, 'build', 'sheets', 'roles.png'); fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(path.join(BUILD, 'sheets', 'sheet_01.png'), to); RESULT = RESULT.replace(/->.*?(;|$)/, `-> build/sheets/roles.png$1`); } } else await renderVideo(); }
catch (e) { console.error('RENDER FAILED:', e.message); process.exitCode = 1; RESULT = 'fail ' + e.message; }
finally { for (const b of [...OPEN]) await b.close().catch(() => {}); server.close(); const line = 'RESULT ' + (RESULT || (process.exitCode ? 'fail' : 'ok'));
  console.log(line); try { fs.writeFileSync(path.join(BUILD, args['stills-dir'] ? 'last_result_' + String(args['stills-dir']).replace(/[^\w-]/g, '') + '.txt' : 'last_result.txt'), line + '\n'); } catch {} }
