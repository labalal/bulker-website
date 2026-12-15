#!/usr/bin/env python3
"""Sync release.json with the newest Bulker release (single connection).

Fetches labalal/Bulker's latest GitHub release and rewrites the small
release.json snapshot next to this script when the tag changed. The
website's release.js uses the live API first and this file as fallback,
so the wiki always describes the newest binary across every install
method (curl, brew, AUR mirror, source) with zero per-release edits here.

Env: GITHUB_TOKEN (optional, raises API rate limits), RELEASE_API_URL
(test override), RELEASE_JSON_PATH (test override).
On API failure: warns, keeps the existing snapshot, exits 0.
"""
import json
import os
import pathlib
import sys
import urllib.request

API = os.environ.get("RELEASE_API_URL", "https://api.github.com/repos/labalal/Bulker/releases/latest")
OUT = pathlib.Path(os.environ.get("RELEASE_JSON_PATH", pathlib.Path(__file__).parent / "release.json"))


def emit(changed, tag):
    gh_out = os.environ.get("GITHUB_OUTPUT")
    if gh_out:
        with open(gh_out, "a") as fh:
            fh.write(f"tag_name={tag}\nchanged={str(changed).lower()}\n")


def main():
    req = urllib.request.Request(API, headers={"Accept": "application/vnd.github+json", "User-Agent": "bulker-website-sync"})
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            rel = json.loads(resp.read().decode())
    except Exception as e:  # keep last good snapshot; never clobber on failure
        print(f"warning: release fetch failed ({e}); keeping existing release.json", file=sys.stderr)
        tag = json.loads(OUT.read_text())["tag_name"] if OUT.exists() else ""
        emit(False, tag)
        return 0
    data = {
        "tag_name": rel["tag_name"],
        "name": rel.get("name"),
        "published_at": rel.get("published_at"),
        "html_url": rel.get("html_url"),
        "assets": [
            {
                "name": a["name"],
                "browser_download_url": a["browser_download_url"],
                "size": a.get("size"),
                "digest": a.get("digest"),
            }
            for a in rel.get("assets", [])
        ],
    }
    old_tag = json.loads(OUT.read_text())["tag_name"] if OUT.exists() else None
    if old_tag == data["tag_name"]:
        print(f"up to date: {data['tag_name']}")
        emit(False, data["tag_name"])
        return 0
    OUT.write_text(json.dumps(data, indent=2) + "\n")
    print(f"synced {old_tag} -> {data['tag_name']} ({len(data['assets'])} assets)")
    emit(True, data["tag_name"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
