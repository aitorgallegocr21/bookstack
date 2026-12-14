(() => {
  try {
    const root = document.documentElement;
    const theme = localStorage.getItem('bookstack_theme_v1');
    const prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = theme === 'dark' || (theme !== 'light' && prefersDark);
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';

    const accent = localStorage.getItem('bookstack_accent_v1');
    const validAccents = ['blue', 'indigo', 'emerald', 'amber', 'rose'];
    root.setAttribute('data-accent', accent && validAccents.includes(accent) ? accent : 'blue');

    const rawPrefs = localStorage.getItem('bookstack_app_preferences_v1');
    if (rawPrefs) {
      const prefs = JSON.parse(rawPrefs);
      if (prefs && prefs.reducedMotion === 'reduce') {
        root.setAttribute('data-reduced-motion', 'reduce');
      }
    }
  } catch {
    // Ignore storage/parsing failures in restricted environments.
  }
})();
