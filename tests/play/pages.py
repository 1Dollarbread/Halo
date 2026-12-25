"""Makes the pages the checks run on, in out/: test.html (the game with its insides reachable), test_slow.html (the same,
with a longer wait for slow machines), test_fb.html (with the pretend Firebase in fakefb/) and game.mjs (for eslint)."""
import pathlib, re
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE / "out"
OUT.mkdir(exist_ok=True)
(HERE / "shots").mkdir(exist_ok=True)
raw = (HERE.parent.parent / "HallowedWard.html").read_text(encoding="utf8")
(OUT / "game.mjs").write_text(max(re.findall(r'<script type="module">(.*?)</script>', raw, re.S), key=len), encoding="utf8")
s, n = re.subn(r"  FIREBASE:\{[^}]*\}\n", "  FIREBASE:null\n", raw)
assert n == 1, "could not switch Firebase off"
tail = "\n}\n</script>\n</body>"
assert s.count(tail) == 1
EXPOSE = (HERE / "expose.js").read_text(encoding="utf8").strip()
s = s.replace(tail, "\n" + EXPOSE + tail)
(OUT / "test.html").write_text(s, encoding="utf8")
a = "host the file on any static site and try again.'))}},15000)"
assert s.count(a) == 1
slow = s.replace(a, a.replace("15000", "90000"))
(OUT / "test_slow.html").write_text(slow, encoding="utf8")
(OUT / "test_fb.html").write_text(slow.replace("  FIREBASE:null\n", "  FIREBASE:{apiKey:'test',projectId:'demo-halo',appId:'x'}\n"), encoding="utf8")
print("test pages are in tests/play/out")
