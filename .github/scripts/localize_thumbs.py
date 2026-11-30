#!/usr/bin/env python3
"""
Turns the remote screenshot URLs in assets/data/thumbs.json into small local
files, so visitors download a ~50 KB, 720 px wide JPEG per card instead of a
full-size screenshot (often several hundred KB or a few MB).

  assets/data/thumbs.json      repo -> "assets/thumbs/<repo>.jpg" (or the remote URL if it failed)
  assets/data/thumbs_src.json  repo -> the remote URL the local file was made from

A repo is only downloaded again when its source image URL changes. Needs Pillow.
"""

import io
import json
import os
import sys
import urllib.request

from PIL import Image

WIDTH = 720
QUALITY = 78
OUT_DIR = "assets/thumbs"


def load(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def main():
    thumbs = load("assets/data/thumbs.json", {})
    src = load("assets/data/thumbs_src.json", {})
    os.makedirs(OUT_DIR, exist_ok=True)

    out = {}
    for repo, value in thumbs.items():
        # already a local path from a previous run: keep it
        if not value.startswith("http"):
            out[repo] = value
            continue

        local = f"{OUT_DIR}/{repo}.jpg"
        if src.get(repo) == value and os.path.exists(local):
            out[repo] = local
            continue

        try:
            req = urllib.request.Request(value, headers={"User-Agent": "portfolio-thumb-localizer"})
            with urllib.request.urlopen(req, timeout=40) as r:
                data = r.read()
            im = Image.open(io.BytesIO(data))
            im.seek(0)
            im = im.convert("RGB")
            if im.width > WIDTH:
                im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
            im.save(local, "JPEG", quality=QUALITY, optimize=True, progressive=True)
            out[repo] = local
            src[repo] = value
            print(f"{repo}: {os.path.getsize(local) // 1024} KB")
        except Exception as e:  # keep the remote URL as a fallback
            print(f"{repo}: could not localize ({e})", file=sys.stderr)
            out[repo] = value

    with open("assets/data/thumbs.json", "w", encoding="utf-8") as f:
        json.dump(dict(sorted(out.items())), f, indent=2)
        f.write("\n")
    with open("assets/data/thumbs_src.json", "w", encoding="utf-8") as f:
        json.dump(dict(sorted(src.items())), f, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()
