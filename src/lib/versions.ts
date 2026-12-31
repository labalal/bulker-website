// Bulker version registry + per-version changelog data.
//
// This is the wiki's versioning source of truth, separate from the
// synced release snapshot (public/release.json, refreshed daily by the
// Rust sync tool from github.com/labalal/Bulker releases/latest).
//
// Sync workflow for a new Bulker release:
//   1. Bulker tags vX.Y.Z        → sync tool updates release.json
//      (header pill + downloads move automatically, no wiki edit).
//   2. Maintainer updates content.ts for CLI changes and adds a new
//      entry at the TOP of VERSIONS below (newest first), bumps
//      DOCS_VERSION, and tags this repo `wiki-vX.Y.Z`.
//   3. Push to main              → deploy-pages workflow publishes.
//
// Dates/tags below are the real Bulker git tags (verified 2026-12-31).
// The newest tags are v1.2.0-beta.5 (experimental) and v1.0.0 (public
// release). v1.3.0-alpha exists in Cargo.toml/packaging on dev but is NOT
// tagged/released yet — labelled alpha, not a release.

export interface BulkerVersion {
  version: string;
  date: string;
  status: 'released' | 'alpha' | 'beta' | 'pre-alpha' | 'in development';
  title: string;
  summary: string;
  changes: string[];
}

/** Version the current wiki pages (Installation, Commands, …) document. */
export const DOCS_VERSION = 'v1.3.0-alpha';

