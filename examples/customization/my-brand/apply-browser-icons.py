#!/usr/bin/env python3
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path


root = Path(sys.argv[1]).resolve()
frontend = root / "frontend"
index = frontend / "index.html"
app = frontend / "src" / "App.tsx"
nginx = root / "docker" / "all-in-one" / "nginx" / "nginx.conf"
assets = Path(__file__).resolve().parent / "public"
mount = frontend / "public" / "custom-brand"
assets_needed = ("favicon.png", "favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png")
icon_versions = {name: hashlib.sha256((assets / name).read_bytes()).hexdigest()[:12] for name in assets_needed}
document = index.read_text(encoding="utf-8")
original_app = app.read_text(encoding="utf-8")
nginx_config = nginx.read_text(encoding="utf-8")
root_icon = re.compile(r"(^[ \t]*)location = /favicon\.ico \{ access_log off; log_not_found off; \}", re.M)
nginx_config, changed = root_icon.subn(
    r"\1location = /favicon.ico { alias /app/frontend/dist/client/favicon.ico; types { image/x-icon ico; } access_log off; log_not_found off; }",
    nginx_config,
    count=1,
)
if changed != 1:
    sys.exit("The original Nginx root favicon location was not found.")
icon_line = re.compile(r'<link rel="icon"\s+type="image/svg\+xml"\s+href=\{getConfig\("VITE_APP_FAVICON", "/favicon\.svg"\)\}\s*/>')
if not icon_line.search(original_app) or '<!-- Favicon -->' not in document or '<!-- Theme colors -->' not in document:
    sys.exit("Use a clean Hi.Events v2.2.0 or Burmese v2.2.0 checkout; the original icon markup was not found.")

def href(name):
    return f"/custom-brand/{name}?v={icon_versions[name]}"

manifest_path = mount / "site.webmanifest"
manifest = json.loads((assets / "site.webmanifest").read_text(encoding="utf-8"))
for icon in manifest["icons"]:
    icon["src"] = href(Path(icon["src"]).name)
manifest_content = json.dumps(manifest, indent=2) + "\n"
manifest_version = hashlib.sha256(manifest_content.encode()).hexdigest()[:12]
head = (
    f'<link rel="apple-touch-icon" sizes="180x180" href="{href("apple-touch-icon.png")}">\n'
    f'      <link rel="manifest" href="/custom-brand/site.webmanifest?v={manifest_version}">\n\n      '
)
start = document.index("<!-- Favicon -->")
end = document.index("<!-- Theme colors -->")
document = document[:start] + head + document[end:]
document = document.replace(
    '<!--render-helmet--><title>Hi.Events</title><!--/render-helmet-->',
    f'<!--render-helmet--><title>Example Events</title>'
    f'<link data-rh="true" rel="shortcut icon" type="image/x-icon" sizes="48x48" href="{href("favicon.ico")}">'
    f'<link data-rh="true" rel="icon" type="image/png" href="{href("favicon.png")}">'
    '<!--/render-helmet-->',
)
new_links = '''<link rel="shortcut icon" sizes="48x48" type="image/x-icon" href="ICON_ICO"/>
                                        <link rel="icon" type={faviconType} href={faviconHref}/>'''
new_links = new_links.replace("ICON_ICO", href("favicon.ico"))
icon_init = '''    const favicon = getConfig("VITE_APP_FAVICON") || "/custom-brand/favicon.png";
    const faviconHref = favicon === "/custom-brand/favicon.png" ? "ICON_PNG" : favicon;
    const extension = favicon.split(/[?#]/, 1)[0].split(".").pop()?.toLowerCase();
    const faviconType = Object.entries({
        png: "image/png", svg: "image/svg+xml", ico: "image/x-icon",
    }).find(([format]) => format === extension)?.[1];

'''
application = icon_line.sub(new_links, original_app, count=1)
app_start = "    return (\n        <React.StrictMode>"
if app_start not in application:
    sys.exit("The App component could not be located")
application = application.replace(app_start, icon_init.replace("ICON_PNG", href("favicon.png")) + app_start, 1)
mount.mkdir(parents=True, exist_ok=True)
for resource in (*assets_needed, "wordmark.svg"):
    shutil.copyfile(assets / resource, mount / resource)
shutil.copyfile(assets / "favicon.ico", frontend / "public" / "favicon.ico")
manifest_path.write_text(manifest_content, encoding="utf-8", newline="\n")
index.write_text(document, encoding="utf-8", newline="\n")
app.write_text(application, encoding="utf-8", newline="\n")
nginx.write_text(nginx_config, encoding="utf-8", newline="\n")
print(f"Browser icons installed in {mount}. Build a new custom image with both SSR targets.")
