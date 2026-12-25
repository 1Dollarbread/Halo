#!/usr/bin/env python3
"""Join source/, the Pillfront model and the enemy models (models/) into HallowedWard.html.
The version shown in the game is the number in VERSION plus a fingerprint of the build.

It also writes site/: the same game as site/index.html plus site/_headers, ready for a host to serve as it is
(Cloudflare, see wrangler.jsonc; Netlify, see netlify.toml).

Usage:  python3 build.py           rebuild HallowedWard.html and site/
        python3 build.py --check   exit 1 if HallowedWard.html or site/ is out of date
"""
import base64, hashlib, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent
ORDER = "p1.html p2.js p3.js p4.js p5.js p6.js p6c.js places.js p9a.js p9d.js p9c.js p9l.js p9m.js p9b.js p9e.js p9f.js p9g.js p9h.js p9i.js p9j.js p9k.js p9n.js p9o.js p9p.js p9q.js p9r.js p9s.js p9t.js p9u.js p9v.js p9w.js p9x.js p9y.js p9z.js q1.js q2.js q3.js q4.js q5.js q6.js q7.js q8.js q9.js q10.js q11.js q12.js q13.js q14.js q15.js q16.js q17.js q18.js q19.js q20.js q21.js q22.js q23.js q24.js p7.js".split()
# new stages: every source/s*.js (s13a.js, s13b.js, s14a.js ...) is picked up by itself, in name order, before p7.js.
# So nobody has to edit this list, and two people adding files never clash here
ORDER[-1:-1] = sorted(f.name for f in (pathlib.Path(__file__).resolve().parent / "source").glob("s[0-9]*.js"))
ART = [("artModels", "foes.glb")]
SLOT = '<script type="application/octet-stream" id="pillModelData" data-yaw="0"></script>'

def build():
    # the monsters (source/monsters.js, art/monsters.blend) took over from the first enemy models, so foes.glb stays out of the page
    order = [n for name in ORDER for n in (["monsters.js", name] if name == "p7.js" else [name])]
    art = [a for a in ART if a[1] != "foes.glb"] + [("monsterModels", "monsters.glb.gz"), ("biomeModels", "biomes.bin.gz")]
    parts = [(ROOT / "source" / name).read_text(encoding="utf-8") for name in order]
    if parts[0].count(SLOT) != 1:
        sys.exit("build.py: could not find the empty pillModelData tag in source/p1.html")
    model = base64.b64encode((ROOT / "models" / "pillfront_parts.glb").read_bytes()).decode()
    parts[0] = parts[0].replace(SLOT, SLOT.replace("></script>", f">{model}</script>"))
    # modelled enemies (made in Blender; sources in art/): each fills its own empty data tag
    for tag, fname in art:
        slot = f'<script type="application/octet-stream" id="{tag}"></script>'
        if parts[0].count(slot) != 1:
            sys.exit(f"build.py: could not find the empty {tag} tag in source/p1.html")
        data = base64.b64encode((ROOT / "models" / fname).read_bytes()).decode()
        parts[0] = parts[0].replace(slot, slot.replace("></script>", f">{data}</script>"))
    out = "".join(parts)
    # the version in the corner: the number in VERSION, plus a short fingerprint of everything built,
    # so two different builds never show the same label
    if out.count("__HW_VERSION__") != 1:
        sys.exit("build.py: could not find the version slot in source/p2.js")
    num = (ROOT / "VERSION").read_text(encoding="utf-8").strip() or "0"
    fp = hashlib.sha1(out.encode()).hexdigest()[:6]
    return out.replace("__HW_VERSION__", f"{num} ({fp})")

# browsers check for a newer version of the game each time the page loads
HEADERS = """/*
  Cache-Control: public, max-age=0, must-revalidate
"""

if __name__ == "__main__":
    out, target = build(), ROOT / "HallowedWard.html"
    files = {target: out, ROOT / "site" / "index.html": out, ROOT / "site" / "_headers": HEADERS}
    if "--check" in sys.argv:
        stale = [f.relative_to(ROOT).as_posix() for f, text in files.items() if not f.exists() or f.read_text(encoding="utf-8") != text]
        print("HallowedWard.html and site/ are up to date" if not stale else f"OUT OF DATE: {', '.join(stale)}: run python3 build.py")
        sys.exit(1 if stale else 0)
    (ROOT / "site").mkdir(exist_ok=True)
    for f, text in files.items():
        f.write_text(text, encoding="utf-8", newline="")
    print(f"Built {target.name} and site/index.html ({len(out.encode()):,} bytes)")