export const VERSIONS: BulkerVersion[] = [
  {
    version: 'v1.3.0-alpha',
    date: 'not yet tagged',
    status: 'alpha',
    title: 'Lean audio redesign (alpha)',
    summary:
      'Current wiki pages document this alpha. The dev branch replaces the legacy ~6,700-line app with one ~3,000-line Rust crate (`bulker-rs`). Not yet tagged or released — the latest synced public release is still v1.0.0, and the newest git tag is v1.2.0-beta.5.',
    changes: [
      '**Removed:** `tag` (Cover Flow ranking), `--dj-set`, `bridge` + browser extension, `check`, `songs` + SQLite db, `queue-from-file`, `archive-tui`, `plugin-tui`, and dead modules. Old guides describing these no longer apply.',
      '**Kept, simplified:** `music`/`download`, persistent `queue` with pause/retry, `convert` (lossless-only FLAC), `wrapper status/start/stop/logs/auth`, `push` (adb), `config show/path/set`, `setup`, `doctor [--online]`.',
      '**TUI:** minimalist ANSI menu (0–7) with Apple Music pink/red (`#FA2D48`) and YouTube Music red (`#FF0033`) palettes. `config set theme apple|youtube|auto`; menu option 7 cycles themes.',
      '**Wrapper login:** `bulker-rs wrapper auth` is a small JSON client for wrapper-v2: `POST /session/login`, pending 2FA challenge resume, `POST /session/challenge` with 6-digit code. It never saves the password. Menu option 4 has relogin (`a`).',
      '**ClassiPod / Android ALAC:** Android Media3 has no ALAC decoder. ClassiPod fork enables media_kit (libmpv/FFmpeg) on Android for ALAC `.m4a`; `--to-flac` remains the cross-player workaround.',
      '**Docs:** EarPods USB-C 24-bit/48 kHz limit, Arch Linux free music stack, no-root EQ, kHz/bit-depth/kbps and Atmos notes.',
      '**Packaging prepared, pending tag:** versions are 1.3.0-alpha; AUR pkgver is 1.3.0alpha (source tag v1.3.0-alpha), Alpine pkgver is 1.3.0_alpha, Homebrew Nix and installers use 1.3.0-alpha with SKIP/placeholder hashes.',
    ],
  },
  {
    version: 'v1.2.0-beta.1 to v1.2.0-beta.5',
    date: '2026-12-12',
    status: 'beta',
    title: 'Experimental release-workflow betas (never stabilized)',
    summary:
      'Five beta tags cut on 2026-12-12 while the release pipeline was being fixed. No stable v1.2.0 was released; work continued into v1.0.0 and later the redesign. Listed for completeness so the tag sequence is not confusing.',
    changes: [
      'beta.1/beta.2/beta.5: version bumps for release-workflow testing.',
      'beta.3: scope the `--as-needed` linker flag to Linux only.',
      'beta.4: drop `target-cpu=native` so CI binaries stay portable.',
    ],
  },
  {
    version: 'v1.0.0',
    date: '2026-12-14',
    status: 'released',
    title: 'First stable release (legacy app)',
    summary:
      'First stable Bulker. This is the version the old single-page wiki and `public/release.json` snapshot describe (assets `bulker-rs-linux-x86_64`, `bulker-rs-macos-arm64`). Contains the now-removed legacy features; current wiki pages document v1.3.0-alpha instead — see Branches & feature status.',
    changes: [
      'Full legacy CLI/TUI: `music` (gamdl/yt-dlp), persistent `queue`, `push` (adb), `tag` Cover Flow fill/ranking + `--strip`, `--dj-set` tagging pass with `.m3u` output, `check`, `songs` library DB, `bridge` browser pairing, `archive-tui`/`plugin-tui`.',
      'Apple: gamdl wrapper auth forced for ALAC, verified end-to-end; `--to-flac` added for ClassiPod/ALAC-less players; `--aria2c` optional acceleration.',
      'Downloads organized by uploader with embedded thumbnails; queue made persistent/resumable with security hardening (bridge/doctor).',
      'Safety: no secret storage, doctor made honest (real PASS/FAIL per part).',
      'Packaging: `Makefile` clone-and-build, AUR PKGBUILD v1.0.0 with `-flto` strip fix + generated `.SRCINFO` (mirrored in `labalal/aur-bulker`), Homebrew formula synced to release hashes, curl installer with checksum verification.',
      'Prebuilt assets: Linux x86_64 and macOS arm64 only (Windows/ARM64: source). Binary in assets named `bulker-rs-*`.',
    ],
  },
  {
    version: 'v1.0.0-beta.1',
    date: '2026-11-14',
    status: 'beta',
    title: 'First beta',
    summary: 'Beta cut a month before v1.0.0 stable, on the road from the `revamp` branch (merged via PR #2).',
    changes: [
      'GitHub Actions release workflow path fixes; dotfiles added to `.gitignore`.',
      'Homebrew formula synced toward beta hashes (`bridge`/`doctor` caveats).',
      'Core feature set essentially as in v1.0.0, still being hardened (queue persistence, ALAC wrapper runbook, doctor honesty landed around this period).',
    ],
  },
  {
    version: 'v0.1.0-alpha.2',
    date: '2026-11-07',
    status: 'pre-alpha',
    title: 'Pre-alpha, second tag',
    summary: 'Second pre-alpha tag, same day as the first. Early Rust release pipeline exists; feature set in flux, no stability promises.',
    changes: [
      'GitHub Actions updated for the Rust release workflow.',
      'No separate detailed changelog was preserved for alpha tags — see git history around 2026-11-07 (`git log --before=2026-11-08`).',
    ],
  },
  {
    version: 'v0.1.0-alpha',
    date: '2026-11-07',
    status: 'pre-alpha',
    title: 'First tagged Bulker (pre-alpha)',
    summary: 'The first numbered Bulker tag: “Prepare v0.1.0 pre-alpha release”. Everything from here to v1.0.0 (revamp merge, system-design audit, ALAC wrapper verification, persistent queue) is the road to stable in the entries above.',
    changes: [
      'First tagged pre-alpha release of the Rust CLI/TUI wrapper (yt-dlp + gamdl engines).',
      'No detailed changelog preserved; later versions supersede it entirely.',
    ],
  },
];
