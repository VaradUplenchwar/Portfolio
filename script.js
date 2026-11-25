const GITHUB_USERNAME = 'VaradUplenchwar';
const GITHUB_CACHE_KEY = 'gh_stats_cache_v3';
const GITHUB_CACHE_TTL = 15 * 60 * 1000;

const CURATED_REPOS = [
  {
    name: 'Stellar-Payments-dapp',
    description: 'No repository description provided.',
    language: 'Code',
    stars: 0,
    forks: 0,
    html_url: 'https://github.com/VaradUplenchwar/Stellar-Payments-dapp',
    updated_at: '2026-11-24T14:25:42Z'
  },
  {
    name: 'VaradUplenchwar',
    description: 'No repository description provided.',
    language: 'Code',
    stars: 0,
    forks: 0,
    html_url: 'https://github.com/VaradUplenchwar/VaradUplenchwar',
    updated_at: '2026-10-01T17:29:44Z'
  }
];

const LANGUAGE_CLASSES = {
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  Python: 'python',
  'C++': 'cpp',
  C: 'c',
  Java: 'java',
  HTML: 'html',
  CSS: 'css',
  Go: 'go',
  Rust: 'rust',
  Shell: 'shell',
  'Jupyter Notebook': 'jupyter'
};

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initProjectFilters();
  initClipboard();
  initBackToTop();
  initGitHubStats();
});

function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (!themeToggleBtn) return;

  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem('portfolio-theme');
  } catch {
    storedTheme = null;
  }

  if (storedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  themeToggleBtn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const nextTheme = isLight ? 'dark' : 'light';

    if (nextTheme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      // Theme selection still works for this page view.
    }

    showToast(`Switched to ${nextTheme === 'light' ? 'Light' : 'Dark'} Mode`);
  });
}

function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const sections = document.querySelectorAll('section[id]');

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const currentId = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
      });
    }, {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    });

    sections.forEach((section) => observer.observe(section));
  }

  if (!mobileMenuBtn || !mobileNavDrawer) return;

  const closeMenu = (restoreFocus = false) => {
    mobileNavDrawer.classList.remove('open');
    mobileNavDrawer.setAttribute('aria-hidden', 'true');
    mobileNavDrawer.inert = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.setAttribute('aria-label', 'Open mobile menu');

    if (restoreFocus) mobileMenuBtn.focus();
  };

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu(true);
      return;
    }

    mobileNavDrawer.inert = false;
    mobileNavDrawer.setAttribute('aria-hidden', 'false');
    mobileNavDrawer.classList.add('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
    mobileMenuBtn.setAttribute('aria-label', 'Close mobile menu');
    mobileNavDrawer.querySelector('a[href]')?.focus();
  });

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const target = document.querySelector(link.hash);
      closeMenu();
      if (!target) return;

      target.setAttribute('tabindex', '-1');
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    });
  });

  document.addEventListener('keydown', (event) => {
    if (mobileMenuBtn.getAttribute('aria-expanded') !== 'true') return;

    if (event.key === 'Escape') {
      closeMenu(true);
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = [...mobileNavDrawer.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )];
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

function initProjectFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  if (filterButtons.length === 0 || projectCards.length === 0) return;

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');

      const filterValue = button.getAttribute('data-filter');
      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '')
          .split(' ')
          .map((category) => category.trim().toLowerCase());
        const isVisible = filterValue === 'all' || categories.includes(filterValue.toLowerCase());
        card.classList.toggle('hidden', !isVisible);
      });
    });
  });
}

function initClipboard() {
  document.querySelectorAll('.copy-email-btn').forEach((button) => {
    button.addEventListener('click', async () => {
      const email = button.getAttribute('data-email');
      if (!email) return;

      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
        await navigator.clipboard.writeText(email);
        showToast('Email address copied to clipboard');
        const originalText = button.textContent;
        button.textContent = 'Copied!';
        setTimeout(() => {
          button.textContent = originalText;
        }, 2000);
      } catch {
        showToast(`Clipboard unavailable. Copy this address: ${email}`);
      }
    });
  });
}

