"""Cổng giọng: tìm chỗ đọc vấp, đọc lặp, lặng thừa và hai vai nghe giống nhau, trước khi dựng hình.
  python soat_giong.py <thư mục build_voice/...> [--nguong 1.5] [--vai-cach 3]
Cần: voiceover.wav, words.json, lines.json. Khoảng lặng của kịch bản (silences.json) tự bỏ qua.
Chỗ có chủ ý khác: giong_chu_y.json {"cho_qua":[{"t":196.0,"vi":"..."}], "vai_qua":[["NARRATOR","BỐ"]]} (vai_qua: Tèo đã nghe và thấy phân biệt được)
Ghi soat_giong.json (mốc theo giây) cho người và app khác đọc. Thoát 1 khi còn đỏ."""
import argparse, json, math, os, sys
import numpy as np, soundfile as sf

sys.stdout.reconfigure(encoding='utf-8')
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--nguong', type=float, default=1.5); ap.add_argument('--vai-cach', type=float, default=3.0)
a = ap.parse_args()
doc = lambda f, d=None: json.load(open(os.path.join(a.dir, f), encoding='utf-8')) if os.path.exists(os.path.join(a.dir, f)) else d
W = doc('words.json')['words']; L = doc('lines.json'); cy = doc('giong_chu_y.json', {}) or {}; qua = cy.get('cho_qua', []); vq = [set(v) for v in cy.get('vai_qua', [])]; LANG = doc('silences.json', []) or []
x, sr = sf.read(os.path.join(a.dir, 'voiceover.wav'), dtype='float32'); x = x if x.ndim == 1 else x.mean(1)
moc = lambda t: f'{int(t) // 60}:{t % 60:04.1f}'
B = .02; n = int(B * sr); db = 20 * np.log10(np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-9); san = np.percentile(db, 90) - 28
do = []
def them(loai, t0, t1, noi):
    if not any(t0 - .3 <= q['t'] <= t1 + .3 for q in qua): do.append({'loai': loai, 'tu': round(t0, 2), 'den': round(t1, 2), 'noi': noi})
for w in W:
    d = w['end'] - w['start']
    if d > a.nguong:
        co = (db[int(w['start'] / B):int(w['end'] / B)] > san).sum() * B   # giây có tiếng bên trong "chữ"
        them('nghi-doc-lap' if co > .7 else 'lang-thua', w['start'], w['end'], f"chữ \"{w['word']}\" dài {d:.1f} s, có tiếng {co:.1f} s")
for p, q in zip(W, W[1:]):
    the = sum(max(0, min(q['start'], s['end']) - max(p['end'], s['start'])) for s in LANG)   # phần lặng có trong kịch bản
    if q['start'] - p['end'] - the > 1.5: them('lang-thua', p['end'], q['start'], f"lặng {q['start'] - p['end']:.1f} s giữa \"{p['word']}\" và \"{q['word']}\"")

def cao_do(seg, sr):
    N, ra = int(.05 * sr), []
    for i in range(0, len(seg) - N, int(.015 * sr)):
        s = seg[i:i + N]; s = s - s.mean()
        if np.sqrt((s ** 2).mean()) < .02: continue
        c = np.correlate(s, s, 'full')[N - 1:]; c = c / (c[0] + 1e-9); lo, hi = sr // 400, sr // 70; k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .5: ra.append(sr / k)
    return ra
buoc = max(1, sr // 12000); y = np.convolve(x, np.ones(buoc) / buoc, 'same')[::buoc]; s2 = sr // buoc if sr % buoc == 0 else sr / buoc
vai = {}
for l in L: vai.setdefault(l['speaker'], []).append(l)
hz = {}
for v, ls in vai.items():
    f = [h for l in ls[:20] for h in cao_do(y[int(l['start'] * s2):int(l['end'] * s2)], int(s2))]
    if f: hz[v] = float(np.median(f))
ten = list(hz)
for i, p in enumerate(ten):
    for q in ten[i + 1:]:
        c = abs(12 * math.log2(hz[p] / hz[q]))
        gan = any({m['speaker'], k['speaker']} == {p, q} and k['start'] - m['end'] < 30 for j, m in enumerate(L) for k in L[j + 1:j + 8])   # hai vai có nói gần nhau
        if c < a.vai_cach and gan and {p, q} not in vq: do.append({'loai': 'vai-giong-nhau', 'vai': [p, q], 'noi': f'{p} {hz[p]:.0f} Hz và {q} {hz[q]:.0f} Hz chỉ cách {c:.1f} nửa cung'})
for d in do: print(f"ĐỎ {d['loai']:15} {moc(d['tu']) + '–' + moc(d['den']) if 'tu' in d else '':16} {d['noi']}")
json.dump({'do': do, 'cao_do': hz, 'cho_qua': qua}, open(os.path.join(a.dir, 'soat_giong.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f"RESULT {'fail' if do else 'ok'} giọng: {len(do)} chỗ đỏ"); sys.exit(bool(do))
