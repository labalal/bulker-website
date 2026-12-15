# bulker-website — Bulker documentation

Plain HTML/CSS documentation site for [Bulker](https://github.com/labalal/Bulker),
published via GitHub Pages: <https://labalal.github.io/bulker-website/>

- `index.html` — the whole site (single page, anchored sections)
- `style.css` — the only stylesheet (ArchWiki-inspired, no frameworks, no JavaScript)
- `PLAN.md` — content plan / structure / build order

Canonical long-form docs (USER_GUIDE, SYSTEM_DESIGN, FEATURES, APPLE_ALAC)
live in the main Bulker repo under `docs/`; this repo is the presentation
layer. Edit `index.html` directly and push to `main` to update the site.

## How the site stays current (one connection to releases)

The wiki is the **single docs source for every binary/install method**
(curl, Homebrew, AUR mirror, source, Alpine), and it always describes
**only the newest Bulker release**:

```
labalal/Bulker releases/latest
  ├─► release.js  (browser, live GitHub API → fills version + download links)
  └─► sync-release.yml (daily Action) → release.json snapshot → release.js fallback
```

No per-release website edits: publish a new Bulker release and the site
picks it up at runtime, or within a day via the scheduled sync. With
JavaScript off, the page still shows the last synced version from the
static HTML/`release.json`. Canonical long-form docs stay in the main
repo's `docs/*.md`; this repo is presentation only.