function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  });
}

function initGitHubStats() {
  const reposGrid = document.getElementById('github-repos-grid');
  const refreshBtn = document.getElementById('gh-refresh-btn');
  const syncDot = document.getElementById('gh-sync-dot');
  const syncText = document.getElementById('gh-sync-text');
  const statRepos = document.getElementById('gh-total-repos');
  const statStars = document.getElementById('gh-total-stars');
  const statContributions = document.getElementById('gh-contributions');
  const statLatestUpdate = document.getElementById('gh-latest-update');

  if (!reposGrid) return;

  const setStatus = (status, state = 'snapshot') => {
    if (syncDot) syncDot.className = `sync-dot ${state}`;
    if (syncText) syncText.textContent = status;
  };

  if (statRepos) statRepos.textContent = String(CURATED_REPOS.length);
  if (statStars) statStars.textContent = '0';
  renderCards(CURATED_REPOS, reposGrid);
  setStatus('Showing verified repository snapshot');

  if (!refreshBtn) return;

  refreshBtn.addEventListener('click', () => loadData());

  async function loadData() {
    if (refreshBtn.disabled) return;

    const cached = readCachedPayload();
    if (cached) {
      applyDataToUI(cached, true);
      return;
    }

    refreshBtn.disabled = true;
    refreshBtn.classList.add('spinning');
    setStatus('Refreshing GitHub data');

    try {
      const payload = await fetchLiveData();
      writeCachedPayload(payload);
      applyDataToUI(payload, false);
    } catch {
      setStatus('Live refresh unavailable; showing verified snapshot');
    } finally {
      refreshBtn.disabled = false;
      refreshBtn.classList.remove('spinning');
    }
  }

  function readCachedPayload() {
    try {
      const cached = JSON.parse(localStorage.getItem(GITHUB_CACHE_KEY));
      if (cached && Date.now() - cached.timestamp < GITHUB_CACHE_TTL) return cached.payload;
    } catch {
      return null;
    }
    return null;
  }

  function writeCachedPayload(payload) {
    try {
      localStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify({
        timestamp: Date.now(),
        payload
      }));
    } catch {
      // The live response is still usable without persistent caching.
    }
  }

  async function fetchLiveData() {
    const fetchJson = async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`GitHub request failed: ${response.status}`);
      return response.json();
    };

    const [userResult, reposResult, pinnedResult, contributionsResult] = await Promise.allSettled([
      fetchJson(`https://api.github.com/users/${GITHUB_USERNAME}`),
      fetchJson(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=100`),
      fetchJson(`https://gh-pinned-repos.egoist.dev/?username=${GITHUB_USERNAME}`),
      fetchJson(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`)
    ]);

    if (userResult.status !== 'fulfilled' || reposResult.status !== 'fulfilled') {
      throw new Error('GitHub profile data is unavailable');
    }

    let contributions = null;
    if (contributionsResult.status === 'fulfilled') {
      const total = contributionsResult.value?.total;
      contributions = total?.lastYear || (total ? Object.values(total)[0] : null) || null;
    }

    return {
      user: userResult.value,
      repos: reposResult.value,
      pinned: pinnedResult.status === 'fulfilled' && Array.isArray(pinnedResult.value)
        ? pinnedResult.value
        : null,
      contributions
    };
  }

  function applyDataToUI(payload, isCached) {
    const repos = Array.isArray(payload.repos) ? payload.repos : [];
    const totalStars = repos.reduce((total, repo) => total + safeCount(repo.stargazers_count), 0);
    const contributionValue = payload.contributions === null || payload.contributions === undefined
      ? 'Unavailable'
      : String(payload.contributions);
    const latestRepo = repos.find((repo) => repo.pushed_at);
    const latestUpdate = latestRepo
      ? new Date(latestRepo.pushed_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : 'Unavailable';

    if (statRepos) {
      statRepos.textContent = String(Number.isFinite(payload.user?.public_repos)
        ? payload.user.public_repos
        : repos.length);
    }
    if (statStars) statStars.textContent = String(totalStars);
    if (statContributions) statContributions.textContent = contributionValue;
    if (statLatestUpdate) statLatestUpdate.textContent = latestUpdate;

    const pinnedRepos = Array.isArray(payload.pinned)
      ? payload.pinned.map((repo) => ({
          name: repo.repo || repo.name,
          description: repo.description || 'No repository description provided.',
          language: repo.language || 'Code',
          stars: safeCount(repo.stars),
          forks: safeCount(repo.forks),
          html_url: repo.link || `https://github.com/${GITHUB_USERNAME}/${repo.repo || repo.name}`,
          updated_at: repo.updated_at
        }))
      : [];
    const nonForkRepos = repos.filter((repo) => !repo.fork);
    const displayRepos = pinnedRepos.length > 0
      ? pinnedRepos
      : (nonForkRepos.length > 0 ? nonForkRepos : repos).slice(0, 6).map((repo) => ({
          name: repo.name,
          description: repo.description || 'No repository description provided.',
          language: repo.language || 'Code',
          stars: safeCount(repo.stargazers_count),
          forks: safeCount(repo.forks_count),
          html_url: repo.html_url,
          updated_at: repo.pushed_at || repo.updated_at
        }));

    renderCards(displayRepos, reposGrid);
    setStatus(isCached ? 'Showing recently cached GitHub data' : 'Live GitHub data updated', 'live');
  }
}

