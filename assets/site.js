/* ====================================================================
   FCC_SITE — Runtime unificado das 5 páginas principais
   (index, projects, repositories, skills, about)
   Zero ES Modules para compatibilidade total com file:// e GitHub Pages.
   ==================================================================== */
(function () {
  'use strict';

  const DATA = window.FCC_DATA;
  if (!DATA) return;

  const THEME_KEY = 'fcc_theme';
  const LANG_KEY = 'fcc_lang';
  const UNIQUE_KEY = 'fcc_unique_visitor_registered';

  const PAGE_TITLES = {
    home: {
      pt: 'Fernando Nillsson Cidade • Engenharia de Software Nativo & Civil Computacional',
      en: 'Fernando Nillsson Cidade • Native Software & Computational Civil Engineering'
    },
    projects: {
      pt: 'Projetos & Lojas • Fernando Nillsson Cidade',
      en: 'Projects & Stores • Fernando Nillsson Cidade'
    },
    repositories: {
      pt: 'Repositórios GitHub & Privados • Fernando Nillsson Cidade',
      en: 'GitHub & Private Repositories • Fernando Nillsson Cidade'
    },
    skills: {
      pt: 'Habilidades & Stack Técnica • Fernando Nillsson Cidade',
      en: 'Skills & Technical Stack • Fernando Nillsson Cidade'
    },
    about: {
      pt: 'Sobre & Contato • Fernando Nillsson Cidade',
      en: 'About & Contact • Fernando Nillsson Cidade'
    }
  };

  let currentLang = getSavedLang();
  let publicReposCache = DATA.PUBLIC_REPOS_FALLBACK.slice();
  let reposLoaded = false;

  // State for inner pages
  let projCategory = 'all';
  let projVisibility = 'all';
  let projQuery = '';

  let repoFilter = 'all';
  let repoQuery = '';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isEn() {
    return currentLang === 'enus';
  }

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'enus') return 'enus';
      return 'ptbr';
    } catch (e) {
      return 'ptbr';
    }
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch (e) {
      return 'dark';
    }
  }

  function showToast(msg, ms = 1800) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el.__tid);
    el.__tid = setTimeout(() => el.classList.remove('show'), ms);
  }

  function applyTheme(theme) {
    const isDark = theme !== 'light';
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);

    document.querySelectorAll('[data-action="toggle-theme"]').forEach(btn => {
      btn.textContent = isDark ? '☀️' : '🌙';
      btn.title = isEn()
        ? (isDark ? 'Switch to Light Mode (Alt+T)' : 'Switch to Dark Mode (Alt+T)')
        : (isDark ? 'Mudar para Tema Claro (Alt+T)' : 'Mudar para Tema Escuro (Alt+T)');
      btn.setAttribute('aria-label', btn.title);
    });

    updateInsightsTheme(isDark);
  }

  function toggleTheme() {
    const next = getSavedTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    applyTheme(next);
    showToast(isEn() ? `Theme: ${next === 'dark' ? 'Dark' : 'Light'}` : `Tema: ${next === 'dark' ? 'Escuro' : 'Claro'}`);
  }

  function applyLang(langCode, announce) {
    currentLang = (langCode === 'en' || langCode === 'enus') ? 'enus' : 'ptbr';
    document.documentElement.lang = isEn() ? 'en' : 'pt-br';
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}

    const page = document.body.dataset.page || 'home';
    if (PAGE_TITLES[page]) {
      document.title = isEn() ? PAGE_TITLES[page].en : PAGE_TITLES[page].pt;
    }

    document.querySelectorAll('[data-action="toggle-lang"]').forEach(btn => {
      btn.textContent = isEn() ? 'PT-BR' : 'EN-US';
      btn.title = isEn() ? 'Mudar para Português (Alt+L)' : 'Switch to English (Alt+L)';
    });

    applyTheme(getSavedTheme());
    renderPageContent();
    updateVisitorMetrics(false);
    updateModalLocale();
    updateAboutFormLocale();

    if (announce) {
      showToast(isEn() ? 'Language: English (US)' : 'Idioma: Português (BR)');
    }
  }

  function toggleLang() {
    applyLang(isEn() ? 'ptbr' : 'enus', true);
  }

  function updateInsightsTheme(isDark) {
    const img = document.getElementById('gh-insights-img');
    if (!img) return;
    const themeParam = isDark ? 'github_dark' : 'github_light';
    img.src = `https://yourinsights.vercel.app/api/insight?username=fernandoncidade&theme=${themeParam}&graph=true&languages=true&streak=true&stats=true&header=true&summary=true&profile=true`;
  }

  function updateVisitorMetrics(isInitialLoad) {
    const en = isEn();
    const lastCommit = document.getElementById('badge-last-commit');
    if (lastCommit) {
      const label = en ? 'Updated%20on' : 'Atualizado%20em';
      lastCommit.src = `https://img.shields.io/github/last-commit/fernandoncidade/fernandoncidade?label=${label}&style=flat-square`;
      lastCommit.alt = en ? 'Statistics updated on' : 'Estatísticas atualizadas em';
    }

    const viewsImg = document.getElementById('footer-views-badge');
    if (viewsImg) {
      const vLabel = en ? 'Views' : 'Visualizações';
      const ts = isInitialLoad ? `&_t=${Date.now()}` : '';
      viewsImg.src = `https://hits.sh/fernandoncidade.github.io/fernandoncidade.svg?style=flat-square&label=${encodeURIComponent(vLabel)}&color=00e5c8&labelColor=0f172a${ts}`;
      viewsImg.alt = en ? 'Total pageviews' : 'Visualizações totais';
    }

    const uniqImg = document.getElementById('footer-unique-badge');
    if (uniqImg) {
      let returning = false;
      try {
        returning = !!localStorage.getItem(UNIQUE_KEY);
        if (!returning && isInitialLoad) {
          localStorage.setItem(UNIQUE_KEY, String(Date.now()));
        }
      } catch (e) {}
      const uLabel = en ? 'Unique Visitors' : 'Visitantes Únicos';
      const qp = returning ? '&query_only=true' : (isInitialLoad ? `&_t=${Date.now()}` : '&query_only=true');
      uniqImg.src = `https://visitor-badge.laobi.icu/badge?page_id=fernandoncidade.landing-unique-visitors&left_text=${encodeURIComponent(uLabel)}&left_color=%230f172a&right_color=%2300e5c8&radius=3${qp}`;
      uniqImg.alt = uLabel;
    }
  }

  /* ====================================================================
     Shared Card Builders
     ==================================================================== */
  function buildProjectCard(p, compact) {
    const en = isEn();
    const title = en ? (p.name_en || p.name) : p.name;
    const desc = compact ? (en ? p.shortEn : p.shortPt) : (en ? p.descEn : p.descPt);
    const visPill = p.visibility === 'private'
      ? `<span class="vis-pill private">🔒 ${en ? 'Private' : 'Privado'}</span>`
      : `<span class="vis-pill public">🌐 ${en ? 'Public' : 'Público'}</span>`;
    const soonPill = p.playStoreComingSoon
      ? `<span class="vis-pill coming-soon">⏳ ${en ? 'Coming Soon' : 'Em breve'}</span>`
      : '';
    const tags = (compact ? p.techTags.slice(0, 3) : p.techTags)
      .map(t => `<span class="tech-chip">${escapeHtml(t)}</span>`)
      .join('');
    const soonNote = (!compact && p.playStoreComingSoon)
      ? `<div class="app-note-soon">⏳ ${en ? 'Not yet published on the Google Play Store — coming soon.' : 'Ainda não publicado na Google Play Store — lançamento em breve.'}</div>`
      : '';

    const detailsBtn = `<a class="btn-sm" href="${escapeHtml(p.slug)}">${en ? 'Details →' : 'Detalhes →'}</a>`;
    const storeBtn = p.storeUrl
      ? `<a class="btn-sm-store" href="${escapeHtml(p.storeUrl)}" target="_blank" rel="noopener noreferrer">Microsoft Store</a>`
      : (p.playStoreComingSoon
        ? `<span class="btn-sm-soon">📱 ${en ? 'Play Store (Soon)' : 'Play Store (Em breve)'}</span>`
        : '');
    const marketBtn = p.marketplaceUrl
      ? `<a class="btn-sm-market" href="${escapeHtml(p.marketplaceUrl)}" target="_blank" rel="noopener noreferrer">VS Marketplace</a>`
      : '';
    const repoBtn = (!compact && p.visibility === 'public' && p.githubUrl)
      ? `<a class="btn-sm-msg" href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
      : '';
    const msgBtn = !compact
      ? `<button type="button" class="btn-sm-msg btn-open-msg" data-repo="${escapeHtml(p.repo)}" data-app="${escapeHtml(title)}">💬 ${en ? 'Message' : 'Mensagem'}</button>`
      : '';

    return `
      <article class="spotlight-card app-card reveal">
        <div class="app-card-top">
          <a href="${escapeHtml(p.slug)}" aria-label="${escapeHtml(title)}">
            <img src="${escapeHtml(p.icon)}" alt="${escapeHtml(title)}" class="app-icon" loading="lazy" decoding="async">
          </a>
          <div class="app-meta">
            <div class="pill-row">${visPill}${soonPill}</div>
            <h3 class="app-title"><a href="${escapeHtml(p.slug)}">${escapeHtml(title)}</a></h3>
          </div>
        </div>
        <p class="app-desc">${escapeHtml(desc)}</p>
        ${soonNote}
        <div class="tag-row">${tags}</div>
        <div class="card-actions">${detailsBtn}${storeBtn}${marketBtn}${repoBtn}${msgBtn}</div>
      </article>
    `;
  }

  /* ====================================================================
     Page Renderers
     ==================================================================== */
  function renderHome() {
    const featuredGrid = document.getElementById('home-featured-grid');
    if (featuredGrid) {
      const featured = DATA.PROJECTS.filter(p => p.featured);
      featuredGrid.innerHTML = featured.map(p => buildProjectCard(p, true)).join('');
    }

    const pillarsGrid = document.getElementById('home-pillars-grid');
    if (pillarsGrid) {
      const en = isEn();
      pillarsGrid.innerHTML = DATA.PILLARS.map(pl => `
        <a href="${escapeHtml(pl.href)}" class="spotlight-card pillar-card reveal">
          <div class="pillar-head">
            <span class="pillar-icon" aria-hidden="true">${pl.icon}</span>
            <span class="pillar-tag">${escapeHtml(pl.tag)}</span>
          </div>
          <h3 class="pillar-title">${escapeHtml(en ? pl.titleEn : pl.titlePt)}</h3>
          <p class="pillar-desc">${escapeHtml(en ? pl.descEn : pl.descPt)}</p>
          <span class="pillar-cta">${en ? 'Explore skill →' : 'Explorar área →'}</span>
        </a>
      `).join('');
    }
    observeReveals();
  }

  function renderProjectsPage() {
    const grid = document.getElementById('projects-grid');
    const pillsEl = document.getElementById('project-category-pills');
    const visEl = document.getElementById('project-vis-pills');
    const searchInput = document.getElementById('project-search');
    const en = isEn();

    if (searchInput) {
      searchInput.placeholder = en ? 'Search projects, stack, or standard...' : 'Buscar projeto, tecnologia ou norma...';
    }

    if (pillsEl) {
      const cats = [
        { key: 'all', pt: 'Todos', en: 'All' },
        { key: 'civil', pt: 'Engenharia Civil', en: 'Civil Engineering' },
        { key: 'security', pt: 'Segurança & Forense', en: 'Security & Forensic' },
        { key: 'productivity', pt: 'Produtividade & A11y', en: 'Productivity & A11y' },
        { key: 'mobile', pt: 'Android (Em breve)', en: 'Android (Soon)' },
        { key: 'science', pt: 'Ciência & Ferramentas', en: 'Science & Tooling' }
      ];
      pillsEl.innerHTML = cats.map(c => {
        const count = c.key === 'all'
          ? DATA.PROJECTS.length
          : DATA.PROJECTS.filter(p => p.category === c.key).length;
        return `<button type="button" class="filter-pill${projCategory === c.key ? ' active' : ''}" data-cat="${c.key}">${escapeHtml(en ? c.en : c.pt)} (${count})</button>`;
      }).join('');
      pillsEl.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          projCategory = btn.dataset.cat;
          renderProjectsPage();
        });
      });
    }

    if (visEl) {
      const visOpts = [
        { key: 'all', pt: 'Qualquer', en: 'Any' },
        { key: 'public', pt: '🌐 Públicos', en: '🌐 Public' },
        { key: 'private', pt: '🔒 Privados', en: '🔒 Private' }
      ];
      visEl.innerHTML = visOpts.map(v =>
        `<button type="button" class="filter-pill${projVisibility === v.key ? ' active' : ''}" data-vis="${v.key}">${en ? v.en : v.pt}</button>`
      ).join('');
      visEl.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          projVisibility = btn.dataset.vis;
          renderProjectsPage();
        });
      });
    }

    if (grid) {
      const q = projQuery.trim().toLowerCase();
      const filtered = DATA.PROJECTS.filter(p => {
        if (projCategory !== 'all' && p.category !== projCategory) return false;
        if (projVisibility !== 'all' && p.visibility !== projVisibility) return false;
        if (!q) return true;
        const hay = [p.name, p.name_en, p.shortPt, p.shortEn, p.descPt, p.descEn, p.repo, ...(p.techTags || [])].join(' ').toLowerCase();
        return hay.includes(q);
      });

      grid.innerHTML = filtered.length
        ? filtered.map(p => buildProjectCard(p, false)).join('')
        : `<div class="empty-state">${en ? 'No projects match your filters.' : 'Nenhum projeto encontrado para os filtros aplicados.'}</div>`;
    }

    renderStoresHub();
    observeReveals();
  }

  function renderStoresHub() {
    const hub = document.getElementById('stores-hub');
    if (!hub) return;
    const en = isEn();

    const msApps = DATA.PROJECTS.filter(p => !!p.storeUrl);
    const androidApps = DATA.PROJECTS.filter(p => p.playStoreComingSoon);
    const marketApps = DATA.PROJECTS.filter(p => !!p.marketplaceUrl);

    const msRows = msApps.map(p => `
      <div class="store-row reveal">
        <div class="store-row-left">
          <a href="${escapeHtml(p.slug)}"><img src="${escapeHtml(p.icon)}" alt="${escapeHtml(p.name)}" class="store-row-icon" loading="lazy"></a>
          <div style="min-width:0">
            <div class="store-row-name"><a href="${escapeHtml(p.slug)}">${escapeHtml(en ? (p.name_en || p.name) : p.name)}</a></div>
            <div class="store-row-meta">${escapeHtml(p.techTags.slice(0, 3).join(' • '))}</div>
          </div>
        </div>
        <a class="btn-sm-store" href="${escapeHtml(p.storeUrl)}" target="_blank" rel="noopener noreferrer">${en ? 'Get' : 'Obter'}</a>
      </div>
    `).join('');

    const androidRows = androidApps.map(p => `
      <div class="store-row reveal">
        <div class="store-row-left">
          <a href="${escapeHtml(p.slug)}"><img src="${escapeHtml(p.icon)}" alt="${escapeHtml(p.name)}" class="store-row-icon" loading="lazy"></a>
          <div style="min-width:0">
            <div class="store-row-name"><a href="${escapeHtml(p.slug)}">${escapeHtml(en ? (p.name_en || p.name) : p.name)}</a></div>
            <div class="store-row-meta">${escapeHtml(p.techTags.slice(0, 3).join(' • '))}</div>
          </div>
        </div>
        <span class="btn-sm-soon">${en ? 'Coming soon' : 'Em breve'}</span>
      </div>
    `).join('');

    const marketRows = marketApps.map(p => `
      <div class="store-row reveal">
        <div class="store-row-left">
          <a href="${escapeHtml(p.slug)}"><img src="${escapeHtml(p.icon)}" alt="${escapeHtml(p.name)}" class="store-row-icon" loading="lazy"></a>
          <div style="min-width:0">
            <div class="store-row-name"><a href="${escapeHtml(p.slug)}">${escapeHtml(p.name)}</a></div>
            <div class="store-row-meta">${en ? '10 WCAG 2.1 AA/AAA dark themes (v0.0.4)' : '10 temas escuros WCAG 2.1 AA/AAA (v0.0.4)'}</div>
          </div>
        </div>
        <a class="btn-sm-market" href="${escapeHtml(p.marketplaceUrl)}" target="_blank" rel="noopener noreferrer">Marketplace</a>
      </div>
    `).join('');

    const dashRows = DATA.DASHBOARDS.map(d => `
      <div class="store-row reveal">
        <div class="store-row-left">
          <span class="repo-icon-emoji" aria-hidden="true">📊</span>
          <div style="min-width:0">
            <div class="store-row-name"><a href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(d.name)}</a></div>
            <div class="store-row-meta">${escapeHtml(d.stack)}</div>
          </div>
        </div>
        <a class="btn-sm" href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
    `).join('');

    hub.innerHTML = `
      <div class="stores-group">
        <h3 class="stores-group-title">🏪 ${en ? `Microsoft Store (${msApps.length} published apps)` : `Microsoft Store (${msApps.length} apps publicados)`}</h3>
        <div class="stores-grid">${msRows}</div>
      </div>

      <div class="stores-group">
        <h3 class="stores-group-title">📱 ${en ? `Google Play Store (${androidApps.length} Android apps — Coming Soon)` : `Google Play Store (${androidApps.length} apps Android — Em breve)`}</h3>
        <div class="coming-soon-callout">
          <span style="font-size:1.3rem" aria-hidden="true">⏳</span>
          <div>${en
            ? '<strong>Not yet published on the Google Play Store:</strong> Both native Kotlin / Jetpack Compose apps below are in final preparation and will be released soon.'
            : '<strong>Ainda não publicados na Google Play Store:</strong> Os dois aplicativos nativos em Kotlin / Jetpack Compose abaixo estão em fase final de validação e serão lançados em breve.'}</div>
        </div>
        <div class="stores-grid">${androidRows}</div>
      </div>

      <div class="stores-group">
        <h3 class="stores-group-title">🧩 ${en ? 'Visual Studio Code Marketplace & Python Dashboards' : 'Visual Studio Code Marketplace & Dashboards Python'}</h3>
        <div class="stores-grid">${marketRows}${dashRows}</div>
      </div>
    `;
  }

  function normalizePublicRepos(list) {
    return list
      .filter(r => r && r.name && r.html_url && !r.private && !r.fork)
      .map(r => ({
        name: r.name,
        html_url: r.html_url,
        archived: !!r.archived,
        private: false
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
  }

  function renderRepositoriesPage() {
    const grid = document.getElementById('repos-grid');
    const pillsEl = document.getElementById('repo-filter-pills');
    const searchInput = document.getElementById('repo-search');
    const en = isEn();

    if (searchInput) {
      searchInput.placeholder = en ? 'Search repository by name...' : 'Buscar repositório pelo nome...';
    }

    const pubItems = normalizePublicRepos(publicReposCache);
    const allItems = [...pubItems, ...DATA.PRIVATE_REPOS_CATALOG].sort((a, b) =>
      (a.display_pt || a.name).localeCompare((b.display_pt || b.name), 'pt-BR', { sensitivity: 'base' })
    );

    const archivedCount = pubItems.filter(r => r.archived).length;
    if (pillsEl) {
      const opts = [
        { key: 'all', label: en ? `All (${allItems.length})` : `Todos (${allItems.length})` },
        { key: 'public', label: en ? `🌐 Public (${pubItems.length})` : `🌐 Públicos (${pubItems.length})` },
        { key: 'private', label: en ? `🔒 Private (${DATA.PRIVATE_REPOS_CATALOG.length})` : `🔒 Privados (${DATA.PRIVATE_REPOS_CATALOG.length})` },
        { key: 'archived', label: en ? `📦 Archived (${archivedCount})` : `📦 Arquivados (${archivedCount})` }
      ];
      pillsEl.innerHTML = opts.map(o =>
        `<button type="button" class="filter-pill${repoFilter === o.key ? ' active' : ''}" data-filter="${o.key}">${escapeHtml(o.label)}</button>`
      ).join('');
      pillsEl.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          repoFilter = btn.dataset.filter;
          renderRepositoriesPage();
        });
      });
    }

    if (!grid) return;
    const q = repoQuery.trim().toLowerCase();
    const filtered = allItems.filter(repo => {
      if (repoFilter === 'public' && repo.private) return false;
      if (repoFilter === 'private' && !repo.private) return false;
      if (repoFilter === 'archived' && !repo.archived) return false;
      if (!q) return true;
      const label = [repo.name, repo.display_pt || '', repo.display_en || ''].join(' ').toLowerCase();
      return label.includes(q);
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state">${en ? 'No repositories found.' : 'Nenhum repositório encontrado.'}</div>`;
      return;
    }

    grid.innerHTML = filtered.map(repo => {
      const title = repo.private
        ? (en ? repo.display_en : repo.display_pt)
        : (repo.name === 'fernandoncidade' ? (en ? 'Profile README' : 'README do Perfil') : repo.name.replaceAll('_', ' '));
      const iconSrc = DATA.REPO_ICONS[repo.name];
      const subpage = DATA.REPO_SUBPAGES[repo.name];
      const storeUrl = DATA.REPO_STORE_URLS[repo.name];
      const marketUrl = DATA.REPO_MARKETPLACE_URLS[repo.name];

      const iconInner = iconSrc
        ? `<img src="${escapeHtml(iconSrc)}" alt="${escapeHtml(title)}" class="repo-icon" loading="lazy" decoding="async">`
        : `<span class="repo-icon-emoji" aria-hidden="true">📁</span>`;
      const iconHtml = subpage
        ? `<a href="${escapeHtml(subpage)}" aria-label="${escapeHtml(title)}">${iconInner}</a>`
        : iconInner;

      const titleHtml = subpage
        ? `<a href="${escapeHtml(subpage)}">${escapeHtml(title)}</a>`
        : escapeHtml(title);

      const visBadge = repo.private
        ? `<span class="vis-pill private">🔒 ${en ? 'Private' : 'Privado'}</span>`
        : `<span class="vis-pill public">🌐 ${en ? 'Public' : 'Público'}</span>`;
      const archBadge = repo.archived
        ? `<span class="vis-pill archived">📦 ${en ? 'Archived' : 'Arquivado'}</span>`
        : '';
      const soonBadge = repo.playStoreComingSoon
        ? `<span class="vis-pill coming-soon">⏳ ${en ? 'Coming Soon' : 'Em breve'}</span>`
        : '';

      const primaryBtn = repo.private
        ? (subpage ? `<a class="btn-sm" href="${escapeHtml(subpage)}">${en ? 'View details →' : 'Ver detalhes →'}</a>` : '')
        : `<a class="btn-sm" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">${en ? 'Repository ↗' : 'Repositório ↗'}</a>`;
      const storeBtn = storeUrl
        ? `<a class="btn-sm-store" href="${escapeHtml(storeUrl)}" target="_blank" rel="noopener noreferrer">Microsoft Store</a>`
        : (repo.playStoreComingSoon ? `<span class="btn-sm-soon">📱 ${en ? 'Soon' : 'Em breve'}</span>` : '');
      const marketBtn = marketUrl
        ? `<a class="btn-sm-market" href="${escapeHtml(marketUrl)}" target="_blank" rel="noopener noreferrer">Marketplace</a>`
        : '';
      const msgBtn = `<button type="button" class="btn-sm-msg btn-open-msg" data-repo="${escapeHtml(repo.name)}" data-app="${escapeHtml(title)}">💬 ${en ? 'Message' : 'Mensagem'}</button>`;

      return `
        <article class="spotlight-card repo-card reveal">
          <div class="repo-head">
            ${iconHtml}
            <div style="min-width:0;flex:1">
              <div class="pill-row">${visBadge}${archBadge}${soonBadge}</div>
              <h3 class="repo-name">${titleHtml}</h3>
            </div>
          </div>
          <div class="card-actions">${primaryBtn}${storeBtn}${marketBtn}${msgBtn}</div>
        </article>
      `;
    }).join('');

    observeReveals();
  }

  async function fetchPublicReposOnce() {
    if (reposLoaded) return;
    reposLoaded = true;
    try {
      const res = await fetch('https://api.github.com/users/fernandoncidade/repos?per_page=100&type=owner&sort=full_name', {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json) && json.length) {
        const cleaned = normalizePublicRepos(json);
        if (cleaned.length) {
          publicReposCache = cleaned;
          renderRepositoriesPage();
        }
      }
    } catch (e) {
      // Fallback silencioso para PUBLIC_REPOS_FALLBACK
    }
  }

  function renderSkillsPage() {
    const grid = document.getElementById('skills-grid');
    const tools = document.getElementById('toolchains-grid');
    const en = isEn();

    if (grid) {
      grid.innerHTML = DATA.SKILLS.map(s => `
        <a href="${escapeHtml(s.slug)}" class="spotlight-card skill-card reveal">
          <div class="skill-top">
            <span class="skill-emoji" aria-hidden="true">${s.icon}</span>
            <div style="min-width:0;flex:1">
              <div class="skill-num">${escapeHtml(s.num)} / 10 • ${escapeHtml(s.techPill)}</div>
              <h3 class="skill-title">${escapeHtml(en ? s.titleEn : s.titlePt)}</h3>
            </div>
          </div>
          <p class="skill-summary">${escapeHtml(en ? s.summaryEn : s.summaryPt)}</p>
          <span class="pillar-cta">${en ? 'Open full competency →' : 'Abrir competência completa →'}</span>
        </a>
      `).join('');
    }

    if (tools) {
      tools.innerHTML = DATA.TOOLCHAINS.map(g => `
        <div class="spotlight-card toolchain-card reveal">
          <h3>${escapeHtml(en ? g.titleEn : g.titlePt)}</h3>
          <div class="tag-row">${g.items.map(i => `<span class="tech-chip">${escapeHtml(i)}</span>`).join('')}</div>
        </div>
      `).join('');
    }
    observeReveals();
  }

  function renderPageContent() {
    const page = document.body.dataset.page;
    if (page === 'home') renderHome();
    else if (page === 'projects') renderProjectsPage();
    else if (page === 'repositories') renderRepositoriesPage();
    else if (page === 'skills') renderSkillsPage();
  }

  /* ====================================================================
     Unified Contact System (Modal + Inline About Form)
     ==================================================================== */
  function getFormTexts() {
    if (isEn()) {
      return {
        title: 'Send Message',
        subtitle: 'Directed to the selected repository or application',
        closeAria: 'Close',
        repoLabel: 'Target Repository / Application *',
        nameLabel: 'Your Full Name *',
        namePh: 'e.g. Alex Morgan',
        emailLabel: 'Your Email *',
        emailPh: 'you@example.com',
        subjectLabel: 'Subject *',
        subjectPh: 'Message title / question / feedback',
        hint: `Forwarded to <strong>${DATA.PROFILE.email}</strong> tagged with this prefix.`,
        bodyLabel: 'Message *',
        bodyPh: 'Type your detailed message here...',
        submitBtn: `📨 Send to ${DATA.PROFILE.email}`,
        sendingBtn: '⏳ Sending message...',
        sentBtn: '✅ Message Sent!',
        discBtn: '🌐 Open GitHub Discussions',
        mailtoBtn: '📧 Open in Local Email Client (mailto)',
        loading: `Sending message to <strong>${DATA.PROFILE.email}</strong>...`,
        success: (t, em) => `✅ Message sent! Forwarded to <strong>${DATA.PROFILE.email}</strong> as <code>[${escapeHtml(t)}]</code>. Reply address: <strong>${escapeHtml(em)}</strong>.`,
        toastOk: 'Message sent successfully!',
        fileWarn: '⚠️ FormSubmit blocks local file:// requests. Open via a web server or use your local email client below.',
        activateWarn: `⚠️ Activation required: click "Activate Form" in the confirmation email sent to <strong>${DATA.PROFILE.email}</strong>.`,
        fallback: (msg, t) => `⚠️ Could not reach direct send API (${escapeHtml(msg)}). Opening your email client with <code>[${escapeHtml(t)}]</code> pre-filled...`
      };
    }
    return {
      title: 'Enviar Mensagem',
      subtitle: 'Direcionada ao repositório ou aplicativo selecionado',
      closeAria: 'Fechar',
      repoLabel: 'Repositório / Aplicativo de Destino *',
      nameLabel: 'Seu Nome Completo *',
      namePh: 'Ex.: Maria Silva',
      emailLabel: 'Seu E-mail *',
      emailPh: 'seuemail@exemplo.com',
      subjectLabel: 'Assunto *',
      subjectPh: 'Título da mensagem / dúvida / feedback',
      hint: `Encaminhada para <strong>${DATA.PROFILE.email}</strong> identificada com este rótulo.`,
      bodyLabel: 'Sua Mensagem *',
      bodyPh: 'Digite sua mensagem detalhada aqui...',
      submitBtn: `📨 Enviar para ${DATA.PROFILE.email}`,
      sendingBtn: '⏳ Enviando mensagem...',
      sentBtn: '✅ Mensagem Enviada!',
      discBtn: '🌐 Abrir no GitHub Discussions',
      mailtoBtn: '📧 Enviar via Cliente de E-mail Local (mailto)',
      loading: `Enviando mensagem para <strong>${DATA.PROFILE.email}</strong>...`,
      success: (t, em) => `✅ Mensagem enviada com sucesso! Encaminhada para <strong>${DATA.PROFILE.email}</strong> com o rótulo <code>[${escapeHtml(t)}]</code>. Responderemos para <strong>${escapeHtml(em)}</strong>.`,
      toastOk: 'Mensagem enviada com sucesso!',
      fileWarn: '⚠️ O FormSubmit bloqueia requisições em file://. Abra via servidor web ou use seu cliente de e-mail local abaixo.',
      activateWarn: `⚠️ Ativação pendente: clique em "Activate Form" no e-mail enviado para <strong>${DATA.PROFILE.email}</strong>.`,
      fallback: (msg, t) => `⚠️ Não foi possível conectar ao serviço direto (${escapeHtml(msg)}). Abrindo seu cliente de e-mail com <code>[${escapeHtml(t)}]</code> pré-preenchido...`
    };
  }

  function fillRepoSelect(selectEl) {
    if (!selectEl) return;
    const prev = selectEl.value;
    selectEl.innerHTML = DATA.REPO_APP_LIST.map(item => {
      const label = (isEn() && item.name_en) ? item.name_en : item.name;
      const suffix = item.repo ? ` (${item.repo})` : '';
      return `<option value="${escapeHtml(item.id)}" data-name="${escapeHtml(label)}" data-repo="${escapeHtml(item.repo)}" data-discussion="${item.hasDiscussion}">${escapeHtml(label + suffix)}</option>`;
    }).join('');
    if (prev) selectEl.value = prev;
  }

  function bindContactFormController(prefix, formEl) {
    if (!formEl) return;
    const sel = formEl.querySelector(`[data-field="repo"]`);
    const tag = formEl.querySelector(`[data-field="prefix"]`);
    const disc = formEl.querySelector(`[data-field="disc"]`);
    const mailBtn = formEl.querySelector(`[data-field="mailto"]`);
    const statusEl = formEl.querySelector(`[data-field="status"]`);
    const submitBtn = formEl.querySelector(`[data-field="submit"]`);

    function syncPrefix() {
      if (!sel || !tag) return;
      const opt = sel.selectedOptions[0];
      const name = opt ? (opt.dataset.name || opt.textContent) : (isEn() ? 'Project' : 'Projeto');
      const repo = opt ? opt.dataset.repo : '';
      const hasDisc = opt && opt.dataset.discussion === 'true';
      tag.textContent = `[${name}]`;
      if (disc) {
        if (hasDisc && repo) {
          disc.style.display = 'inline-flex';
          disc.href = `https://github.com/fernandoncidade/${repo}/discussions`;
        } else {
          disc.style.display = 'none';
        }
      }
    }

    function setStatus(html, type) {
      if (!statusEl) return;
      if (!html) {
        statusEl.className = 'form-status';
        statusEl.innerHTML = '';
      } else {
        statusEl.className = `form-status show ${type}`;
        statusEl.innerHTML = html;
      }
    }

    function openMailto(targetName, name, email, sub, body) {
      const en = isEn();
      const fullSub = `[${targetName}] ${sub}${name ? (en ? ' - from ' : ' - de ') + name : ''}`;
      const mailBody = en
        ? `Full Name: ${name}\nEmail: ${email}\nRepository / Application: ${targetName}\n\nMessage:\n${body}`
        : `Nome Completo: ${name}\nE-mail: ${email}\nRepositório / Aplicativo: ${targetName}\n\nMensagem:\n${body}`;
      window.location.href = `mailto:${DATA.PROFILE.email}?subject=${encodeURIComponent(fullSub)}&body=${encodeURIComponent(mailBody)}`;
    }

    if (sel) sel.addEventListener('change', syncPrefix);

    if (mailBtn) {
      mailBtn.addEventListener('click', () => {
        const opt = sel ? sel.selectedOptions[0] : null;
        const target = opt ? (opt.dataset.name || opt.textContent) : (isEn() ? 'Project' : 'Projeto');
        openMailto(
          target,
          (formEl.querySelector('[data-field="name"]')?.value || '').trim(),
          (formEl.querySelector('[data-field="email"]')?.value || '').trim(),
          (formEl.querySelector('[data-field="subject"]')?.value || (isEn() ? 'Contact' : 'Contato')).trim(),
          (formEl.querySelector('[data-field="body"]')?.value || '').trim()
        );
      });
    }

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!formEl.checkValidity()) { formEl.reportValidity(); return; }
      const t = getFormTexts();
      const opt = sel ? sel.selectedOptions[0] : null;
      const target = opt ? (opt.dataset.name || opt.textContent) : (isEn() ? 'Project' : 'Projeto');
      const name = formEl.querySelector('[data-field="name"]').value.trim();
      const email = formEl.querySelector('[data-field="email"]').value.trim();
      const sub = formEl.querySelector('[data-field="subject"]').value.trim();
      const body = formEl.querySelector('[data-field="body"]').value.trim();
      const fullSub = `[${target}] ${sub}${name ? (isEn() ? ' (from ' : ' (de ') + name + ')' : ''}`;

      if (window.location.protocol === 'file:') {
        setStatus(t.fileWarn, 'error');
        openMailto(target, name, email, sub, body);
        return;
      }

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = t.sendingBtn; }
      setStatus(t.loading, 'loading');

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${DATA.PROFILE.email}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            _subject: fullSub,
            _replyto: email,
            'Nome / Name': name,
            'E-mail': email,
            'Repositório / Repository': target,
            'Assunto / Subject': sub,
            'Mensagem / Message': body
          })
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data && (data.success === true || data.success === 'true')) {
          setStatus(t.success(target, email), 'success');
          if (submitBtn) submitBtn.textContent = t.sentBtn;
          showToast(t.toastOk);
          setTimeout(() => {
            formEl.reset();
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = t.submitBtn; }
            syncPrefix();
          }, 4000);
        } else {
          const msg = (data && data.message) ? data.message : `HTTP ${res.status}`;
          const lower = msg.toLowerCase();
          if (lower.includes('activate') || lower.includes('activation')) setStatus(t.activateWarn, 'error');
          else if (lower.includes('web server') || lower.includes('html file')) setStatus(t.fileWarn, 'error');
          else setStatus(t.fallback(msg, target), 'error');
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = t.submitBtn; }
          openMailto(target, name, email, sub, body);
        }
      } catch (err) {
        setStatus(t.fallback((err && err.message) || 'Network error', target), 'error');
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = t.submitBtn; }
        openMailto(target, name, email, sub, body);
      }
    });

    formEl.__syncLocale = function () {
      const t = getFormTexts();
      const setTxt = (q, v) => { const el = formEl.querySelector(q); if (el) el.textContent = v; };
      const setHtml = (q, v) => { const el = formEl.querySelector(q); if (el) el.innerHTML = v; };
      const setPh = (q, v) => { const el = formEl.querySelector(q); if (el) el.placeholder = v; };
      setTxt('[data-lbl="repo"]', t.repoLabel);
      setTxt('[data-lbl="name"]', t.nameLabel);
      setPh('[data-field="name"]', t.namePh);
      setTxt('[data-lbl="email"]', t.emailLabel);
      setPh('[data-field="email"]', t.emailPh);
      setTxt('[data-lbl="subject"]', t.subjectLabel);
      setPh('[data-field="subject"]', t.subjectPh);
      setHtml('[data-lbl="hint"]', t.hint);
      setTxt('[data-lbl="body"]', t.bodyLabel);
      setPh('[data-field="body"]', t.bodyPh);
      if (submitBtn && !submitBtn.disabled) submitBtn.textContent = t.submitBtn;
      setTxt('[data-field="disc"]', t.discBtn);
      setTxt('[data-field="mailto"]', t.mailtoBtn);
      fillRepoSelect(sel);
      syncPrefix();
    };

    formEl.__setStatus = setStatus;
    formEl.__syncPrefix = syncPrefix;
    formEl.__syncLocale();
  }

  function injectMessageDialog() {
    if (document.getElementById('message-dialog')) return;
    const dialog = document.createElement('dialog');
    dialog.id = 'message-dialog';
    dialog.className = 'message-dialog';
    dialog.setAttribute('aria-labelledby', 'dialog-title');
    dialog.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-header">
          <div>
            <h2 id="dialog-title" class="dialog-title">Enviar Mensagem</h2>
            <span id="dialog-subtitle" class="dialog-subtitle"></span>
          </div>
          <button type="button" class="dialog-close-btn" id="dialog-close-btn" aria-label="Fechar">&times;</button>
        </div>
        <form id="modal-contact-form" class="message-form">
          <div class="form-group">
            <label data-lbl="repo" for="modal-repo"></label>
            <select id="modal-repo" data-field="repo" class="form-control" required></select>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label data-lbl="name" for="modal-name"></label>
              <input id="modal-name" data-field="name" type="text" class="form-control" required minlength="3" autocomplete="name">
            </div>
            <div class="form-group">
              <label data-lbl="email" for="modal-email"></label>
              <input id="modal-email" data-field="email" type="email" class="form-control" required autocomplete="email">
            </div>
          </div>
          <div class="form-group">
            <label data-lbl="subject" for="modal-subject"></label>
            <div class="subject-input-wrapper">
              <span class="subject-prefix" data-field="prefix"></span>
              <input id="modal-subject" data-field="subject" type="text" class="form-control" required minlength="3">
            </div>
            <small class="form-hint" data-lbl="hint"></small>
          </div>
          <div class="form-group">
            <label data-lbl="body" for="modal-body"></label>
            <textarea id="modal-body" data-field="body" rows="4" class="form-control" required minlength="10"></textarea>
          </div>
          <div data-field="status" class="form-status" role="status" aria-live="polite"></div>
          <div class="dialog-actions">
            <button type="submit" data-field="submit" class="btn-primary"></button>
            <a data-field="disc" href="#" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="display:none"></a>
            <button type="button" data-field="mailto" class="btn-ghost"></button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(dialog);

    const form = dialog.querySelector('#modal-contact-form');
    bindContactFormController('modal', form);

    dialog.querySelector('#dialog-close-btn').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  }

  function updateModalLocale() {
    const dialog = document.getElementById('message-dialog');
    if (!dialog) return;
    const t = getFormTexts();
    const titleEl = dialog.querySelector('#dialog-title');
    const subEl = dialog.querySelector('#dialog-subtitle');
    const closeBtn = dialog.querySelector('#dialog-close-btn');
    if (titleEl) titleEl.textContent = t.title;
    if (subEl) subEl.textContent = t.subtitle;
    if (closeBtn) { closeBtn.setAttribute('aria-label', t.closeAria); closeBtn.title = t.closeAria; }
    const form = dialog.querySelector('#modal-contact-form');
    if (form && form.__syncLocale) form.__syncLocale();
  }

  function updateAboutFormLocale() {
    const form = document.getElementById('about-contact-form');
    if (form && form.__syncLocale) form.__syncLocale();
  }

  function openMessageModal(repoKey, appName) {
    injectMessageDialog();
    const dialog = document.getElementById('message-dialog');
    const form = dialog.querySelector('#modal-contact-form');
    const sel = form.querySelector('[data-field="repo"]');
    updateModalLocale();
    if (sel) {
      if (repoKey) {
        const match = Array.from(sel.options).find(o => o.value === repoKey || o.dataset.repo === repoKey);
        if (match) sel.value = match.value;
      } else if (appName) {
        const low = appName.toLowerCase();
        const match = Array.from(sel.options).find(o => (o.dataset.name || '').toLowerCase().includes(low));
        if (match) sel.value = match.value;
      }
    }
    if (form.__syncPrefix) form.__syncPrefix();
    if (form.__setStatus) form.__setStatus('', '');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    const nameInput = form.querySelector('[data-field="name"]');
    if (nameInput) nameInput.focus();
  }

  /* ====================================================================
     Interactions: Mobile Drawer, Spotlight, Reveal, Back-to-Top, Keys
     ==================================================================== */
  let revealIO = null;
  function observeReveals() {
    const els = document.querySelectorAll('.reveal:not(.in)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    if (!revealIO) {
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach(ent => {
          if (ent.isIntersecting) {
            ent.target.classList.add('in');
            revealIO.unobserve(ent.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    }
    els.forEach(el => revealIO.observe(el));
  }

  function setupMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav');
    if (!btn || !drawer) return;

    function close() {
      drawer.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    }

    btn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', (e) => {
      if (!drawer.classList.contains('open')) return;
      if (!drawer.contains(e.target) && !btn.contains(e.target)) close();
    });
  }

  function setupSpotlight() {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.spotlight-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  function setupBackToTop() {
    const btn = document.getElementById('btn-top');
    if (!btn) return;
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', () => {
      btn.classList.toggle('show', (window.scrollY || document.documentElement.scrollTop) > 300);
    }, { passive: true });
  }

  function setupShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.altKey && (e.key === 't' || e.key === 'T')) { e.preventDefault(); toggleTheme(); }
      else if (e.altKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); toggleLang(); }
    });
  }

  function init() {
    // Parse optional ?cat= query param on projects.html
    if (document.body.dataset.page === 'projects') {
      try {
        const params = new URLSearchParams(window.location.search);
        const cat = params.get('cat');
        if (cat && ['all', 'civil', 'security', 'productivity', 'mobile', 'science'].includes(cat)) {
          projCategory = cat;
        }
      } catch (e) {}
    }

    injectMessageDialog();
    bindContactFormController('about', document.getElementById('about-contact-form'));

    document.querySelectorAll('[data-action="toggle-theme"]').forEach(b => b.addEventListener('click', toggleTheme));
    document.querySelectorAll('[data-action="toggle-lang"]').forEach(b => b.addEventListener('click', toggleLang));

    document.addEventListener('click', (e) => {
      const msgBtn = e.target.closest('.btn-open-msg');
      if (msgBtn) {
        e.preventDefault();
        openMessageModal(msgBtn.dataset.repo || '', msgBtn.dataset.app || '');
      }
    });

    const projSearch = document.getElementById('project-search');
    if (projSearch) {
      projSearch.addEventListener('input', () => {
        projQuery = projSearch.value;
        renderProjectsPage();
      });
    }

    const repoSearch = document.getElementById('repo-search');
    if (repoSearch) {
      repoSearch.addEventListener('input', () => {
        repoQuery = repoSearch.value;
        renderRepositoriesPage();
      });
    }

    setupMobileMenu();
    setupSpotlight();
    setupBackToTop();
    setupShortcuts();

    applyLang(currentLang, false);
    updateVisitorMetrics(true);

    if (document.body.dataset.page === 'repositories') {
      fetchPublicReposOnce();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
  window.addEventListener('pageshow', () => {
    const savedL = getSavedLang();
    if (savedL !== currentLang) applyLang(savedL, false);
    applyTheme(getSavedTheme());
  });
})();
