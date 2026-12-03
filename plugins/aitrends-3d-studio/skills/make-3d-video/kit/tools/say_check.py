"""tools/say_check.py — 3.6.0 words a Vietnamese voice may misread (numbers, capitals, units, foreign words). Never edits the script.

  python tools/say_check.py --script <file> [--lexicon build_voice/<slug>/lexicon.txt]
Lists each risky word with how often it comes; words already in the lexicon ("word=how to say it") are left out.
"""
import argparse, collections, os, re, sys, unicodedata
sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(); ap.add_argument("--script", required=True); ap.add_argument("--lexicon"); a = ap.parse_args()
lex = set()
if a.lexicon and os.path.exists(a.lexicon): lex = {l.split("=")[0].strip().lower() for l in open(a.lexicon, encoding="utf-8-sig") if "=" in l}
t = unicodedata.normalize("NFC", open(a.script, encoding="utf-8-sig").read())
t = re.sub(r"(?m)^\s*[A-ZĐÀ-Ỹ0-9_ ]{2,24}(\([^)]*\))?:", "", t); G = collections.defaultdict(collections.Counter)
plain = lambda w: "".join(c for c in unicodedata.normalize("NFD", w.lower().replace("đ", "d")) if not unicodedata.combining(c))
ON, VO = "(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnpqrstvx])?", "[aeiouy]{1,3}"
SYL = re.compile(f"^{ON}{VO}(?:ch|ng|nh|[cmnpt])?$")
for w in re.findall(r"[^\s,;:!?…\"“”‘’()\[\]–—]+", t):
    w = w.strip(".'-/")
    if not w or w.lower() in lex: continue
    if re.search(r"\d|[%$°]", w): G["số, đơn vị"][w] += 1
    elif re.fullmatch(r"[A-ZĐ]{2,6}", w): G["chữ viết tắt"][w] += 1
    elif not all(SYL.match(plain(p)) for p in w.split("-") if p): G["từ ngoại hoặc lạ"][w] += 1
n = sum(len(c) for c in G.values())
for k, c in G.items(): print(f"  {k}: " + ", ".join(f"{w} x{m}" if m > 1 else w for w, m in c.most_common(30)))
print(f"RESULT ok say: {n} word(s) to settle in the lexicon (numbers are spelled out by the voice; check the odd ones)")
