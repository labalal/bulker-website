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
// The newest tags are v1.3.0-beta.2 (current beta) and v1.0.0 (latest
// stable). v1.3.0-alpha was superseded before it was tagged.

export interface BulkerVersion {
  version: string;
  date: string;
  status: 'released' | 'alpha' | 'beta' | 'pre-alpha' | 'in development';
  title: string;
  summary: string;
  changes: string[];
}

/** Version the current wiki pages (Installation, Commands, …) document. */
export const DOCS_VERSION = 'v1.3.0-beta.2';

export const VERSIONS: BulkerVersion[] = [
  {
    version: 'v1.3.0-beta.2',
    date: '2027-01-02',
    status: 'beta',
    title: 'Auto push to phone, ALAC controls, TUI setup & 2FA fixes',
    summary:
      'Current wiki pages document this beta. Adds automatic adb push of new downloads to a custom phone folder, separate Apple/YouTube formats, in-TUI first-run setup, robust Apple 2FA handling, and a Gruvbox dark palette.',
    changes: [
      '**Phone (adb) card on the Download screen:** `auto_push` sends new downloads to the phone after a download finishes; `←/→` toggles auto push; `Enter` edits the custom folder (`phone_music_dir`, default `/storage/emulated/0/Music`); `p` pushes now.',
      '**Faster transfer:** batched `adb push --sync` per target folder (skips unchanged files) with relative folders preserved; falls back to per-file push on older adb.',
      '**ALAC stays ALAC:** choosing ALAC Lossless / Hi-Res on the Download screen keeps the original ALAC file and clears `apple_to_flac`.',
      '**First-run setup in the TUI:** the Settings screen opens in setup mode; config saves on Esc/q and later sessions open the menu directly.',
      '**Apple login fixes:** stale 2FA challenges are cancelled and retried; failed codes clear the form so a new code can be requested.',
      '**Separate formats:** Apple Music and YouTube Music format selectors and downloaders are independent; YouTube format is `flac` or `opus`, Apple codec `alac-lossless`, `alac-hires`, `aac`, etc.',
      '**UI:** Gruvbox dark palette (`#282828` background, `#ebdbb2` text) with rounded provider cards.',
      '**Packaging:** `Cargo.toml`, flake, installers, AUR, Alpine and Homebrew metadata bumped to `1.3.0-beta.2`.',
    ],
  },
  {
    version: 'v1.3.0-beta.1',
    date: '2027-01-02',
    status: 'beta',
    title: 'Ratatui TUI foundation',
    summary:
      'Beta tag for the ratatui rewrite: provider/account screen, 2FA and Docker actions, tokio tool runner, plus the merge of the feature/provider-settings-tabs branch into dev.',
    changes: [
      'Ratatui 0.30 + crossterm TUI screens for menu, login, download, queue, wrapper, convert, settings, provider status and help.',
      'Provider/account actions for login, 2FA, Docker wrapper start/stop/restart/logs and folder write checks.',
      'Tokio-based tool runner; Apple/YouTube palettes and wrapper JSON 2FA login groundwork.',
    ],
  },
  {
    version: 'v1.3.0-alpha',
    date: 'not tagged (superseded by v1.3.0-beta.1)',
    status: 'alpha',
    title: 'Lean audio redesign (alpha)',
    summary:
      'Historical alpha snapshot before tagging; superseded by v1.3.0-beta.1 and v1.3.0-beta.2. The dev branch replaced the legacy ~6,700-line app with one ~3,000-line Rust crate (`bulker-rs`).',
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
      'First stable Bulker. This is the version the old single-page wiki and `public/release.json` snapshot describe (assets `bulker-rs-linux-x86_64`, `bulker-rs-macos-arm64`). Contains the now-removed legacy features; current wiki pages document v1.3.0-beta.2 instead — see Branches & feature status.',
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
