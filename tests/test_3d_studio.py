"""Kiểm thử nhanh cho các công cụ Python của plugin aitrends-3d-studio (không cần trình duyệt)."""
import json, os, shutil, subprocess, sys

import pytest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT = os.path.join(ROOT, "plugins", "aitrends-3d-studio", "skills", "make-3d-video", "kit")
PLUGIN = os.path.join(ROOT, "plugins", "aitrends-3d-studio")
need_ffmpeg = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="cần ffmpeg")


def run(args, cwd):
    return subprocess.run([sys.executable, *args], cwd=cwd, capture_output=True, text=True, encoding="utf-8", env={**os.environ, "PYTHONUTF8": "1"})


def test_kit_files_match_hash_table():
    r = run(["tools/verify_kit.py"], KIT)
    assert r.returncode == 0, r.stdout


def test_manifests_and_skills_have_frontmatter():
    pj = json.load(open(os.path.join(PLUGIN, ".claude-plugin", "plugin.json"), encoding="utf-8"))
    assert pj["name"] == "aitrends-3d-studio"
    mk = json.load(open(os.path.join(ROOT, ".claude-plugin", "marketplace.json"), encoding="utf-8"))
    assert any(p["name"] == "aitrends-3d-studio" and p["source"] == "./plugins/aitrends-3d-studio" for p in mk["plugins"])
    for name in ["make-3d-video", "new-3d-video", "3d-video-styles", "render-3d-video", "3d-video-sound"]:
        txt = open(os.path.join(PLUGIN, "skills", name, "SKILL.md"), encoding="utf-8").read()
        assert txt.startswith("---\nname: " + name + "\n"), name
        assert "description:" in txt.split("---")[1]


def test_reference_files_mentioned_in_skill_exist():
    skill = open(os.path.join(PLUGIN, "skills", "make-3d-video", "SKILL.md"), encoding="utf-8").read()
    for ref in ["install", "voiceover", "style-bible", "story-breakdown", "engine-api", "sound-design", "render-qc"]:
        assert f"{ref}.md" in skill
        assert os.path.exists(os.path.join(PLUGIN, "skills", "make-3d-video", "references", ref + ".md"))


@need_ffmpeg
def test_new_project_and_parse_script_keep_quality_and_speakers(tmp_path):
    ws = tmp_path / "studio"
    shutil.copytree(os.path.join(KIT, "tools"), ws / "tools")
    wav = tmp_path / "v.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "3", str(wav)], check=True)
    words = {"words": [{"word": "Hi", "start": 0.1, "end": 0.4, "speaker": "NARRATOR"},
                       {"word": "Dude...", "start": 1.0, "end": 1.5, "speaker": "JAKE"}]}
    wj = tmp_path / "words.json"; wj.write_text(json.dumps(words))
    r = run(["tools/new_project.py", "--name", "t", "--voice", str(wav), "--fps", "60", "--quality", "max",
             "--resolution", "1080p", "--upscale", "1440p", "--title", "T"], ws)
    assert r.returncode == 0, r.stderr
    cfg = json.load(open(ws / "projects" / "t" / "config.json"))
    assert (cfg["fps"], cfg["quality"], cfg["resolution"], cfg["style"]) == (60, "max", "1080p", "cine")
    assert cfg["export"] == {"upscale": "1440p"}
    r = run(["tools/parse_script.py", "--project", "projects/t", "--script", str(wj)], ws)
    assert r.returncode == 0, r.stderr
    got = json.load(open(ws / "projects" / "t" / "timeline" / "words.json"))["words"]
    assert [w.get("speaker") for w in got] == ["NARRATOR", "JAKE"]


