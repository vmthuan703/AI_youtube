"""3D Studio 4.10.0 sound rules (audio/cues.py, audio/rural.py): village beds by time of day, beds across cuts,
footsteps on the gait, no whoosh on a plain cut,
planned breathing pauses (audio/breath.py), the swell in pauses, one theme per episode (audio/music.py). Run: python -m pytest tests/test_am_thanh.py (or python tests/test_am_thanh.py)."""
import json, os, sys, tempfile, wave

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "plugins", "aitrends-3d-studio", "skills", "make-3d-video", "kit", "audio"))
import numpy as np
import breath
import cues
import music
import rural
from dsp import SR


def shot(**kw):
    return {"id": "s001", "start": 0.0, "end": 3.0, "place": "sanQue", "scene": "", **kw}


def test_time_of_day():
    assert rural.time_of_day(shot(scene="Ao làng trưa hè, nắng chói.")) == "trua"
    assert rural.time_of_day(shot(scene="Bậc đá lúc chiều tà, tiếng ộp đầu tiên của buổi tối.")) == "chieu"   # first named wins
    assert rural.time_of_day(shot(place="bepDem")) == "dem"
    assert rural.time_of_day(shot(gio="tối")) == "dem"
    assert rural.time_of_day(shot(scene="Mặt nước sáng dần từ trên, chiều cao tối đa. Góc: đêm.")) is None


def test_village_bed():
    assert rural.village_bed(shot(), "sang")["name"] == "that_lang_que"
    assert rural.village_bed(shot(), "trua")["name"] == "that_ve_sau"
    assert rural.village_bed(shot(), "chieu")["name"] == "chieu_que"
    assert rural.village_bed(shot(), "dem")["name"] == "that_ech_dem"
    assert rural.village_bed(shot(place="pondBottom"), "dem")["name"] == "pond_under"
    assert rural.village_bed(shot(place="quanNet2000"), "dem") is None
    assert rural.village_bed(shot(place="buongQue"), "trua")["gain"] < rural.village_bed(shot(), "trua")["gain"]
    assert rural.bed_clash("ga_gay", "dem") and rural.bed_clash("night", "trua") and not rural.bed_clash("night", "dem")


def test_bed_runs_through_cuts():
    shots = [shot(id=f"s{i}", start=2.0 * i, end=2.0 * i + 2, amb={"name": "x", "gain": 0}) for i in range(5)]
    runs = cues.bed_runs(shots)
    assert len(runs) == 1 and runs[0]["t1"] == 10
    a0, seg = cues.bed_track(runs[0], np.ones((SR * 3, 2), np.float32), SR * 10)
    assert a0 == 0 and seg[SR:-SR].min() > 0.99   # no dip at any cut


def test_whoosh_only_with_movement():
    c = [{"name": "whoosh", "at": 0.0}]
    assert cues.split_cut_whoosh(shot(sfx=c, scene="Mẹ ngồi nhìn ra ao."))[1] == c
    assert cues.split_cut_whoosh(shot(sfx=c, scene="Tèo chạy vụt qua sân."))[1] == []
    assert cues.split_cut_whoosh(shot(sfx=[{"name": "whoosh", "at": 1.5}]))[1] == []   # not on the cut


def test_steps_replace_the_loop():
    rec = {"dur": 3.0, "walks": [{"who": "ME", "dist": 3.0, "times": [0.4, 0.87, 1.34, 3.4]}]}
    out, n = cues.step_cues(shot(), rec, [{"name": "dep_lop_cop", "at": 0.1, "gain": -12}, {"name": "pop", "at": 1}])
    assert n == 3 and [c["name"] for c in out].count("dep_buoc") == 3 and "dep_lop_cop" not in [c["name"] for c in out]
    assert [c["at"] for c in out if c["name"] == "dep_buoc"] == [0.4, 0.87, 1.34]
    far = dict(rec, walks=[{"who": "ME", "dist": 12.0, "times": [0.4]}])
    assert cues.step_cues(shot(), far, [])[0][0]["gain"] < cues.step_cues(shot(), rec, [])[0][0]["gain"] - 8
    assert cues.step_cues(shot(end=2.0), rec, [])[1] == 0   # re-timed shot: stale steps are not used


