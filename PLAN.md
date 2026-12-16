# Bulker Documentation Website — Plan

Status: **live on GitHub Pages** (`index.html` + `style.css` at this repo root,
ArchWiki-style sidebar layout, plain HTML/CSS, black/grey/white with one
muted link blue).
Content will be expanded after reviewing the inspiration sites provided by
the maintainer. Publishing: GitHub Pages → <https://labalal.github.io/bulker-website/>
(already linked from `bulker` help output). A custom domain (e.g.
`docs.<owned-domain>`) can be added later with a `CNAME` file — no custom
domain is owned/assumed today.

## Design rules (non-negotiable)

- **Plain HTML + CSS only.** No frameworks (no React/Angular/Vue), no build
  step, no JavaScript required to read anything.
- **ArchWiki-inspired look:** MediaWiki-style table of contents box,
  heading underlines, small clean sans-serif text, light background,
  links in one muted blue. Minimal colour — no gradients, no dark theme
  toggle, no hero imagery.
- Max content width ~980px, readable line length, print-friendly.
- One stylesheet (`style.css`), semantic HTML5 (`header/nav/main/footer`),
  anchored headings so every section is deep-linkable — `bulker` help and
  error messages will link to anchors (e.g. `#troubleshooting`).

## Page structure (single page first, split only if it outgrows ~1500 lines)

1. **Overview** — what Bulker is, one-paragraph pitch, feature list,
   screenshot/terminal example placeholders.
2. **Installation** — matrix by OS × method:
   - curl installer (`install.sh`, prebuilt + checksum + deps)
   - Homebrew (`brew tap labalal/bulker && brew install bulker`)
   - AUR via GitHub mirror (`makepkg -si` from `aur-bulker`) + note that
     direct AUR publishing is pending registration reopening (HTTP 503)
   - From source (`make install`, needs cargo)
   - Alpine (`packaging/alpine/APKBUILD`)
   - Verify with `bulker doctor`; update/uninstall notes per method.
3. **Directory structure** — two levels:
   - *Project tree:* `rust/src/` module map (main = CLI/TUI menu,
     music = download/push/queue/tag/doctor, ytdlp, bridge, config, db,
     organizer, queue_organizer, tag, tui, plugin, security, log, perf,
     page_cache), `packaging/` (aur, homebrew, alpine), `docs/`,
     `extensions/browser/`, `plugins_example/`
   - *Runtime dirs:* `~/.local/bin/bulker`, `~/MusicDownloads/apple/<Artist>/<Album>/`,
     `~/MusicDownloads/DJ Sets/`, `~/MusicDownloads/phone-import/`,
     `~/.gamdl/config.yml`, `~/.cache/yt-x/` (mpv log), phone
     `/storage/emulated/0/Music/`
4. **How it works** — flow diagrams as text:
   `URL → classify (Apple gamdl / YouTube yt-dlp) → download into
   MusicDownloads (snapshot-diff) → optional --dj-set tag+playlist →
   push prompt → adb to phone Music → ClassiPod local scan or
   Navidrome/Subsonic streaming`. Plus: persistent queue (jsonl,
   resume-safe), browser bridge (cookies/Apple token), doctor checks.
5. **Commands reference** — every subcommand and flag, generated from
   actual `--help`/usage strings: `music`, `queue`, `push`, `tag`
   (`--dry-run/--strip/--from-phone/--push-back`), `check`, `songs`,
   `bridge`, `doctor`, `queue-from-file`, `archive-tui`, `plugin-tui`.
6. **Configuration** — env vars, gamdl config (cookies/token, wrapper-v2
   for ALAC, codec priority), yt-dlp cookies, Bulker config resolution.
7. **DJ sets, tagging & Cover Flow** — why DJ mixes are one file,
   `--dj-set` behaviour (preset codec, no organization, tagging pass,
   `.m3u` output), ClassiPod grouping rules (Album + Album Artist,
   embedded-art only, track/disc sorting), multi-artist tagging
   conventions, `bulker tag` ranking system (0–100 scores explained).
8. **Warnings & requirements** — read before installing:
   - Apple Music: active subscription + browser cookies required;
     cookies expire; ALAC needs wrapper-v2 running
   - YouTube: shared VPN/WARP egress IPs get bot-checked
     (“Sign in to confirm you're not a bot”) — use cookies or direct IP
   - `gamdl`/yt-dlp handle DRM-licensed streams under your own account;
     use only within your subscription terms
   - adb: USB debugging + device authorization on the phone
   - Software provided as-is, no warranty; back up your library before
     bulk retagging (`tag` writes in place; dry-run first)
9. **Troubleshooting** — doctor WARN meanings, bot-check fixes,
   `DrmLicenseError` on ALAC, binary “not found” (PATH, `bulker` vs
   legacy `bulker-rs`), policy/tagging surprises (Cover Flow splits).
10. **Development & packaging** — cargo build/test, `mise install`,
    release assets matrix + known gaps (Linux ARM64 asset missing in
    v1.0.0, no macOS Intel binary, `.deb` metadata present but no deb
    asset yet), AUR publish checklist for when registration reopens.
11. **Links** — GitHub repo, `aur-bulker` (AUR mirror), `homebrew-bulker`
    tap, upstream tools (gamdl, yt-dlp, ClassiPod, Navidrome).

## Binary rename record: `bulker-rs` → `bulker` (done 2026-12-15)

- Cargo package/bin renamed; all help/usage/docs/packaging now say `bulker`
- **Legacy exception:** GitHub release assets up to v1.0.0 keep the old
  filename (`bulker-rs-linux-x86_64`, `bulker-rs-macos-arm64`) because
  those releases are immutable. `install.sh` picks the prefix by version
  (`v1.0.0|v0.*` → `bulker-rs-`, later → `bulker-`); the Homebrew formula
  URLs pin the old asset names for v1.0.0. Next release renames assets to
  `bulker-<platform>` everywhere (workflow already updated).
- `bulker --help`/invalid-command output links the docs URL above.

## Inspiration sites (to be filled in by maintainer)

| Site | Borrow (layout/nav/typography) | Do NOT copy |
|------|----------------------------------|-------------|
| _(pending — maintainer to supply)_ | | |

## Release connection (single source of truth)

One wiki for all binaries/install methods, always tracking the newest
release — no per-release site edits:

- `release.js` (vanilla JS, ~30 lines): fetches
  `api.github.com/repos/labalal/Bulker/releases/latest`, fills
  `[data-release=version|published|html_url]` and `[data-asset-key]`
  download links by platform suffix (works when assets rename
  `bulker-rs-*` → `bulker-*`).
- `release.json` (committed snapshot): refreshed daily by
  `.github/workflows/sync-release.yml` (`sync-release.py`, stdlib only,
  GITHUB_TOKEN auth, manual `workflow_dispatch` too). Fallback when the
  API is unreachable/rate-limited; static HTML values are the last resort.
- Main-repo release workflow needs **no** cross-repo secrets or dispatch:
  connection is pulled from the website side only.

## Build order

1. ✅ Scaffold `docs/index.html` + `style.css` (this plan's structure)
2. Review inspiration sites → adjust style/layout only, keep no-framework rule
3. Fill each section from `README.md`, `docs/USER_GUIDE.md`,
   `docs/SYSTEM_DESIGN.md`, `docs/FEATURES.md`, `docs/APPLE_ALAC.md`
4. Add terminal screenshots/examples; enable GitHub Pages
   (repo Settings → Pages → Deploy from branch → `/docs`)
5. Split into sub-pages only if the single page becomes unwieldy;
   keep URLs/anchors stable for `bulker` help deep links
