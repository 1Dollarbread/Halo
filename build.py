#!/usr/bin/env python3
"""Join source/, the Pillfront model and the enemy models (models/) into HallowedWard.html.

Usage:  python3 build.py           rebuild HallowedWard.html
        python3 build.py --check   exit 1 if HallowedWard.html is out of date
"""
import base64, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent
ORDER = "p1.html p2.js p3.js p4.js p5.js p6.js p6c.js p9a.js p9d.js p9c.js p9l.js p9m.js p9b.js p9e.js p9f.js p9g.js p9h.js p9i.js p9j.js p9k.js p9n.js p9o.js p9p.js p9q.js p7.js".split()
ART = [("artModels", "foes.glb")]
SLOT = '<script type="application/octet-stream" id="pillModelData" data-yaw="0"></script>'

def build():
    parts = [(ROOT / "source" / name).read_text(encoding="utf-8") for name in ORDER]
    if parts[0].count(SLOT) != 1:
        sys.exit("build.py: could not find the empty pillModelData tag in source/p1.html")
    model = base64.b64encode((ROOT / "models" / "pillfront_parts.glb").read_bytes()).decode()
    parts[0] = parts[0].replace(SLOT, SLOT.replace("></script>", f">{model}</script>"))
    # modelled enemies (made in Blender; sources in art/): each fills its own empty data tag
    for tag, fname in ART:
        slot = f'<script type="application/octet-stream" id="{tag}"></script>'
        if parts[0].count(slot) != 1:
            sys.exit(f"build.py: could not find the empty {tag} tag in source/p1.html")
        data = base64.b64encode((ROOT / "models" / fname).read_bytes()).decode()
        parts[0] = parts[0].replace(slot, slot.replace("></script>", f">{data}</script>"))
    return "".join(parts)

if __name__ == "__main__":
    out, target = build(), ROOT / "HallowedWard.html"
    if "--check" in sys.argv:
        same = target.exists() and target.read_text(encoding="utf-8") == out
        print("HallowedWard.html is up to date" if same else "HallowedWard.html is OUT OF DATE: run python3 build.py")
        sys.exit(0 if same else 1)
    target.write_text(out, encoding="utf-8", newline="")
    print(f"Built {target.name} ({len(out.encode()):,} bytes)")