def test_breath_is_repeatable_and_reversible():
    words = [{"word": "a", "start": 0.0, "end": 1.0}, {"word": "b", "start": 1.5, "end": 2.0}]
    cuts = breath.pause_cuts(words, None, {0: 3.0}, 2.0)
    assert cuts == [(1.25, 2.5)] and breath.shift_tree(words, cuts)[1]["start"] == 4.0
    assert breath.pause_cuts(words, None, {0: 0.3}, 2.0) == []   # already long enough
    with tempfile.TemporaryDirectory() as P:
        os.makedirs(os.path.join(P, "input")); os.makedirs(os.path.join(P, "timeline"))
        with wave.open(os.path.join(P, "input", "v.wav"), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.ones(SR * 2) * 8000).astype(np.int16).tobytes())
        read = lambda *p: json.load(open(os.path.join(P, *p), encoding="utf-8"))
        json.dump({"voiceover": "input/v.wav", "duration": 2.0}, open(os.path.join(P, "config.json"), "w"))
        json.dump({"words": words}, open(os.path.join(P, "timeline", "words.json"), "w"))
        for _ in range(2):   # planning twice must not add the pause twice
            breath.commit(P, breath.pause_cuts(read("timeline", "orig", "words.json")["words"] if breath.state(P) else words, None, {0: 3.0}, 2.0))
            assert read("config.json") == {"voiceover": breath.OUT, "duration": 4.5}
            assert read("timeline", "words.json")["words"][1]["start"] == 4.0
        with wave.open(os.path.join(P, breath.OUT), "rb") as w: assert abs(w.getnframes() / w.getframerate() - 4.5) < 0.01
        breath.commit(P, [])
        assert read("config.json") == {"voiceover": "input/v.wav", "duration": 2.0}
        assert read("timeline", "words.json")["words"] == words and breath.state(P) is None


def test_swell_only_in_long_pauses():
    v = np.zeros((SR * 6, 2), np.float32); t = np.arange(SR) / SR
    for at in (0.0, 1.5, 5.0): v[int(at * SR):int(at * SR) + SR] = (0.3 * np.sin(2 * np.pi * 200 * t))[:, None]
    s = cues.swell(v, len(v))[:, 0]
    assert s[:SR].max() == 0 and s[int(2.5 * SR):int(5.0 * SR)].max() == 1                                             # the 2.5 s pause swells
    assert s[int(3.8 * SR)] == 1 and s[int(1.0 * SR):int(1.5 * SR)].max() == 0 and s[int(5.0 * SR):].max() == 0      # 0.5 s pause does not


def test_one_theme_in_every_mood():
    degrees = lambda mood, half: [(t, d) for t, _, d in music.theme_phrase(1, half, music.VN_SCALES[music.VN_MOODS[mood]["scale"]], 62, 1.0)]
    assert degrees("playful", 0) == degrees("sad", 0) == degrees("dark", 0)          # same rhythm, same tune
    assert [m for _, m, _ in music.theme_phrase(1, 0, music.VN_SCALES["bac"], 62, 1.0)] != [m for _, m, _ in music.theme_phrase(1, 0, music.VN_SCALES["oan"], 62, 1.0)]
    for th, halves in music.THEMES.items():
        for half in halves: assert sum(b for _, b in half) == 8, th
    a = music.render_section_vn("sad", .5, 9, 1, None, True, 1); b = music.render_section_vn("sad", .5, 9, 2, None, True, 1)
    c = music.render_section_vn("sad", .5, 9, 1, None, True, None)
    assert np.corrcoef(a["bau"], b["bau"])[0, 1] > 0.9 > np.corrcoef(a["bau"][:len(c["bau"])], c["bau"])[0, 1]   # the theme does not depend on the seed


if __name__ == "__main__":
    for k, f in list(globals().items()):
        if k.startswith("test_"): f(); print("ok", k)
