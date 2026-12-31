# bulker-website — Bulker documentation wiki

Svelte 5 + Vite static documentation site for
[Bulker](https://github.com/labalal/Bulker), published via GitHub Pages:
<https://labalal.github.io/bulker-website/>

Own minimalist docs design — merely *inspired* by clean doc sites like
ArchWiki (restraint, typography), not a clone of any of them: slim top
bar with terminal wordmark + release pill, left nav with search, right
"On this page" rail, hero on the home page, dark terminal code blocks,
warm off-white/ink with one deep-green accent. See `src/app.css`.
Hash routing, so GitHub Pages needs no rewrite rules.

## Layout

- `src/lib/content.ts` — **all wiki content as data** (pages/sections/blocks).
  Edit this file to change the wiki. Inline markup: `` `code` `` and `**bold**`.
- `src/App.svelte` — shell: top bar, nav + search, on-page rail, article rendering,
  latest-release line (live GitHub API → `release.json` snapshot → static).
- `src/app.css` — the only stylesheet.
- `tools/sync-release/` — small **Rust** tool (replaces the former
  `sync-release.py`; no Python anywhere in this project) that refreshes
  `public/release.json` from `labalal/Bulker`'s latest release.
- `public/release.json` — committed release snapshot (daily-synced, fallback).
- `.github/workflows/deploy-pages.yml` — build + deploy `dist/` to Pages.
- `.github/workflows/sync-release.yml` — daily Rust sync + commit snapshot.

## Develop / build

```bash
npm install
npm run dev        # Vite dev server
npm run build      # → dist/ (what GitHub Pages serves)

# release sync tool (Rust):
cargo run --manifest-path tools/sync-release/Cargo.toml
# env: GITHUB_TOKEN (optional), RELEASE_API_URL, RELEASE_JSON_PATH, GITHUB_OUTPUT
```

Deploy (one-time: Settings → Pages → Source: **GitHub Actions**; then just
push to `main` — the `deploy-pages` workflow publishes
<https://labalal.github.io/bulker-website/>). Full steps are on the wiki's
Development page §5.

## Wiki versioning (per Bulker version + changelog)

- `src/lib/versions.ts` — registry: `DOCS_VERSION` (version the reference
  pages describe) + `VERSIONS` (one changelog entry per Bulker release,
  newest first, from `v0.1.0-alpha` pre-alpha to current). The wiki's
  **Changelog by version** page renders it, one anchored section per version.
- `public/release.json` syncs itself daily (Rust tool): header pill and
  download links always show the newest Bulker release automatically.
- New Bulker release → (1) sync updates the snapshot, (2) update
  `content.ts`, add a `VERSIONS` entry, bump `DOCS_VERSION`,
  (3) commit + `git tag wiki-vX.Y.Z` + push. Tags are the frozen
  per-version snapshots; `main` always deploys latest. See wiki
  Development §5 "Deploying this wiki & versioning it" for the full
  branching model (incl. when an optional `wiki/vX.Y` branch is worth it).

## How the site stays current (one connection to releases)

The wiki is the **single docs source for every binary/install method**
(curl, Homebrew, AUR mirror in `labalal/aur-bulker`, Nix, Windows, source),
and it always describes **only the newest Bulker release**:

```
labalal/Bulker releases/latest
  ├─► browser (live GitHub API → version + download links in the header)
  └─► sync-release.yml (daily Action, Rust tool) → public/release.json snapshot → fallback
```

No per-release website edits: publish a new Bulker release and the site
picks it up at runtime, or within a day via the scheduled sync. With
JavaScript off, the page still shows the last synced version.
Canonical long-form docs stay in the main repo's `docs/*.md`
(USER_GUIDE, ARCHITECTURE, AUDIO_QUALITY, RELEASING); this repo is the
presentation layer — keep `src/lib/content.ts` in sync with the CLI when
flags/keys change (see PLAN.md).
