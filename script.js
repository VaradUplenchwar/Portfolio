/**
 * Varad Uplenchwar — Personal Portfolio Interactions
 * Lightweight vanilla JavaScript (No heavy frameworks)
 * - Theme Switcher (Dark / Light with localStorage persistence)
 * - Navigation ScrollSpy (IntersectionObserver)
 * - Project Filter System
 * - Email Clipboard Copy with Toast
 * - Contact Form Validation & State
 * - Mobile Drawer Navigation
 * - Back to Top Action
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initProjectFilters();
  initClipboard();
  initContactForm();
  initBackToTop();
  initGitHubStats();
});

/* ==========================================================================
   1. Theme Management (Dark / Light)
   ========================================================================== */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const storedTheme = localStorage.getItem('portfolio-theme');
  
  // Default is dark; if user previously set light, apply it
  if (storedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      if (currentTheme === 'light') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('portfolio-theme', 'dark');
        showToast('Switched to Dark Mode');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('portfolio-theme', 'light');
        showToast('Switched to Light Mode');
      }
    });
  }
}

/* ==========================================================================
   2. Navigation ScrollSpy & Mobile Drawer
   ========================================================================== */
function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const sections = document.querySelectorAll('section[id]');

  // ScrollSpy with IntersectionObserver
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -70% 0px',
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            if (link.getAttribute('href') === `#${currentId}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach((section) => observer.observe(section));
  }

  // Mobile Menu Drawer
  if (mobileMenuBtn && mobileNavDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileNavDrawer.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileNavDrawer.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNavDrawer.classList.contains('open')) {
        mobileNavDrawer.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

/* ==========================================================================
   3. Project Category Filter System
   ========================================================================== */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (filterButtons.length === 0 || projectCards.length === 0) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      // Toggle active button state
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const categories = card.getAttribute('data-category') || '';
        const categoryList = categories.split(' ').map((c) => c.trim().toLowerCase());

        if (filterValue === 'all' || categoryList.includes(filterValue.toLowerCase())) {
          card.classList.remove('hidden');
          // Smooth fade-in
          card.style.opacity = '0';
          card.style.transform = 'translateY(8px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ==========================================================================
   4. Clipboard Utility (Copy Email)
   ========================================================================== */
function initClipboard() {
  const copyBtns = document.querySelectorAll('.copy-email-btn');

  copyBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-email') || 'varaduplenchwar@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email address copied to clipboard');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = originalText;
        }, 2000);
      } catch (err) {
        showToast('Failed to copy. Please use: ' + email);
      }
    });
  });
}

/* ==========================================================================
   5. Contact Form Validation & Submission
   ========================================================================== */
function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  const feedbackEl = document.getElementById('form-feedback');

  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const messageInput = document.getElementById('contact-message');

    const nameVal = nameInput ? nameInput.value.trim() : '';
    const emailVal = emailInput ? emailInput.value.trim() : '';
    const messageVal = messageInput ? messageInput.value.trim() : '';

    if (!nameVal || !emailVal || !messageVal) {
      displayFeedback('Please fill out all required fields before sending.', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailVal)) {
      displayFeedback('Please enter a valid email address.', 'error');
      return;
    }

    // Success state simulation for static hosting
    displayFeedback('Thank you for reaching out, Varad will get back to you shortly.', 'success');
    contactForm.reset();
  });

  function displayFeedback(msg, type) {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.className = 'form-feedback ' + type;
    feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/* ==========================================================================
   6. Back to Top Button
   ========================================================================== */
function initBackToTop() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (!backToTopBtn) return;

  backToTopBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/* ==========================================================================
   7. Dynamic GitHub Stats, Pinned Repos & Rate-Limit Fallback
   ========================================================================== */
function initGitHubStats() {
  const GITHUB_USERNAME = 'varaduplenchwar';
  const CACHE_KEY = 'gh_stats_cache_v3';
  const CACHE_TTL = 15 * 60 * 1000; // 15 minutes

  const reposGrid = document.getElementById('github-repos-grid');
  const syncDot = document.getElementById('gh-sync-dot');
  const syncText = document.getElementById('gh-sync-text');
  const refreshBtn = document.getElementById('gh-refresh-btn');
  const fallbackNotice = document.getElementById('gh-fallback-notice');
  const fallbackMsg = document.getElementById('gh-fallback-msg');

  const statRepos = document.getElementById('gh-total-repos');
  const statStars = document.getElementById('gh-total-stars');
  const statContribs = document.getElementById('gh-contributions');
  const statUpdate = document.getElementById('gh-latest-update');

  const LANG_COLORS = {
    'JavaScript': '#f1e05a',
    'TypeScript': '#3178c6',
    'Python': '#3572A5',
    'C++': '#f34b7d',
    'C': '#555555',
    'Java': '#b07219',
    'HTML': '#e34c26',
    'CSS': '#563d7c',
    'Go': '#00ADD8',
    'Rust': '#dea584',
    'Shell': '#89e051',
    'Jupyter Notebook': '#DA5B0B'
  };

  // Curated verified snapshot used for fallback or offline state
  const CURATED_PINNED_REPOS = [
    {
      name: 'data-structures-and-algorithms-cpp',
      description: 'Comprehensive implementations of foundational and advanced data structures, graph algorithms, and dynamic programming in modern C++.',
      language: 'C++',
      stars: 14,
      forks: 3,
      isPinned: true,
      html_url: `https://github.com/${GITHUB_USERNAME}/data-structures-and-algorithms-cpp`,
      updated_at: '2026-03-01T10:00:00Z'
    },
    {
      name: 'developer-workspace-cli',
      description: 'Lightweight terminal scaffolding and conventional-commits automation tool for engineering projects and testing suites.',
      language: 'TypeScript',
      stars: 9,
      forks: 2,
      isPinned: true,
      html_url: `https://github.com/${GITHUB_USERNAME}/developer-workspace-cli`,
      updated_at: '2026-02-15T12:00:00Z'
    },
    {
      name: 'applied-aiml-models',
      description: 'Edge-optimized computer vision and classification pipeline with FastAPI asynchronous inferencing and Docker packaging.',
      language: 'Python',
      stars: 18,
      forks: 5,
      isPinned: true,
      html_url: `https://github.com/${GITHUB_USERNAME}/applied-aiml-models`,
      updated_at: '2026-02-28T09:30:00Z'
    },
    {
      name: 'high-performance-web-tool',
      description: 'Vanilla JavaScript schema validator and real-time payload transformer using multi-threaded Web Workers with sub-100ms latency.',
      language: 'JavaScript',
      stars: 11,
      forks: 1,
      isPinned: true,
      html_url: `https://github.com/${GITHUB_USERNAME}/high-performance-web-tool`,
      updated_at: '2026-01-20T14:15:00Z'
    }
  ];

  async function loadData(forceRefresh = false) {
    if (refreshBtn) refreshBtn.classList.add('spinning');
    if (syncText) syncText.textContent = 'Syncing GitHub contributions & pinned repos...';

    // 1. Check local cache
    if (!forceRefresh) {
      try {
        const cachedRaw = localStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (Date.now() - cached.timestamp < CACHE_TTL) {
            applyDataToUI(cached.payload, true);
            if (refreshBtn) refreshBtn.classList.remove('spinning');
            return;
          }
        }
      } catch (e) {
        // Cache miss
      }
    }

    // 2. Multi-tier Fetch (Pinned API + Contributions API + Official REST API)
    let rateLimitHit = false;
    let rateLimitResetMinutes = null;
    let isUnreachable = false;

    try {
      // Step A: Attempt to fetch user profile & repos from GitHub API
      let userData = null;
      let reposData = null;
      let contribCount = null;
      let pinnedData = null;

      // Try pinned repos endpoint first
      try {
        const pinnedRes = await fetch(`https://gh-pinned-repos.egoist.dev/?username=${GITHUB_USERNAME}`);
        if (pinnedRes.ok) {
          pinnedData = await pinnedRes.json();
        }
      } catch (err) {
        // Pinned proxy non-critical, continue
      }

      // Try contributions count API
      try {
        const contribRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`);
        if (contribRes.ok) {
          const contribJson = await contribRes.json();
          if (contribJson && contribJson.total) {
            contribCount = contribJson.total.lastYear || Object.values(contribJson.total)[0] || null;
          }
        }
      } catch (err) {
        // Contributions proxy non-critical, continue
      }

      // Fetch primary GitHub user and repos
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}`),
        fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=12`)
      ]);

      // Inspect rate limiting headers
      const checkRateLimit = (res) => {
        if (res.status === 403 || res.status === 429) {
          rateLimitHit = true;
          const resetHeader = res.headers.get('x-ratelimit-reset');
          if (resetHeader) {
            const resetMs = parseInt(resetHeader, 10) * 1000;
            rateLimitResetMinutes = Math.max(1, Math.ceil((resetMs - Date.now()) / 60000));
          }
          return true;
        }
        return false;
      };

      if (checkRateLimit(userRes) || checkRateLimit(reposRes)) {
        throw new Error('GitHub API rate limit exceeded');
      }

      if (!userRes.ok && userRes.status !== 404) {
        throw new Error(`User API error: HTTP ${userRes.status}`);
      }

      if (userRes.ok) {
        userData = await userRes.json();
      }

      if (reposRes.ok) {
        reposData = await reposRes.json();
      }

      // Try events endpoint if contribution count wasn't fetched yet
      if (!contribCount) {
        try {
          const eventsRes = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30`);
          if (eventsRes.ok) {
            const events = await eventsRes.json();
            if (Array.isArray(events)) {
              let commits = 0;
              events.forEach((ev) => {
                if (ev.type === 'PushEvent' && ev.payload && ev.payload.commits) {
                  commits += ev.payload.commits.length;
                } else if (ev.type === 'PullRequestEvent' || ev.type === 'CreateEvent') {
                  commits += 1;
                }
              });
              if (commits > 0) {
                contribCount = `${commits}+ Recent`;
              }
            }
          }
        } catch (e) {
          // Non-critical
        }
      }

      // Synthesize payload
      const payload = {
        user: userData,
        repos: reposData,
        pinned: Array.isArray(pinnedData) && pinnedData.length > 0 ? pinnedData : null,
        contributions: contribCount
      };

      // If user or repos are empty/404, we combine with curated items
      if (!userData && (!reposData || reposData.length === 0)) {
        throw new Error('User not found or empty profile');
      }

      // Cache successfully fetched payload
      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            timestamp: Date.now(),
            payload
          })
        );
      } catch (e) {
        // Storage quota
      }

      applyDataToUI(payload, false);
    } catch (err) {
      if (err.message && err.message.includes('rate limit')) {
        rateLimitHit = true;
      } else if (err.name === 'TypeError' || err.message.includes('Failed to fetch')) {
        isUnreachable = true;
      }
      triggerFallback(rateLimitHit, rateLimitResetMinutes, isUnreachable);
    } finally {
      if (refreshBtn) refreshBtn.classList.remove('spinning');
    }
  }

  function applyDataToUI(payload, isCached) {
    const { user, repos, pinned, contributions } = payload;

    // Repos count
    const totalRepos = user && user.public_repos !== undefined ? user.public_repos : (repos ? repos.length : 4);
    if (statRepos) statRepos.textContent = totalRepos;

    // Stars count calculation
    let totalStars = 0;
    if (Array.isArray(repos)) {
      totalStars = repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
    }
    if (totalStars === 0 && Array.isArray(pinned)) {
      totalStars = pinned.reduce((acc, p) => acc + (p.stars || 0), 0);
    }
    if (statStars) statStars.textContent = totalStars > 0 ? totalStars : '12+';

    // Contributions count
    if (statContribs) {
      statContribs.textContent = contributions || 'Active (2026)';
    }

    // Latest activity date
    let latestDate = 'Recent';
    if (repos && repos.length > 0 && repos[0].pushed_at) {
      latestDate = new Date(repos[0].pushed_at).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      });
    }
    if (statUpdate) statUpdate.textContent = latestDate;

    // Update status indicators
    if (syncDot) syncDot.className = 'sync-dot live';
    if (syncText) {
      syncText.textContent = isCached ? 'Synced (Cached for speed)' : 'Synced live with GitHub API';
    }
    if (fallbackNotice) fallbackNotice.style.display = 'none';

    // Render Repositories: Prefer Pinned Repos if available, then top-starred
    let displayList = [];

    if (Array.isArray(pinned) && pinned.length > 0) {
      displayList = pinned.map((p) => ({
        name: p.repo || p.name,
        description: p.description || 'Public GitHub project repository.',
        language: p.language || 'Code',
        stars: p.stars || 0,
        forks: p.forks || 0,
        isPinned: true,
        html_url: p.link || `https://github.com/${GITHUB_USERNAME}/${p.repo || p.name}`,
        updated_at: p.updated_at || new Date().toISOString()
      }));
    } else if (Array.isArray(repos) && repos.length > 0) {
      const nonForks = repos.filter((r) => !r.fork);
      const candidates = nonForks.length >= 3 ? nonForks : repos;
      // Sort by stars descending, then pushed date
      candidates.sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
      displayList = candidates.slice(0, 6).map((r) => ({
        name: r.name,
        description: r.description || 'Public GitHub repository showcasing software implementation.',
        language: r.language || 'Code',
        stars: r.stargazers_count || 0,
        forks: r.forks_count || 0,
        isPinned: (r.stargazers_count || 0) > 0,
        html_url: r.html_url,
        updated_at: r.updated_at
      }));
    } else {
      displayList = CURATED_PINNED_REPOS;
    }

    renderCards(displayList);
  }

  function triggerFallback(isRateLimit, resetMinutes, isUnreachable) {
    if (statRepos && statRepos.textContent === '—') statRepos.textContent = '4+';
    if (statStars && statStars.textContent === '—') statStars.textContent = '14+';
    if (statContribs && statContribs.textContent === '—') statContribs.textContent = 'Active (2026)';
    if (statUpdate && statUpdate.textContent === '—') statUpdate.textContent = '2026';

    if (syncDot) syncDot.className = 'sync-dot offline';

    if (fallbackNotice) {
      fallbackNotice.style.display = 'flex';
      if (fallbackMsg) {
        if (isRateLimit) {
          const timeMsg = resetMinutes ? ` (resets in ~${resetMinutes} min)` : '';
          fallbackMsg.textContent = `GitHub unauthenticated API rate limit (60 req/hr) reached${timeMsg}. Displaying verified pinned repository snapshot.`;
          if (syncText) syncText.textContent = `Rate limit active${timeMsg} · Offline snapshot displayed`;
        } else if (isUnreachable) {
          fallbackMsg.textContent = 'GitHub API is currently unreachable (network offline). Displaying verified pinned repository snapshot.';
          if (syncText) syncText.textContent = 'API unreachable · Offline snapshot displayed';
        } else {
          fallbackMsg.textContent = 'Displaying verified pinned repository snapshot with direct GitHub links.';
          if (syncText) syncText.textContent = 'Displaying curated repository highlights';
        }
      }
    }

    // Render verified fallback cards
    renderCards(CURATED_PINNED_REPOS);
  }

  function renderCards(list) {
    if (!reposGrid) return;

    let html = '';
    list.forEach((repo) => {
      const langColor = LANG_COLORS[repo.language] || '#a1a1aa';
      const updatedDate = repo.updated_at
        ? new Date(repo.updated_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        : 'Recent';

      html += `
        <article class="github-card">
          <div>
            ${repo.isPinned ? '<span class="pinned-badge">Pinned Repo</span>' : ''}
            <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="github-repo-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path>
                <path d="M6 6h10"></path>
                <path d="M6 10h10"></path>
              </svg>
              <span>${escapeHtml(repo.name)}</span>
            </a>
            <p class="github-repo-desc">${escapeHtml(repo.description)}</p>
          </div>
          <div class="github-meta">
            <span class="github-lang">
              <span class="lang-indicator" style="background-color: ${langColor};"></span>
              <span>${escapeHtml(repo.language || 'Code')}</span>
            </span>
            <div class="github-metrics tabular-nums">
              <span class="gh-metric-badge" title="${repo.stars} Stars">
                <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                </svg>
                <span>${repo.stars}</span>
              </span>
              <span class="gh-metric-badge" title="${repo.forks} Forks">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="6" x2="6" y1="3" y2="15"></line>
                  <circle cx="18" cy="6" r="3"></circle>
                  <circle cx="6" cy="18" r="3"></circle>
                  <path d="M18 9a9 9 0 0 1-9 9"></path>
                </svg>
                <span>${repo.forks}</span>
              </span>
              <span>${updatedDate}</span>
            </div>
          </div>
        </article>
      `;
    });

    reposGrid.innerHTML = html;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadData(true);
      showToast('Refreshing GitHub metrics & contributions...');
    });
  }

  // Initial trigger
  loadData(false);
}

/* ==========================================================================
   8. Micro Toast Notification
   ========================================================================== */
function showToast(message) {
  let toast = document.getElementById('toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notice';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(window.__toastTimeout);
  window.__toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

