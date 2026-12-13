#!/usr/bin/env python3
"""Builds the static pages: python3 build.py  (src/pages/*.html -> ./*.html)"""
import re, pathlib
root = pathlib.Path(__file__).parent
P = root / "src" / "partials"
part = {n: (P / f"{n}.html").read_text() for n in ("head", "sprite", "header", "footer")}
campus = (P / "campus.svg").read_text()
for page in sorted((root / "src" / "pages").glob("*.html")):
    raw = page.read_text()
    m = re.match(r"<!--meta\n(.*?)\n-->\n", raw, re.S)
    meta = dict(l.split(": ", 1) for l in m.group(1).splitlines()); body = raw[m.end():]
    name = page.stem; key = "home" if name == "index" else name
    robots = "\n<meta name=\"robots\" content=\"noindex,nofollow\">" if meta.get("robots") == "noindex" else ""
    head = part["head"].replace("{{TITLE}}", meta["title"]).replace("{{DESC}}", meta["desc"]).replace("{{SEARCH}}", meta["search"]).replace("{{PAGE}}", key).replace("<meta name=\"theme-color\"", robots.strip() + "\n<meta name=\"theme-color\"" if robots else "<meta name=\"theme-color\"")
    header = part["header"]
    for k in ("home", "about", "academics", "journey", "donors", "donate", "admin"):
        header = header.replace("{{A_%s}}" % k, "active" if k == key else "")
    footer = part["footer"]
    for k in ("home", "about", "academics", "journey", "donors", "donate", "admin"):
        footer = footer.replace("{{A_%s}}" % k, "active" if k == key else "")
    scripts = "".join(f'<script src="{s}"></script>\n' for s in meta.get("scripts", "").split())
    footer = footer.replace("{{SCRIPTS}}\n", scripts)
    (root / f"{name}.html").write_text(head + part["sprite"] + header + body.replace("{{CAMPUS}}", campus) + footer)
    print("built", name + ".html")
