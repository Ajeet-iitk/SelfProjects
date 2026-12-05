#!/usr/bin/env python3
"""
Counts the forks of this repository and lists the ones that chose to be shown.

Writes assets/data/community.json:
  { "repo": "owner/name", "forks": 12, "sites": [ { "owner", "repo", "url" }, ... ] }

A fork is only listed when its owner has filled in the repository's Website
field (About -> Website). Setting it is the opt-in. Only public information is
read: the username, repository name and that website.
"""

import json
import os
import sys
import urllib.error
import urllib.request

TOKEN = os.environ.get("GH_TOKEN", "")
REPO = os.environ.get("GITHUB_REPOSITORY") or "Ajeet-iitk/SelfProjects"
MAX_SITES = 30


def api(path):
    req = urllib.request.Request(
        "https://api.github.com" + path,
        headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "portfolio-community",
            **({"Authorization": f"Bearer {TOKEN}"} if TOKEN else {}),
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        print(f"{path}: HTTP {e.code}", file=sys.stderr)
    except Exception as e:
        print(f"{path}: {e}", file=sys.stderr)
    return None


def main():
    info = api(f"/repos/{REPO}")
    old = {}
    try:
        with open("assets/data/community.json", encoding="utf-8") as f:
            old = json.load(f)
    except Exception:
        pass

    if not info:
        # keep whatever we had if GitHub could not be reached
        return

    sites = []
    page = 1
    while page <= 3:
        forks = api(f"/repos/{REPO}/forks?per_page=100&page={page}&sort=newest")
        if not forks:
            break
        for f in forks:
            home = (f.get("homepage") or "").strip()
            if not home:
                continue
            if not home.lower().startswith(("http://", "https://")):
                home = "https://" + home
            sites.append({"owner": f["owner"]["login"], "repo": f["name"], "url": home, "_p": f.get("pushed_at") or ""})
        if len(forks) < 100:
            break
        page += 1

    sites.sort(key=lambda s: s["_p"], reverse=True)
    for s in sites:
        s.pop("_p", None)

    out = {"repo": REPO, "forks": int(info.get("forks_count", 0)), "sites": sites[:MAX_SITES]}
    if out == {k: old.get(k) for k in out}:
        return
    with open("assets/data/community.json", "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)
        f.write("\n")
    print(f"forks: {out['forks']}, listed: {len(out['sites'])}")


if __name__ == "__main__":
    main()
