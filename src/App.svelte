<script>
  import { onMount } from 'svelte';
  import { PAGES, GROUPS, pageById } from './lib/content.ts';
  import { VERSIONS, DOCS_VERSION } from './lib/versions.ts';

  let route = $state({ page: 'home', section: null });
  let query = $state('');
  let release = $state(null); // {tag_name, published_at, html_url, assets}

  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const [page, section] = h.split('/');
    route = { page: page && PAGES.some(p => p.id === page) ? page : 'home', section: section || null };
  }

  $effect(() => {
    const { page, section } = route;
    document.title = `Bulker docs — ${pageById(page).title}`;
    requestAnimationFrame(() => {
      if (section) {
        document.getElementById(section)?.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
      }
    });
  });

  onMount(() => {
    parseHash();
    addEventListener('hashchange', parseHash);
    loadRelease();
    return () => removeEventListener('hashchange', parseHash);
  });

  // Latest release: live GitHub API first, then the committed
  // release.json snapshot (kept fresh daily by the Rust sync tool),
  // then the static fallback values below. No per-release edits.
  async function loadRelease() {
    let rel = null;
    try {
      const r = await fetch('https://api.github.com/repos/labalal/Bulker/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (r.ok && !r.headers.get('content-type')?.includes('text/html')) rel = await r.json();
    } catch (e) { /* fall through to snapshot */ }
    if (!rel || !rel.tag_name) {
      try {
        const r = await fetch('release.json');
        if (r.ok) rel = await r.json();
      } catch (e) { /* keep static fallback */ }
    }
    if (rel && rel.tag_name) release = rel;
  }

  const asset = (suffix) =>
    release?.assets?.find(a => a.name.endsWith(suffix))?.browser_download_url;

  // Inline markup: `code` and **bold** (content.ts is trusted, own repo).
  function inline(text) {
    return text
      .replace(/\\/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  const currentIdx = $derived(PAGES.findIndex(p => p.id === route.page));
  const prev = $derived(PAGES[currentIdx - 1]);
  const next = $derived(PAGES[currentIdx + 1]);
  const page = $derived(pageById(route.page));
  const isHome = $derived(route.page === 'home');

  // Changelog page is generated from the version registry (versions.ts):
  // one anchored section per Bulker version, newest first.
  const sections = $derived(
    page.id === 'changelog'
      ? VERSIONS.map(v => ({
          id: v.version.replace(/[^a-z0-9]+/gi, '-').toLowerCase(),
          title: `${v.version} — ${v.title} (${v.status}, ${v.date})`,
          blocks: [
            { t: 'p', text: v.summary },
            { t: 'list', items: v.changes },
          ],
        }))
      : page.sections,
  );

  const hits = $derived.by(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const out = [];
    for (const pg of PAGES) {
      if (pg.title.toLowerCase().includes(q) || pg.intro.toLowerCase().includes(q)) {
        out.push({ page: pg.id, label: pg.title });
      }
      for (const s of pg.sections) {
        const blob = (s.title + ' ' + JSON.stringify(s.blocks)).toLowerCase();
        if (blob.includes(q)) out.push({ page: pg.id, section: s.id, label: `${pg.title} → ${s.title}` });
      }
    }
    return out.slice(0, 12);
  });
</script>

<header class="topbar">
  <a class="brand" href="#/home" aria-label="Bulker docs home">
    <span class="mark" aria-hidden="true">&gt;_</span>
    <span class="wordmark">bulker</span>
    <span class="docs-tag">docs</span>
  </a>
  <nav class="top-links" aria-label="Project links">
    <a href="https://github.com/labalal/Bulker">GitHub</a>
    <a href="https://github.com/labalal/Classipod-ALAC">ClassiPod ALAC</a>
    <a href="https://github.com/labalal/aur-bulker">AUR</a>
    <a href="https://github.com/labalal/homebrew-bulker">Homebrew</a>
    <span class="release-pill" title="Latest Bulker release">
      {release?.tag_name ?? 'v1.3.0-beta.2'}{#if release?.published_at}<span class="release-date"> · {release.published_at.slice(0, 10)}</span>{/if}
    </span>
    <a class="release-cta" href={release?.html_url ?? 'https://github.com/labalal/Bulker/releases'}>Releases ↓</a>
  </nav>
</header>

<div class="shell">
  <aside class="nav" aria-label="Documentation navigation">
    <label class="search">
      <span class="search-icon" aria-hidden="true">⌕</span>
      <input type="search" placeholder="Search docs…" bind:value={query} aria-label="Search the wiki">
    </label>
    {#if hits.length}
      <div class="search-results">
        {#each hits as h}<a href="#/{h.page}{h.section ? '/' + h.section : ''}">{h.label}</a>{/each}
      </div>
    {:else if query.trim().length >= 2}
      <p class="no-hits">No matches.</p>
    {/if}

    {#each GROUPS as g}
      <p class="nav-group">{g}</p>
      <ul>
        {#each PAGES.filter(p => p.group === g) as p}
          <li><a class={route.page === p.id ? 'active' : ''} href="#/{p.id}">{p.title}</a></li>
        {/each}
      </ul>
    {/each}
    <p class="nav-group">Wiki version</p>
    <p class="wiki-version">
      Pages document <strong>{DOCS_VERSION}</strong><br>
      <a href="#/changelog">Changelog by version ↓</a><br>
      <span class="dim">Latest release (synced): {release?.tag_name ?? '—'}</span>
    </p>
  </aside>

  <div class="main-col">
    {#if isHome}
      <section class="hero">
        <p class="hero-eyebrow">Terminal music downloader</p>
        <h1>Music from a<br>link. Nothing else.</h1>
        <p class="hero-sub">Apple Music and YouTube, at the best quality the source offers — driven by yt-dlp, gamdl and ffmpeg from one small Rust binary.</p>
        <div class="hero-actions">
          <a class="btn primary" href="#/installation">Install Bulker</a>
          <a class="btn" href="#/first-run">First run →</a>
        </div>
        <pre class="terminal"><code><span class="prompt">$</span> bulker-rs doctor
<span class="ok">✓</span> yt-dlp · ffmpeg · browser cookies
<span class="prompt">$</span> bulker-rs music "https://music.youtube.com/watch?v=…"
<span class="dim">→ ~/MusicDownloads/…</span></code></pre>
        <p class="hero-downloads">
          {#if asset('linux-x86_64') && !asset('linux-x86_64').endsWith('.sha256')}<a href={asset('linux-x86_64')}>Linux x86_64 ↓</a>{/if}
          {#if asset('windows-x86_64.exe')}<a href={asset('windows-x86_64.exe')}>Windows ↓</a>{/if}
          {#if asset('macos-arm64') && !asset('macos-arm64').endsWith('.sha256')}<a href={asset('macos-arm64')}>macOS arm64 ↓</a>{/if}
        </p>
      </section>
    {/if}

    <main class="article">
      <h2 class="page-title">{page.title}</h2>
      <p class="lede">{@html inline(page.intro)}</p>

      {#each sections as s}
        <h3 id={s.id}>{s.title}</h3>
        {#each s.blocks as b}
          {#if b.t === 'p'}<p>{@html inline(b.text)}</p>
          {:else if b.t === 'h3'}<h4>{@html inline(b.text)}</h4>
          {:else if b.t === 'code'}<pre><code>{b.lines}</code></pre>
          {:else if b.t === 'list'}<ul>{#each b.items as item}<li>{@html inline(item)}</li>{/each}</ul>
          {:else if b.t === 'note'}<div class="callout"><b>{b.title}.</b> {@html inline(b.text)}</div>
          {:else if b.t === 'warn'}<div class="callout warn"><b>{b.title}.</b> {@html inline(b.text)}</div>
          {:else if b.t === 'table'}
            <div class="table-wrap"><table>
              <thead><tr>{#each b.head as h}<th>{@html inline(h)}</th>{/each}</tr></thead>
              <tbody>{#each b.rows as r}<tr>{#each r as c}<td>{@html inline(c)}</td>{/each}</tr>{/each}</tbody>
            </table></div>
          {/if}
        {/each}
      {/each}

      <nav class="page-nav" aria-label="Previous and next page">
        <span>{#if prev}<a href="#/{prev.id}">← <small>{prev.title}</small></a>{/if}</span>
        <span>{#if next}<a href="#/{next.id}"><small>{next.title}</small> →</a>{/if}</span>
      </nav>

      <footer>
        Bulker docs · MIT · <a href="https://github.com/labalal/Bulker">github.com/labalal/Bulker</a><br>
        Long-form guides: <code>docs/</code> in the Bulker repo (USER_GUIDE · ARCHITECTURE · AUDIO_QUALITY · RELEASING). Binary: <code>bulker-rs</code>.
      </footer>
    </main>
  </div>

  <aside class="onpage" aria-label="On this page">
    <p class="onpage-label">On this page</p>
    <ul>
      {#each sections as s}
        <li><a href="#/{page.id}/{s.id}">{s.title}</a></li>
      {/each}
    </ul>
  </aside>
</div>
