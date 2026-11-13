"""Pack one existing Cinder Below source tree for offline browser play."""
import argparse
import base64
import json
from pathlib import Path
import re

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path, help="directory containing index.html and the original modules")
parser.add_argument("output", type=Path, help="standalone .html output")
parser.add_argument("--seed", type=int, default=20261114, help="default preview seed")
args = parser.parse_args()
if not 1 <= args.seed <= 0xffffffff:
    parser.error("--seed must be between 1 and 4294967295")

def data_uri(data, mime):
    return "data:" + mime + ";base64," + base64.b64encode(data).decode("ascii")

def inline_assets(source):
    mime_types = {".png": "image/png", ".wav": "audio/wav", ".ogg": "audio/ogg"}
    return {
        path.relative_to(source / "assets").as_posix(): data_uri(path.read_bytes(), mime_types[path.suffix])
        for path in sorted((source / "assets").rglob("*"))
        if path.suffix in mime_types
    }

def inline_modules(source):
    modules = {}
    for path in sorted(source.glob("*.js")):
        script = path.read_text(encoding="utf-8")
        script = re.sub(r"(from )'\./([\w-]+\.js)'", r"\1'cinder/\2'", script)
        script = script.replace("new URL(`./assets/${name}`, import.meta.url).href", "window.cinderAsset(name)")
        script = script.replace("new URL(`./assets/${file}`, import.meta.url).href", "window.cinderAsset(file)")
        script = script.replace("fetch(`./assets/${name}.wav`)", "fetch(window.cinderAsset(`${name}.wav`))")
        script = script.replace("`./assets/${MUSIC_CUES[cue].file}`", "window.cinderAsset(MUSIC_CUES[cue].file)")
        if path.name == "app.js":
            # The offline build uses the chosen seed at normal pace as well as in tests.
            seed_line = "const seed = testMode ? Number(query.get('seed')) : 0;"
            if seed_line not in script:
                raise ValueError("app.js seed selection has changed")
            script = script.replace(seed_line, "const seed = window.cinderPreviewSeed();")
        modules["cinder/" + path.name] = data_uri(script.encode("utf-8"), "text/javascript;charset=utf-8")
    return {"imports": modules}

html = (args.source / "index.html").read_text(encoding="utf-8")
html = re.sub(r'<link rel="stylesheet" href="\./([^"]+)" />', lambda match: "<style>\n" + (args.source / match[1]).read_text(encoding="utf-8") + "\n</style>", html)
icon = data_uri((args.source / "favicon.svg").read_bytes(), "image/svg+xml")
html = html.replace('href="./favicon.svg"', f'href="{icon}"')
html = html.replace('class="wordmark" href="./"', 'class="wordmark" href=""')
assets = json.dumps(inline_assets(args.source), separators=(",", ":"))
imports = json.dumps(inline_modules(args.source), separators=(",", ":"))
loader = f"""<script>window.cinderAsset = (assets => name => assets[name])({assets});</script>
<script>window.cinderPreviewSeed = () => Number(new URL(location.href).searchParams.get("seed")) || {args.seed};</script>
<script type="importmap">{imports}</script>
<script type="module">import "cinder/app.js";</script>"""
entry = '<script type="module" src="./app.js"></script>'
if entry not in html:
    raise ValueError("index.html entry module has changed")
html = html.replace(entry, loader)
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(html, encoding="utf-8")
print(f"{args.output.resolve()} ({args.output.stat().st_size:,} bytes)")
