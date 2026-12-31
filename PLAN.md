# Bulker Documentation Website — Plan (implemented)

Status: **Svelte + Vite site on GitHub Pages**
<https://labalal.github.io/bulker-website/> — `npm run build` → `dist/`,
deployed by `.github/workflows/deploy-pages.yml` (Settings → Pages →
Source: GitHub Actions). This replaces the former single-file
`index.html`/`style.css`/`release.js` site and the Python
`sync-release.py` (now a Rust tool in `tools/sync-release/`). There is
no Python anywhere in this project, matching the Bulker repo itself.

## Design rules

- **Own minimalist look; ArchWiki et al. are inspiration only, not a
  template to clone.** No MediaWiki TOC box, no underlined wiki headings,
  no `#0645ad` wiki blue. Instead: slim sticky top bar (terminal `>_` mark,
  "bulker docs", release pill), left nav with search, slim right
  "On this page" rail, home-page hero with a terminal snippet, borderless
  tables (row rules only), dark terminal code blocks, warm off-white +
  ink + one deep-green accent (`#0f766e`). Restraint and readability are
  the borrowed lesson. Styles: `src/app.css`.
- **Svelte 5 + Vite, static output only.** Hash routing (`#/page/section`)
  so GitHub Pages (project sub-path `/bulker-website/`) needs no rewrites.
  Relative asset base (`base: './'` in `vite.config.js`).
- **Content is data:** `src/lib/content.ts` — typed pages/sections/blocks
  (paragraphs with `` `code` `` / `**bold**` inline markup, code fences,
  lists, tables, notes/warnings). The shell (`src/App.svelte`) renders
  every page the same way and auto-generates the "On this page" rail and prev/next nav.
- Max content width ~860px article / 1180px layout, print-friendly
  (top bar/nav/on-page rail/search hidden when printing).

## Pages (12)

Getting started: Welcome/Overview (engines, beginner path, the 3 repos,
quality rule) · Installation (all methods incl. AUR mirror, Nix, Windows)
· Build from source (Linux/Windows/macOS, Makefile/mise/Nix) · First run,
setup & the menu (every menu item + setup question, function-level).
Using Bulker: Commands & arguments (every flag, from the real parsers) ·
Configuration & directories (paths, `--dir`/`download_dir`/env vars, all
config keys) · Credentials, cookies & keyring (Bulker stores no secrets;
browser cookies, gamdl/wrapper auth, SSH keys for AUR/GitHub) · How it
works & code map (pipeline, per-file functions, state/security) · Apple
Music, wrapper-v2 & phone push · Audio quality.
Project: Branches & feature status (branch inventory, present-vs-removed
features) · Packaging & the AUR (both PKGBUILD copies, publish steps,
`-flto` workaround) · Development guide (incl. developing this wiki) ·
Troubleshooting & FAQ.

Content source of truth: Bulker `dev` (v1.3.0-alpha, binary
`bulker-rs`) — `rust/src/*.rs` parsers plus `docs/USER_GUIDE.md`,
`ARCHITECTURE.md`, `AUDIO_QUALITY.md`, `RELEASING.md`. Note the legacy
≤v1.0.0 commands (`tag`, `--dj-set`, `bridge`, `songs`, `check`,
`queue-from-file`, `archive-tui`, `plugin-tui`) are **removed** in the
redesign; the wiki documents the current CLI and flags the removals.

## Release connection (single source of truth)

One wiki for all binaries/install methods, always tracking the newest
release — no per-release website edits:

- Browser: live `api.github.com/repos/labalal/Bulker/releases/latest`
  fills the header version/date/notes link and per-platform download
  links affected by asset names (`data-asset-key` → suffix match).
- `public/release.json` (committed snapshot): refreshed daily by
  `.github/workflows/sync-release.yml`, which runs the **Rust** tool
  `tools/sync-release` (same env contract as the old Python script:
  `GITHUB_TOKEN`, `RELEASE_API_URL`, `RELEASE_JSON_PATH`, `GITHUB_OUTPUT`;
  on API failure it keeps the last good snapshot and exits 0). Fallback
  when the API is unreachable/rate-limited; static HTML values last resort.
- Main-repo release workflow needs **no** cross-repo secrets or dispatch:
  the connection is pulled from the website side only.
- The deploy workflow also runs the Rust sync before `npm run build`, so
  a fresh release appears in the snapshot even between daily runs
  (ephemeral workspace copy only; the committed snapshot is updated by
  the daily workflow).

## Deploy & versioning

- **Deploy:** one-time Settings → Pages → Source: GitHub Actions; after
  that, every push to `main` runs `deploy-pages.yml` (Rust sync → Vite
  build → Pages). Local: `npm run dev` / `npm run build && npm run preview`.
- **Versions:** `src/lib/versions.ts` is the registry (`DOCS_VERSION` +
  `VERSIONS`, newest first). The Changelog page renders one anchored
  section per version (v0.1.0-alpha pre-alpha → v1.0.0 → v1.2.0 betas →
  v1.3.0-alpha in development). Cut a wiki version per Bulker release: sync
  updates `release.json` automatically, maintainer updates content +
  registry, commits, tags `wiki-vX.Y.Z`, pushes `main` + tag. Tags (not
  branches) are the frozen snapshots; optional `wiki/vX.Y` branch only
  for backport fixes to an old version. Full procedure: wiki Development
  §5.

## Known follow-ups

- `aur-bulker` PKGBUILD and `Bulker/packaging/aur` are both at
  1.3.0alpha (`SKIP` checksum, tag v1.3.0-alpha): bump together with `updpkgsums` +
  `.SRCINFO` regeneration at release (documented on the wiki's
  Packaging page).
- AUR first publish still needs an AUR account + SSH key (registration
  was paused, HTTP 503); the GitHub-mirror `makepkg -si` path works today.
- A custom domain (e.g. `docs.<owned-domain>`) can be added later with a
  `CNAME` file — none is owned/assumed today.
