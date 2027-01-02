//! sync-release — keep `public/release.json` pointed at the newest
//! labalal/Bulker release. Rust replacement for the former
//! `sync-release.py` (same env contract, same output shape):
//!
//! - env `RELEASE_API_URL`   GitHub API URL (default: releases?per_page=10)
//! - env `RELEASE_JSON_PATH` output path
//!   (default: `../../public/release.json` relative to this crate)
//! - env `GITHUB_TOKEN`      optional, raises API rate limits
//! - env `GITHUB_OUTPUT`     file to append `tag_name=` / `changed=` lines to
//!
//! On any fetch failure: warn, keep the existing snapshot, exit 0
//! (never clobber the last good release.json).

use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::process::ExitCode;

#[derive(Deserialize)]
struct GhRelease {
    tag_name: String,
    #[serde(default)]
    name: Option<String>,
    #[serde(default)]
    published_at: Option<String>,
    #[serde(default)]
    html_url: Option<String>,
    #[serde(default)]
    draft: bool,
    #[serde(default)]
    assets: Vec<GhAsset>,
}

#[derive(Deserialize)]
struct GhAsset {
    name: String,
    browser_download_url: String,
    #[serde(default)]
    size: Option<u64>,
    #[serde(default)]
    digest: Option<String>,
}

#[derive(Serialize, Deserialize)]
struct Snapshot {
    tag_name: String,
    name: Option<String>,
    published_at: Option<String>,
    html_url: Option<String>,
    assets: Vec<SnapshotAsset>,
}

#[derive(Serialize, Deserialize)]
struct SnapshotAsset {
    name: String,
    browser_download_url: String,
    size: Option<u64>,
    digest: Option<String>,
}

fn out_path() -> PathBuf {
    if let Ok(p) = std::env::var("RELEASE_JSON_PATH") {
        return PathBuf::from(p);
    }
    // Prefer <repo>/public/release.json relative to this crate; fall
    // back to ./public/release.json from the working directory.
    let crate_local = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../public/release.json");
    if crate_local.parent().is_some_and(|d| d.exists()) {
        return crate_local;
    }
    PathBuf::from("public/release.json")
}

fn emit(changed: bool, tag: &str) {
    if let Ok(p) = std::env::var("GITHUB_OUTPUT") {
        use std::io::Write;
        if let Ok(mut f) = std::fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(&p)
        {
            let _ = write!(
                f,
                "tag_name={tag}\nchanged={}\n",
                changed.to_string().to_lowercase()
            );
        }
    }
}

fn old_tag(path: &PathBuf) -> Option<String> {
    let text = std::fs::read_to_string(path).ok()?;
    serde_json::from_str::<Snapshot>(&text)
        .ok()
        .map(|s| s.tag_name)
}

fn main() -> ExitCode {
    // Use the releases list, not /releases/latest: GitHub's "latest" endpoint
    // skips prereleases, and Bulker's current tags are beta prereleases.
    let url = std::env::var("RELEASE_API_URL").unwrap_or_else(|_| {
        "https://api.github.com/repos/labalal/Bulker/releases?per_page=10".into()
    });
    let out = out_path();

    let mut req = ureq::get(&url).header("Accept", "application/vnd.github+json");
    if let Ok(tok) = std::env::var("GITHUB_TOKEN") {
        if !tok.is_empty() {
            req = req.header("Authorization", &format!("Bearer {tok}"));
        }
    }

    let rel: GhRelease = match req.call() {
        Ok(mut resp) => {
            let body = resp.body_mut().read_to_string().ok();
            let parsed = body.and_then(|t| {
                if let Ok(list) = serde_json::from_str::<Vec<GhRelease>>(&t) {
                    list.into_iter()
                        .filter(|r| !r.draft && r.published_at.is_some())
                        .max_by(|a, b| a.published_at.cmp(&b.published_at))
                } else {
                    serde_json::from_str::<GhRelease>(&t).ok()
                }
            });
            match parsed {
                Some(r) => r,
                None => {
                    eprintln!("warning: release parse failed; keeping existing release.json");
                    emit(false, old_tag(&out).as_deref().unwrap_or(""));
                    return ExitCode::SUCCESS;
                }
            }
        }
        Err(e) => {
            eprintln!("warning: release fetch failed ({e}); keeping existing release.json");
            emit(false, old_tag(&out).as_deref().unwrap_or(""));
            return ExitCode::SUCCESS;
        }
    };

    let snap = Snapshot {
        tag_name: rel.tag_name.clone(),
        name: rel.name,
        published_at: rel.published_at,
        html_url: rel.html_url,
        assets: rel
            .assets
            .iter()
            .map(|a| SnapshotAsset {
                name: a.name.clone(),
                browser_download_url: a.browser_download_url.clone(),
                size: a.size,
                digest: a.digest.clone(),
            })
            .collect(),
    };

    let old = old_tag(&out);
    if old.as_deref() == Some(snap.tag_name.as_str()) {
        println!("up to date: {}", snap.tag_name);
        emit(false, &snap.tag_name);
        return ExitCode::SUCCESS;
    }

    if let Some(parent) = out.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    match serde_json::to_string_pretty(&snap) {
        Ok(json) => {
            if let Err(e) = std::fs::write(&out, format!("{json}\n")) {
                eprintln!("error: cannot write {}: {e}", out.display());
                return ExitCode::FAILURE;
            }
        }
        Err(e) => {
            eprintln!("error: cannot encode release.json: {e}");
            return ExitCode::FAILURE;
        }
    }
    println!(
        "synced {:?} -> {} ({} assets)",
        old.unwrap_or_default(),
        snap.tag_name,
        snap.assets.len()
    );
    emit(true, &snap.tag_name);
    ExitCode::SUCCESS
}
