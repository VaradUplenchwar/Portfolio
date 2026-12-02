const themeToggle = document.querySelector('#theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');

if (themeToggle) {
  const setTheme = (theme) => {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
    themeToggle.title = `Switch to ${isDark ? 'light' : 'dark'} mode`;
    if (themeColor) themeColor.content = isDark ? '#171717' : '#E5E5E5';
  };

  try {
    const savedTheme = localStorage.getItem('portfolio-theme');
    setTheme(savedTheme === 'dark' ? 'dark' : 'light');
  } catch (error) {
    console.error('Unable to read the saved color theme.', error);
    setTheme('light');
  }

  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);

    try {
      localStorage.setItem('portfolio-theme', nextTheme);
    } catch (error) {
      console.error('Unable to save the selected color theme.', error);
    }
  });
}

const copyButton = document.querySelector('.copy-button');
const copyStatus = document.querySelector('.copy-status');

if (copyButton && copyStatus) {
  const copyLabel = copyButton.querySelector('.copy-label');
  let resetTimer;

  copyButton.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    if (!email || !copyLabel) return;

    window.clearTimeout(resetTimer);

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard access is unavailable in this browser context.');
      }

      await navigator.clipboard.writeText(email);
      copyLabel.textContent = 'Copied! ✓';
      copyStatus.textContent = 'Email address copied to clipboard.';
    } catch (error) {
      console.error('Unable to copy the email address.', error);
      copyLabel.textContent = 'Copy failed';
      copyStatus.textContent = 'Unable to copy automatically. Please select the email address.';
    }

    resetTimer = window.setTimeout(() => {
      copyLabel.textContent = 'Copy';
      copyStatus.textContent = '';
    }, 2000);
  });
}

document.querySelectorAll('.project-row').forEach((row) => {
  const preview = row.querySelector('.project-preview');
  if (!preview) return;

  const positionPreview = (x, y) => {
    const {width, height} = preview.getBoundingClientRect();
    const left = Math.max(16, Math.min(x, window.innerWidth - width - 16));
    const top = Math.max(16, Math.min(y, window.innerHeight - height - 16));
    preview.style.left = `${left}px`;
    preview.style.top = `${top}px`;
  };

  row.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    positionPreview(event.clientX + 18, event.clientY + 18);
  });

  row.addEventListener('focus', () => {
    const bounds = row.getBoundingClientRect();
    positionPreview(bounds.right + 18, bounds.top + 10);
  });
});

const backToTopButton = document.querySelector('#back-to-top');

if (backToTopButton) {
  let isVisible = false;

  const updateBackToTopVisibility = () => {
    const shouldShow = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 120;
    if (shouldShow === isVisible) return;

    if (!shouldShow && document.activeElement === backToTopButton) {
      document.querySelector('#main-content')?.focus({preventScroll: true});
    }

    isVisible = shouldShow;
    backToTopButton.classList.toggle('is-visible', isVisible);
    backToTopButton.setAttribute('aria-hidden', String(!isVisible));
    backToTopButton.tabIndex = isVisible ? 0 : -1;
  };

  window.addEventListener('scroll', updateBackToTopVisibility, {passive: true});
  window.addEventListener('resize', updateBackToTopVisibility);
  updateBackToTopVisibility();

  backToTopButton.addEventListener('click', () => {
    document.querySelector('#main-content')?.focus({preventScroll: true});
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  });
}
