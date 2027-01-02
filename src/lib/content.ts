// Wiki content for Bulker. Block types keep pages data-driven:
// the Svelte shell renders one generic article layout (minimalist docs:
// top bar, left nav, right on-page rail) for every page. ArchWiki was
// inspiration for restraint only — this is not a clone of that layout.
//
// Source of truth: labalal/Bulker branch dev (v1.3.0-alpha,
// binary `bulker-rs`) and its docs/USER_GUIDE.md, ARCHITECTURE.md,
// AUDIO_QUALITY.md, RELEASING.md. When the CLI changes, update both
// the repo docs and this file in the same release.

export type Block =
  | { t: 'p'; text: string }
  | { t: 'h3'; text: string }
  | { t: 'code'; lines: string }
  | { t: 'list'; items: string[] }
  | { t: 'note'; title: string; text: string }
  | { t: 'warn'; title: string; text: string }
  | { t: 'table'; head: string[]; rows: string[][] };

export interface Section { id: string; title: string; blocks: Block[] }
export interface Page {
  id: string;
  title: string;
  group: string;
  intro: string;
  sections: Section[];
}

const p = (text: string): Block => ({ t: 'p', text });
const h3 = (text: string): Block => ({ t: 'h3', text });
const code = (lines: string): Block => ({ t: 'code', lines });
const list = (...items: string[]): Block => ({ t: 'list', items });
const note = (title: string, text: string): Block => ({ t: 'note', title, text });
const warn = (title: string, text: string): Block => ({ t: 'warn', title, text });
const table = (head: string[], rows: string[][]): Block => ({ t: 'table', head, rows });

export const GROUPS = ['Getting started', 'Using Bulker', 'ClassiPod', 'Project'] as const;

