"""blender/build_set.py — 3.5.0 build a Blender set for the engine (T.W.<id>): model, bake the light, export.

  python blender/build_set.py lopHoc90                    model + bake every state (day, dusk, night) at 4096
  python blender/build_set.py lopHoc90 --draft            fast look: 1024 bake, 16 samples, day only
  python blender/build_set.py lopHoc90 --states night     bake again only that light
  python blender/build_set.py --props                     one picture of every prop in blender/props_vn.py
Needs Blender 4.2+ (BLENDER=path, or D:/tools/blender-*, Program Files) and opencv-python. No Claude tokens are spent while it runs.
Writes sets3d/<id>/set.glb, lm_<state>.webp and refreshes engine/baked_specs.js.
"""
import argparse, glob, json, os, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.dirname(HERE); ENC = 4.0


def find_blender():
    for p in [os.environ.get("BLENDER"), shutil.which("blender"), *sorted(glob.glob("D:/tools/blender-*/blender.exe"), reverse=True),
              *sorted(glob.glob("C:/Program Files/Blender Foundation/*/blender.exe"), reverse=True)]:
        if p and os.path.exists(p):
            return p
    sys.exit("RESULT fail Blender not found: set BLENDER=<path to blender.exe> (the portable zip from blender.org works)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("id", nargs="?"); ap.add_argument("--draft", action="store_true"); ap.add_argument("--states")
    ap.add_argument("--size", type=int, default=4096); ap.add_argument("--samples", type=int, default=96); ap.add_argument("--props", action="store_true")
    a = ap.parse_args()
    if not a.id and not a.props:
        ap.error("give a set id or --props")
    if a.draft:
        a.size, a.samples, a.states = 1024, 16, a.states or "day"
    tmp = tempfile.mkdtemp(prefix="blset_"); out = os.path.join(KIT, "sets3d", a.id or "props")
    if a.id:
        os.makedirs(out, exist_ok=True)
    jp = os.path.join(tmp, "job.json")
    json.dump(dict(id=a.id, size=a.size, samples=a.samples, states=a.states, props=a.props, tmp=tmp, here=HERE, out=out), open(jp, "w"))
    r = subprocess.run([find_blender(), "-b", "--factory-startup", "-P", os.path.join(HERE, "_run.py"), "--", jp], capture_output=True, text=True, encoding="utf8", errors="replace")
    res = os.path.join(tmp, "result.json")
    if not os.path.exists(res):
        print((r.stdout + r.stderr)[-2500:]); sys.exit("RESULT fail Blender build")
    R = json.load(open(res))
    if a.props:
        print("RESULT ok", R["sheet"]); return
    import cv2, numpy as np
    for st in R["baked"]:
        x = np.load(os.path.join(tmp, f"lm_{st}.npy"))[..., ::-1].astype(np.float32); lit = x[x.sum(2) > 0]; x = np.clip(x / ENC, 0, 1)
        x = np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
        u = cv2.bilateralFilter(cv2.medianBlur((x * 255).round().astype(np.uint8), 3), 7, 14, 3)
        cv2.imwrite(os.path.join(out, f"lm_{st}.webp"), u, [cv2.IMWRITE_WEBP_QUALITY, 92])
        print(f"  {st}: light p5/p50/p95 = " + " / ".join(f"{v:.2f}" for v in np.percentile(lit, [5, 50, 95])))
    spec = R["spec"]; spec["states"] = sorted(os.path.basename(f)[3:-5] for f in glob.glob(os.path.join(out, "lm_*.webp")))
    json.dump(spec, open(os.path.join(out, "set.json"), "w", encoding="utf8", newline="\n"), ensure_ascii=False)
    specs = {os.path.basename(os.path.dirname(f)): json.load(open(f, encoding="utf8")) for f in sorted(glob.glob(os.path.join(KIT, "sets3d", "*", "set.json")))}
    with open(os.path.join(KIT, "engine", "baked_specs.js"), "w", encoding="utf8", newline="\n") as f:
        f.write("// engine/baked_specs.js — written by blender/build_set.py; do not edit (edit blender/sets/<id>.py and build again)\nexport const SPECS = {\n"
                + "".join(f"  {k}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in specs.items()) + "};\n")
    shutil.rmtree(tmp, ignore_errors=True)
    mb = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) / 1e6
    print(f"RESULT ok {a.id}: {R['tris']} tris, {R['mats']} materials, {len(spec['solids'])} solids, states {','.join(spec['states'])}, bake {R['bake']:.0f} s, {mb:.1f} MB")


main()
