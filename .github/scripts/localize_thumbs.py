#!/usr/bin/env python3
"""
Makes every card thumbnail small and quick to show.

For each screenshot it writes:
  assets/thumbs/<repo>.webp           a 640 px wide WebP (typically 10-25 KB)
and records, in assets/data/:
  thumbs.json         repo -> local WebP path (auto-found screenshots)
  thumbs_src.json     repo -> the remote URL the WebP was made from (skips re-downloads)
  thumbs_manual.json  name -> WebP made from a hand-placed file in /thumbnails
  thumbs_lqip.json    name -> a ~400 byte blurred preview (inline data URI) the
                      page shows instantly while the real image loads

Needs Pillow. Run by .github/workflows/sync-repos.yml after find_thumbs.py.
"""

import base64
import io
import json
import os
import sys
import urllib.request

from PIL import Image

WIDTH = 640
QUALITY = 72
OUT_DIR = "assets/thumbs"
MANUAL_DIR = "thumbnails"
EXTS = (".jpg", ".jpeg", ".png", ".webp", ".gif")


def load(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def save(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(dict(sorted(data.items())), f, indent=2)
        f.write("\n")


def to_webp(im, dest):
    im = im.convert("RGB")
    if im.width > WIDTH:
        im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
    im.save(dest, "WEBP", quality=QUALITY, method=6)
    return im


def lqip(im):
    """A tiny blurred preview as a data URI."""
    tiny = im.copy()
    tiny.thumbnail((20, 20), Image.LANCZOS)
    buf = io.BytesIO()
    tiny.save(buf, "JPEG", quality=42, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


def main():
    thumbs = load("assets/data/thumbs.json", {})
    src = load("assets/data/thumbs_src.json", {})
    previews = load("assets/data/thumbs_lqip.json", {})
    os.makedirs(OUT_DIR, exist_ok=True)

    # ---- screenshots found inside repositories ----------------------------------
    out = {}
    for repo, value in thumbs.items():
        local = f"{OUT_DIR}/{repo}.webp"

        if not value.startswith("http"):
            # already local from an earlier run
            if os.path.exists(value) and value.endswith(".webp"):
                out[repo] = value
                continue
            remote = src.get(repo)
            if not remote:
                continue
            value = remote

        if src.get(repo) == value and os.path.exists(local) and repo in previews:
            out[repo] = local
            continue

        try:
            req = urllib.request.Request(value, headers={"User-Agent": "portfolio-thumb-localizer"})
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read()
            im = Image.open(io.BytesIO(data))
            im.seek(0)
            im = to_webp(im, local)
            previews[repo] = lqip(im)
            out[repo] = local
            src[repo] = value
            print(f"{repo}: {os.path.getsize(local) // 1024} KB")
        except Exception as e:  # keep the remote URL as a fallback
            print(f"{repo}: could not localize ({e})", file=sys.stderr)
            out[repo] = value

    # drop the old JPEG copies from before WebP
    for name in os.listdir(OUT_DIR):
        if name.endswith(".jpg"):
            os.remove(os.path.join(OUT_DIR, name))

    # ---- hand-placed files in /thumbnails ------------------------------------------
    manual = {}
    os.makedirs(f"{OUT_DIR}/manual", exist_ok=True)
    for name in sorted(os.listdir(MANUAL_DIR)):
        stem, ext = os.path.splitext(name)
        if ext.lower() not in EXTS:
            continue
        key = stem.lower()
        dest = f"{OUT_DIR}/manual/{key}.webp"
        source = os.path.join(MANUAL_DIR, name)
        try:
            if not (os.path.exists(dest) and os.path.getmtime(dest) >= os.path.getmtime(source) and key in previews):
                im = Image.open(source)
                im.seek(0)
                im = to_webp(im, dest)
                previews[key] = lqip(im)
                print(f"manual {key}: {os.path.getsize(dest) // 1024} KB")
            manual[key] = dest
        except Exception as e:
            print(f"manual {key}: could not convert ({e})", file=sys.stderr)

    save("assets/data/thumbs.json", out)
    save("assets/data/thumbs_src.json", src)
    save("assets/data/thumbs_manual.json", manual)
    save("assets/data/thumbs_lqip.json", previews)


if __name__ == "__main__":
    main()