export const PAGES: Page[] = [
  // ---------------------------------------------------------------- HOME
  {
    id: 'home',
    title: 'Welcome / Overview',
    group: 'Getting started',
    intro:
      'Bulker is a small cross-platform terminal tool that downloads music you are entitled to, from YouTube Music / YouTube and Apple Music, at the best quality the source offers. It does not reimplement downloaders: it drives proven external engines.',
    sections: [
      {
        id: 'what-it-is',
        title: '1. What Bulker is (and is not)',
        blocks: [
          p('Bulker itself is one small Rust binary (`bulker-rs`, about 3,000 lines) that handles **setup, URL routing, quality rules, a persistent queue, pacing/rate limits, wrapper-v2 control and health checks**. The actual downloading is done by external tools:'),
          table(
            ['Job', 'Engine', 'Required?'],
            [
              ['YouTube / YouTube Music audio, playlists, browser cookies', '**yt-dlp**', 'Required'],
              ['Apple Music streams and codecs (AAC, ALAC, Atmos)', '**gamdl** (external tool)', 'Only for Apple Music'],
              ['Apple Lossless licence contexts (ALAC / Hi-Res Lossless)', '**wrapper-v2** (local Docker service)', 'Only for ALAC tiers'],
              ['Audio extraction, ffprobe checks, lossless FLAC transcode', '**ffmpeg** + **ffprobe**', 'Required'],
              ['Faster multi-connection downloads', '**aria2c** (optional, 16 balanced connections)', 'Optional'],
              ['Push music to an Android phone', '**adb** (Android platform-tools)', 'Optional'],
            ],
          ),
          p('Bulker is **not** a streaming service, a media server, or a DRM circumvention tool for content you do not own. It works with streams your own accounts are entitled to, under those services\' terms. It never bundles Apple libraries, wrapper-v2 images, or anyone\'s credentials.'),
          warn('Read this first', 'Apple Music downloading needs an active Apple Music subscription and a signed-in gamdl/wrapper session. YouTube Premium quality needs a browser signed in to YouTube Music. Cookies and sessions expire — when auth fails, sign in again (see Credentials, cookies & keyring). Software is provided as-is, MIT-licensed, without warranty.'),
        ],
      },
      {
        id: 'beginner-path',
        title: '2. Beginner path (5 minutes)',
        blocks: [
          p('If you have never seen Bulker before, follow this order. Each step links to the full page.'),
          list(
            '**Install it** — one line on Linux/macOS (`curl … install.sh`), `install.ps1` on Windows, Homebrew, AUR, Nix, or build from source. See Installation.',
            '**Run setup once** — `bulker-rs` with no arguments (or `bulker-rs setup`) asks which browser you are signed in to YouTube Music with, where downloads go, and which Apple quality you want. See First run & the menu.',
            '**Check everything** — `bulker-rs doctor` verifies every tool and auth piece and prints the exact fix for anything missing. `bulker-rs doctor --online` also tests real YouTube extraction.',
            '**Download one song** — `bulker-rs music "https://music.youtube.com/watch?v=…"` or any Apple Music link. No URL at all opens a paste loop.',
            '**Learn the rest** — Commands & arguments explains every flag; Configuration explains where files live and how to point Bulker at a directory; Credentials explains cookies, passwords and keyrings (short version: Bulker stores none of them).',
          ),
          code('# Linux / macOS — install, set up, check, download\ncurl -fsSL https://raw.githubusercontent.com/labalal/Bulker/main/install.sh | sh\nbulker-rs setup\nbulker-rs doctor\nbulker-rs music "https://music.youtube.com/watch?v=VIDEO_ID"'),
        ],
      },
      {
        id: 'repos',
        title: '3. The three repositories',
        blocks: [
          table(
            ['Repository', 'What it is', 'Where it is used'],
            [
              ['**labalal/Bulker**', 'The program itself: Rust CLI (`rust/`), installers, packaging sources, long-form docs in `docs/`', 'Code, releases, CI (GitHub + Codeberg mirror)'],
              ['**labalal/aur-bulker**', 'Standalone AUR packaging repo: `PKGBUILD` + `.SRCINFO` only. Canonical GitHub mirror; publish target is `aur.archlinux.org/bulker`', 'Arch Linux users install from here (`yay/paru -S bulker` once published, or `makepkg -si` today)'],
              ['**labalal/bulker-website**', 'This wiki. Svelte + Vite static site, GitHub Pages, Rust release-sync tool', 'https://labalal.github.io/bulker-website/ — you are here'],
              ['**labalal/Classipod-ALAC**', 'Fork of ClassiPod (iPod-Classic-style Flutter player) adding Android ALAC `.m4a` playback via media_kit — so Bulker\'s Apple Lossless downloads play on Android', 'Play Bulker-pushed music on your phone. See the ClassiPod pages →'],
            ],
          ),
          p('The main repo also keeps **copies** of the packaging files under `packaging/` (`aur/`, `homebrew/`, `alpine/`). The AUR copy inside Bulker and the `aur-bulker` repo must be bumped together at release time — see Packaging & the AUR for the checklist and a known version mismatch between the two copies.'),
          note('One wiki, every binary', 'This site always describes the **newest Bulker release**. A small Rust tool (`tools/sync-release/` in this repo) refreshes `release.json` daily from the GitHub Releases API; the page header shows the latest version and download links live. With JavaScript off you still get the last synced snapshot. No per-release website edits are needed.'),
        ],
      },
      {
        id: 'the-rules',
        title: '4. The quality rule',
        blocks: [
          p('Bulker downloads the **best quality from the source** and never fakes detail:'),
          list(
            '**Apple Music:** AAC 256 kbps, Lossless ALAC, Lossless 24-bit/48 kHz, **Hi-Res Lossless 24-bit/192 kHz**, or Dolby Atmos — whatever tier the release actually offers.',
            '**YouTube Music:** links are rewritten to `music.youtube.com` so Premium Opus (~256 kbps) is available with a signed-in browser.',
            '**`convert` to FLAC works only on lossless input** (ALAC, FLAC, PCM, TrueHD/MLP, WavPack). It refuses MP3/AAC/Opus, because FLAC cannot restore lost detail.',
            '**No automatic remaster filters.** No loudness normalisation, EQ, denoise or AI "upscaling" is applied to downloads. See Audio quality for the full explanation.',
          ),
        ],
      },
    ],
  },

  // ---------------------------------------------------------- INSTALLATION
  {
    id: 'installation',
    title: 'Installation',
    group: 'Getting started',
    intro:
      'Every install method installs the same `bulker-rs` binary. Required runtime tools are `yt-dlp` and `ffmpeg` (which includes `ffprobe`); `aria2`, `adb`, Docker and `gamdl` are optional and explained below. After any install, run `bulker-rs doctor`.',
    sections: [
      {
        id: 'matrix',
        title: '1. Choose your method',
        blocks: [
          table(
            ['Method', 'Platform', 'Command'],
            [
              ['curl installer (prebuilt)', 'Linux x86_64, macOS arm64', '`curl -fsSL https://raw.githubusercontent.com/labalal/Bulker/main/install.sh | sh`'],
              ['Homebrew', 'macOS arm64, Linux x86_64 (Linuxbrew)', '`brew tap labalal/bulker && brew install bulker`'],
              ['Windows installer (prebuilt)', 'Windows x86_64', '`powershell -ExecutionPolicy Bypass -File .\\install.ps1`'],
              ['AUR mirror (GitHub)', 'Arch-based distros', '`git clone https://github.com/labalal/aur-bulker.git && cd aur-bulker && makepkg -si`'],
              ['Nix flake', 'Nix / NixOS', '`nix build .#default && ./result/bin/bulker-rs setup`'],
              ['From source', 'Linux, Windows, macOS (needs Rust)', 'See Build from source'],
              ['Alpine', 'Alpine Linux', 'Source-build with `packaging/alpine/APKBUILD` (abuild)'],
            ],
          ),
          p('Prebuilt release assets exist for **Linux x86_64, Windows x86_64 and macOS arm64** (plus `install.sh` / `install.ps1` and `.sha256` checksums). On macOS Intel, Linux ARM64 without a prebuilt asset, or anywhere else: build from source.'),
        ],
      },
      {
        id: 'curl-unix',
        title: '2. Linux / macOS — curl installer',
        blocks: [
          code('curl -fsSL https://raw.githubusercontent.com/labalal/Bulker/main/install.sh | sh\n\n# options:\n./install.sh --with-gamdl     # also install gamdl (Apple Music)\n./install.sh --system         # install to /usr/local/bin (needs sudo)\n./install.sh --no-deps        # skip yt-dlp/ffmpeg installation attempts\n./install.sh --version v1.3.0-alpha # pin a specific release tag'),
          p('The installer downloads the prebuilt binary for your OS/arch, verifies its SHA-256 checksum when a checksum tool is available, installs to `~/.local/bin/bulker-rs` (or `/usr/local/bin` with `--system`), and warns if that folder is not on your `PATH`. Add it if needed:'),
          code('export PATH="$HOME/.local/bin:$PATH"   # add to ~/.bashrc or ~/.zshrc to keep it'),
          p('It also tries to install the required runtime tools (`yt-dlp`, `ffmpeg`) with your system package manager. If that fails (unusual distro, no sudo), install them manually first, then re-run — `bulker-rs doctor` will tell you exactly what is missing.'),
        ],
      },
      {
        id: 'windows-install',
        title: '3. Windows — PowerShell installer',
        blocks: [
          code('# in the cloned Bulker folder, in PowerShell:\npowershell -ExecutionPolicy Bypass -File .\\install.ps1\n\n# optional: pin a version\npowershell -ExecutionPolicy Bypass -File .\\install.ps1 -Version v1.3.0-alpha'),
          p('This downloads `bulker-rs-windows-x86_64.exe`, verifies SHA-256, installs to `%LOCALAPPDATA%\\Bulker\\bin`, adds that folder to your **user** `PATH` (open a new terminal afterwards), and runs `bulker-rs setup`.'),
          p('Runtime tools on Windows are easiest with winget:'),
          code('winget install yt-dlp.yt-dlp Gyan.FFmpeg\nwinget install aria2.aria2        # optional: faster downloads\nwinget install Google.PlatformTools  # optional: adb for phone push'),
          note('Docker on Windows', 'Apple ALAC/Hi-Res Lossless needs wrapper-v2 under Docker. Install Docker Desktop, make sure it is running, then follow the setup walkthrough (Apple Music & wrapper-v2). Keep the wrapper on `http://127.0.0.1:8080` — its API has no auth.'),
        ],
      },
      {
        id: 'homebrew',
        title: '4. macOS / Linuxbrew — Homebrew',
        blocks: [
          code('brew tap labalal/bulker && brew install bulker\nbulker-rs setup && bulker-rs doctor'),
          p('The formula (`packaging/homebrew/bulker.rb` in the Bulker repo; canonical copy in the `labalal/homebrew-bulker` tap) depends on `ffmpeg` and `yt-dlp`, so both are pulled in automatically. Optional extras from the formula caveats:'),
          code('brew install aria2                 # faster 16-connection downloads\nbrew install android-platform-tools # adb push to phone\n# gamdl is external: uv tool install "gamdl[widevine]"'),
          p('Maintainers: after a release, replace the two `UPDATE_WITH_*_SHA256` placeholders in the formula with the uploaded `.sha256` values before pushing the tap. See Releasing in `docs/RELEASING.md` of the Bulker repo.'),
        ],
      },
      {
        id: 'aur-install',
        title: '5. Arch Linux — AUR (aur-bulker repo)',
        blocks: [
          code('# Once published on the AUR:\nyay -S bulker        # or: paru -S bulker\n\n# Works today, no AUR account needed (GitHub mirror):\ngit clone https://github.com/labalal/aur-bulker.git\ncd aur-bulker\nmakepkg -si'),
          p('Runtime dependencies (`ffmpeg`, `aria2`, `yt-dlp`, `android-tools` in the mirror PKGBUILD) are pulled automatically; `makedepends` is `cargo`. The package builds from the tagged source archive and installs `/usr/bin/bulker-rs` plus the README under `/usr/share/doc/bulker/`. Apple Music support additionally needs gamdl: `uv tool install "gamdl[widevine]"`.'),
          p('Two copies of this PKGBUILD exist — `Bulker/packaging/aur/` and the `aur-bulker` repo (both `pkgver=1.3.0alpha` with `_tag="v1.3.0-alpha"`, checksum still `SKIP` pending the tag). They must stay synchronised; run `updpkgsums` and regenerate `.SRCINFO` after tagging. Full publishing steps and the `-flto` build workaround are on Packaging & the AUR.'),
        ],
      },
      {
        id: 'nix-install',
        title: '6. Nix / NixOS',
        blocks: [
          code('nix build .#default\n./result/bin/bulker-rs setup\n\nnix develop    # dev shell: Rust, yt-dlp, ffmpeg, aria2 on PATH'),
          p('`flake.nix` builds `rust/` with pinned `rust/Cargo.lock` (`importCargoLock`, no manual hash) and wraps the binary so `yt-dlp`, `ffmpeg` and `aria2` are always on its `PATH`. Update the `version` in `flake.nix` and the packaging files for each release.'),
        ],
      },
      {
        id: 'verify-update-remove',
        title: '7. Verify, update, uninstall',
        blocks: [
          code('bulker-rs doctor            # required parts must say PASS\nbulker-rs doctor --online   # + live YouTube extraction test\nbulker-rs --version'),
          list(
            '**Update (curl/Homebrew/winget):** re-run the installer, or `brew upgrade bulker`. Config (`config.toml`) and queue (`queue.txt`) are never touched by updates.',
            '**Update (AUR):** `yay -S bulker` again, or re-run `makepkg -si` in `aur-bulker`.',
            '**Update (source):** `git pull`, then rebuild (see Build from source).',
            '**Uninstall:** remove the binary (`rm ~/.local/bin/bulker-rs`, `brew uninstall bulker`, `yay -R bulker`, or `make uninstall`). Your downloads stay. To remove settings too, delete the config folder shown by `bulker-rs config path` — but first copy out anything you need; queue and config live there.',
          ),
          warn('Binary name', 'The binary is named **`bulker-rs`** in current (v1.3.0-alpha / redesign) builds. Very old v1.0.0-era docs and assets used the same name in release files (`bulker-rs-linux-x86_64`); if a guide says just `bulker`, it usually means the same program. If `bulker-rs: command not found`, your `~/.local/bin` (or `%LOCALAPPDATA%\\Bulker\\bin`) is probably not on `PATH`.'),
        ],
      },
    ],
  },

  // ------------------------------------------------------- BUILD FROM SOURCE
  {
    id: 'build-from-source',
    title: 'Build from source',
    group: 'Getting started',
    intro:
      'Bulker is a single Rust crate in `rust/` — no CMake, no Python, no code generation. Building needs Rust (stable) plus the runtime tools `yt-dlp` and `ffmpeg` at run time. This page covers Linux, Windows and macOS, plus the Makefile, `mise` and Nix shortcuts.',
    sections: [
      {
        id: 'prereqs',
        title: '1. Prerequisites',
        blocks: [
          table(
            ['Need', 'Linux', 'Windows', 'macOS'],
            [
              ['Rust toolchain', '`curl --proto \'=https\' --tlsv1.2 -sSf https://sh.rustup.rs \\| sh` or your distro package', 'Install Rustup from rustup.rs (MSVC toolchain)', '`brew install rust` or rustup script'],
              ['Runtime: yt-dlp + ffmpeg', 'Your package manager (`sudo pacman -S yt-dlp ffmpeg`, `apt install ffmpeg yt-dlp`, …)', '`winget install yt-dlp.yt-dlp Gyan.FFmpeg`', '`brew install yt-dlp ffmpeg`'],
              ['Optional: aria2, adb, Docker, gamdl', 'Package manager / Docker Engine / `uv tool install "gamdl[widevine]"`', 'winget / Docker Desktop / uv or pipx', 'brew / Docker Desktop / uv or pipx'],
            ],
          ),
          p('Check the toolchain before building: `rustc --version && cargo --version`. The crate pins edition 2021 and only three dependencies (`serde`, `toml`, `mimalloc`).'),
        ],
      },
      {
        id: 'linux-build',
        title: '2. Linux & macOS (terminal)',
        blocks: [
          code('# 1. get the source\ngit clone https://github.com/labalal/Bulker.git\ncd Bulker\n\n# 2. build the release binary (a few minutes the first time)\ncargo build --release --manifest-path rust/Cargo.toml\n\n# 3. run it directly / install it\n./rust/target/release/bulker-rs setup\nmake install            # installs to ~/.local/bin/bulker-rs\n\n# 4. verify\nbulker-rs doctor'),
          p('The `Makefile` is just a friendly front-end over cargo:'),
          table(
            ['Command', 'What it does'],
            [
              ['`make` / `make build`', '`cargo build --release --manifest-path rust/Cargo.toml`'],
              ['`make install`', 'Builds, then installs to `$(PREFIX)/bin` (default `~/.local/bin`). Use `sudo make install PREFIX=/usr/local` for a system install'],
              ['`make uninstall`', 'Removes `$(PREFIX)/bin/bulker-rs`'],
              ['`make check`', '`cargo check` (fast type-check, no codegen)'],
              ['`make test`', '`cargo test` unit tests'],
              ['`make clean`', '`cargo clean` (deletes `rust/target/`)'],
            ],
          ),
          note('Running without installing', '`cargo run --manifest-path rust/Cargo.toml -- setup` (or `mise run menu`) runs straight from the source tree. The binary lands at `rust/target/release/bulker-rs` (add `.exe` on Windows).'),
        ],
      },
      {
        id: 'windows-build',
        title: '3. Windows (PowerShell)',
        blocks: [
          code('# 1. prerequisites (once): install Rustup (rustup.rs), then:\nwinget install yt-dlp.yt-dlp Gyan.FFmpeg\nwinget install aria2.aria2            # optional\n\n# 2. get the source and build\ngit clone https://github.com/labalal/Bulker.git\ncd Bulker\ncargo build --release --manifest-path rust/Cargo.toml\n\n# 3. run / install\n.\\rust\\target\\release\\bulker-rs.exe setup\n# install manually:\nmkdir %LOCALAPPDATA%\\Bulker\\bin -Force\ncopy rust\\target\\release\\bulker-rs.exe %LOCALAPPDATA%\\Bulker\\bin\\\n# (or just run .\\install.ps1, which also fixes PATH and runs setup)'),
          p('Notes specific to Windows: the binary is `bulker-rs.exe`; config lives in `%APPDATA%\\Bulker\\config.toml`; the code looks up tools on `PATH` including `.exe`/`.bat` extensions (`util.rs`). If `cargo` says a linker is missing, install the **Visual Studio Build Tools** (MSVC v143 toolchain) — that is the default Rust linker on Windows.'),
          p('Docker Desktop is only needed for Apple ALAC/Hi-Res (wrapper-v2). YouTube and Apple AAC work without it.'),
        ],
      },
      {
        id: 'mise-nix',
        title: '4. Shortcuts: mise and Nix',
        blocks: [
          code('# mise (toolchain + task runner, see mise.toml)\nmise install          # stable Rust + rust-analyzer\nmise run build        # cargo build --release\nmise run check        # cargo check\nmise run lint         # clippy -D warnings\nmise run test         # cargo test\nmise run fmt          # cargo fmt\nmise run quality      # fmt + lint + test\nmise run menu         # cargo run (guided menu)\n\n# Nix\nnix build .#default && ./result/bin/bulker-rs doctor\nnix develop           # shell with Rust + runtime tools'),
        ],
      },
      {
        id: 'build-flags',
        title: '5. Build profiles & common failures',
        blocks: [
          list(
            '**Release profile:** `opt-level 3`, fat LTO, `codegen-units 1`, `panic=abort`, stripped, mimalloc global allocator (`rust/Cargo.toml`). Expect a ~4–5 MB binary.',
            '**Debug build for contributors:** plain `cargo build` (debug assertions on) or the `release-with-debug` profile (`cargo build --profile release-with-debug`) when you need symbols.',
            '**`-flto` link errors on Arch (`undefined symbol: mi_* / sqlite3_*`):** if your `makepkg.conf` enables GCC `-flto=auto`, strip it — the AUR PKGBUILD already does this in `build()`; plain cargo/rustup builds are unaffected. See Packaging & the AUR.',
            '**Network errors while fetching crates:** `CARGO_NET_RETRY=3` is set by `mise.toml`; retry the build. `Cargo.lock` is committed, so versions are reproducible.',
            '**`yt-dlp`/`ffmpeg` not found at run time:** that is a runtime issue, not a build issue — run `bulker-rs doctor` for the exact fix.',
          ),
        ],
      },
    ],
  },

  // -------------------------------------------------------------- FIRST RUN
  {
    id: 'first-run',
    title: 'First run, setup & the menu',
    group: 'Getting started',
    intro:
      'Running `bulker-rs` with no arguments opens the guided menu (and runs the setup walkthrough on first use). Every menu item and every setup question is listed here, with what the code actually does for each.',
    sections: [
      {
        id: 'menu',
        title: '1. The guided menu, item by item (main.rs: run_menu)',
        blocks: [
          code('bulker-rs            # or explicitly: bulker-rs menu'),
          table(
            ['Choice', 'What happens', 'Code path'],
            [
              ['`1` Download music', 'Prompts "Paste URL(s), one per line. Empty line finishes", then downloads them at best source quality', '`read_urls()` → `run_music()` → `engine::download_all()`'],
              ['`2` Queue downloads', 'Shows the queue, then accepts `a` (add URLs), `r` (run queue), `c` (clear) or Enter (back)', '`queue::run()` — `queue.txt` next to config'],
              ['`3` Convert to FLAC', 'Asks for a file or folder, converts lossless M4A/ALAC inside it to FLAC (keeps originals)', '`audio::run_convert()`'],
              ['`4` Wrapper-v2', 'Prints endpoint reachability, Apple session state, docker containers and compose file. Actions: `s` start, `x` stop, `l` logs, `a` relogin (Apple ID + 2FA JSON login), Enter back', '`wrapper::print_status()` / `wrapper::run()`'],
              ['`5` Doctor', 'Checks tools, config, wrapper session (and optionally YouTube online)', '`setup::run_doctor(cfg, false)`'],
              ['`6` Guided setup', 'Re-runs the full first-run walkthrough and saves config', '`setup::run_setup()`'],
              ['`7` Theme', 'Cycles TUI palette: auto → apple (#FA2D48) → youtube (#FF0033) → auto, saved in config', '`tui::cycle_theme()`'],
              ['`0` / `q` / empty', 'Quit', 'returns 0'],
              ['anything else', 'Prints "`\'x\'` is not 0-7, try again" and re-shows the menu', '—'],
            ],
          ),
          p('First run: if no `config.toml` exists yet, the walkthrough runs before the menu appears. Inside `music`, if no config exists you are asked "First run: set up Bulker now? [Y/n]" first.'),
        ],
      },
      {
        id: 'setup-steps',
        title: '2. The setup walkthrough (setup.rs: run_setup)',
        blocks: [
          list(
            '**Detected tools** — prints `yt-dlp`, `ffmpeg`, `ffprobe`, `aria2c`, `gamdl`, `docker`, `adb` with PASS/WARN marks and whether each is required or optional.',
            '**Browser choice** — "Which browser are you signed in to YouTube Music with?" Pick from the list (Firefox, Chrome, Edge, Brave, Chromium, Vivaldi, Opera, Safari…), type a name or `name:profile` (e.g. `chrome:Default`), or `0` for "None / cookies.txt later". This only stores the browser *name* in config — yt-dlp reads the cookies itself later.',
            '**Download folder** — defaults to `~/MusicDownloads`; change now or later with `config set download_dir` or per-run `--dir`.',
            '**YouTube format** — default `opus` (best quality/size). `flac` is only a container choice for the source audio; it does not make YouTube lossless.',
            '**Apple codec** — `aac` (default), `alac`, `alac-lossless`, `alac-hires`, or `atmos`. Choosing an ALAC tier opens the wrapper walkthrough.',
            '**Apple lossless walkthrough** (only for ALAC tiers) — checks gamdl and Docker, shows how to point `wrapper_dir` at your wrapper-v2 folder, starts the wrapper when found, and tells you to run `bulker-rs wrapper auth` once (interactive Apple ID + 2FA through wrapper-v2). **Never `docker compose down -v`** — the volume holds your Apple session.',
            '**aria2c** — asks whether to route downloads through aria2c and how many connections (default 16, clamped 1–32).',
            '**Save + next steps** — writes `config.toml` (settings only, no secrets), prints `bulker-rs doctor` and `bulker-rs music "<url>"` as the next commands.',
          ),
          code('bulker-rs setup       # re-run the walkthrough any time\nbulker-rs doctor        # verify after setup\nbulker-rs doctor --online'),
        ],
      },
      {
        id: 'first-download',
        title: '3. Your first downloads',
        blocks: [
          code('# YouTube Music / YouTube — best available audio\nbulker-rs music "https://music.youtube.com/watch?v=VIDEO_ID"\n\n# YouTube with a chosen container format\nbulker-rs music URL --format opus\n\n# Apple Music — AAC (no wrapper needed)\nbulker-rs music "https://music.apple.com/us/album/…/123456"\n\n# Apple Music — Hi-Res Lossless (needs wrapper-v2 + wrapper auth)\nbulker-rs music URL --apple-codec alac-hires\n\n# Best tier available per track\nbulker-rs music URL --apple-priority alac-hires,alac-lossless,alac,aac'),
          p('Files land in `~/MusicDownloads/apple/…` for Apple Music and `~/MusicDownloads/<uploader>/…` for YouTube/other yt-dlp sites, unless you pass `--dir DIR` or set `download_dir`. Running `bulker-rs music` with **no URL** starts the paste loop (one URL per line, empty line finishes).'),
        ],
      },
    ],
  },

  // --------------------------------------------------------------- COMMANDS
  {
    id: 'commands',
    title: 'Commands & arguments',
    group: 'Using Bulker',
    intro:
      'The complete command surface of the current CLI (`bulker-rs help`), generated from `main.rs` dispatch and each module\'s parser. Exit codes: 0 = success, 1 = runtime failure, 2 = usage/parse error.',
    sections: [
      {
        id: 'top-level',
        title: '1. Top-level commands',
        blocks: [
          table(
            ['Command', 'What it does'],
            [
              ['(no arguments)', 'Guided menu (runs setup on first use)'],
              ['`menu`', 'Guided menu, explicitly'],
              ['`setup`', 'First-run walkthrough: browser cookies, Apple wrapper, quality, aria2c'],
              ['`doctor [--online]`', 'Check tools, config, auth and wrapper-v2; `--online` also tests YouTube extraction. Exit 1 if any required part fails'],
              ['`music [options] [URL…]` (alias `download`)', 'Download Apple Music (gamdl) / YouTube (yt-dlp). No URLs → paste loop'],
              ['`queue add|list|remove|clear|run`', 'Persistent download queue (see §3)'],
              ['`convert [--replace] PATH…`', 'Lossless ALAC/M4A/TrueHD → FLAC; refuses lossy sources'],
              ['`wrapper [status|start|stop|logs]`', 'Control wrapper-v2 (Apple ALAC). Default action: `status`'],
              ['`push [options] [DIR]`', 'Push downloads to an adb phone'],
              ['`config [show|path|set KEY VALUE]`', 'Show/print or change settings. Default: `show`'],
              ['`help` / `-h` / `--help`', 'Print usage'],
              ['`version` / `-V` / `--version`', 'Print `bulker-rs <version>`'],
            ],
          ),
          p('Unknown commands print usage and exit 2. Unknown options in any subcommand also exit 2 (never silently ignored). URLs starting with `-` are rejected by validation — use `--` before URLs if your shell pastes oddly.'),
        ],
      },
      {
        id: 'music-flags',
        title: '2. `music` arguments (engine.rs: parse_args)',
        blocks: [
          table(
            ['Argument', 'Values / default', 'Meaning'],
            [
              ['`--format F`', '`opus` (default) \\| `flac` \\| `mp3` \\| `m4a`', 'YouTube container/codec choice'],
              ['`--apple-codec C`', '`aac` \\| `alac` \\| `alac-lossless` \\| `alac-hires` \\| `atmos`', 'Single Apple codec to request from gamdl'],
              ['`--apple-priority LIST`', 'e.g. `alac-hires,alac-lossless,alac,aac`', 'Ordered fallback list; best available tier wins per track'],
              ['`--to-flac` / `--no-flac`', 'off / on', 'Transcode **new lossless** Apple `.m4a` files to FLAC after download (AAC fallbacks left as `.m4a`)'],
              ['`--aria2c` / `--no-aria2c`', 'config default', 'Route yt-dlp through aria2c when installed (16 connections, capped)'],
              ['`--dir DIR`', '`download_dir` config', 'Download into this folder for this run only'],
              ['`--`', '—', 'Everything after `--` is treated as a URL'],
              ['`-h` / `--help`', '—', 'Print top-level usage'],
            ],
          ),
          p('Routing: hosts `music.apple.com`, `itunes.apple.com`, `geo.music.apple.com` go to gamdl; everything else goes to yt-dlp (YouTube links rewritten to `music.youtube.com`). Invalid URLs are skipped with a warning; if none remain, exit 1. Flags override `config.toml` for that run only — nothing is saved.'),
          code('# examples\nbulker-rs music "https://music.youtube.com/watch?v=…" --format opus\nbulker-rs music "https://music.apple.com/…" --apple-codec alac-hires --to-flac\nbulker-rs music URL1 URL2 --dir ~/MusicDownloads/test --aria2c'),
        ],
      },
      {
        id: 'queue-flags',
        title: '3. `queue` arguments (queue.rs)',
        blocks: [
          code('bulker-rs queue add URL...        # append (dedupes, skips invalid)\nbulker-rs queue list               # numbered list (default action)\nbulker-rs queue remove N...        # remove by 1-based number(s)\nbulker-rs queue clear              # empty the queue\nbulker-rs queue run [options]      # download in order, resume-safe'),
          table(
            ['`queue run` option', 'Default', 'Meaning'],
            [
              ['`--attempts N`', '`queue_attempts` (3)', 'Retries per item before stopping (item stays queued)'],
              ['`--pause SECS`', '`queue_pause_secs` (30)', 'Wait between attempts — survives network loss'],
              ['`--format F`', 'config', 'YouTube format for queued downloads'],
              ['`--apple-codec C` / `--apple-priority L`', 'config', 'Apple codec[/priority] for queued downloads'],
              ['`--to-flac` / `--no-flac`', 'config', 'Lossless-only FLAC pass'],
              ['`--dir DIR`', 'config', 'Output folder for this run'],
              ['`--aria2c` / `--no-aria2c`', 'config', 'Use aria2c backend when installed'],
            ],
          ),
          p('Queue semantics: one URL per line in `queue.txt` (next to `config.toml`). `run` takes the first item, downloads it, and removes it with an atomic temp-file+rename **only after success**. On failure it pauses and retries; if attempts run out, the item stays at the front and Bulker exits 1 — re-run `queue run` after fixing the network/auth. yt-dlp `--continue` lets partial files resume. Lines starting with `#` are comments.'),
        ],
      },
      {
        id: 'convert-wrapper-push',
        title: '4. `convert`, `wrapper`, `push`',
        blocks: [
          h3('`convert` — lossless → FLAC (audio.rs)'),
          code('bulker-rs convert song.m4a              # keeps the original\nbulker-rs convert --replace song.m4a    # deletes source after success\nbulker-rs convert ~/MusicDownloads/apple # folder: all .m4a/.alac inside'),
          p('`--keep` explicitly keeps originals (default). A folder argument recurses and picks `.m4a`/`.alac` files. Each file is probed with `ffprobe`; lossy codecs (MP3/AAC/Opus…) are refused with "FLAC cannot restore lost detail". Tags and cover art are preserved; output is non-empty-checked before `--replace` deletes anything.'),
          h3('`wrapper` — wrapper-v2 control (wrapper.rs)'),
          table(
            ['Action', 'What it does'],
            [
              ['`status` (default)', 'Endpoint URL, TCP reachability, loopback warning, `/session` Apple state, docker containers, compose file path'],
              ['`start`', '`docker compose up -d` for the compose file found via `BULKER_WRAPPER_DIR` → `wrapper_dir` → `~/wrapper-v2`, `~/Projects/wrapper-v2` (and `wrapper` variants); waits up to ~10 s for the port'],
              ['`stop`', '`docker compose stop` — never `down -v`, so the Apple session volume survives'],
              ['`logs`', '`docker compose logs --tail 100`'],
            ],
          ),
          h3('`push` — adb phone push (push.rs)'),
          code('bulker-rs push --dry-run                 # list what would be pushed\nbulker-rs push                             # download_dir → phone Music\nbulker-rs push ~/MusicDownloads --device SERIAL --dest /storage/emulated/0/Music'),
          p('Options: positional `DIR` (default `download_dir`), `--device/-s SERIAL` (falls back to `adb_device`; with several devices connected you must pass one), `--dest DIR` (default `phone_music_dir`, `/storage/emulated/0/Music`), `--dry-run`. Relative folder structure is preserved on the phone; `adb push --sync` is tried first with a plain-push fallback.'),
        ],
      },
      {
        id: 'config-flags',
        title: '5. `config` and `doctor`',
        blocks: [
          code('bulker-rs config show                    # print effective config (TOML)\nbulker-rs config path                    # print config.toml location\nbulker-rs config set download_dir ~/Music\nbulker-rs config set browser firefox\nbulker-rs config set rate_limit_kib 4096'),
          p('`config show` prints the file path, a browser hint comment, then the full TOML. `set` validates every key/value (unknown keys and bad browsers/formats/codecs are rejected, booleans accept `1/true/yes/on`) and saves immediately. The full key list is on the Configuration page.'),
          code('bulker-rs doctor            # tools: yt-dlp, ffmpeg/ffprobe required;\n                              # aria2c, gamdl, docker, adb optional-but-warned\nbulker-rs doctor --online   # + extracts one YouTube title via your browser cookies'),
          p('Doctor exit code is 1 when a **required** part fails, 0 otherwise. Each FAIL/WARN line names the broken part and its fix.'),
        ],
      },
    ],
  },

  // ------------------------------------------------------------ CONFIGURATION
  {
    id: 'configuration',
    title: 'Configuration & directories',
    group: 'Using Bulker',
    intro:
      'One TOML file, no secrets stored. This page is the map: where every file lives on Linux/Windows/macOS, how to point Bulker at a directory three different ways, every config key with its default, and every environment variable.',
    sections: [
      {
        id: 'files',
        title: '1. Where files live',
        blocks: [
          table(
            ['File', 'Linux / macOS', 'Windows', 'Written by'],
            [
              ['`config.toml`', '`$XDG_CONFIG_HOME/bulker/config.toml` (default `~/.config/bulker/config.toml`)', '`%APPDATA%\\Bulker\\config.toml`', '`setup` / `config set` — settings only, **no secrets**'],
              ['`queue.txt`', 'Next to `config.toml`', 'Next to `config.toml`', '`queue add/remove/clear/run`'],
              ['`telemetry.jsonl`', 'Next to `config.toml`', 'Next to `config.toml`', 'Optional local telemetry log (size-capped)'],
              ['Downloads', '`~/MusicDownloads/` (`apple/…`, `<uploader>/…`)', 'Same default under your user profile', 'Engines (gamdl / yt-dlp)'],
              ['gamdl config', '`~/.gamdl/config.yml`', '`%USERPROFILE%\\.gamdl\\config.yml`', 'gamdl itself (`bulker-rs wrapper auth` or `gamdl auth`) — holds Apple token/wrapper URL'],
              ['wrapper-v2 session', 'Docker volume of your wrapper-v2 compose project', 'Same (Docker Desktop volume)', 'wrapper-v2 itself — never deleted by Bulker'],
            ],
          ),
          code('# find your paths any time:\nbulker-rs config path\nbulker-rs config show'),
        ],
      },
      {
        id: 'point-to-dir',
        title: '2. Point Bulker at a directory (3 ways)',
        blocks: [
          list(
            '**For one run only** — `--dir DIR` on `music` or `queue run`. Wins over config; nothing is saved. `~` is expanded (`--dir ~/Music`).',
            '**Permanently** — `bulker-rs config set download_dir DIR`. Must be non-empty. Apple files go to `DIR/apple/…`, YouTube to `DIR/<uploader>/…`.',
            '**Before Bulker ever runs** — the env var `BULKER_DOWNLOAD_DIR=DIR` (used when setup writes the default `download_dir`).',
          ),
          code('# examples\nbulker-rs music URL --dir /data/music\nbulker-rs config set download_dir /data/music\nBULKER_DOWNLOAD_DIR=/data/music bulker-rs setup\n\n# other directories you can point at:\nbulker-rs config set wrapper_dir "/path/to/wrapper-v2"   # compose folder\nbulker-rs config set ytdlp_plugin_dir /path/to/plugins  # yt-dlp plugins\nbulker-rs config set youtube_cookies_file /path/to/cookies.txt\nbulker-rs push /some/folder --dest /storage/emulated/0/Music'),
          p('Moving the *config itself*: set `BULKER_CONFIG_DIR` to a folder and Bulker reads/writes `<folder>/config.toml` there (`queue.txt`/`telemetry.jsonl` follow it). Use `BULKER_QUEUE_FILE` / `BULKER_TELEMETRY_FILE` to relocate those two files individually, and `BULKER_WRAPPER_DIR` to override the wrapper compose folder without editing config.'),
        ],
      },
      {
        id: 'config-keys',
        title: '3. Every config key (config.rs + setup.rs: set_config)',
        blocks: [
          table(
            ['Key', 'Default', 'Meaning'],
            [
              ['`browser`', 'empty', 'yt-dlp `--cookies-from-browser` value, e.g. `firefox`, `chrome:Default` (profile suffix allowed)'],
              ['`youtube_format`', '`opus`', '`opus` \\| `flac` \\| `mp3` \\| `m4a`'],
              ['`youtube_cookies_file`', 'empty', 'Fallback `cookies.txt` path when no browser is chosen'],
              ['`ytdlp_plugin_dir`', 'empty', 'Optional yt-dlp plugin directory'],
              ['`apple_codec`', '`aac`', '`aac` \\| `alac` \\| `alac-lossless` \\| `alac-hires` \\| `atmos` …'],
              ['`apple_priority`', 'empty', 'Fallback list e.g. `alac-hires,alac,aac` (empty clears it)'],
              ['`apple_to_flac`', '`false`', 'Transcode new lossless Apple `.m4a` to FLAC'],
              ['`theme`', '`auto`', 'TUI palette: `auto` \\| `apple` (#FA2D48) \\| `youtube` (#FF0033)'],
              ['`wrapper_url`', '`http://127.0.0.1:8080`', 'wrapper-v2 endpoint — keep loopback (no auth on its API)'],
              ['`wrapper_dir`', 'auto-discover', 'Folder containing the wrapper-v2 compose file'],
              ['`download_dir`', '`~/MusicDownloads`', 'Output folder'],
              ['`use_aria2c`', '`false`', 'Route yt-dlp through aria2c when installed'],
              ['`aria2c_connections`', '`16`', 'aria2c connections, clamped 1–32'],
              ['`rate_limit_kib`', '`0`', 'Cap KiB/s; 0 = no cap'],
              ['`sleep_requests`', '`1.0`', 'Seconds between yt-dlp requests (pacing)'],
              ['`sleep_interval`', '`2.0`', 'Seconds between playlist items (pacing)'],
              ['`retries`', '`10`', 'yt-dlp retries per download'],
              ['`retry_sleep`', '`5`', 'Seconds between yt-dlp retries'],
              ['`request_delay_ms`', '`1500`', 'Pause between queued items'],
              ['`queue_attempts`', '`3`', 'Queue retries per item before stopping'],
              ['`queue_pause_secs`', '`30`', 'Wait before each queue retry'],
              ['`adb_device`', 'auto', 'Android serial for `push`'],
              ['`phone_music_dir`', '`/storage/emulated/0/Music`', 'Phone target folder'],
            ],
          ),
          note('Booleans & validation', '`apple_to_flac` and `use_aria2c` accept `1`, `true`, `yes`, `on` (anything else = false). `aria2c_connections` is clamped to 1–32. Unknown keys/values are rejected with exit 2 and nothing is saved. Empty `browser`/`youtube_cookies_file`/`ytdlp_plugin_dir`/`wrapper_dir`/`adb_device` clears the setting.'),
        ],
      },
      {
        id: 'env-vars',
        title: '4. Environment variables',
        blocks: [
          table(
            ['Variable', 'Effect'],
            [
              ['`BULKER_CONFIG_DIR`', 'Folder holding `config.toml` (skips XDG/APPDATA resolution)'],
              ['`BULKER_DOWNLOAD_DIR`', 'Default `download_dir` used by setup/fresh config'],
              ['`BULKER_QUEUE_FILE`', 'Explicit `queue.txt` path'],
              ['`BULKER_TELEMETRY_FILE`', 'Explicit `telemetry.jsonl` path'],
              ['`BULKER_WRAPPER_DIR`', 'Wrapper-v2 compose folder (highest priority in discovery)'],
              ['`XDG_CONFIG_HOME` (Linux/macOS)', 'Base for `bulker/config.toml`'],
              ['`APPDATA` (Windows)', 'Base for `Bulker/config.toml`'],
              ['`HOME` / `USERPROFILE`', 'Home folder for `~` expansion, `~/.gamdl/`, default downloads'],
            ],
          ),
          p('Older guides mentioned `YT_COOKIES_FROM_BROWSER` / `BULKER_BASE_PATH` — those belonged to the pre-redesign app and are **not read** by the current CLI. Use `config set browser …` instead.'),
        ],
      },
    ],
  },

  // --------------------------------------------------------------- CREDENTIALS
  {
    id: 'credentials',
    title: 'Credentials, cookies & keyring',
    group: 'Using Bulker',
    intro:
      'The short answer: Bulker stores no username, no password, no cookie and no keyring entry — by design. This page explains exactly where each credential lives instead, how to refresh it when it expires, and how keyrings/SSH keys fit in for the maintainer workflows (AUR publishing, GitHub).',
    sections: [
      {
        id: 'principle',
        title: '1. The rule: Bulker never stores secrets',
        blocks: [
          p('`config.toml` holds **settings only**. Setup never asks for or prints a password or token. yt-dlp reads YouTube cookies directly from your browser profile; Apple auth lives in gamdl\'s config and the wrapper-v2 Docker volume. Your OS keyring (GNOME Keyring, KWallet, Windows Credential Manager, macOS Keychain) is **not used by Bulker** — there is nothing to add, unlock or migrate there for Bulker itself.'),
          warn('Never commit or share', '`config.toml` backups are fine, but never commit/share: browser cookie files, `~/.gamdl/config.yml`, wrapper-v2 volumes/data, `telemetry.jsonl` if it may contain URLs you consider private, or logs with tokens. Keep wrapper-v2 bound to `127.0.0.1` — its HTTP API has **no auth**.'),
        ],
      },
      {
        id: 'youtube-cookies',
        title: '2. YouTube: add/refresh cookies (no password stored)',
        blocks: [
          list(
            '**Preferred — browser name:** sign in to <https://music.youtube.com> in Firefox/Chrome/Edge/Brave/Chromium/Vivaldi/Opera/Safari, then `bulker-rs config set browser firefox` (or `chrome:Default` for a specific Chrome profile). yt-dlp passes `--cookies-from-browser` itself; Bulker never copies or prints the cookie values.',
            '**Fallback — cookies.txt file:** export a Netscape-format `cookies.txt` from your signed-in browser once, then `bulker-rs config set youtube_cookies_file /path/to/cookies.txt`. Treat that file like a password (it *is* a session credential): keep it out of git, `chmod 600 cookies.txt` on Linux/macOS.',
            '**When it breaks:** low bitrate or "Sign in to confirm you\'re not a bot" usually means the browser session expired or you are on a shared VPN/WARP egress IP. Sign in again, re-run `bulker-rs doctor --online`, or bypass the shared egress for the session. Close the browser if cookie reads fail (SQLite lock), or pick a profile: `config set browser "chrome:Default"`.',
          ),
          code('bulker-rs config set browser firefox\nbulker-rs doctor --online\n# fallback file:\nchmod 600 cookies.txt\nbulker-rs config set youtube_cookies_file "$HOME/cookies.txt"'),
        ],
      },
      {
        id: 'apple-auth',
        title: '3. Apple Music: gamdl + wrapper-v2 auth',
        blocks: [
          list(
            '**Install gamdl once** (external tool, not bundled): `uv tool install "gamdl[widevine]"` or `pipx install "gamdl[widevine]"`.',
            '**Sign in once, interactively:** `bulker-rs wrapper auth` (or `gamdl auth`). Bulker\'s JSON client posts Apple ID email + password to `POST /session/login`; if wrapper-v2 returns a 2FA challenge, enter the 6-digit code (`POST /session/challenge`). A pending challenge is resumed. The password is never saved by Bulker — wrapper-v2 holds the session; gamdl reads its config.',
            '**Point Bulker at the wrapper (if not auto-discovered):** `bulker-rs config set wrapper_dir "/path/to/wrapper-v2"`, then `bulker-rs wrapper start`.',
            '**Check session state any time:** `bulker-rs wrapper status` shows `authenticated`/`logged_out`. `logged_out` → run `bulker-rs wrapper auth` (or press `a` in menu option 4). **Never `docker compose down -v`** — that deletes the volume holding your session.',
            '**Refresh on expiry:** `bulker-rs wrapper auth` (relogin) handles Apple ID + 2FA; if Docker was stopped, run `wrapper start` first. ALAC licence errors almost always mean wrapper not running or `logged_out`.',
          ),
        ],
      },
      {
        id: 'keyring-ssh',
        title: '4. Keyrings & SSH keys (maintainer workflows)',
        blocks: [
          p('Keyrings matter for the *publishing* side of this project, not for downloading music: pushing to the AUR and to GitHub/Codeberg uses SSH keys. The pattern is the same on every OS — generate a key once, register only the **public** key with the service, and let your OS keyring/ssh-agent hold the private key passphrase.'),
          code('# 1. generate a key pair (once per machine)\nssh-keygen -t ed25519 -C "you@example.com"     # → ~/.ssh/id_ed25519 (+ .pub)\n\n# 2. register the PUBLIC key:\n#    AUR:  aur.archlinux.org → account settings → SSH public key\n#    GitHub/Codeberg: Settings → SSH and GPG keys\n\n# 3. load it into your agent / OS keyring\nssh-add ~/.ssh/id_ed25519\nssh-add -l                                    # list loaded keys\n\n# Linux: gnome-keyring / kwallet usually unlock at login;\n# start ssh-agent in your session if ssh-add asks every time.\n# Windows: ssh-agent service + Get-Service ssh-agent; or use\n#   ssh-add with the agent running (built into Windows OpenSSH).\n# macOS: ssh-add --apple-use-keychain ~/.ssh/id_ed25519'),
          code('# 4. use the keys\n# AUR first publish (see Packaging & the AUR):\ngit clone ssh://aur@aur.archlinux.org/bulker.git\ngit push aur HEAD:master\n\n# GitHub mirror:\ngit remote add aur ssh://aur@aur.archlinux.org/bulker.git   # in aur-bulker clone\ngit push aur HEAD:master'),
          list(
            '**Private key (`id_ed25519`)** = password-equivalent. Never commit it, never paste it anywhere, keep `chmod 600 ~/.ssh/id_ed25519`. Its passphrase lives in your OS keyring via ssh-agent — that is the only "keyring" Bulker\'s workflows touch.',
            '**Public key (`id_ed25519.pub`)** is safe to register on AUR/GitHub/Codeberg.',
            '**GitHub tokens** (if you prefer HTTPS): store them in your OS credential helper (`gh auth login`, git-credential-manager) — again your system keyring, not Bulker. The daily release-sync GitHub Action uses its automatic `GITHUB_TOKEN`; no personal token is needed.',
            '**Rotating:** generate a new key, add it, test `ssh -T git@github.com`, then remove the old one from the service settings.',
          ),
        ],
      },
    ],
  },

  // -------------------------------------------------------------- HOW IT WORKS
  {
    id: 'how-it-works',
    title: 'How it works & code map',
    group: 'Using Bulker',
    intro:
      'From a pasted URL to a file on disk and (optionally) on your phone — plus a function-level map of the Rust code so a contributor can find the right file in seconds.',
    sections: [
      {
        id: 'pipeline',
        title: '1. The download pipeline',
        blocks: [
          code('URL → validate (reject empty / leading \'-\') → engine::download_all\n  ├─ music.apple.com / itunes… → apple::download   (gamdl rip)\n  │     --song-codec / --song-codec-priority, ALAC tiers add\n  │     --auth-mode wrapper, output DIR/apple[/…]\n  │     optional lossless .m4a → FLAC pass (ffprobe-verified)\n  └─ everything else → youtube::download            (yt-dlp)\n        YouTube rewritten to music.youtube.com\n        -x --audio-quality 0 --cookies-from-browser BROWSER\n        --continue --retries --fragment-retries --retry-sleep\n        --sleep-requests --sleep-interval (pacing)\n        --limit-rate … (optional)\n        --external-downloader aria2c -x16 -s16 (optional)\n\nthen (separate commands): convert → push (adb) → phone Music/'),
          p('Pacing and limits: `sleep_requests` (1 s) + `sleep_interval` (2 s) stop a playlist becoming a burst that trips bot-checks/WAF/fail2ban; `rate_limit_kib` caps both yt-dlp (`--limit-rate`) and aria2c; `request_delay_ms` spaces queued items. aria2c connections default to 16 (config 1–32, `--max-connection-per-server` capped at 16).'),
          p('Queue flow: `queue run` loads `queue.txt`, downloads item 1, then atomically rewrites the file without it (temp file + rename) **only on success**. Failures pause `queue_pause_secs` and retry up to `queue_attempts`; the item stays put if the network is still down, so interrupted runs resume with one command.'),
        ],
      },
      {
        id: 'code-map',
        title: '2. Code map — what each file/function does',
        blocks: [
          table(
            ['File', 'Key functions', 'Job'],
            [
              ['`main.rs`', '`main`, `usage`, `run_menu`, `run_music`, `read_urls`', 'CLI dispatch, ANSI color menu (items 1–7), paste loop, `#![forbid(unsafe_code)]`, mimalloc allocator'],
              ['`tui.rs`', '`Palette`, `Detected`, `paint`, `cycle_theme`', 'Apple (#FA2D48) and YouTube (#FF0033) brand palettes, `auto` detection from config/URLs'],
              ['`config.rs`', '`Config::load/save`, `config_path`, `queue_path`, `gamdl_config_path`, `expand_path`, `browser_valid`, `yaml_value`', 'TOML config + all path rules (XDG/APPDATA/env overrides), validation helpers'],
              ['`setup.rs`', '`run_setup`, `apple_walkthrough`, `run_doctor`, `print_config`, `set_config`, `print_tools`', 'First-run walkthrough, doctor checks with fixes, `config set` validation'],
              ['`engine.rs`', '`is_apple_url`, `parse_args`, `validate_priority`, `download_all`', 'URL classification, shared option parsing for `music`/`queue run`, provider routing'],
              ['`youtube.rs`', '`download`, `FORMATS`, `browser_hint`', 'yt-dlp wrapper: browser cookies, music.youtube.com rewrite, aria2c, pacing, rate limit'],
              ['`apple.rs`', '`download`, `CODECS`, `Options`', 'gamdl wrapper: codec/priority, `--auth-mode wrapper` for ALAC tiers, lossless-only FLAC pass'],
              ['`wrapper.rs`', '`run`, `print_status`, `relogin`, `http_request`, `session_state`, `host_port`', 'wrapper-v2 compose discovery + start/stop/logs, raw HTTP `/session` + JSON `/session/login` + `/session/challenge` 2FA login, loopback guard'],
              ['`audio.rs`', '`run_convert`, `convert_to_flac`, `probe_codec`, `is_lossless_codec`', 'ffprobe codec check, lossless-only ALAC/TrueHD → FLAC (tags/art preserved, `--replace` deletes source only after verified success)'],
              ['`queue.rs`', '`run`, `run_queue`, `load`, `save`', 'Persistent queue: atomic saves, dedupe, pause/retry on network loss'],
              ['`push.rs`', '`run_push`, `devices`, `pick_device`', 'adb device selection, remote `mkdir -p`, `adb push --sync` with fallback, structure preserved'],
              ['`util.rs`', '`which`, `read_line`, `valid_url`, `collect_audio`, `shell_quote`', 'PATH lookup (incl. Windows extensions), prompts, audio-file scanning'],
            ],
          ),
          p('Dependencies are deliberately tiny: `serde`, `toml`, `mimalloc`. No async runtime, no SQLite, no TUI framework, no HTTP-client crate (wrapper probes use raw TCP). No shell is used for yt-dlp/gamdl/ffmpeg/docker calls — argv arrays only; the single exception is one single-quoted `adb shell mkdir -p`. Audio is streamed by subprocesses; Bulker never loads audio into RAM and runs no daemon.'),
        ],
      },
      {
        id: 'state',
        title: '3. State & security model',
        blocks: [
          table(
            ['State', 'Where', 'Notes'],
            [
              ['Settings', '`config.toml`', 'No secrets. Written by setup/`config set` only'],
              ['Pending URLs', '`queue.txt`', 'Removed atomically after each success; `#` lines are comments'],
              ['Apple session', 'gamdl config + wrapper Docker volume', 'Owned by gamdl/wrapper-v2; `wrapper stop` never deletes the volume'],
              ['YouTube cookies', 'Your browser profile (or your `cookies.txt`)', 'Read by yt-dlp; never copied/printed by Bulker'],
              ['Audio files', '`download_dir/…`', 'Written by gamdl/yt-dlp subprocesses'],
            ],
          ),
          list(
            '`wrapper-v2` has no API auth: doctor/status warn unless the endpoint is loopback (`127.0.0.1`/`localhost`/`::1`). Never expose its port.',
            'URLs with a leading `-` are rejected so a pasted link can never become a tool flag.',
            'If history is ever added it should be SQLite WAL, committed only after success, with no cookies/tokens/full authenticated URLs stored (see `docs/ARCHITECTURE.md`).',
          ),
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ APPLE
  {
    id: 'apple-and-phone',
    title: 'Apple Music, wrapper-v2 & phone push',
    group: 'Using Bulker',
    intro:
      'Apple Music is the only part that needs extra moving pieces: the external `gamdl` tool for plain AAC, and the local `wrapper-v2` Docker service for ALAC/Hi-Res Lossless. Phone push over adb is independent and optional.',
    sections: [
      {
        id: 'apple-tiers',
        title: '1. Apple codec tiers',
        blocks: [
          table(
            ['Codec', 'Quality', 'Needs wrapper-v2?'],
            [
              ['`aac`', 'AAC 256 kbps (default)', 'No — normal gamdl login'],
              ['`alac`', 'Lossless ALAC', 'Yes'],
              ['`alac-lossless`', 'Lossless 24-bit/48 kHz', 'Yes'],
              ['`alac-hires`', 'Hi-Res Lossless up to 24-bit/192 kHz', 'Yes'],
              ['`atmos`', 'Dolby Atmos spatial mix (lossy E-AC-3/AC-3)', 'No (gamdl tier)'],
            ],
          ),
          code('bulker-rs music URL --apple-codec aac\nbulker-rs music URL --apple-priority alac-hires,alac-lossless,alac,aac\nbulker-rs music URL --apple-codec alac-hires --to-flac   # for ALAC-less players'),
          p('With `--apple-priority`, gamdl picks the best tier **available for each track** — a release without Hi-Res simply falls back. `--to-flac` only converts files verified lossless by ffprobe; AAC fallbacks stay `.m4a`.'),
        ],
      },
      {
        id: 'wrapper-steps',
        title: '2. wrapper-v2 setup, step by step',
        blocks: [
          list(
            'Install Docker (Docker Desktop on Windows/macOS; Docker Engine + compose plugin on Linux).',
            'Get the wrapper-v2 project and its compose file. Point Bulker at it: `bulker-rs config set wrapper_dir "/path/to/wrapper-v2"` (or set `BULKER_WRAPPER_DIR`). Auto-discovery also checks `~/wrapper-v2`, `~/Projects/wrapper-v2`, `~/wrapper`, `~/Projects/wrapper`.',
            'Keep the endpoint loopback: `wrapper_url` default `http://127.0.0.1:8080`.',
            'Start it: `bulker-rs wrapper start` (runs `docker compose up -d`, waits for the port).',
            'Install gamdl once: `uv tool install "gamdl[widevine]"` (or pipx).',
            'Sign in through the wrapper: `bulker-rs wrapper auth` → Apple ID email + password → 6-digit 2FA code (or `gamdl auth`).',
            'Verify: `bulker-rs wrapper status` must show the port reachable and Apple session `authenticated`; then `bulker-rs doctor`.',
            'Stop later with `bulker-rs wrapper stop` (compose `stop`). **Never `docker compose down -v`** — the volume holds your Apple session/device identity.',
          ),
          warn('Loopback only', 'wrapper-v2\'s HTTP API has no authentication. Bulker warns on any non-loopback `wrapper_url`. Do not port-forward or bind it to `0.0.0.0`.'),
        ],
      },
      {
        id: 'phone',
        title: '3. Phone push (adb)',
        blocks: [
          list(
            'On the phone: enable **USB debugging** (Developer options) and authorize this computer when prompted.',
            'Install adb: Linux `android-tools`, macOS `brew install android-platform-tools`, Windows `winget install Google.PlatformTools`.',
            'Preview: `bulker-rs push --dry-run`. Push: `bulker-rs push` (defaults to `download_dir` → `/storage/emulated/0/Music`).',
            'Multiple devices: pass `--device SERIAL` (from `adb devices`) or `bulker-rs config set adb_device SERIAL`.',
          ),
          code('bulker-rs push --dry-run\nbulker-rs push ~/MusicDownloads --device <serial> --dest /storage/emulated/0/Music\nbulker-rs config set phone_music_dir /storage/emulated/0/Music'),
        ],
      },
      {
        id: 'classipod-alac',
        title: '4. ClassiPod and ALAC on Android',
        blocks: [
          p('Android Media3/ExoPlayer has no built-in ALAC decoder, so ALAC `.m4a` files import but fail to play in players that rely on Media3. ClassiPod source files use `just_audio` → Media3 by default. The Android-only workaround enables `just_audio_media_kit` with `media_kit_libs_android_audio` (libmpv/FFmpeg) so ALAC decodes on Android; desktop keeps its existing backends.'),
          list(
            '**Bulker workaround for any player:** download with `--to-flac` or run `bulker-rs convert --replace file.m4a`. ALAC → FLAC is lossless, never upscaling.',
            '**ClassiPod fork:** Android enables media_kit at startup; iOS, web and desktops are unchanged. See issue #125 for the ALAC playback gap.',
            '**Testing limit:** `flutter analyze` passes for the fork; APK build/device playback needs Flutter + Android SDK 37 + NDK 28.2 and a phone.',
          ),
          code('# convert existing ALAC files for any Android player\nbulker-rs convert --replace ~/MusicDownloads/apple/Album\n\n# or download straight to FLAC\nbulker-rs music "https://music.apple.com/…" --apple-codec alac --to-flac'),
        ],
      },
    ],
  },

  // ------------------------------------------------------------ AUDIO QUALITY
  {
    id: 'audio-quality',
    title: 'Audio quality — what is real',
    group: 'Using Bulker',
    intro:
      'Bulker\'s one hard rule: get the best file from the source; never upscale a small lossy file and call it hi-res. This page is the short version of `docs/AUDIO_QUALITY.md` in the Bulker repo.',
    sections: [
      {
        id: 'formats',
        title: '1. Formats, simply',
        blocks: [
          table(
            ['Format', 'Type', 'Meaning'],
            [
              ['MP3, AAC, Opus, Vorbis', 'Lossy', 'Data was discarded for size. It cannot be recovered.'],
              ['FLAC, ALAC, WAV/AIFF PCM', 'Lossless', 'Every sample kept. ALAC → FLAC is a true lossless transcode.'],
              ['Apple Hi-Res Lossless', 'Lossless', 'Up to 24-bit/192 kHz — best Apple tier when offered.'],
              ['Dolby Atmos (Apple Music)', 'Lossy/object-based', 'Spatial E-AC-3/AC-3 mix, not "more bits" of stereo.'],
              ['Dolby TrueHD / MLP', 'Lossless', 'Cinema-disc audio; accepted as a lossless `convert` source.'],
            ],
          ),
          p('"10-bit audio" is not a PCM audio format (10-bit is a video colour depth). Real bit depths: 16-bit, 24-bit, or 32-bit float.'),
        ],
      },
      {
        id: 'fake-hires',
        title: '2. Why lossy → "hi-res" is fake',
        blocks: [
          p('Converting a 128 kbps MP3 to 24-bit/192 kHz FLAC makes a bigger file whose new samples mostly encode interpolation of the damage. The waveform gains numbers, not detail. Bulker therefore:'),
          list(
            'asks Apple for the best chosen tier (up to Hi-Res Lossless) and YouTube for best source audio (`--audio-quality 0`, Premium Opus ~256 kbps when signed in),',
            'lets `convert` accept **only** lossless codecs (`alac`, `flac`, `pcm_*`, `truehd`, `mlp`, `wavpack`, `ape`, `tta`) and refuses MP3/AAC/Opus with an explanation,',
            'applies **no** automatic remaster filters (no `loudnorm`, EQ, denoise or AI upscaling) to downloads.',
          ),
          p('A real remaster starts from a better source (tapes/vinyl transferred at 24-bit/96 kHz+, restored, then re-mastered by a person). AI "enhancement" invents plausible detail — if you use such a tool, keep the original and label the copy as AI-enhanced, not lossless.'),
        ],
      },
      {
        id: 'verify',
        title: '3. Verify what you actually got',
        blocks: [
          code('# true codec / sample rate after any download:\nffprobe -v error -select_streams a:0 \\\n  -show_entries stream=codec_name,sample_rate,channels,bits_per_sample \\\n  -of default=nw=1 input.m4a\n\n# lossless ALAC/M4A -> FLAC (what `bulker-rs convert` does):\nbulker-rs convert --replace input.m4a'),
          table(
            ['Source', 'Command', 'Best expected'],
            [
              ['Apple Music', '`--apple-codec alac-hires`', '24-bit/192 kHz ALAC when released'],
              ['Apple Music', '`--apple-codec alac-lossless`', '24-bit/48 kHz ALAC'],
              ['Apple Music', '`--apple-codec aac`', '256 kbps AAC'],
              ['Apple Music', '`--apple-codec atmos`', 'Dolby Atmos mix'],
              ['YouTube Music', '`--format opus`', 'Premium Opus (~256 kbps) when signed in'],
              ['Any lossless file', '`convert`', 'Lossless FLAC transcode'],
            ],
          ),
        ],
      },
    ],
  },

  // -------------------------------------------------------- BRANCHES & FEATURES
  {
    id: 'branches-features',
    title: 'Branches & feature status',
    group: 'Project',
    intro:
      'What exists, what was removed, and what each long-lived branch is. History matters here because the pre-redesign app had many more commands — old guides (including earlier versions of this wiki) describe features that no longer exist.',
    sections: [
      {
        id: 'branches',
        title: '1. Branch model (docs/RELEASING.md)',
        blocks: [
          code('main      stable releases only (protected)\n  ^        release PR: dev -> main, then tag vX.Y.Z\n  |\ndev       integration branch (protected) — feature branches start here\n  ^        PR: feat/* -> dev\n  |\nfeat/*    short-lived feature work      fix/*  short-lived bug fixes'),
          p('CI (GitHub + Codeberg/Forgejo) runs `cargo fmt --check`, `clippy -D warnings` and `cargo test` on `main`, `dev`, `feat/**`, `feature/**`, `fix/**` and PRs. Releases build on tag `v*`: Linux x86_64, Windows x86_64, macOS arm64. Mirror both remotes: `git push origin dev && git push codeberg dev`.'),
        ],
      },
      {
        id: 'branch-table',
        title: '2. Current branch inventory (verified Dec 2026)',
        blocks: [
          table(
            ['Branch', 'State', 'Action / notes'],
            [
              ['`main`', 'Stable; merged audit/ALAC work (PR #7 `feat/system-design-audit`); v1.0.0-era app', 'Keep. Release PRs target it'],
              ['`dev`', '**Current work**: lean ~3,000-line CLI with TUI palettes, JSON wrapper 2FA login, alpha 1.3.0-alpha packaging; `docs/eq-processing-guide` merged here', 'Push alpha/relogin/ClassiPod docs; release PR `dev` → `main` after tagging'],
              ['`dev` (origin/codeberg)', 'Older than `main`', 'Reset `dev` to `main`, then use as integration branch'],
              ['`feat/system-design-audit`', 'Merged into `main` (PR #7)', 'Delete after confirming merge'],
              ['`feature/provider-settings-tabs`', 'Unmerged experimental (~3.5k lines added on the legacy app: ratatui TUI etc.)', 'Port nothing else; close/delete after review'],
              ['`revamp`', 'Old beta branch (remote only)', 'Archive/delete after confirming tags exist'],
              ['`list` (local)', 'Stale local branch pointing at the old `main` tip', 'Delete locally; not a workflow branch'],
            ],
          ),
          warn('Naming', 'Prefer `feat/<name>` consistently — do not mix `feature/` and `feat/`. Start feature branches from `dev`, not `main`.'),
        ],
      },
      {
        id: 'feature-status',
        title: '3. Feature status: present vs removed in the redesign',
        blocks: [
          table(
            ['Feature', 'Legacy app (≤ v1.0.0) / old wiki', 'Current redesign CLI'],
            [
              ['Interactive menu', 'TUI', 'ANSI color menu 0–7 with Apple/YouTube palettes and theme toggle (`tui.rs`)'],
              ['Downloads (Apple/YouTube)', 'Yes', 'Yes — `music`/`download` with `--format/--apple-codec/--apple-priority/--to-flac/--aria2c/--dir`'],
              ['Persistent queue', 'Yes', 'Yes — `queue add/list/remove/clear/run` with pause/retry'],
              ['Lossless → FLAC', '`--to-flac` on downloads', 'Yes — plus standalone `convert` (lossless only)'],
              ['Phone push (adb)', 'Yes', 'Yes — `push`'],
              ['wrapper-v2 control', 'Partial', 'Yes — `wrapper status/start/stop/logs/restart/auth` with JSON 2FA login and relogin'],
              ['Config', 'Env vars + files', 'Yes — `config show/path/set`, full validation'],
              ['`tag` (Cover Flow tagging/ranking)', 'Yes', '**Removed** — do not use old `bulker tag` guides'],
              ['`--dj-set`, DJ Sets/*.m3u', 'Yes', '**Removed**'],
              ['`bridge` + browser extension', 'Yes', '**Removed** — yt-dlp reads browser cookies directly'],
              ['`check`, `songs` (sqlite DB)', 'Yes', '**Removed** — no database in current design'],
              ['`queue-from-file`, `archive-tui`, `plugin-tui`', 'Yes', '**Removed**'],
              ['Modules organizer/db/plugin/tui/page_cache/security/log/perf', 'Yes', '**Removed** (dead code after web-server removal)'],
              ['Python/HTML shipped in repo', 'Yes', '**Removed** — no Python or HTML in the Bulker repo (this website is its own repo)'],
            ],
          ),
          note('Why', 'The old crate had duplicate sync/async download paths, dead modules, and a bridge server just to copy cookies yt-dlp can already read. The redesign deletes all of it rather than adding a parallel `rust-v2/` crate — `rust/` stays the single crate. See "What was wrong before" in `docs/ARCHITECTURE.md`.'),
        ],
      },
    ],
  },

  // ------------------------------------------------------------- PACKAGING / AUR
  {
    id: 'packaging-aur',
    title: 'Packaging & the AUR',
    group: 'Project',
    intro:
      'How `bulker-rs` reaches Arch, Homebrew, Alpine, Nix and `.deb` users — including the standalone `aur-bulker` repository, the two PKGBUILD copies that must stay in sync, and the `-flto` build workaround.',
    sections: [
      {
        id: 'aur-two-copies',
        title: '1. The two AUR copies — keep them in sync',
        blocks: [
          table(
            ['Copy', 'Location', 'Current state'],
            [
              ['In-repo source', '`Bulker/packaging/aur/PKGBUILD` (+ `.SRCINFO`)', '`pkgver=1.3.0alpha`, `_tag="v1.3.0-alpha"`, `sha256sums=(\'SKIP\')` — run `updpkgsums` after tagging'],
              ['Standalone repo', '`labalal/aur-bulker` (`PKGBUILD` + `.SRCINFO` + README)', 'Same `pkgver=1.3.0alpha` / `_tag="v1.3.0-alpha"` with `SKIP` until the tag exists — keep in sync with `packaging/aur`'],
              ['Publish target', '`aur.archlinux.org/bulker`', 'Name checked free on 2026-12-30 (`resultcount: 0`). First push creates the package (needs AUR account + SSH key; registration was paused with HTTP 503 at last check)'],
            ],
          ),
          p('The AUR hosts **PKGBUILDs, not binaries**. This is a source package (`arch x86_64 aarch64`, `makedepends=cargo`, `depends=ffmpeg yt-dlp`, optdepends `aria2`/`gamdl`/`android-tools`). A binary package would have to be a separate `bulker-bin`. Never bundle Apple proprietary packages, wrapper-v2 images, DRM code or user credentials in the PKGBUILD.'),
        ],
      },
      {
        id: 'aur-publish',
        title: '2. Publish / update steps (maintainer)',
        blocks: [
          code('# per release (in BOTH copies): bump pkgver, refresh checksum\ncd packaging/aur            # and/or the aur-bulker clone\nupdpkgsums                  # replaces SKIP with the tarball sha256\nmakepkg --printsrcinfo > .SRCINFO\n\n# first publish to the AUR (name is free):\ngit clone ssh://aur@aur.archlinux.org/bulker.git\ncp PKGBUILD .SRCINFO bulker/\ncd bulker && git add PKGBUILD .SRCINFO\ngit commit -m "Initial import: bulker 1.3.0alpha"\ngit push origin master\n\n# GitHub mirror (canonical packaging source):\n#   git push to labalal/aur-bulker, and:\ngit remote add aur ssh://aur@aur.archlinux.org/bulker.git\ngit push aur HEAD:master'),
          code('# users (Arch-based):\ngit clone https://github.com/labalal/aur-bulker.git && cd aur-bulker && makepkg -si\n# or, once published:  yay -S bulker   /   paru -S bulker'),
          p('SSH keys for AUR/GitHub are covered on Credentials, cookies & keyring §4.'),
        ],
      },
      {
        id: 'flto',
        title: '3. Why build() strips -flto',
        blocks: [
          p('If the builder\'s `makepkg.conf` enables `-flto=auto`, the `cc` crate compiles bundled sqlite3/mimalloc C code into slim GCC-LTO bytecode that the final rustc link (lld/BFD, no GCC LTO plugin) cannot read — failing with `undefined symbol: mi_* / sqlite3_*`. Both PKGBUILDs therefore strip `-flto*` tokens from `CFLAGS`/`CXXFLAGS`/`LDFLAGS` in `build()` (Rust-side LTO from `Cargo.toml` is unaffected). Verified with a full `makepkg` build on Arch. Plain cargo/rustup and release CI do not set `-flto`.'),
        ],
      },
      {
        id: 'other-packaging',
        title: '4. Homebrew, Alpine, Nix, .deb',
        blocks: [
          table(
            ['System', 'Source of truth', 'Release-time task'],
            [
              ['Homebrew', '`packaging/homebrew/bulker.rb`; tap `labalal/homebrew-bulker`', 'All versions at `1.3.0-alpha`; replace `UPDATE_WITH_*_SHA256` placeholders after tagging; `brew style --fix`, `brew install --build-from-source`'],
              ['Alpine', '`packaging/alpine/APKBUILD` (`pkgname=bulker-rs`)', '`pkgver=1.3.0_alpha`, `_tag="v1.3.0-alpha"`; run `abuild checksum` after tagging (fills `sha512sums`), then `abuild -r`'],
              ['Nix', '`flake.nix` (`version = "1.3.0-alpha"`)', 'Bump `version`; `nix flake check && nix build .#default` (nix not installed on this machine)'],
              ['Debian/.deb', '`[package.metadata.deb]` in `rust/Cargo.toml` (name `bulker`, depends `ffmpeg, yt-dlp`)', '`cargo deb` — metadata present; confirm a `.deb` asset is actually published before advertising it'],
            ],
          ),
          p('Release checklist (full version in `docs/RELEASING.md`): merge `dev` → `main`; bump version in `rust/Cargo.toml`, `flake.nix`, both PKGBUILD copies, `install.sh`/`install.ps1` defaults and the Homebrew formula; tag `vX.Y.Z`; wait for the release workflow (Linux/Windows/macOS binaries + checksums + installers); then update `updpkgsums`/`.SRCINFO`, Homebrew hashes and this wiki if the CLI changed. This website needs **no** per-release edit — its Rust sync tool picks up the new release automatically.'),
        ],
      },
    ],
  },

  // --------------------------------------------------------------- DEVELOPMENT
  {
    id: 'development',
    title: 'Development guide',
    group: 'Project',
    intro:
      'For contributors: how to build, test and lint; dev shortcuts (`mise`, Nix); where to put new code; and a checklist for adding a command, flag or config key without breaking the CLI\'s conventions.',
    sections: [
      {
        id: 'daily',
        title: '1. Daily commands',
        blocks: [
          code('# setup once\nmise install                      # or: rustup default stable\n\n# the loop\ncargo fmt --manifest-path rust/Cargo.toml --check\ncargo clippy --manifest-path rust/Cargo.toml --all-targets -- -D warnings\ncargo test --manifest-path rust/Cargo.toml\ncargo run --manifest-path rust/Cargo.toml -- doctor\n\n# via make / mise\nmake test && make check\nmise run quality                  # fmt + lint + test'),
          list(
            '`#![forbid(unsafe_code)]` in `main.rs` — no unsafe code, ever.',
            'Dependencies stay minimal (`serde`, `toml`, `mimalloc`). Justify any addition; prefer std (see `wrapper.rs` hand-rolled HTTP probe).',
            'No shell strings for subprocesses: argv arrays only (the one `adb shell mkdir` exception is single-quoted via `shell_quote`).',
            'Never store/print secrets: no cookie copying, no token logging (see `docs/ARCHITECTURE.md` security notes).',
          ),
        ],
      },
      {
        id: 'add-feature',
        title: '2. Adding a command / flag / config key',
        blocks: [
          list(
            '**New flag:** parse it in `engine::parse_args` (for `music`) or the module\'s own parser (`queue::run_queue`, `audio::run_convert`, `push::run_push`, `wrapper::run`); validate against the const lists (`youtube::FORMATS`, `apple::CODECS`); add the matching `DownloadOptions` field if downloads are affected; thread it through `engine::download_all`. Unknown options must error with exit 2.',
            '**New config key:** add the field + default fn in `config.rs` (`Config` struct), a `set_config` arm in `setup.rs` with validation, and a row in the Configuration table here + `docs/USER_GUIDE.md`. Keep secrets out.',
            '**New subcommand:** dispatch arm in `main.rs::main` returning an exit code (0/1/2 conventions), a line in `usage()`, the menu only if it is beginner-facing, and a docs section. Complex logic goes in its own module (`mod x;` in `main.rs`).',
            '**Tests:** unit-test parsers/validators/classifiers next to the code (`#[cfg(test)]` modules already cover `engine`, `audio`, `config`). Run fmt+clippy+test before pushing; CI runs the same on GitHub and Codeberg.',
            '**Docs in the same PR:** `docs/USER_GUIDE.md` / `ARCHITECTURE.md` as relevant, plus this wiki\'s `src/lib/content.ts` (see §4).',
          ),
        ],
      },
      {
        id: 'branches-ci',
        title: '3. Branches & CI',
        blocks: [
          p('Workflow: `feat/<name>` or `fix/<name>` from `dev` → PR to `dev` → release PR `dev` → `main` → tag `vX.Y.Z` on `main`. Both GitHub and Codeberg run fmt/clippy/test; the release workflow builds Linux x86_64, Windows x86_64 and macOS arm64 assets with `.sha256` files. See Branches & feature status for the current inventory and cleanup actions.'),
          code('git checkout dev && git pull\ngit checkout -b feat/my-change\n# … hack, test …\ncargo test --manifest-path rust/Cargo.toml\ngit push origin feat/my-change    # open PR feat/my-change -> dev'),
        ],
      },
      {
        id: 'this-website',
        title: '4. Developing this wiki (Svelte + Vite + Rust sync)',
        blocks: [
          p('This site lives in `labalal/bulker-website`. It used to be a single hand-written `index.html` synced by a Python script; it is now a **Svelte 5 + Vite** static app (hash routing, so GitHub Pages needs no rewrites) with a **Rust** release-sync tool. There is no Python anywhere in the project.'),
          code('# develop\nnpm install && npm run dev        # Vite dev server\nnpm run build                     # → dist/ (what Pages serves)\n\n# release sync tool (Rust, replaces the old sync-release.py):\ncargo run --manifest-path tools/sync-release/Cargo.toml\n#   env: GITHUB_TOKEN (optional), RELEASE_API_URL, RELEASE_JSON_PATH, GITHUB_OUTPUT\n#   fetches labalal/Bulker releases/latest → public/release.json\n#   on API failure: keeps the last snapshot and exits 0'),
          list(
            '**Editing content:** all pages are data in `src/lib/content.ts` (blocks: paragraphs with `code` and **bold** inline markup, code fences, lists, tables, notes). Add a page by adding a `Page` entry; headings appear in the on-page rail automatically. Keep the minimalist look in `src/app.css` (warm off-white, ink, deep-green accent, dark terminal code) — ArchWiki is inspiration for restraint, not a layout to clone.',
            '**Release connection (no per-release edits):** at runtime the header tries the live GitHub Releases API first, falls back to the committed `public/release.json` snapshot, then to static HTML. The daily `sync-release` Action runs the Rust tool and commits `release.json` when the tag changes.',
            '**Deploy:** push to `main` → `deploy-pages` Action builds with Vite and publishes `dist/` to GitHub Pages (https://labalal.github.io/bulker-website/). Settings → Pages → Source: GitHub Actions.',
            '**Keep in sync with the CLI:** when Bulker flags/keys change, update `content.ts` and the repo docs in the same release. The Commands and Configuration pages are generated from the actual parsers — verify against `bulker-rs help` and each module before publishing.',
          ),
        ],
      },
      {
        id: 'deploy-versioning',
        title: '5. Deploying this wiki & versioning it',
        blocks: [
          h3('Deploy to GitHub Pages (one-time setup, then automatic)'),
          list(
            '**One-time:** push this repo (`labalal/bulker-website`) to GitHub, then open **Settings → Pages → Build and deployment → Source: GitHub Actions**. Do not choose “Deploy from a branch” — the `deploy-pages` workflow builds and publishes the artifact itself.',
            '**Every deploy:** push to `main` (or run the workflow manually: Actions → “Deploy to GitHub Pages” → Run workflow). The workflow refreshes `public/release.json` with the Rust sync tool, runs `npm ci && npm run build`, uploads `dist/`, and publishes it to <https://labalal.github.io/bulker-website/>. Live in about a minute.',
            '**Verify:** open the Pages URL, check the version pill in the top bar matches the latest Bulker release, and click through a few pages (hash routes like `#/commands` need no server config). If you see a 404, Pages source is probably still set to “branch” — switch it to **GitHub Actions** and re-run.',
            '**Local preview:** `npm run dev` (hot reload) or `npm run build && npm run preview`.',
            '**Custom domain (optional, later):** add a `CNAME` file with your domain to `public/` and configure DNS + Settings → Pages → Custom domain. No domain is assumed today; the `labalal.github.io` URL works as-is.',
          ),
          code('# deploy manually from your machine (same steps as CI):\ncd bulker-website\nnpm ci && npm run build\ngit add -A && git commit -m "wiki: …" && git push origin main\n# → Actions tab → watch “Deploy to GitHub Pages” go green'),
          h3('Wiki versions: how branching + sync works'),
          p('The wiki versions move with Bulker releases, but GitHub Pages serves **one live site**. So instead of a branch per version fighting over the root URL, versioning is: **tags for snapshots + a version registry in the site**. `main` always deploys the newest docs; every released wiki state is an immutable `wiki-vX.Y.Z` tag; the Changelog page shows every version from v0.1.0 pre-alpha upward, one section (anchor) per version.'),
          table(
            ['Piece', 'What it is', 'When it changes'],
            [
              ['`main` branch (bulker-website)', 'Latest wiki content; the only branch Pages deploys from', 'Every docs edit'],
              ['Tag `wiki-vX.Y.Z`', 'Immutable snapshot of the wiki exactly as it documented Bulker vX.Y.Z', 'Once per Bulker release, after the sync below'],
              ['`src/lib/versions.ts`', '`VERSIONS` registry (changelog per version) + `DOCS_VERSION` (version the reference pages describe)', 'New entry at the top + bump `DOCS_VERSION` per release'],
              ['`public/release.json`', 'Newest Bulker release snapshot (header pill, download links)', 'Automatically, daily (Rust sync Action) — no edit needed'],
              ['Optional branch `wiki/vX.Y`', 'Only if a *fix* to an old version\'s docs is needed after release: branch from its `wiki-vX.Y.Z` tag, fix, tag `wiki-vX.Y.Z+fix`', 'Rarely; never for new content (that goes to `main`)'],
            ],
          ),
          code('# cut a new wiki version (when Bulker releases vX.Y.Z):\n# 1) sync already happened: check the pill / public/release.json shows vX.Y.Z\n# 2) update src/lib/content.ts (CLI changes) + add entry to src/lib/versions.ts,\n#    bump DOCS_VERSION to vX.Y.Z, move old entry status released->previous\nnpm run build && npm run dev   # verify pages + #/changelog rendering\n# 3) ship it\ngit add -A && git commit -m "wiki: document Bulker vX.Y.Z"\ngit tag wiki-vX.Y.Z && git push origin main wiki-vX.Y.Z\n# → Pages redeploys from main; tag freezes this exact wiki state forever'),
          note('Why tags, not a branch per version', 'A branch per version would need CI that assembles `/`, `/v1.0/`, `/v1.3/`… into one Pages artifact — fragile and easy to break the live site. Tags give the same history (`git show wiki-v1.0.0:src/lib/content.ts`) with zero deploy risk, and the registry keeps every version\'s changelog visible on the one live site. If a full old-version site is ever needed again, build from its tag (`npm ci && npm run build`) and deploy that `dist/` anywhere.'),
          warn('Don\'t fake releases', 'v1.3.0-alpha is documented as *alpha* (untagged on `dev`) until Bulker actually tags it — the registry says so explicitly. Never mark a version “released” in `versions.ts` before its Bulker tag exists.'),
        ],
      },
    ],
  },

  // ----------------------------------------------------------------- CLASSIPOD
  {
    id: 'classipod',
    title: 'ClassiPod ALAC — overview & install',
    group: 'ClassiPod',
    intro:
      'ClassiPod is an iPod-Classic-style player (click-wheel UI, Cover Flow) for local music and Subsonic/Navidrome streaming, written in Flutter. **ClassiPod ALAC** is our fork — labalal/Classipod-ALAC, branch `alac` — which adds Android Apple Lossless playback so the files Bulker downloads from Apple Music actually play on an Android phone.',
    sections: [
      {
        id: 'why-fork',
        title: '1. Why a fork exists (the ALAC gap)',
        blocks: [
          p('Apple Music lossless downloads are **ALAC in `.m4a`** — the same container as AAC, a different codec inside. Android\'s Media3/ExoPlayer has **no ALAC decoder**, so upstream ClassiPod on Android indexes Bulker\'s ALAC files (`.m4a` is a supported extension) but cannot play them. The fix in this fork: route Android audio through **media_kit (libmpv/FFmpeg)**, which decodes ALAC, via `just_audio_media_kit` + `media_kit_libs_android_audio`.'),
          table(
            ['', 'Upstream ClassiPod (`adeeteya/Classipod`)', 'This fork (`labalal/Classipod-ALAC`, branch `alac`)'],
            [
              ['Android ALAC `.m4a`', '❌ Media3 cannot decode ALAC', '✅ media_kit/libmpv backend'],
              ['Android app name / package', 'Classipod · `com.adeeteya.classipod`', '**ClassiPod ALAC** · `com.labalal.classipodalac` — installs side-by-side with upstream'],
              ['Windows / Linux', 'media_kit already upstream (ALAC plays)', 'Same upstream backends'],
              ['iOS / macOS', 'Native AVFoundation (ALAC-capable)', 'Unchanged; not re-verified on a device for this fork'],
              ['Web', 'Browser-decoded audio', 'Browser-dependent — see ALAC page'],
              ['Base version', '2.2.0 (Flutter 3.50.3 / Dart 3.14.3)', '2.2.0 base + ALAC commits; preview releases bump from there'],
            ],
          ),
          note('Two apps can coexist', 'Different package names mean you can keep upstream ClassiPod and ClassiPod ALAC installed at once and compare them directly. Music folders, Bulker pushes and Subsonic/Navidrome servers work the same in both.'),
        ],
      },
      {
        id: 'bulker-flow',
        title: '2. The Bulker → ClassiPod flow',
        blocks: [
          code('# on your computer: download lossless, push to the phone\nbulker-rs music "https://music.apple.com/…" --apple-codec alac-hires\nbulker-rs push --dry-run\nbulker-rs push\n\n# on the phone (ClassiPod ALAC):\n#   local library scans /storage/emulated/0/Music\n#   ALAC .m4a now plays via media_kit — no conversion needed'),
          list(
            '**No conversion needed on Android:** with this fork, Bulker\'s `--to-flac` pass is optional. Use it for other players/browsers that lack ALAC (or when sharing files), not for ClassiPod ALAC on Android.',
            '**AAC/YouTube downloads** play everywhere as before — the media_kit backend decodes MP3/AAC/FLAC/Opus too, so nothing regresses for non-ALAC files.',
            '**Metadata/Cover Flow:** ClassiPod reads tags + embedded art with TagLib on all native platforms (ALAC files included — same MP4 metadata as AAC). Bulker\'s gamdl downloads carry tags/art, so albums group correctly.',
            '**Playlists/streaming:** ClassiPod also streams from Subsonic/Navidrome (Library Settings) — a pushed `.m3u`-style library and a server library can be combined/previewed in the app.',
          ),
        ],
      },
      {
        id: 'install-build',
        title: '3. Install & build',
        blocks: [
          code('# install a preview APK: download Classipod-ALAC-*.apk from the\n# fork\'s releases (labalal/Classipod-ALAC), allow install from\n# this source, open it. It sits next to upstream ClassiPod.\n\n# build it yourself (Flutter 3.50.3 / Dart 3.14.3 via mise):\ngit clone https://github.com/labalal/Classipod-ALAC.git && cd Classipod-ALAC\ngit checkout alac\nmise x flutter@3.50.3 -- flutter pub get\nmise x flutter@3.50.3 -- flutter analyze\nmise x flutter@3.50.3 -- flutter test --no-pub\nmise x flutter@3.50.3 -- flutter build apk --debug   # or --release / appbundle (Fastlane)'),
          p('Release builds upstream go through Fastlane (`bundle exec fastlane build_flutter_app type:apk`). Debug APKs from a local build land in `build/app/outputs/flutter-apk/`. The fork\'s preview APK naming is `Classipod-ALAC-<version>-<abi>.apk`.'),
          warn('Platform verification', 'Android is the fork\'s target and the verified path for ALAC. iOS/macOS ALAC relies on Apple\'s native decoder (no fork change, not device-verified here); web playback of ALAC depends on the browser (see next page).'),
        ],
      },
    ],
  },
  {
    id: 'classipod-alac',
    title: 'ClassiPod ALAC support & missing features',
    group: 'ClassiPod',
    intro:
      'What actually plays where, how the Android backend works, and the audited list of what was missing in the Flutter build — with what the preview release adds.',
    sections: [
      {
        id: 'how-android-works',
        title: '1. How Android ALAC works in the fork',
        blocks: [
          p('At startup (`app_startup_controller.dart`) the fork calls `JustAudioMediaKit.ensureInitialized(android: true, …)` on Android (Windows/Linux already used media_kit upstream). just_audio then routes its `AudioPlayer` to **libmpv via media_kit_libs_android_audio (FFmpeg)**, which decodes ALAC (and everything else). The selection logic now lives in a pure, unit-tested function (`mediaKitBackendFor` in `lib/core/services/playback/media_kit_backend.dart`) instead of inline `Platform.*` checks in the startup provider.'),
          table(
            ['Format (Bulker output)', 'Android (fork)', 'Windows/Linux', 'iOS/macOS', 'Web'],
            [
              ['ALAC `.m4a` (Apple lossless)', '✅ media_kit', '✅ media_kit (upstream)', '✅ native AVFoundation*', '⚠️ browser-dependent*'],
              ['AAC `.m4a` (Apple AAC tier)', '✅ media_kit', '✅ media_kit', '✅ native', '✅ most browsers'],
              ['FLAC (`convert --replace` / `--to-flac`)', '✅', '✅', '✅', '✅ major browsers'],
              ['Opus / MP3 / WAV / Ogg', '✅', '✅', '⚠️ Opus/Ogg platform-dependent', '⚠️ browser-dependent'],
            ],
          ),
          p('* iOS/macOS use Apple\'s system decoder, which supports ALAC — no fork code involved and not device-verified in this audit. Web uses the browser\'s decoder: Safari (AVFoundation) can play ALAC; Chrome/Firefox generally cannot. On web, use Bulker\'s `--to-flac` output instead. Format *indexing* (`.m4a` extension) works everywhere; the difference is only the decoder.'),
        ],
      },
      {
        id: 'missing-features',
        title: '2. Missing-features audit (what was actually missing)',
        blocks: [
          p('Audited against the fork\'s `alac` branch (2.2.0 base + the two ALAC commits), upstream `just_audio_media_kit` 2.1.0 caveats, and a clean `flutter analyze` / test baseline. “Fixed in preview” items landed on `feat/classipod-alac-preview` and were merged to `alac` for the preview tag.'),
          table(
            ['Gap found', 'Severity', 'Status'],
            [
              ['No test for ALAC backend selection — logic was inline `Platform.*` in the startup provider, untestable; AGENTS.md requires coverage when playback changes', 'Medium', '**Fixed in preview:** extracted `mediaKitBackendFor(...)` + unit tests (Android/Windows/Linux on, iOS/macOS/web off)'],
              ['Fork version identical to upstream (pubspec `2.2.0+27`) — preview builds indistinguishable, no preview tag existed', 'Medium', '**Fixed in preview:** bumped to `2.3.0+28`, CHANGELOG section, tag `alac-v2.3.0-preview.1`'],
              ['Web ALAC: Chrome/Firefox cannot decode ALAC in browser; `.m4a` still indexes, playback fails', 'Low (documented)', 'Known limitation — use `--to-flac` for web. Matches README format matrix (ALAC row excludes web except browser-dependent note)'],
              ['Plugin caveat: media_kit ignores just_audio `shuffleOrder`', 'Not a gap here', '✅ Audited N/A — ClassiPod shuffles in Dart (`logical_queue.dart`, Songs/Albums modes); it never calls player-level `setShuffleMode`. This is the plugin\'s recommended workaround'],
              ['Plugin caveat: multiple AudioPlayer instances untested upstream — Android click-sound player now also goes through media_kit', 'Low / watch', 'Precedent: Windows/Linux already run the click player on media_kit upstream. Needs a quick on-device click-wheel check; no code change'],
              ['iOS/macOS ALAC claim rests on native AVFoundation, not device-verified for this fork', 'Low / watch', 'Documented as such; verify on a real iPhone/Mac before claiming it'],
              ['No ALAC audio fixture in `test/test_files/` (only AAC `.m4a`, FLAC, MP3, Ogg, Opus, WAV)', 'Low', 'Backend-selection unit tests added without new binaries (per AGENTS.md fixture guidance); a real-device ALAC playback smoke test is the remaining manual check'],
            ],
          ),
          code('# verify the preview build yourself:\nmise x flutter@3.50.3 -- flutter analyze        # → No issues found\nmise x flutter@3.50.3 -- flutter test --no-pub  # → all suites pass\nmise x flutter@3.50.3 -- flutter build apk --debug\n# then on Android: push an ALAC album with Bulker and play it\n# in ClassiPod ALAC (ideally side-by-side with upstream, which\n# will index it but fail to play the ALAC tracks)'),
        ],
      },
      {
        id: 'contributing-fork',
        title: '3. Contributing to the fork (branches & preview tags)',
        blocks: [
          code('# workflow used for the preview:\ngit checkout alac && git pull\ngit checkout -b feat/classipod-alac-preview\n# … change + flutter analyze + flutter test --no-pub …\ngit checkout alac && git merge --no-ff feat/classipod-alac-preview\n# bump pubspec version + CHANGELOG, then tag the preview:\ngit tag alac-v2.3.0-preview.1\ngit push origin alac alac-v2.3.0-preview.1   # when ready to publish'),
          list(
            '**Branches:** `alac` is the fork\'s mainline (upstream\'s default is `master`); work lands via short-lived `feat/*` branches, mirroring upstream\'s emoji-prefixed commits (see the fork\'s AGENTS.md). `feat/android-alac-media-kit` was the original ALAC branch and is already contained in `alac`.',
            '**Preview tags:** `alac-vX.Y.Z-preview.N` — distinct from upstream\'s plain `X.Y.Z` tags so a fetched fork never collides with upstream releases. Promote a preview to a stable fork tag (`alac-vX.Y.Z`) once on-device ALAC playback is verified.',
            '**Upstream sync:** merge/rebase `origin/master` (adeeteya/Classipod) into `alac` regularly — the fork should stay a thin ALAC layer (backend selection + Android branding/deps), not a divergent codebase.',
          ),
        ],
      },
    ],
  },

  // ---------------------------------------------------------------- CHANGELOG
  {
    id: 'changelog',
    title: 'Changelog by version',
    group: 'Project',
    intro:
      'One section per Bulker version, newest first — from the v0.1.0 pre-alpha tags to the current v1.3.0-alpha redesign. Generated from the version registry (`src/lib/versions.ts`); the synced latest-release version is shown in the sidebar. Full command/config reference pages always describe the version noted there (currently v1.3.0-alpha, not yet tagged; latest public release is v1.0.0).',
    sections: [
      {
        id: 'how-versioning-works',
        title: 'How wiki versioning works',
        blocks: [
          p('The wiki\'s pages document **one Bulker version at a time** (`DOCS_VERSION` in `src/lib/versions.ts`, currently v1.3.0-alpha). Older versions keep their own changelog section here instead of stale full pages. When Bulker releases vX.Y.Z, the daily Rust sync updates `release.json` automatically (header pill + downloads), and the maintainer adds a new registry entry + updates the reference pages, then tags this repo `wiki-vX.Y.Z`. Deploy and branching steps are on the Development page (§5).'),
        ],
      },
    ],
  },

  // ------------------------------------------------------------ TROUBLESHOOTING
  {
    id: 'troubleshooting',
    title: 'Troubleshooting & FAQ',
    group: 'Project',
    intro:
      'Start every diagnosis with `bulker-rs doctor` (add `--online` for YouTube). Each FAIL/WARN line names the broken part and its fix; the table below covers the common cases. For beginners: if a step says "sign in again", that is normal — sessions expire.',
    sections: [
      {
        id: 'table',
        title: '1. Symptoms and fixes',
        blocks: [
          table(
            ['Symptom', 'Fix'],
            [
              ['`bulker-rs: command not found`', 'Binary not installed or `~/.local/bin` / `%LOCALAPPDATA%\\Bulker\\bin` not on `PATH`. Reinstall, or run the full path. (Old guides may say `bulker` — same program, current name is `bulker-rs`.)'],
              ['`doctor` FAIL/WARN lines', 'Follow the printed fix per line: install the named tool, set the browser, start the wrapper, authorize adb. Re-run `doctor` after each fix.'],
              ['YouTube is low bitrate / not Premium', 'Sign in to YouTube Music in the configured browser; `doctor --online`; use `--format opus`. Unsigned-in falls back to lower streams.'],
              ['YouTube "Sign in to confirm you\'re not a bot"', 'Shared VPN/WARP egress IPs get bot-checked: use the signed-in browser cookies, export `cookies.txt`, or bypass the shared egress for the session.'],
              ['Browser cookies fail to read', 'Close the browser (SQLite lock) or use a profile: `config set browser "chrome:Default"`. Then `doctor --online`.'],
              ['Apple ALAC fails (licence/DRM error)', 'wrapper-v2 not running or `logged_out`: `bulker-rs wrapper status`, `bulker-rs wrapper start`, `bulker-rs wrapper auth` (Apple ID + 2FA JSON login). Fallback: `--apple-priority alac,aac`.'],
              ['Wrapper shows `logged_out`', 'Run `bulker-rs wrapper auth` (or press `a` in menu option 4), enter Apple ID + password + 2FA. Do not delete the Docker volume.'],
              ['Lossless Apple file silent in player', 'Player lacks an ALAC decoder: `bulker-rs convert --replace file.m4a` for a FLAC copy.'],
              ['`convert` refuses a file', 'Source is lossy (MP3/AAC/Opus). Download the lossless source instead — FLAC cannot restore lost detail.'],
              ['Queue stopped / network dropped', 'Fix network/auth, then `bulker-rs queue run` again. Unfinished items stayed in `queue.txt`; partial yt-dlp files resume with `--continue`.'],
              ['Downloads stall', 'Try `--aria2c`; check `doctor` output, `rate_limit_kib`, and network. Pacing defaults (`sleep_requests`/`sleep_interval`) are intentional anti-bot-check measures.'],
              ['`aria2c` missing warning', 'Optional. Install aria2, or ignore it (yt-dlp\'s own downloader is used), or `--no-aria2c`.'],
              ['`adb` device not found / unauthorized', 'Enable USB debugging, accept the phone prompt, `adb devices` must show `device` (not `unauthorized`); pass `--device SERIAL` if several are connected.'],
              ['Arch build: `undefined symbol: mi_* / sqlite3_*`', 'Your `makepkg.conf` enables GCC `-flto=auto`. Use the AUR PKGBUILD (it strips `-flto`), or build with plain cargo. See Packaging & the AUR.'],
              ['AUR page/package not found', 'Direct AUR publishing requires an AUR account (registration was paused, HTTP 503). Install today from the GitHub mirror: `git clone https://github.com/labalal/aur-bulker && makepkg -si`.'],
            ],
          ),
        ],
      },
      {
        id: 'faq',
        title: '2. Beginner FAQ',
        blocks: [
          h3('Do I need accounts?'),
          p('For YouTube at best quality: a free Google account signed in to YouTube Music in your browser (no password is ever given to Bulker). For Apple Music: a paid Apple Music subscription, signed in via `bulker-rs wrapper auth` (or `gamdl auth`). Without Apple, skip gamdl/wrapper entirely — YouTube works alone.'),
          h3('Does Bulker store my password or cookies?'),
          p('No. Bulker asks for your Apple ID password only during `wrapper auth`, sends it once to the local wrapper-v2 `/session/login` endpoint, and does not save it. Cookies: read by yt-dlp directly from your browser profile (or from a `cookies.txt` *you* exported and pointed to). Apple tokens: held by wrapper-v2/gamdl, not Bulker. See Credentials, cookies & keyring.'),
          h3('Where do files go? Can I change it?'),
          p('Default `~/MusicDownloads/` (`apple/…` and `<uploader>/…` inside). Change once with `config set download_dir DIR`, or per run with `--dir DIR`. See Configuration §2.'),
          h3('Is converting to FLAC always an upgrade?'),
          p('No — only lossless → FLAC is a true transcode. Bulker\'s `convert` refuses lossy sources on purpose. See Audio quality.'),
          h3('What happened to `tag`, `--dj-set`, `bridge`, `songs`?'),
          p('They existed in the legacy ≤v1.0.0 app and were removed by the `dev` redesign (dead code, duplicate downloaders, a cookie bridge yt-dlp made redundant). Old tutorials describing them no longer apply to current releases — see Branches & feature status.'),
          h3('Linux, Windows and macOS — same config commands?'),
          p('Yes: `setup`, `doctor`, `music`, `queue`, `convert`, `wrapper`, `push`, `config` behave identically. Only file locations and installers differ (Configuration §1).'),
        ],
      },
      {
        id: 'safety',
        title: '3. Safety checklist',
        blocks: [
          list(
            'Keep wrapper-v2 on `127.0.0.1` — its API has no auth; `doctor` warns otherwise.',
            'Never commit/share `cookies.txt`, `~/.gamdl/config.yml`, wrapper volumes, SSH private keys (`~/.ssh/id_ed25519`), or logs containing tokens. Public keys are safe to register.',
            'Never `docker compose down -v` on wrapper-v2 — that deletes your Apple session volume.',
            '`convert --replace` deletes the source only after a verified, non-empty FLAC is written — but keep backups of irreplaceable files anyway.',
            'Use Bulker only with streams your subscriptions entitle you to, under those services\' terms. The software is MIT-licensed, provided as-is without warranty.',
          ),
        ],
      },
    ],
  },
];

export const pageById = (id: string): Page =>
  PAGES.find((pg) => pg.id === id) ?? PAGES[0];
