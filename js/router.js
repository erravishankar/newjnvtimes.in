/* ==========================================================================
   Lightweight History API SPA Router for jnvtimes.in
   Routes:
   - /                    → Home
   - /tracker             → JNVST Exam Tracker & Countdown
   - /resources           → Smart PYQ & Study Vault
   - /directory           → Navodaya Explorer Directory
   - /directory/[slug]    → Individual SEO School Profile
   - /updates             → Notice Alert Hub
   - /updates/[slug]      → Dynamic Notice Detail Page
   - /contribute          → Submit Campus News Form
   ========================================================================== */

export function parseRoute(pathname = window.location.pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'home', params: {}, path: '/' };
  if (parts[0] === 'tracker') return { name: 'tracker', params: {}, path: '/tracker' };
  if (parts[0] === 'resources') return { name: 'resources', params: {}, path: '/resources' };
  if (parts[0] === 'contribute') return { name: 'contribute', params: {}, path: '/contribute' };
  if (parts[0] === 'quiz') return { name: 'quiz', params: {}, path: '/quiz' };
  if (parts[0] === 'alumni') return { name: 'alumni', params: {}, path: '/alumni' };
  if (parts[0] === 'about') return { name: 'about', params: {}, path: '/about' };
  if (parts[0] === 'contact') return { name: 'contact', params: {}, path: '/contact' };
  if (parts[0] === 'privacy-policy') return { name: 'privacy', params: {}, path: '/privacy-policy' };
  if (parts[0] === 'disclaimer') return { name: 'disclaimer', params: {}, path: '/disclaimer' };
  if (parts[0] === 'admin') {
    if (parts[1] === 'login') return { name: 'admin-login', params: {}, path: '/admin/login' };
    if (parts[1] === 'seed') return { name: 'admin-seed', params: {}, path: '/admin/seed' };
    if (parts[1] === 'backup') return { name: 'admin-backup', params: {}, path: '/admin/backup' };
    if (parts[1] === 'status') return { name: 'admin-status', params: {}, path: '/admin/status' };
    return { name: 'admin', params: {}, path: '/admin' };
  }
  if (parts[0] === 'directory') {
    if (parts[1]) {
      return { name: 'school-detail', params: { slug: decodeURIComponent(parts[1]) }, path: `/directory/${parts[1]}` };
    }
    return { name: 'directory', params: {}, path: '/directory' };
  }
  if (parts[0] === 'updates') {
    if (parts[1]) {
      return { name: 'update-detail', params: { slug: decodeURIComponent(parts[1]) }, path: `/updates/${parts[1]}` };
    }
    return { name: 'updates', params: {}, path: '/updates' };
  }
  return { name: 'home', params: {}, path: '/' };
}

export function createRouter(onRoute) {
  const handle = (scrollTop = true) => {
    const route = parseRoute(window.location.pathname);
    onRoute(route);
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigate = (to, { replace = false, hash = '' } = {}) => {
    const target = `${to}${hash || ''}`;
    if (replace) {
      window.history.replaceState({}, '', target);
    } else if (window.location.pathname + window.location.hash !== target) {
      window.history.pushState({}, '', target);
    }
    const route = parseRoute(to);
    onRoute(route);
    if (hash) {
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Intercept internal app links with data-link attribute
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[data-link]');
    if (!anchor) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || anchor.target === '_blank') return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#')) return;
    e.preventDefault();
    const [pathPart, hashPart] = href.split('#');
    navigate(pathPart || '/', { hash: hashPart ? `#${hashPart}` : '' });
  });

  window.addEventListener('popstate', () => handle(true));

  return { navigate, start: () => handle(false), current: () => parseRoute() };
}