@need_ffmpeg
def test_gate_blocks_frozen_and_unseen(tmp_path):
    """5.6.0: cảnh đứng hình là đỏ; chưa soi bằng mắt thì chưa được gửi; đủ thì file mới có tên thật"""
    def make(name, frozen):
        P = tmp_path / name; (P / "out").mkdir(parents=True); (P / "story").mkdir()
        v = P / "out" / "CHUA_QUA_CONG_x.mp4"
        src = "testsrc2=s=320x180:r=10:d=8" + (",select='eq(n,0)',loop=-1:1,setpts=N/10/TB,trim=duration=8" if frozen else "")
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", src, "-t", "8", "-pix_fmt", "yuv420p", str(v)], check=True)
        shots = {"shots": [{"id": "a", "start": 0, "end": 4}, {"id": "b", "start": 4, "end": 8}]}
        (P / "story" / "shots.json").write_text(json.dumps(shots)); return P, v, shots
    def gate(P, *a):
        return subprocess.run([sys.executable, "tools/gate.py", "--project", str(P), *a], cwd=KIT, capture_output=True, text=True, encoding="utf-8")
    P, v, shots = make("dung", True)
    r = gate(P); assert r.returncode == 2 and "frozen" in r.stdout, r.stdout + r.stderr
    r = gate(P, "--from", "500"); assert r.returncode == 2 and "nothing was measured" in r.stdout   # không đo được gì thì không phải là đạt
    for s in shots["shots"]: s["still"] = "khoảng đen giữ nhịp của truyện"
    (P / "story" / "shots.json").write_text(json.dumps(shots)); assert gate(P, "--from", "0").returncode == 0
    P, v, _ = make("song", False)
    assert gate(P).returncode == 0
    r = gate(P, "--send"); assert r.returncode == 2 and "not looked at yet" in r.stdout and v.exists()
    r = gate(P, "--looked", "ao", "--note", "ngắn quá"); assert r.returncode == 1


def test_assess_refuses_foreign_assets(tmp_path):
    import json
    p = tmp_path / "v"; (p / "story").mkdir(parents=True)
    (p / "config.json").write_text('{"lang": "vi"}', encoding="utf-8")
    (p / "story" / "needs.json").write_text(json.dumps({"era": "2004", "places": [{"name": "quán net"}], "actions": [{"name": "ôm mẹ khóc"}],
        "characters": [{"name": "MẸ", "sex": "f", "age": 35}]}), encoding="utf-8")
    (p / "story" / "verdicts.json").write_text(json.dumps({"quán net": {"verdict": "use", "id": "dinerUS", "why": "thử một món nước ngoài", "vn": "yes"},
        "ôm mẹ khóc": {"verdict": "redo", "id": "hug", "why": "thiếu phần khóc nấc", "vn": "neutral"}}), encoding="utf-8")
    r = run(["tools/assess.py", "--project", str(p), "--from"], KIT)
    assert r.returncode == 1 and "SAI  quán net" in r.stdout and "quanNet2000" in r.stdout
    assert run(["tools/assess.py", "--project", str(p), "--built"], KIT).returncode == 2


def test_assess_offers_the_default_people(tmp_path):
    """7.0.0: tuyến Tiệm Ảnh Thờ là mặc định, bước đánh giá phải gợi ý vai có sẵn và chặn vai không tồn tại."""
    p = tmp_path / "v"; (p / "story").mkdir(parents=True)
    (p / "config.json").write_text('{"lang": "vi"}', encoding="utf-8")
    (p / "story" / "needs.json").write_text(json.dumps({"era": "2004", "characters": [{"name": "bà Tư"}], "actions": [{"name": "vái lạy"}]}), encoding="utf-8")
    r = run(["tools/assess.py", "--project", str(p)], KIT)
    assert "ba_tu" in r.stdout and "nguoi.vai" in r.stdout
    (p / "story" / "verdicts.json").write_text(json.dumps({"bà Tư": {"verdict": "use", "id": "batu", "why": "vai cũ đã gỡ ở 7.0.0", "vn": "yes"}}), encoding="utf-8")
    assert "không có vai 'batu'" in run(["tools/assess.py", "--project", str(p), "--from"], KIT).stdout
    assert not os.path.exists(os.path.join(KIT, "engine", "nguoi3d")) and json.load(open(os.path.join(KIT, "channel", "brand.json"), encoding="utf-8"))["characterLine"] == "tiem-anh-tho-25d"


def test_assess_wants_samples_from_vietnam():
    code = ("import sys; sys.argv=['x']; sys.path.insert(0,'tools'); import assess as a; "
            "assert a.foreign_ref('https://www.pcbang.co.kr/a'); assert a.foreign_ref('https://upload.wikimedia.org/a.jpg | Seoul, 2004'); "
            "assert not a.foreign_ref('https://danviet.vn/a'); assert not a.foreign_ref('https://commons.wikimedia.org/a.jpg | Hà Nội, 2004')")
    r = run(["-c", code], KIT); assert r.returncode == 0, r.stderr
