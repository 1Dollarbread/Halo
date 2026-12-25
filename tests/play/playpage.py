"""Makes the page the owner plays to test one stage: the whole game, plus a start list that jumps to each part of it.
    python3 playpage.py works        reads stages/works.js, writes out/play-works/index.html (publish this one)
                                     and out/works.html (the same page, for the checks)"""
import html, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent
name = sys.argv[1]
stage = (HERE / "stages" / f"{name}.js").read_text(encoding="utf8")
info = {k: re.search(rf"^\s*(?:/\* )?{k}: (.*?)(?: \*/)?$", stage, re.M).group(1).strip() for k in ("title", "intro", "about", "colour")}
s = (HERE.parent.parent / "HallowedWard.html").read_text(encoding="utf8")
def swap(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)
# its own save, and no Firebase: a test page must never be able to touch a real save
for k in ("save.v1", "party.v1", "cloud.v1", "save.bak.v1"):
    swap(f"'hallowed-ward.{k}'", f"'hw-test-{name}.{k}'")
s, n = re.subn(r"  FIREBASE:\{[^}]*\}\n", "  FIREBASE:null\n", s)
assert n == 1
swap("<title>Hallowed Ward</title>", f"<title>Hallowed Ward: {html.escape(info['title'])} test</title>\n<meta name=\"claude:search\" content=\"{html.escape(info['about'])}\">")
css = (HERE / "jumplist.css.html").read_text(encoding="utf8").replace("#ffb066", info["colour"])
box = f"""<div id="tt"><div><h1>{html.escape(info['title'])}</h1><p id="ttp">{html.escape(info['intro'])}</p><div id="ttv"><span>Your level:</span></div><ol id="ttl"></ol><label><input type="checkbox" id="ttg">I can\u2019t be hurt</label></div></div>
<button id="ttb" class="hid">Y: jump list</button>"""
seed = """<script>try{if(!localStorage.getItem('hw-test-NAME.save.v1'))localStorage.setItem('hw-test-NAME.save.v1',JSON.stringify({made:true,name:'Warden',level:14,attrs:{vit:5,end:3,ins:0,pre:5},ch1:{intro:true,tut:10,done:true,reward:true},nl:{seed:0,inv:[],cur:0,given:0}}))}catch(e){}</script>""".replace("NAME", name)
i = s.index(">", s.index("<body")) + 1
s = s[:i] + seed + css + box + s[i:]
tail = "\n}\n</script>\n</body>"
assert s.count(tail) == 1
js = (HERE / "jumplist.js").read_text(encoding="utf8").replace("/*STAGE*/", stage)
page = s.replace(tail, "\n" + js + "/*TEST*/" + tail)
d = HERE / "out" / f"play-{name}"
d.mkdir(parents=True, exist_ok=True)
(d / "index.html").write_text(page.replace("/*TEST*/", ""), encoding="utf8")
(HERE / "out" / f"{name}.html").write_text(page.replace("/*TEST*/", "window.__EV=s=>eval(s);window.__T={Dlg};"), encoding="utf8")
print(f"out/play-{name}/index.html ({len(page):,} characters)")