function renderCards(repos, reposGrid) {
  const fragment = document.createDocumentFragment();

  repos.forEach((repo) => {
    const safeUrl = getSafeGithubUrl(repo.html_url);
    if (!safeUrl) return;

    const card = document.createElement('article');
    card.className = 'github-card';

    const details = document.createElement('div');
    if (repo.isPinned) {
      const badge = document.createElement('span');
      badge.className = 'pinned-badge';
      badge.textContent = 'Pinned Repo';
      details.append(badge);
    }

    const title = document.createElement('a');
    title.className = 'github-repo-title';
    title.href = safeUrl;
    title.target = '_blank';
    title.rel = 'noopener noreferrer';
    title.textContent = String(repo.name || 'GitHub repository');
    details.append(title);

    const description = document.createElement('p');
    description.className = 'github-repo-desc';
    description.textContent = String(repo.description || 'No repository description provided.');
    details.append(description);

    const metadata = document.createElement('div');
    metadata.className = 'github-meta';
    const language = document.createElement('span');
    language.className = 'github-lang';

    const indicator = document.createElement('span');
    indicator.className = `lang-indicator${LANGUAGE_CLASSES[repo.language] ? ` lang-${LANGUAGE_CLASSES[repo.language]}` : ''}`;
    indicator.setAttribute('aria-hidden', 'true');

    const languageName = document.createElement('span');
    languageName.textContent = String(repo.language || 'Code');
    language.append(indicator, languageName);

    const metrics = document.createElement('div');
    metrics.className = 'github-metrics tabular-nums';
    metrics.append(
      createMetric('Stars', safeCount(repo.stars)),
      createMetric('Forks', safeCount(repo.forks)),
      createMetric('Updated', formatUpdatedDate(repo.updated_at))
    );

    metadata.append(language, metrics);
    card.append(details, metadata);
    fragment.append(card);
  });

  reposGrid.replaceChildren(fragment);
}

function createMetric(label, value) {
  const metric = document.createElement('span');
  metric.className = 'gh-metric-badge';
  metric.title = `${label}: ${value}`;
  metric.textContent = String(value);
  return metric;
}

function getSafeGithubUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && url.hostname === 'github.com' && url.pathname.split('/').filter(Boolean).length >= 2) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}

function safeCount(value) {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? count : 0;
}

function formatUpdatedDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function showToast(message) {
  let toast = document.getElementById('toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notice';
    toast.className = 'toast-notice';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.setAttribute('aria-atomic', 'true');
    document.body.append(toast);
  }

  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimeout);
  window.__toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}
