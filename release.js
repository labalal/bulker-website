// Bulker docs: fill in the newest release (single connection point).
// Tries the GitHub Releases API first; falls back to release.json
// (committed snapshot kept fresh daily by sync-release.yml), then to
// the static values already in the HTML. No framework, 30 lines.
async function loadRelease() {
  let rel = null;
  try {
    const r = await fetch('https://api.github.com/repos/labalal/Bulker/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (r.ok && !r.headers.get('content-type')?.includes('text/html')) rel = await r.json();
  } catch (e) { /* fall through to snapshot */ }
  if (!rel || !rel.tag_name || rel.tag_name.includes('<!DOCTYPE')) {
    try {
      const r = await fetch('release.json');
      if (r.ok) rel = await r.json();
    } catch (e) { /* keep static HTML */ }
  }
  if (!rel || !rel.tag_name) return;
  document.querySelectorAll('[data-release="version"]').forEach(el => { el.textContent = rel.tag_name; });
  document.querySelectorAll('[data-release="published"]').forEach(el => {
    if (rel.published_at) el.textContent = ' · ' + rel.published_at.slice(0, 10);
  });
  document.querySelectorAll('[data-release="html_url"]').forEach(el => {
    if (rel.html_url) el.href = rel.html_url;
  });
  (rel.assets || []).forEach(a => {
    document.querySelectorAll('[data-asset-key]').forEach(el => {
      if (a.name.endsWith(el.dataset.assetKey)) {
        el.href = a.browser_download_url;
        el.textContent = a.name;
      }
    });
  });
}
document.addEventListener('DOMContentLoaded', loadRelease);
